"""회원가입 / 로그인 / 세션 API (MySQL auth_db.users + bcrypt)
  POST /api/auth/signup  { userid, name, email, nickname, password, password2 }
  POST /api/auth/login   { userid, password }
  POST /api/auth/logout
  POST /api/auth/profile  { nickname?, photo? }  보낸 것만 바꿈 (photo: 화면이 줄여 보낸 JPEG data 주소, '' 이면 지움)
  POST /api/auth/password { password, next, next2 }  지금 비밀번호가 맞으면 바꾸고, 다른 기기는 로그아웃
  POST /api/auth/withdraw { password }            회원 탈퇴 (저장·사진 등 딸린 표도 함께 지워짐)
  GET  /api/auth/me
"""
import hashlib
import re
import secrets
import time
from functools import lru_cache

import bcrypt
import dns.asyncresolver
import dns.exception
import pymysql
from fastapi import APIRouter, BackgroundTasks, Request, Response
from starlette.background import BackgroundTask
from starlette.concurrency import run_in_threadpool

from .config import BCRYPT_ROUNDS
from .db import cursor
from .http_utils import clean, read_json, reply
from .logs import log_login

router = APIRouter(prefix='/api/auth', tags=['로그인'])

COOKIE = 'esc_sid'
SESSION_TTL = 7 * 24 * 60 * 60                  # 7일(초)
sessions: dict[str, tuple[dict, float]] = {}    # sid → (user, 끝나는 시각). 서버를 다시 켜면 비지만 restore 가 DB 에서 되찾음. shortcut: 서버를 여러 대 띄우면 프로필·로그아웃이 다른 서버 메모리에 안 닿음, 그때는 매번 DB 로
gone: set[str] = set()                          # DB 에도 없던 sid (같은 옛 쿠키로 DB 를 거듭 찾지 않게)

