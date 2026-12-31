"""ESCAPE 로비 + 인증(MySQL) + 실시간 채팅 + 방 AI 서버 (FastAPI)

  실행:  backend/.venv/Scripts/python -m backend.main              → http://localhost:3000
         backend/.venv/Scripts/python -m backend.main --port=5174
  화면:  frontend 에서 npm install, npm run build 로 묶은 것 (README)
  API 설명서:  http://localhost:3000/docs

  ※ 채팅과 접속 중인 로그인을 메모리에 두므로 서버는 한 개만 띄움 (workers 1)
"""
import argparse
import mimetypes
from contextlib import asynccontextmanager

import uvicorn
from fastapi import Depends, FastAPI
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool

from . import admin, auth, chat, game, guide_ai, jhohno_ai, jhohno_argo, saves, scores, yeonhwa_ai, zero_ai
from .config import LOBBY, PORT, REACT
from .db import check_connection
from .outside import Outside

# 윈도는 파일 형식을 레지스트리에서 읽어 .js 가 text/plain 이 되는 컴퓨터가 있음 → 직접 정함
for ext, kind in {'.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
                  '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4'}.items():
    mimetypes.add_type(kind, ext)


@asynccontextmanager
async def lifespan(_: FastAPI):
    await run_in_threadpool(check_connection)
    jhohno_ai.refill(3)   # 2번 방 퀴즈: 첫 문제도 바로 나오게
    yield


class Lobby(StaticFiles):
    def file_response(self, *args, **kwargs):
        res = super().file_response(*args, **kwargs)
        res.headers['Cache-Control'] = 'no-store'   # 고친 화면이 새로 고침만으로 바로 보이게
        return res


app = FastAPI(title='ESCAPE 방탈출 서버', lifespan=lifespan)
app.add_middleware(Outside)
for module in (auth, saves, game, scores, admin, chat, guide_ai, zero_ai, jhohno_ai, jhohno_argo, yeonhwa_ai):
    app.include_router(module.router, dependencies=[Depends(auth.restore)])   # 서버를 다시 켜도 로그인이 이어지게


@app.api_route('/', methods=['GET', 'HEAD'], include_in_schema=False)
@app.api_route('/index.html', methods=['GET', 'HEAD'], include_in_schema=False)
def lobby_page():
    if not (REACT / 'index.html').exists():
        return HTMLResponse('<meta charset="utf-8"><h1>화면을 아직 묶지 않았어요</h1><p>프로젝트 폴더에서 아래 두 줄을 실행한 뒤 새로 고침하세요.</p>'
                            '<pre>npm --prefix frontend install\nnpm --prefix frontend run build</pre>', 503)
    return FileResponse(REACT / 'index.html', headers={'Cache-Control': 'no-store'})


app.mount('/assets', Lobby(directory=REACT / 'assets', check_dir=False))   # 서버를 켠 뒤에 묶어도 바로 보이게
app.mount('/', Lobby(directory=LOBBY, html=True))   # 나머지 주소는 모두 lobby/ 파일 (맨 마지막에)

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=PORT)
    port = parser.parse_args().port
    print(f'ESCAPE FastAPI 서버 → http://localhost:{port}', flush=True)
    # host='': IPv4·IPv6 모두 받음. 채팅처럼 계속 열려 있는 연결이 있어도 1초 뒤엔 꺼짐
    uvicorn.run(app, host='', port=port, access_log=False, log_level='warning', proxy_headers=False, timeout_graceful_shutdown=1)
