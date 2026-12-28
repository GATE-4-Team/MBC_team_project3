"""컴퓨터용 게임(2번 방 조오노)의 로그인 연결과 점수 저장. 비밀번호는 게임에 들어가지 않음
  ① 게임   POST /api/game/link     {}        →  { code, secret }   code 는 화면에 보여 줄 번호, secret 은 게임만 앎 (10분)
  ② 게임이 브라우저로 로비(/?game=code)를 엶 → 로그인한 사람이 [연결하기]
     로비   POST /api/game/approve  { code }  (로그인 쿠키)          →  { ok }
  ③ 게임   POST /api/game/poll     { secret } →  { wait: true } | { token, user: { id, nickname } }   (한 번만 받아 감)
     그다음부터 게임은 Authorization: Bearer <token> 을 붙임 (30일, 쓰면 다시 30일)
  GET  /api/game/me      →  { user }          POST /api/game/logout  →  { ok }
  웹에서 바로 하기(픽셀 스트리밍, 한 번에 한 명). 켜고 끄는 쪽 = 게임 PC 의 agent.mjs
  GET  /api/game/stream  →  { state, can, mine, waiting, place }     POST /api/game/queue { leave? }  줄 서기·나가기
  POST /api/game/play    →  { url }  들어갈 표가 붙은 주소            POST /api/game/seat, /stream  게임 PC 전용 (X-Stream-Key)
  POST /api/game/playing { run, place, seconds }  하는 동안 1분마다 (관리자 화면의 플레이 기록)
  GET·POST /api/game/progress  게임의 진행 상황 (계정마다 하나. 웹·앱·PC 가 같이 씀)
    GET  ?device=이번에 켠 게임  →  { user, data, age: 저장한 지 몇 초 }   부른 쪽이 '지금 하는 기기'가 됨
    POST { data?, base?, device?, start? }  →  { ok } | 409 { why: 'device' 다른 기기에서 하는 중 | 'rev' 그사이 다른 곳에서 저장함 }
         base = 마지막으로 맞춘 저장의 지문(rev), start = 서버 없이 시작했다가 처음 닿음, data 없이 보내면 '지금 하는 기기'인지만 봄
  POST /api/game/score   { run, score, time, version, ending }  →  { ok }   run 이 같으면 한 번만 저장
DB: game_tokens (토큰은 해시만 저장), game_runs, game_progress, room_score_logs, user_endings
"""
import hashlib
import re
import secrets
import time
from functools import lru_cache

import pymysql
from fastapi import APIRouter, Request
from starlette.concurrency import run_in_threadpool

from .auth import digest, get_session
from .config import env
from .db import cursor
from .http_utils import clean, limiter, read_json, reply
from .logs import log_clear, log_login, log_play

router = APIRouter(prefix='/api/game', tags=['게임 연결'])

ROOM = 2
LINK_TTL = 10 * 60
TOKEN_DAYS = 30
LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'   # 헷갈리는 글자(0 O 1 I L)는 뺌
MAX_SCORE = 1000
ENDINGS = ('party',)                            # 게임이 보내는 결말 id (lobby/rooms/room2/config.js 의 endings 와 같게)

links: dict[str, dict] = {}                     # secret → { code, until, user }. shortcut: 메모리에만 있어 서버를 여러 개 띄우면 DB 로
known: dict[str, tuple[dict, float]] = {}       # 토큰 해시 → (user, 다시 DB 를 볼 때). AI 를 부를 때마다 DB 를 보지 않게
new_link = limiter(60, 100)   # 같은 와이파이(교실·발표장)에서 여럿이 한꺼번에 로그인해도 안 막히게 (12/25)
tries = limiter(60, 20)
stream = {'state': 'off', 'url': '', 'until': 0.0}   # 게임 PC 가 20초마다 알려 줌. 줄·자리도 메모리 (서버를 다시 켜면 줄은 새로)
line: dict[int, dict] = {}                      # 기다리는 사람 (먼저 온 순서) uid → { seen, turn }
seat: dict = {}                                 # 하는 사람 { uid, ticket, until, used, token }
holders: dict[int, str] = {}                     # 지금 하는 기기 uid → 켠 게임의 번호 (메모리. 서버를 다시 켜면 base 로 가림)
WAIT_GONE = 150                                 # 페이지를 닫은 지 이만큼 지나면 줄에서 뺌 (숨은 탭은 1분에 한 번만 물어봄)
TURN = 120                                      # 차례가 되면 이 안에 들어와야 함


