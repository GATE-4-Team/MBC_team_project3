"""관리자 화면 (로비 위쪽 [관리자], users.role 이 'admin' 인 계정만. 볼 때마다 DB 에서 다시 확인)
  GET  /api/admin/overview             한눈에: 회원·오늘 접속·지금 하는 사람·방별 기록·웹에서 바로 하기 상태
  GET  /api/admin/users?q=&page=       회원 (이메일·실명은 보내지 않음)
  GET  /api/admin/logins?user=&page=   로그인 기록
  GET  /api/admin/plays?user=&page=    플레이 기록
  POST /api/play { room, run, seconds, result?, score? }   로비가 1·3·4번 방의 플레이를 알림 (로그인한 사람만. 2번 방은 게임이 game.py 로 알림)
관리자로 만들기:  backend/.venv/Scripts/python -m backend.admin 아이디        (되돌리기: 뒤에 --remove)
"""
import re
import sys
from datetime import datetime, timedelta, timezone

import pymysql
from fastapi import APIRouter, Request
from starlette.concurrency import run_in_threadpool

from . import game
from .auth import get_session
from .db import cursor
from .http_utils import limiter, read_json, reply
from .logs import log_play, make_tables

router = APIRouter(tags=['관리자'])

PAGE = 50
KST = timezone(timedelta(hours=9))
NOW_PLAYING = 'p.result = \'playing\' AND p.last_at > NOW() - INTERVAL 150 SECOND'   # 하는 동안 1분마다 알려 옴
often = limiter(60, 40)


def rows(sql: str, args: tuple = ()) -> list[dict]:
    make_tables()
    with cursor() as cur:
        cur.execute(sql, args)
        return [{k: int(v) if k.endswith(('_at', '_n', '_sec')) and v is not None else v for k, v in r.items()} for r in cur.fetchall()]   # SUM·UNIX_TIMESTAMP 는 Decimal 로 옴


def is_admin(uid: int) -> bool:
    with cursor() as cur:
        cur.execute("SELECT 1 FROM users WHERE id = %s AND role = 'admin'", (uid,))
        return bool(cur.fetchone())


async def only_admin(req: Request, make):
    """관리자만 make() 의 결과를 받음"""
    user = get_session(req)
    if not user:
        return reply({'error': '먼저 로그인해 주세요.'}, 401)
    try:
        if not await run_in_threadpool(is_admin, user['id']):
            return reply({'error': '관리자만 볼 수 있어요.'}, 403)
        return reply(await run_in_threadpool(make))
    except pymysql.Error as e:
        print('[admin DB error]', e.args[0], flush=True)
        return reply({'error': '데이터베이스에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.'}, 503)


def make_overview() -> dict:
    today = datetime.now(KST).replace(hour=0, minute=0, second=0, microsecond=0).timestamp()
    total = rows('''SELECT (SELECT COUNT(*) FROM users) users_n, (SELECT COUNT(*) FROM users WHERE created_at >= FROM_UNIXTIME(%s)) new_n,
        (SELECT COUNT(DISTINCT user_id) FROM login_logs WHERE created_at >= FROM_UNIXTIME(%s)) logins_n,
        (SELECT COUNT(DISTINCT user_id) FROM play_logs WHERE last_at >= FROM_UNIXTIME(%s)) players_n''', (today, today, today))[0]
    playing = rows(f'''SELECT u.nickname, p.room, p.source, p.place, p.seconds FROM play_logs p JOIN users u ON u.id = p.user_id WHERE {NOW_PLAYING} ORDER BY p.started_at''')
    rooms = rows('''SELECT room, COUNT(*) plays_n, COUNT(DISTINCT user_id) people_n, SUM(result = 'clear') clears_n, SUM(seconds) total_sec, MAX(score) best FROM play_logs GROUP BY room ORDER BY room''')
    names = {r['id']: r['nickname'] for r in rows('SELECT id, nickname FROM users WHERE id IN (%s)' % ', '.join(['%s'] * len(who)), tuple(who))} if (who := [*game.line, *([game.seat['uid']] if game.seat else [])]) else {}
    return {**total, 'playing': playing, 'rooms': rooms,
            'stream': {'state': game.look(0)['state'], 'player': names.get(game.seat.get('uid'), ''), 'waiting': [names.get(u, '?') for u in game.line]}}


