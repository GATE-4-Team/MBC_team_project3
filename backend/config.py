"""서버 설정값 (루트 .env 자동 로드. 이미 설정된 환경 변수는 그대로 둠)"""
import os
import ssl
import sys
from pathlib import Path

from dotenv import load_dotenv

for s in (sys.stdout, sys.stderr):   # 윈도 기본 인코딩(cp949)으로는 못 찍는 글자에서 멈추지 않게
    s.reconfigure(encoding='utf-8', errors='replace')

TOP = Path(__file__).resolve().parent.parent
load_dotenv(TOP / '.env', interpolate=False)   # 비밀번호에 ${…} 가 있어도 적힌 그대로
env = os.environ.get

PORT = int(env('PORT') or 3000)
LOBBY = TOP / 'lobby'                                    # 방 게임·스타일·소리·연출 파일이 있는 폴더
REACT = TOP / 'frontend' / 'dist'                        # React 로 만든 로비 화면 (frontend 에서 npm run build)
CHANNELS = {'lobby', 'room-1', 'room-2', 'room-3', 'room-4'}
HISTORY_MAX = 50                                         # 채널별로 기억할 최근 메시지 수
DB = {
    'host': env('DB_HOST') or '127.0.0.1',
    'port': int(env('DB_PORT') or 3306),
    'user': env('DB_USER') or 'root',
    'password': env('DB_PASSWORD') or '',
    'database': env('DB_NAME') or 'auth_db',
}
if DB['host'] not in ('127.0.0.1', 'localhost') and env('DB_SSL') != '0':   # 클라우드 DB(TiDB Cloud 등)는 암호화 연결 필수. 내 컴퓨터 MySQL 은 그대로
    DB['ssl'] = ssl.create_default_context()
BCRYPT_ROUNDS = int(env('BCRYPT_ROUNDS') or 12)
OPENAI_MODEL = env('OPENAI_MODEL') or 'gpt-4o-mini'
OPENAI_BASE = (env('OPENAI_BASE_URL') or 'https://api.openai.com/v1').rstrip('/')