@lru_cache   # 처음 쓸 때 한 번만 (실패하면 다음에 다시). schema.sql 과 같은 정의
def make_tables():
    with cursor() as cur:
        cur.execute('''CREATE TABLE IF NOT EXISTS game_tokens (
            token_hash CHAR(64) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, expires_at DATETIME NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')
        cur.execute('''CREATE TABLE IF NOT EXISTS game_runs (
            user_id BIGINT UNSIGNED NOT NULL, run_id VARCHAR(40) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, run_id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')
        cur.execute('''CREATE TABLE IF NOT EXISTS game_progress (
            user_id BIGINT UNSIGNED PRIMARY KEY, data MEDIUMTEXT NOT NULL,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')


def new_token(uid: int) -> str:
    make_tables()
    token = secrets.token_urlsafe(32)
    with cursor() as cur:
        cur.execute('DELETE FROM game_tokens WHERE expires_at < NOW()')
        cur.execute('INSERT INTO game_tokens (token_hash, user_id, expires_at) VALUES (%s, %s, NOW() + INTERVAL %s DAY)', (digest(token), uid, TOKEN_DAYS))
    return token


def find_token(hashed: str) -> dict | None:
    make_tables()
    with cursor() as cur:
        cur.execute('SELECT u.id, u.nickname FROM game_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = %s AND t.expires_at > NOW()', (hashed,))
        user = cur.fetchone()
        if user:
            cur.execute('UPDATE game_tokens SET expires_at = NOW() + INTERVAL %s DAY WHERE token_hash = %s', (TOKEN_DAYS, hashed))
    return user


def drop_token(hashed: str):
    make_tables()
    with cursor() as cur:
        cur.execute('DELETE FROM game_tokens WHERE token_hash = %s', (hashed,))


def bearer(req: Request) -> str:
    m = re.fullmatch(r'Bearer ([\w-]{20,100})', req.headers.get('authorization', ''))
    return digest(m[1]) if m else ''


async def token_user(req: Request, fresh: bool = False) -> dict | None:
    """게임이 보낸 토큰의 주인 (DB 오류는 pymysql.Error)"""
    hashed = bearer(req)
    if not hashed:
        return None
    user, until = known.get(hashed, (None, 0))
    if fresh or until < time.time():
        user = await run_in_threadpool(find_token, hashed)
        if len(known) > 1000:
            known.clear()
        known[hashed] = (user, time.time() + (600 if user else 30))
    return user


async def ai_user(req: Request) -> str | None:
    """2번 방 AI 를 써도 되는 사람이면 누구인지(횟수 세는 데 씀), 아니면 None.
    게임 토큰이나 로비 로그인이 있어야 함. 개발할 때만 .env 에 JHOHNO_AI_OPEN=1 (터널로 들어온 사람에게는 안 통함. 인터넷에 올린 서버에는 쓰지 않기)"""
    try:
        user = await token_user(req)
    except pymysql.Error as e:
        print('[game DB error]', e.args[0], flush=True)
        user = None
    user = user or get_session(req)
    if user:
        return f"user{user['id']}"
    return 'open' if env('JHOHNO_AI_OPEN') == '1' and not req.scope.get('outside') else None


def db_down(e: pymysql.Error):
    print('[game DB error]', e.args[0], flush=True)
    return reply({'error': '데이터베이스에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.'}, 503)


# ---------- 로그인 연결 ----------
@router.post('/link')
async def link(req: Request):
    if new_link(req.client.host):
        return reply({'error': '잠시 후 다시 시도해 주세요.'}, 429)
    now = time.time()
    for k in [k for k, v in links.items() if v['until'] < now]:
        del links[k]
    if len(links) > 2000:
        return reply({'error': '잠시 후 다시 시도해 주세요.'}, 503)
    secret, code = secrets.token_urlsafe(32), ''.join(secrets.choice(LETTERS) for _ in range(6))
    links[secret] = {'code': code, 'until': now + LINK_TTL, 'user': None}
    return reply({'code': code, 'secret': secret})


@router.post('/approve')
async def approve(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': '먼저 로그인해 주세요.'}, 401)
    if tries(str(user['id'])):   # 번호를 마구 넣어 보지 못하게
        return reply({'error': '잠시 후 다시 시도해 주세요.'}, 429)
    try:
        code = clean((await read_json(req)).get('code'), 10).upper()
    except ValueError:
        code = ''
    found = next((v for v in links.values() if v['code'] == code and v['until'] > time.time() and not v['user']), None)
    if not found:
        return reply({'error': '연결 번호가 없거나 시간이 지났어요. 게임에서 [로그인하기]를 다시 눌러 주세요.'}, 404)
    found['user'] = {'id': user['id'], 'nickname': user['nickname']}
    return reply({'ok': True})


@router.post('/poll')
async def poll(req: Request):
    try:
        secret = clean((await read_json(req)).get('secret'), 100)
    except ValueError:
        secret = ''
    found = links.get(secret)
    if not found or found['until'] < time.time():
        return reply({'error': '시간이 지났어요.'}, 404)
    if not found['user']:
        return reply({'wait': True})
    del links[secret]
    try:
        res = reply({'token': await run_in_threadpool(new_token, found['user']['id']), 'user': found['user']})
        res.background = log_login(found['user']['id'], 'game', req.headers.get('user-agent', ''))
        return res
    except pymysql.Error as e:
        links[secret] = found
        return db_down(e)


@router.get('/me')
async def me(req: Request):
    try:
        user = await token_user(req, fresh=True)
    except pymysql.Error as e:
        return db_down(e)
    return reply({'user': user}) if user else reply({'error': '다시 로그인해 주세요.'}, 401)


@router.post('/logout')
async def logout(req: Request):
    if hashed := bearer(req):
        known.pop(hashed, None)
        try:
            await run_in_threadpool(drop_token, hashed)
        except pymysql.Error as e:
            return db_down(e)
    return reply({'ok': True})


# ---------- 점수 ----------
def check_score(b: dict) -> dict | None:
    whole = {k: b.get(k) for k in ('score', 'time', 'version')}
    if any(type(v) is not int for v in whole.values()):
        return None
    run, ending = b.get('run'), b.get('ending')
    if not isinstance(run, str) or not re.fullmatch(r'[\w-]{8,40}', run) or ending not in ENDINGS:
        return None
    if not (0 <= whole['score'] <= MAX_SCORE and 0 <= whole['time'] <= 1_000_000 and 1 <= whole['version'] <= 255):
        return None
    return {**whole, 'run': run, 'ending': ending, 'stars': 3 if whole['score'] >= 800 else 2 if whole['score'] >= 500 else 1}


def save_score(uid: int, s: dict):
    make_tables()
    with cursor() as cur:   # 모두 되거나 모두 안 되게 (COMMIT 전에 오류가 나면 연결이 닫히며 되돌아감)
        cur.execute('START TRANSACTION')
        if cur.execute('INSERT IGNORE INTO game_runs (user_id, run_id) VALUES (%s, %s)', (uid, s['run'])):   # 게임이 다시 보내도 한 번만
            cur.execute('INSERT INTO room_score_logs (user_id, room, score, stars, score_version, clear_time_sec) VALUES (%s, %s, %s, %s, %s, %s)',
                        (uid, ROOM, s['score'], s['stars'], s['version'], s['time']))
            cur.execute('INSERT IGNORE INTO user_endings (user_id, room, ending_id) VALUES (%s, %s, %s)', (uid, ROOM, s['ending']))
        cur.execute('COMMIT')


@router.post('/score')
async def score(req: Request):
    try:
        user = await token_user(req)
        if not user:
            return reply({'error': '다시 로그인해 주세요.'}, 401)
        s = check_score(await read_json(req))
        if not s:
            return reply({'error': 'invalid'}, 400)
        await run_in_threadpool(save_score, user['id'], s)
        await run_in_threadpool(log_clear, user['id'], ROOM, s['score'])
    except ValueError:
        return reply({'error': 'invalid'}, 400)
    except pymysql.Error as e:
        return db_down(e)
    return reply({'ok': True, 'stars': s['stars']})


# ---------- 플레이 기록 (관리자 화면용): 하는 동안 1분마다 ----------
@router.post('/playing')
async def playing(req: Request):
    try:
        user = await token_user(req)
        if not user:
            return reply({'error': '다시 로그인해 주세요.'}, 401)
        b = await read_json(req)
    except ValueError:
        b = {}
    except pymysql.Error as e:
        return db_down(e)
    run, place, seconds = b.get('run'), b.get('place'), b.get('seconds')
    if not isinstance(run, str) or not re.fullmatch(r'[\w-]{8,40}', run) or not isinstance(place, str) or not re.fullmatch(r'\w{1,40}', place) or type(seconds) is not int or not 0 <= seconds <= 1_000_000:
        return reply({'error': 'invalid'}, 400)
    source = 'web' if seat and seat['token'] and digest(seat['token']) == bearer(req) else 'app' if 'Android' in req.headers.get('user-agent', '') else 'pc'   # 앱의 언리얼은 자기 이름에 Android 를 적어 보냄
    await run_in_threadpool(log_play, user['id'], ROOM, run, source, seconds, place)
    return reply({'ok': True})


# ---------- 진행 상황 (웹·앱·PC 가 저장 하나를 같이 씀) ----------
def rev(data: str) -> str:
    """저장의 지문 (게임 JhohnoLogin.cpp 의 Rev 와 같은 계산)"""
    return hashlib.sha1(data.encode()).hexdigest()[:16]


def load_progress(uid: int) -> dict | None:
    make_tables()
    with cursor() as cur:
        cur.execute('SELECT data, TIMESTAMPDIFF(SECOND, updated_at, CURRENT_TIMESTAMP) AS age FROM game_progress WHERE user_id = %s', (uid,))
        return cur.fetchone()


def save_progress(uid: int, data: str, base: str | None) -> bool:
    """base 가 있으면, 그 뒤로 다른 곳에서 저장한 적이 없을 때만 저장"""
    make_tables()
    with cursor() as cur:
        cur.execute('START TRANSACTION')
        if base is not None:
            cur.execute('SELECT data FROM game_progress WHERE user_id = %s FOR UPDATE', (uid,))
            row = cur.fetchone()
            if row and row['data'] != data and rev(row['data']) != base:
                return False   # COMMIT 전에 연결이 닫히며 되돌아감
        cur.execute('INSERT INTO game_progress (user_id, data) VALUES (%s, %s) ON DUPLICATE KEY UPDATE data = VALUES(data)', (uid, data))
        cur.execute('COMMIT')
    return True


def device_of(v) -> str:
    return v if isinstance(v, str) and re.fullmatch(r'[\w-]{8,40}', v) else ''


@router.get('/progress')
async def get_progress(req: Request):
    try:
        user = await token_user(req)
        if not user:
            return reply({'error': '다시 로그인해 주세요.'}, 401)
        if device := device_of(req.query_params.get('device')):
            holders[user['id']] = device
        row = await run_in_threadpool(load_progress, user['id'])
        return reply({'user': user, 'data': row['data'] if row else None, 'age': max(0, row['age']) if row else None})
    except pymysql.Error as e:
        return db_down(e)


@router.post('/progress')
async def put_progress(req: Request):
    try:
        user = await token_user(req)
        if not user:
            return reply({'error': '다시 로그인해 주세요.'}, 401)
        b = await read_json(req, 200_000)
        uid, data, base, device = user['id'], b.get('data'), b.get('base'), device_of(b.get('device'))
        if data is None and not device or data is not None and (not isinstance(data, str) or not data) or base is not None and not isinstance(base, str):
            return reply({'error': 'invalid'}, 400)
        mine = bool(device) and holders.get(uid) == device
        if device and not mine and uid in holders and b.get('start') is not True:
            return reply({'why': 'device'}, 409)
        if data is not None:
            if not await run_in_threadpool(save_progress, uid, data, None if mine else base):
                return reply({'why': 'rev'}, 409)
            if device:
                holders[uid] = device
    except ValueError:
        return reply({'error': 'invalid'}, 400)
    except pymysql.Error as e:
        return db_down(e)
    return reply({'ok': True})


# ---------- 웹에서 바로 하기 (픽셀 스트리밍): 한 번에 한 명 + 대기 줄 ----------
def look(uid: int) -> dict:
    """지금 상태를 정리하고, uid 가 볼 내용을 돌려줌 (uid 0 = 로그인 안 함)"""
    now = time.time()
    state = stream['state'] if stream['until'] > now else 'off'
    if seat and not seat['used'] and seat['until'] < now:   # 표만 받고 안 들어옴
        seat.clear()
    if uid in line:
        line[uid]['seen'] = now
    for k in [k for k, v in line.items() if now - v['seen'] > WAIT_GONE]:
        del line[k]
    free = state == 'ready' and not seat
    if not free:
        for v in line.values():
            v.pop('turn', None)
    while free and line:   # 맨 앞 사람 차례. 안 들어오면 다음 사람
        head = next(iter(line))
        if line[head].setdefault('turn', now + TURN) > now:
            break
        del line[head]
    first = next(iter(line), 0)
    mine = bool(uid and seat and seat['uid'] == uid)
    can = bool(uid) and (free and (not line or first == uid) or mine and state in ('ready', 'busy', 'hold'))
    if state == 'ready' and (seat or line):   # 누가 들어오는 중이거나 차례가 된 사람을 기다리는 중
        state = 'turn'
    out = {'state': state, 'login': bool(uid), 'can': can, 'mine': mine, 'waiting': len(line), 'place': list(line).index(uid) + 1 if uid in line else 0}
    if can and first == uid:
        out['left'] = max(0, int(line[uid]['turn'] - now))
    return out


def key_ok(req: Request) -> bool:
    key = env('JHOHNO_STREAM_KEY')
    return bool(key) and secrets.compare_digest(req.headers.get('x-stream-key', '').encode(), key.encode())


@router.get('/stream')
async def stream_state(req: Request):
    return reply(look((get_session(req) or {'id': 0})['id']))


@router.post('/queue')
async def queue(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': '먼저 로그인해 주세요.'}, 401)
    try:
        leave = (await read_json(req)).get('leave') is True
    except ValueError:
        leave = False
    if leave:
        line.pop(user['id'], None)
    elif not look(user['id'])['mine'] and len(line) < 500:
        line.setdefault(user['id'], {'seen': time.time()})
    return reply(look(user['id']))


@router.post('/play')
async def play(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': '먼저 로그인해 주세요.'}, 401)
    now = look(user['id'])
    if not now['can']:
        return reply({'error': '아직 차례가 아니에요.', **now}, 409)
    if not now['mine']:
        seat.update(uid=user['id'], ticket=secrets.token_urlsafe(24), used=False, token='')
        line.pop(user['id'], None)
    seat['until'] = time.time() + 60
    return reply({'url': f"{stream['url'].rstrip('/')}/#t={seat['ticket']}"})   # 주소는 들어갈 사람에게만


@router.post('/seat')
async def seat_check(req: Request):
    """게임 PC 가 들어온 사람의 표를 확인 → 그 사람 계정으로 쓸 게임 토큰"""
    if not key_ok(req):
        return reply({'error': 'key'}, 403)
    try:
        ticket = clean((await read_json(req)).get('ticket'), 100)
    except ValueError:
        ticket = ''
    if not seat or not ticket or not secrets.compare_digest(seat['ticket'].encode(), ticket.encode()) or (not seat['used'] and seat['until'] < time.time()):
        return reply({'error': 'ticket'}, 404)
    try:
        if not seat['token']:
            seat['token'] = await run_in_threadpool(new_token, seat['uid'])
    except pymysql.Error as e:
        return db_down(e)
    seat['used'] = True
    return reply({'token': seat['token']})


@router.post('/stream')
async def stream_set(req: Request):
    if not key_ok(req):
        return reply({'error': 'key'}, 403)
    try:
        b = await read_json(req)
    except ValueError:
        b = {}
    url, state = b.get('url'), b.get('state')
    if state not in ('off', 'loading', 'ready', 'busy', 'hold') or not isinstance(url, str) or not re.fullmatch(r'(http://localhost:\d+|https://[\w.-]+)/?', url):
        return reply({'error': 'invalid'}, 400)
    stream.update(state=state, url=url, until=time.time() + 60)
    if seat and seat['used'] and state in ('off', 'loading', 'ready'):   # 하던 사람의 판이 끝남
        token = seat['token']
        seat.clear()
        known.pop(digest(token), None)
        try:
            await run_in_threadpool(drop_token, digest(token))
        except pymysql.Error as e:
            print('[game DB error]', e.args[0], flush=True)
    return reply({'ok': True})
