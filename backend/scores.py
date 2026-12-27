# 콘솔로 점수 조작 막기 위한 코드들

"""1·3·4번 방 점수 검증·저장 및 랭킹 API (관리자 테스트 예외 포함)
  POST /api/scores/start          { room }                       → { ok, run, is_admin }
  POST /api/scores/clear          { run, room, paid, ending, time, wrong }    → { ok, score, stars, time }
  GET  /api/scores/me                                            → { ok, records, endings }
  GET  /api/scores/board?kind=week|month                         → { ok, rows }
DB: room_score_logs, user_endings (game.py 와 같은 테이블), score_runs (시작 시각·중복 검증용)
"""
import re
import secrets
import time
from functools import lru_cache

import pymysql
from fastapi import APIRouter, Request
from starlette.concurrency import run_in_threadpool

from .auth import get_session
from .db import cursor
from .http_utils import read_json, reply
from .logs import log_play
from .saves import make_table as make_saves

router = APIRouter(prefix='/api/scores', tags=['점수 및 랭킹'])

# 방별 설정 (records.js / 각 방 config.js 와 동일하게 맞춤)
ROOM_CONF = {
    1: {'level': 4, 'base': 16200, 'hint': 100, 'min_sec': 600},   # 최소 10분. level·base·hint 는 room1/config.js 와 같게
    3: {'min_sec': 60, 'v': 3, 'stars': (650, 900)},   # 계산은 room3_score. v·stars 는 room3/config.js 의 score 와 같게
    4: {'level': 4, 'base': 420, 'hint': 50, 'min_sec': 60},   # 최소 60초. level·base·hint 는 room4/config.js 와 같게
}
SCORE_VERSION = 2


def is_admin(user: dict | None) -> bool:
    return bool(user and user.get('role') == 'admin')


