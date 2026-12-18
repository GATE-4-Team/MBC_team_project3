"""MySQL 연결"""
from contextlib import contextmanager

import pymysql

from .config import DB


@contextmanager
def cursor():
    # shortcut: 요청마다 새로 연결, 접속이 많아져 느려지면 커넥션 풀로
    conn = pymysql.connect(**DB, charset='utf8mb4', autocommit=True, connect_timeout=5, cursorclass=pymysql.cursors.DictCursor)
    try:
        with conn.cursor() as cur:
            yield cur
    finally:
        conn.close()


def check_connection():
    try:
        with cursor() as cur:
            cur.execute('SELECT 1')
        print(f"MySQL 연결 완료 → {DB['user']}@{DB['host']}:{DB['port']}/{DB['database']}", flush=True)
    except pymysql.Error as e:
        print(f'[경고] MySQL 연결 실패 ({e.args[0]}) — .env 설정과 MySQL 서버 실행 여부를 확인해 주세요.', flush=True)
