"""회원가입 / 로그인 / 세션 API (MySQL auth_db.users + bcrypt)
  POST /api/auth/signup  { userid, name, email, nickname, password, password2 }
  POST /api/auth/login   { userid, password }
  POST /api/auth/logout
  GET  /api/auth/me
"""
import re
import secrets
import time

import bcrypt
import dns.asyncresolver
import dns.exception
import pymysql
from fastapi import APIRouter, Request, Response
from starlette.concurrency import run_in_threadpool

from .config import BCRYPT_ROUNDS
from .db import cursor
from .http_utils import clean, read_json, reply

router = APIRouter(prefix='/api/auth', tags=['로그인'])

COOKIE = 'esc_sid'
SESSION_TTL = 7 * 24 * 60 * 60                  # 7일(초)
sessions: dict[str, tuple[dict, float]] = {}    # sid → (user, 끝나는 시각). shortcut: 메모리에만 있어 서버를 다시 켜면 로그아웃됨, 서버를 여러 개 띄우게 되면 DB 로

RULES = [   # (칸, 맞아야 하는 모양, 틀렸을 때 안내)
    ('userid', r'[a-zA-Z0-9]{6,50}', '아이디는 영문과 숫자만 사용하여 6~50자로 입력해 주세요.'),
    ('name', r'[가-힣a-zA-Z0-9 ]{1,50}', '이름은 한글, 영문, 숫자만 입력해 주세요.'),
    ('email', r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', '올바른 이메일 형식(영문·숫자)으로 입력해 주세요.'),
    ('nickname', r'[가-힣a-zA-Z0-9]{1,30}', '닉네임은 한글, 영문, 숫자만 사용하여 1~30자로 입력해 주세요.'),
    ('password', r'[a-zA-Z0-9]{10,100}', '비밀번호는 영문과 숫자만 사용하여 10자 이상 입력해 주세요.'),
]


async def has_valid_mx(email: str) -> bool:
    try:
        records = await dns.asyncresolver.resolve(email.split('@')[1], 'MX', lifetime=3)
        return any(r.exchange.to_text() != '.' for r in records)
    except (dns.exception.DNSException, OSError, UnicodeError):
        return False


def pw_bytes(password: str) -> bytes:
    return password.encode('utf-8', 'replace')[:72]   # bcrypt 는 72바이트까지만 씀. 예전 Node 서버도 잘라서 썼으므로 똑같이


def logged_in(user: dict, status: int) -> Response:
    sid = secrets.token_hex(32)
    sessions[sid] = (user, time.time() + SESSION_TTL)
    res = reply({'ok': True, 'user': user}, status)
    res.set_cookie(COOKIE, sid, max_age=SESSION_TTL, httponly=True, samesite='lax')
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


def insert_user(u: dict) -> int:
    hashed = bcrypt.hashpw(pw_bytes(u['password']), bcrypt.gensalt(BCRYPT_ROUNDS)).decode()
    with cursor() as cur:
        cur.execute('INSERT INTO users (userid, password_hash, name, email, nickname) VALUES (%s, %s, %s, %s, %s)',
                    (u['userid'], hashed, u['name'], u['email'], u['nickname']))
        return cur.lastrowid


def find_user(userid: str, password: str) -> dict | None:
    with cursor() as cur:
        cur.execute('SELECT id, userid, password_hash, name, email, nickname FROM users WHERE userid = %s LIMIT 1', (userid,))
        row = cur.fetchone()
    if not row or not bcrypt.checkpw(pw_bytes(password), row.pop('password_hash').encode()):
        return None
    return row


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
    return logged_in({'id': uid, **u}, 201)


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
    return logged_in(user, 200) if user else reply({'error': '아이디 또는 비밀번호가 올바르지 않아요.'}, 401)


@router.post('/logout')
async def logout(req: Request):
    sessions.pop(req.cookies.get(COOKIE), None)
    res = reply({'ok': True})
    res.delete_cookie(COOKIE, httponly=True, samesite='lax')
    return res


@router.get('/me')
async def me(req: Request):
    user = get_session(req)
    return reply({'ok': bool(user), 'user': user})
