"""로그인·플레이 기록 남기기 (보는 쪽은 admin.py). 기록이 안 돼도 로그인·게임은 막지 않음. IP 주소는 남기지 않음
DB: login_logs (로그인할 때마다 한 줄), play_logs (한 판에 한 줄: 하는 동안 시간·위치를 고쳐 씀)
"""
from functools import lru_cache

import pymysql
from starlette.background import BackgroundTask

from .db import cursor


@lru_cache   # 처음 쓸 때 한 번만 (실패하면 다음에 다시). schema.sql 과 같은 정의
def make_tables():
    with cursor() as cur:
        cur.execute('''CREATE TABLE IF NOT EXISTS login_logs (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, kind VARCHAR(10) NOT NULL, device VARCHAR(10) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX (created_at),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')
        cur.execute('''CREATE TABLE IF NOT EXISTS play_logs (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, room TINYINT UNSIGNED NOT NULL, run_id VARCHAR(40) NOT NULL,
            source VARCHAR(10) NOT NULL, place VARCHAR(40) NOT NULL DEFAULT '', seconds INT NOT NULL DEFAULT 0, result VARCHAR(10) NOT NULL DEFAULT 'playing', score INT DEFAULT NULL,
            started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, last_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY (user_id, room, run_id), INDEX (last_at),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)''')


def safe(what: str, sql: str, args: tuple):
    try:
        make_tables()
        with cursor() as cur:
            cur.execute(sql, args)
    except pymysql.Error as e:
        print(f'[{what} log DB error]', e.args[0], flush=True)


def log_login(uid: int, kind: str, agent: str = '') -> BackgroundTask:
    """답을 보낸 뒤에 적음 (로그인이 느려지지 않게). kind: signup 가입 / login 로그인 / game 게임 연결"""
    device = ('app' if 'Android' in agent else 'game') if kind == 'game' else 'phone' if 'Mobi' in agent else 'pc'
    return BackgroundTask(safe, 'login', 'INSERT INTO login_logs (user_id, kind, device) VALUES (%s, %s, %s)', (uid, kind, device))


def log_play(uid: int, room: int, run: str, source: str, seconds: int, place: str = '', result: str = 'playing', score: int | None = None):
    """같은 판(run)은 한 줄. 끝난 판의 결과는 뒤늦게 온 '하는 중'으로 바뀌지 않음"""
    safe('play', '''INSERT INTO play_logs (user_id, room, run_id, source, seconds, place, result, score) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE seconds = GREATEST(seconds, VALUES(seconds)), place = VALUES(place), score = COALESCE(VALUES(score), score),
        result = IF(result = 'playing', VALUES(result), result), last_at = CURRENT_TIMESTAMP''', (uid, room, run, source, seconds, place, result, score))


def log_clear(uid: int, room: int, score: int):
    """컴퓨터용 게임이 점수를 보냄 → 마지막으로 하던 판에 적음"""
    safe('play', "UPDATE play_logs SET result = 'clear', score = %s WHERE user_id = %s AND room = %s ORDER BY last_at DESC LIMIT 1", (score, uid, room))
