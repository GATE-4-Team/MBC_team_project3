"""방 중간 저장 (로그인한 계정만, MySQL auth_db.game_saves — 계정·방마다 한 칸)
  GET    /api/save          내 저장 전부   → { ok, saves: { "3": data, ... } }
  POST   /api/save          { room, data } 저장(덮어씀)
  DELETE /api/save?room=3   지움 (탈출·실패로 판이 끝났을 때)
data 는 로비가 만든 판 정보(쓴 시간·힌트·게임 상태)를 JSON 그대로 둠. 서버는 크기만 봄
"""
import json
from functools import lru_cache

import pymysql
from fastapi import APIRouter, Request
from starlette.concurrency import run_in_threadpool

from .auth import get_session
from .db import cursor
from .http_utils import read_json, reply

router = APIRouter(prefix='/api/save', tags=['중간 저장'])

MAX_CHARS = 60000   # 3번 방 한 판 저장은 수 KB


@lru_cache   # 처음 쓸 때 한 번만 (실패하면 다음에 다시). schema.sql 과 같은 정의
def make_table():
    with cursor() as cur:
        cur.execute('''CREATE TABLE IF NOT EXISTS game_saves (
            user_id BIGINT UNSIGNED NOT NULL, room TINYINT UNSIGNED NOT NULL, data MEDIUMTEXT NOT NULL,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, room), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')


def query(sql: str, args: tuple) -> list:
    make_table()
    with cursor() as cur:
        cur.execute(sql, args)
        return list(cur.fetchall())


def room_of(value) -> int:
    return int(value) if str(value) in ('1', '2', '3', '4') else 0


async def run(req: Request, sql: str, *args):
    """로그인한 계정의 저장만 다룸 → (결과 줄들, None) 또는 (None, 오류 응답)"""
    user = get_session(req)
    if not user:
        return None, reply({'error': '로그인한 계정만 중간 저장을 할 수 있어요.'}, 401)
    try:
        return await run_in_threadpool(query, sql, (user['id'], *args)), None
    except pymysql.Error as e:
        print('[save DB error]', e.args[0], flush=True)
        return None, reply({'error': '데이터베이스에 연결할 수 없어 저장하지 못했어요.'}, 503)


@router.get('')
async def list_saves(req: Request):
    rows, error = await run(req, 'SELECT room, data FROM game_saves WHERE user_id = %s')
    if error:
        return error
    saves = {}
    for r in rows:
        try:
            saves[r['room']] = json.loads(r['data'])
        except ValueError:   # 깨진 칸은 없는 셈
            pass
    return reply({'ok': True, 'saves': saves})


@router.post('')
async def put_save(req: Request):
    if not get_session(req):
        return (await run(req, ''))[1]
    try:
        body = await read_json(req, MAX_CHARS)
    except ValueError:
        return reply({'error': '저장할 내용이 너무 크거나 형식이 틀렸어요.'}, 400)
    room, data = room_of(body.get('room')), body.get('data')
    if not room or not isinstance(data, (dict, list)):
        return reply({'error': 'invalid'}, 400)
    _, error = await run(req, 'INSERT INTO game_saves (user_id, room, data) VALUES (%s, %s, %s) ON DUPLICATE KEY UPDATE data = VALUES(data)', room, json.dumps(data))
    return error or reply({'ok': True})


@router.delete('')
async def drop_save(req: Request, room: str = ''):
    if get_session(req) and not room_of(room):
        return reply({'error': 'invalid'}, 400)
    _, error = await run(req, 'DELETE FROM game_saves WHERE user_id = %s AND room = %s', room_of(room))
    return error or reply({'ok': True})