@lru_cache
def make_tables():
    with cursor() as cur:
        cur.execute('''CREATE TABLE IF NOT EXISTS score_runs (
            run_id VARCHAR(40) PRIMARY KEY,
            user_id BIGINT UNSIGNED NOT NULL,
            room TINYINT UNSIGNED NOT NULL,
            started_at DOUBLE NOT NULL,
            paid INT NOT NULL DEFAULT 0,
            cleared TINYINT(1) NOT NULL DEFAULT 0,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')


def calc_score(conf: dict, elapsed: int, paid: int) -> tuple[int, int]:
    """서버가 직접 점수·별점 계산 (records.js scoreOf / starsOf 와 동일 공식)"""
    base = conf['base']
    score = max(100, round(1000 + conf['level'] * 50 - 600 * elapsed / base - paid * conf['hint']))
    stars = 3 if elapsed <= base / 3 and paid == 0 else (2 if elapsed <= base * 2 / 3 else 1)
    return score, stars


def room3_score(elapsed: int, paid: int, wrong: int, ending: str) -> tuple[int, int]:
    """3번 방만의 점수: lobby/rooms/room3/config.js 의 score.parts 와 같은 식 (한쪽을 고치면 다른 쪽도)"""
    score = 500 + (300 if ending == 'true' else 0) + int(300 * max(0, 1 - elapsed / 1200) + 0.5)
    score = max(100, score - min(300, 5 * paid * (paid + 1)) - min(100, 10 * wrong))
    return score, 1 + sum(score >= n for n in ROOM_CONF[3]['stars'])


def score_of(room: int, elapsed: int, paid: int, wrong: int, ending: str) -> tuple[int, int]:
    return room3_score(elapsed, paid, wrong, ending) if room == 3 else calc_score(ROOM_CONF[room], elapsed, paid)


def db_down(e: pymysql.Error):
    print('[scores DB error]', e.args[0], flush=True)
    return reply({'error': '데이터베이스에 연결할 수 없어요.'}, 503)


# ---------- 1) 게임 시작 (서버가 시작 시각 기록) ----------
def create_run(uid: int, room: int) -> str:
    make_tables(); make_saves()
    run_id = secrets.token_hex(16)
    with cursor() as cur:
        # 중간 저장이 남아 있는 방의 판은 나중에 이어 할 수 있어 지우지 않음
        cur.execute('''DELETE FROM score_runs WHERE started_at < %s AND cleared = 0 AND NOT EXISTS
            (SELECT 1 FROM game_saves s WHERE s.user_id = score_runs.user_id AND s.room = score_runs.room)''', (time.time() - 86400,))
        cur.execute('INSERT INTO score_runs (run_id, user_id, room, started_at) VALUES (%s, %s, %s, %s)',
                    (run_id, uid, room, time.time()))
    return run_id


@router.post('/start')
async def start_run(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': '로그인 후 기록을 남길 수 있어요.'}, 401)
    try:
        room = int((await read_json(req)).get('room', 0))
    except (ValueError, TypeError):
        room = 0
    if room not in ROOM_CONF:
        return reply({'error': '올바르지 않은 방 번호예요.'}, 400)
    try:
        run_id = await run_in_threadpool(create_run, user['id'], room)
    except pymysql.Error as e:
        return db_down(e)
    return reply({'ok': True, 'run': run_id, 'is_admin': is_admin(user)})


# ---------- 2) 클리어 기록 저장 (일반 회원은 서버 검증 필수, 관리자는 우회 가능) ----------
def fetch_run(run_id: str, uid: int) -> dict | None:
    make_tables()
    with cursor() as cur:
        cur.execute('SELECT run_id, user_id, room, started_at, paid, cleared FROM score_runs WHERE run_id = %s AND user_id = %s',
            (run_id, uid))
        return cur.fetchone()


def save_clear(uid: int, run_id: str | None, room: int, score: int, stars: int, elapsed: int, ending: str):
    make_tables()
    with cursor() as cur:
        cur.execute('START TRANSACTION')
        if run_id:
            cur.execute('UPDATE score_runs SET cleared = 1 WHERE run_id = %s AND user_id = %s', (run_id, uid))
        cur.execute(
            'INSERT INTO room_score_logs (user_id, room, score, stars, score_version, clear_time_sec) VALUES (%s, %s, %s, %s, %s, %s)',
            (uid, room, score, stars, ROOM_CONF[room].get('v', SCORE_VERSION), elapsed)
        )
        if ending:
            cur.execute('INSERT IGNORE INTO user_endings (user_id, room, ending_id) VALUES (%s, %s, %s)', (uid, room, ending))
        cur.execute('COMMIT')


@router.post('/clear')
async def clear_run(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': '로그인이 풀렸어요. 다시 로그인해 주세요.'}, 401)
    try:
        b = await read_json(req)
    except ValueError:
        return reply({'error': '요청 형식이 올바르지 않아요.'}, 400)

    admin = is_admin(user)
    run_id = b.get('run')
    ending = b.get('ending', '') if isinstance(b.get('ending'), str) else ''
    paid = b.get('paid', 0)
    paid = paid if type(paid) is int and 0 <= paid <= 50 else 0
    wrong = b.get('wrong', 0)
    wrong = wrong if type(wrong) is int and 0 <= wrong <= 1000 else 0
    played = b.get('time') if type(b.get('time')) is int and 0 <= b.get('time') <= 1_000_000 else None

    try:
        room = int(b.get('room', 0))
    except (ValueError, TypeError):
        room = 0
    if room not in ROOM_CONF or len(ending) > 80:
        return reply({'error': 'invalid'}, 400)

    conf = ROOM_CONF[room]

    if admin:
        # 관리자: run_id 없이도, 짧은 시간이어도 테스트 저장 가능
        elapsed = played if played is not None else 10
        if type(b.get('score')) is int and 0 <= b.get('score') <= 10000:
            score = b['score']
            stars = 3 if score >= 800 else (2 if score >= 500 else 1)
        else:
            score, stars = score_of(room, elapsed, paid, wrong, ending)
        save_run_id = run_id if isinstance(run_id, str) and re.fullmatch(r'[0-9a-f]{32}', run_id) else None
    else:
        # 일반 회원: 서버에 발급된 run_id, 중복 여부, 최소 경과 시간 엄격 검증
        if not isinstance(run_id, str) or not re.fullmatch(r'[0-9a-f]{32}', run_id):
            return reply({'error': '정상적인 게임 시작 기록이 없어요.'}, 403)
        try:
            row = await run_in_threadpool(fetch_run, run_id, user['id'])
        except pymysql.Error as e:
            return db_down(e)
        if not row or row['room'] != room:
            return reply({'error': '유효하지 않은 게임 세션이에요.'}, 403)
        if row['cleared']:
            return reply({'error': '이미 기록된 판이에요.'}, 409)

        elapsed = max(0, int(time.time() - row['started_at']))
        if elapsed < conf['min_sec']:
            return reply({'error': '비정상적으로 빠른 클리어입니다. 정상 플레이로 진행해 주세요.'}, 403)

        # 3번 방은 화면 시계로 잰 시간을 씀: 나갔다 이어 하면 쉰 시간이 빠지고, 방 안에서 가입하면 게스트로 한 시간이 들어감
        if room == 3 and played is not None:
            if played < conf['min_sec']:
                return reply({'error': '비정상적으로 빠른 클리어입니다. 정상 플레이로 진행해 주세요.'}, 403)
            elapsed = played

        # 클라이언트가 보낸 score 는 무시하고 서버가 직접 계산. 힌트는 서버가 센 것보다 적게 보내도 줄지 않음 (가입 전에 쓴 힌트는 보낸 값에만 있음)
        score, stars = score_of(room, elapsed, max(row['paid'], paid), wrong, ending)
        save_run_id = run_id

    try:
        await run_in_threadpool(save_clear, user['id'], save_run_id, room, score, stars, elapsed, ending)
        await run_in_threadpool(log_play, user['id'], room, save_run_id or 'admin-test', 'lobby', elapsed, '', 'clear', score)
    except pymysql.Error as e:
        return db_down(e)

    return reply({'ok': True, 'score': score, 'stars': stars, 'time': elapsed, 'admin_bypass': admin})


# ---------- 3) 내 기록 / 랭킹 조회 (DB 기준) ----------
def query_me(uid: int) -> tuple[list, dict]:
    with cursor() as cur:
        cur.execute('''SELECT room, score, stars, score_version v, clear_time_sec time,
            UNIX_TIMESTAMP(created_at) * 1000 at FROM room_score_logs
            WHERE user_id = %s ORDER BY created_at DESC LIMIT 100''', (uid,))
        records = list(cur.fetchall())
        cur.execute('SELECT room, ending_id FROM user_endings WHERE user_id = %s', (uid,))
        endings = {}
        for r in cur.fetchall():
            endings.setdefault(str(r['room']), []).append(r['ending_id'])
    return records, endings


@router.get('/me')
async def my_scores(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': '로그인이 필요해요.'}, 401)
    try:
        records, endings = await run_in_threadpool(query_me, user['id'])
    except pymysql.Error as e:
        return db_down(e)
    return reply({'ok': True, 'records': records, 'endings': endings})


def query_board(days: int) -> list:
    with cursor() as cur:
        cur.execute('''SELECT u.nickname n, SUM(best.max_s) s
            FROM (
                SELECT user_id, room, MAX(score) max_s
                FROM room_score_logs
                WHERE created_at >= NOW() - INTERVAL %s DAY
                GROUP BY user_id, room
            ) best
            JOIN users u ON u.id = best.user_id
            GROUP BY best.user_id, u.nickname
            ORDER BY s DESC LIMIT 50''', (days,))
        rows = list(cur.fetchall())
    for i, r in enumerate(rows, 1):
        r['rank'] = i
        r['s'] = int(r['s'])
    return rows


@router.get('/board')
async def board(req: Request, kind: str = 'week'):
    days = 7 if kind == 'week' else 30
    try:
        rows = await run_in_threadpool(query_board, days)
    except pymysql.Error as e:
        return db_down(e)
    return reply({'ok': True, 'rows': rows})

def add_hint(run_id: str, uid: int):
    make_tables()
    with cursor() as cur:
        cur.execute('UPDATE score_runs SET paid = paid + 1 WHERE run_id = %s AND user_id = %s AND cleared = 0', (run_id, uid))

@router.post('/hint')
async def record_hint(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': 'unauthorized'}, 401)
    try:
        run_id = (await read_json(req)).get('run')
    except ValueError:
        return reply({'error': 'invalid'}, 400)
    if isinstance(run_id, str) and re.fullmatch(r'[0-9a-f]{32}', run_id):
        await run_in_threadpool(add_hint, run_id, user['id'])
    return reply({'ok': True})