RULES = [   # (칸, 맞아야 하는 모양, 틀렸을 때 안내)
    ('userid', r'[a-zA-Z0-9]{6,50}', '아이디는 영문과 숫자만 사용하여 6~50자로 입력해 주세요.'),
    ('name', r'[가-힣a-zA-Z0-9 ]{1,50}', '이름은 한글, 영문, 숫자만 입력해 주세요.'),
    ('email', r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', '올바른 이메일 형식(영문·숫자)으로 입력해 주세요.'),
    ('nickname', r'[가-힣a-zA-Z0-9]{1,30}', '닉네임은 한글, 영문, 숫자만 사용하여 1~30자로 입력해 주세요.'),
    ('password', r'(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>/?`~])[\x21-\x7E]{10,100}', '비밀번호는 영문, 숫자, 특수문자를 모두 포함하여 10자 이상 입력해 주세요.'),
]

PHOTO = re.compile(r'data:image/jpeg;base64,/9j/[A-Za-z0-9+/]+={0,2}')   # /9j/ = JPEG 파일의 첫머리
PHOTO_MAX = 60000                               # 화면은 160×160 으로 줄여 보내므로 보통 1~2만 글자


def broken(key: str, value: str) -> str | None:
    """규칙에 안 맞으면 안내 말"""
    _, shape, message = next(r for r in RULES if r[0] == key)
    return None if re.fullmatch(shape, value) else message


async def has_valid_mx(email: str) -> bool:
    try:
        records = await dns.asyncresolver.resolve(email.split('@')[1], 'MX', lifetime=3)
        return any(r.exchange.to_text() != '.' for r in records)
    except (dns.exception.DNSException, OSError, UnicodeError):
        return False


def pw_bytes(password: str) -> bytes:
    return password.encode('utf-8', 'replace')[:72]   # bcrypt 는 72바이트까지만 씀. 예전 Node 서버도 잘라서 썼으므로 똑같이


def digest(token: str) -> str:
    return hashlib.sha256(token.encode('utf-8', 'replace')).hexdigest()


@lru_cache   # 처음 쓸 때 한 번만 (실패하면 다음에 다시). schema.sql 과 같은 정의
def make_session_table():
    with cursor() as cur:
        cur.execute('''CREATE TABLE IF NOT EXISTS login_sessions (
            sid_hash CHAR(64) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, expires_at DATETIME NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')


def save_session(sid: str, uid: int):
    try:
        make_session_table()
        with cursor() as cur:
            cur.execute('DELETE FROM login_sessions WHERE expires_at < NOW() OR user_id = %s', (uid,))
            cur.execute('INSERT INTO login_sessions (sid_hash, user_id, expires_at) VALUES (%s, %s, NOW() + INTERVAL %s SECOND)', (digest(sid), uid, SESSION_TTL))
    except pymysql.Error as e:
        print('[session DB error]', e.args[0], flush=True)


def find_session(sid: str) -> tuple[dict, float] | None:
    make_session_table()
    with cursor() as cur:
        cur.execute('''SELECT u.id, u.userid, u.name, u.email, u.nickname, u.role, TIMESTAMPDIFF(SECOND, NOW(), s.expires_at) remain
            FROM login_sessions s JOIN users u ON u.id = s.user_id WHERE s.sid_hash = %s AND s.expires_at > NOW()''', (digest(sid),))
        user = cur.fetchone()
    if not user:
        return None
    until = time.time() + int(user.pop('remain'))
    return {**user, 'photo': photo_of(user['id'])}, until


def forget_session(sid: str):
    make_session_table()
    with cursor() as cur:
        cur.execute('DELETE FROM login_sessions WHERE sid_hash = %s', (digest(sid),))


async def restore(req: Request):
    """메모리에 없는 로그인을 DB 에서 되찾음 (main.py 가 모든 API 앞에서 부름)"""
    sid = req.cookies.get(COOKIE, '')
    if sid in sessions or sid in gone or not re.fullmatch('[0-9a-f]{64}', sid):
        return
    try:
        found = await run_in_threadpool(find_session, sid)
    except pymysql.Error as e:   # 다음 요청에서 다시 찾음
        print('[session DB error]', e.args[0], flush=True)
        return
    if found:
        sessions.setdefault(sid, found)
    else:
        if len(gone) > 1000:
            gone.clear()
        gone.add(sid)


def logged_in(req: Request, user: dict, status: int) -> Response:
    sid = secrets.token_hex(32)
    drop_sessions(user['id'])
    sessions[sid] = (user, time.time() + SESSION_TTL)
    res = reply({'ok': True, 'user': user}, status)
    res.set_cookie(COOKIE, sid, max_age=SESSION_TTL, httponly=True, samesite='lax', secure=req.scope.get('https', False))
    res.background = BackgroundTasks([BackgroundTask(save_session, sid, user['id']), log_login(user['id'], 'signup' if status == 201 else 'login', req.headers.get('user-agent', ''))])
    return res


def get_session(req: Request) -> dict | None:
    """로그인한 계정 (saves.py 도 씀)"""
    sid = req.cookies.get(COOKIE)
    user, until = sessions.get(sid, (None, 0))
    if user and until < time.time():
        del sessions[sid]
        return None
    return user


def db_error(e: pymysql.Error) -> Response:
    if e.args[0] == 1062:   # 겹치는 값
        for key, label in (('userid', '아이디예요'), ('email', '이메일이에요'), ('nickname', '닉네임이에요')):
            if re.search(rf"key '(users\.)?{key}'", str(e.args[1])):
                return reply({'error': f'이미 사용 중인 {label}.'}, 409)
        return reply({'error': '이미 등록된 정보가 있어요.'}, 409)
    print('[auth DB error]', e.args[0], flush=True)
    return reply({'error': '데이터베이스에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.'}, 503)


def pw_hash(password: str) -> str:
    return bcrypt.hashpw(pw_bytes(password), bcrypt.gensalt(BCRYPT_ROUNDS)).decode()


def insert_user(u: dict) -> int:
    hashed = pw_hash(u['password'])
    with cursor() as cur:
        cur.execute('INSERT INTO users (userid, password_hash, name, email, nickname) VALUES (%s, %s, %s, %s, %s)',
                    (u['userid'], hashed, u['name'], u['email'], u['nickname']))
        return cur.lastrowid


def find_user(userid: str, password: str) -> dict | None:
    with cursor() as cur:
        cur.execute('SELECT id, userid, password_hash, name, email, nickname, role FROM users WHERE userid = %s LIMIT 1', (userid,))
        row = cur.fetchone()
    if not row or not bcrypt.checkpw(pw_bytes(password), row.pop('password_hash').encode()):
        return None
    return {**row, 'photo': photo_of(row['id'])}


@lru_cache   # 처음 쓸 때 한 번만 (실패하면 다음에 다시). schema.sql 과 같은 정의
def make_photo_table():
    with cursor() as cur:
        cur.execute('''CREATE TABLE IF NOT EXISTS user_photos (
            user_id BIGINT UNSIGNED PRIMARY KEY, photo MEDIUMTEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')


def photo_of(uid: int) -> str:
    try:
        make_photo_table()
        with cursor() as cur:
            cur.execute('SELECT photo FROM user_photos WHERE user_id = %s', (uid,))
            row = cur.fetchone()
        return row['photo'] if row else ''
    except pymysql.Error as e:   # 사진 때문에 로그인이 막히지 않게
        print('[photo DB error]', e.args[0], flush=True)
        return ''


def save_profile(uid: int, nickname: str, photo: str):
    make_photo_table()
    with cursor() as cur:   # 둘 다 되거나 둘 다 안 되게 (COMMIT 전에 오류가 나면 연결이 닫히며 되돌아감)
        cur.execute('START TRANSACTION')
        cur.execute('UPDATE users SET nickname = %s WHERE id = %s', (nickname, uid))
        if photo:
            cur.execute('INSERT INTO user_photos (user_id, photo) VALUES (%s, %s) ON DUPLICATE KEY UPDATE photo = VALUES(photo)', (uid, photo))
        else:
            cur.execute('DELETE FROM user_photos WHERE user_id = %s', (uid,))
        cur.execute('COMMIT')


def save_password(uid: int, password: str, keep: str):
    make_session_table()
    with cursor() as cur:   # 다른 기기의 로그인을 먼저 지움: 중간에 오류가 나도 옛 로그인이 되살아나지 않게
        cur.execute('DELETE FROM login_sessions WHERE user_id = %s AND sid_hash <> %s', (uid, digest(keep)))
        cur.execute('UPDATE users SET password_hash = %s WHERE id = %s', (pw_hash(password), uid))


def delete_user(uid: int):
    with cursor() as cur:
        cur.execute('DELETE FROM users WHERE id = %s', (uid,))


@router.post('/signup')
async def signup(req: Request):
    try:
        body = await read_json(req)
    except ValueError:
        return reply({'error': '요청 형식이 올바르지 않아요.'}, 400)
    password, password2 = (v if isinstance(v, str) else '' for v in (body.get('password'), body.get('password2')))
    u = {'userid': clean(body.get('userid'), 50), 'name': clean(body.get('name'), 50), 'email': clean(body.get('email'), 255).lower(),
         'nickname': clean(body.get('nickname'), 30), 'password': password}
    for key, shape, message in RULES:
        if not re.fullmatch(shape, u[key]):
            return reply({'error': message}, 400)
    if password != password2:
        return reply({'error': '비밀번호와 비밀번호 확인이 서로 달라요.'}, 400)
    if not await has_valid_mx(u['email']):
        return reply({'error': '유효하지 않은 이메일 주소예요. 실제 사용 가능한 이메일을 입력해 주세요.'}, 400)
    try:
        uid = await run_in_threadpool(insert_user, u)
    except pymysql.Error as e:
        return db_error(e)
    del u['password']
    return logged_in(req, {'id': uid, **u, 'role': 'user', 'photo': ''}, 201)


@router.post('/login')
async def login(req: Request):
    try:
        body = await read_json(req)
    except ValueError:
        return reply({'error': '요청 형식이 올바르지 않아요.'}, 400)
    userid, password = clean(body.get('userid'), 50), body.get('password')
    if not userid or not password or not isinstance(password, str):
        return reply({'error': '아이디와 비밀번호를 입력해 주세요.'}, 400)
    try:
        user = await run_in_threadpool(find_user, userid, password)
    except pymysql.Error as e:
        return db_error(e)
    return logged_in(req, user, 200) if user else reply({'error': '아이디 또는 비밀번호가 올바르지 않아요.'}, 401)


@router.post('/logout')
async def logout(req: Request):
    sid = req.cookies.get(COOKIE)
    if sessions.pop(sid, None):
        try:
            await run_in_threadpool(forget_session, sid)
        except pymysql.Error as e:   # 쿠키를 지우므로 남은 줄은 쓰이지 않고, 때가 되면 지워짐
            print('[session DB error]', e.args[0], flush=True)
    res = reply({'ok': True})
    res.delete_cookie(COOKIE, httponly=True, samesite='lax')
    return res


@router.post('/profile')
async def profile(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': '로그인이 풀렸어요. 다시 로그인해 주세요.'}, 401)
    try:
        body = await read_json(req, PHOTO_MAX + 1000)
    except ValueError:
        return reply({'error': '사진이 너무 크거나 형식이 올바르지 않아요.'}, 400)
    nickname, photo = clean(body.get('nickname', user['nickname']), 31), body.get('photo', user['photo'])   # 31: 30자를 넘으면 자르지 않고 알려 줌
    if wrong := broken('nickname', nickname):
        return reply({'error': wrong}, 400)
    if not isinstance(photo, str) or len(photo) > PHOTO_MAX or (photo and not PHOTO.fullmatch(photo)):
        return reply({'error': '사진 형식이 올바르지 않아요.'}, 400)
    try:
        await run_in_threadpool(save_profile, user['id'], nickname, photo)
    except pymysql.Error as e:
        return db_error(e)
    for other, _ in sessions.values():   # 같은 계정으로 들어와 있는 다른 기기도 새로고침하면 새 이름
        if other['id'] == user['id']:
            other.update(nickname=nickname, photo=photo)
    return reply({'ok': True, 'user': user})


async def confirmed(req: Request):
    """비밀번호를 다시 확인해야 하는 일 → (계정, 보낸 값, None) 또는 (None, None, 오류 응답)"""
    user = get_session(req)
    if not user:
        return None, None, reply({'error': '로그인이 풀렸어요. 다시 로그인해 주세요.'}, 401)
    try:
        body = await read_json(req)
    except ValueError:
        return None, None, reply({'error': '요청 형식이 올바르지 않아요.'}, 400)
    password = body.get('password')
    try:
        ok = isinstance(password, str) and password and await run_in_threadpool(find_user, user['userid'], password)
    except pymysql.Error as e:
        return None, None, db_error(e)
    return (user, body, None) if ok else (None, None, reply({'error': '지금 비밀번호가 올바르지 않아요.'}, 403))


def drop_sessions(uid: int, keep: str | None = None):
    for sid in [s for s, (u, _) in sessions.items() if u['id'] == uid and s != keep]:
        del sessions[sid]


@router.post('/password')
async def password(req: Request):
    user, body, error = await confirmed(req)
    if error:
        return error
    new = body.get('next')
    if wrong := broken('password', new if isinstance(new, str) else ''):
        return reply({'error': wrong}, 400)
    if new != body.get('next2'):
        return reply({'error': '새 비밀번호와 비밀번호 확인이 서로 달라요.'}, 400)
    try:
        await run_in_threadpool(save_password, user['id'], new, req.cookies.get(COOKIE))
    except pymysql.Error as e:
        return db_error(e)
    drop_sessions(user['id'], keep=req.cookies.get(COOKIE))
    return reply({'ok': True})


@router.post('/withdraw')
async def withdraw(req: Request):
    user, _, error = await confirmed(req)
    if error:
        return error
    try:
        await run_in_threadpool(delete_user, user['id'])
    except pymysql.Error as e:
        return db_error(e)
    drop_sessions(user['id'])
    res = reply({'ok': True})
    res.delete_cookie(COOKIE, httponly=True, samesite='lax')
    return res


@router.get('/me')
async def me(req: Request):
    user = get_session(req)
    return reply({'ok': bool(user), 'user': user})