def make_users(q: str, page: int) -> dict:
    like = '%' + re.sub(r'([\\%_])', r'\\\1', q) + '%'
    return {'rows': rows('''SELECT u.id, u.userid, u.nickname, u.role, UNIX_TIMESTAMP(u.created_at) created_at,
        (SELECT UNIX_TIMESTAMP(MAX(created_at)) FROM login_logs l WHERE l.user_id = u.id) login_at, (SELECT COUNT(*) FROM login_logs l WHERE l.user_id = u.id) logins_n,
        (SELECT COALESCE(SUM(seconds), 0) FROM play_logs p WHERE p.user_id = u.id) play_sec
        FROM users u WHERE u.userid LIKE %s OR u.nickname LIKE %s ORDER BY u.id DESC LIMIT %s OFFSET %s''', (like, like, PAGE, page * PAGE)), 'size': PAGE}


def make_logins(uid: int, page: int) -> dict:
    return {'rows': rows('''SELECT l.id, u.nickname, u.userid, l.kind, l.device, UNIX_TIMESTAMP(l.created_at) created_at FROM login_logs l JOIN users u ON u.id = l.user_id
        WHERE %s IN (0, l.user_id) ORDER BY l.id DESC LIMIT %s OFFSET %s''', (uid, PAGE, page * PAGE)), 'size': PAGE}


def make_plays(uid: int, page: int) -> dict:
    return {'rows': rows(f'''SELECT p.id, u.nickname, u.userid, p.room, p.source, p.place, p.seconds, p.score, IF(p.result = 'playing', IF({NOW_PLAYING}, 'playing', 'left'), p.result) result,
        UNIX_TIMESTAMP(p.started_at) started_at, UNIX_TIMESTAMP(p.last_at) last_at FROM play_logs p JOIN users u ON u.id = p.user_id
        WHERE %s IN (0, p.user_id) ORDER BY p.last_at DESC, p.id DESC LIMIT %s OFFSET %s''', (uid, PAGE, page * PAGE)), 'size': PAGE}


@router.get('/api/admin/overview')
async def overview(req: Request):
    return await only_admin(req, make_overview)


@router.get('/api/admin/users')
async def users(req: Request, q: str = '', page: int = 0):
    return await only_admin(req, lambda: make_users(q.strip()[:50], min(max(page, 0), 10000)))


@router.get('/api/admin/logins')
async def logins(req: Request, user: int = 0, page: int = 0):
    return await only_admin(req, lambda: make_logins(max(user, 0), min(max(page, 0), 10000)))


@router.get('/api/admin/plays')
async def plays(req: Request, user: int = 0, page: int = 0):
    return await only_admin(req, lambda: make_plays(max(user, 0), min(max(page, 0), 10000)))


def check_play(b: dict) -> dict | None:
    room, run, seconds, result, score = b.get('room'), b.get('run'), b.get('seconds'), b.get('result', 'playing'), b.get('score')
    if type(room) is not int or room not in (1, 3, 4) or not isinstance(run, str) or not re.fullmatch(r'[\w-]{1,40}', run) or type(seconds) is not int or not 0 <= seconds <= 1_000_000:
        return None
    if result not in ('playing', 'clear', 'fail') or not (score is None or type(score) is int and 0 <= score <= 10000):
        return None
    return {'room': room, 'run': run, 'seconds': seconds, 'result': result, 'score': score}


@router.post('/api/play')
async def play(req: Request):
    user = get_session(req)
    if not user:
        return reply({'error': '먼저 로그인해 주세요.'}, 401)
    if often(str(user['id'])):
        return reply({'error': '잠시 후 다시 시도해 주세요.'}, 429)
    try:
        p = check_play(await read_json(req))
    except ValueError:
        p = None
    if not p:
        return reply({'error': 'invalid'}, 400)
    await run_in_threadpool(lambda: log_play(user['id'], source='lobby', **p))
    return reply({'ok': True})


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('쓰는 법: python -m backend.admin 아이디 [--remove]')
    with cursor() as c:
        role = 'user' if '--remove' in sys.argv else 'admin'
        c.execute('SELECT 1 FROM users WHERE userid = %s', (sys.argv[1],))
        if not c.fetchone():
            sys.exit('그런 아이디가 없어요. 로비에서 회원가입을 먼저 해 주세요.')
        c.execute('UPDATE users SET role = %s WHERE userid = %s', (role, sys.argv[1]))
    print(f'{sys.argv[1]} → {"관리자" if role == "admin" else "일반 회원"}. 로비에 다시 로그인하면 바뀌어요.')
