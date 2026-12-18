"""공통 도우미: 입력 정리, JSON 읽기/응답, 요청 수 제한, 바깥 AI 부르기"""
import json
import re
import time
from functools import lru_cache

import httpx2
from fastapi import Request, Response

from .config import OPENAI_BASE

CTRL = re.compile(r'[\x00-\x1f\x7f]')


def clean(value, limit: int) -> str:
    s = '' if value is None else str(value)
    s = s.encode('utf-8', 'replace').decode()   # 반쪽만 온 이모지가 채팅·DB 에서 오류를 내지 않게
    return CTRL.sub(' ', s).strip()[:limit]


def items(value) -> list:
    """브라우저가 보낸 값이 목록이 아니면 빈 목록"""
    return value if isinstance(value, list) else []


def pick(table: dict, key):
    """브라우저가 보낸 값으로 표에서 찾기 (글자가 아니면 없는 셈)"""
    return table.get(key) if isinstance(key, str) else None


async def read_json(req: Request, limit: int = 4096) -> dict:
    """limit: 받을 최대 글자 수. 너무 크거나 JSON 이 아니면 ValueError"""
    raw = b''
    async for part in req.stream():
        raw += part
        if len(raw) > limit * 4:
            raise ValueError('too large')
    text = raw.decode()
    if len(text) > limit:
        raise ValueError('too large')
    data = json.loads(text or '{}')
    return data if isinstance(data, dict) else {}


def reply(obj, status: int = 200) -> Response:
    return Response(json.dumps(obj), status, media_type='application/json')


def limiter(window: float, most: int):
    """window 초에 most 번까지. 넘으면 True 를 돌려주는 함수를 만듦"""
    seen: dict[str, list[float]] = {}

    def limited(key: str) -> bool:
        now = time.monotonic()
        seen[key] = [t for t in seen.get(key, []) if now - t < window] + [now]
        if len(seen) > 500:   # 오래 켜 둬도 기록이 쌓이지 않게
            for k in [k for k, v in seen.items() if now - v[-1] > window]:
                del seen[k]
        return len(seen[key]) > most
    return limited


@lru_cache
def web() -> httpx2.AsyncClient:
    return httpx2.AsyncClient(timeout=None)   # 시간 제한은 부르는 쪽의 asyncio.timeout 으로


async def post_chat(body: dict, key: str, base: str = OPENAI_BASE) -> httpx2.Response:
    """OpenAI 형식 대화 API"""
    return await web().post(f'{base}/chat/completions', json=body, headers={'Authorization': f'Bearer {key}'})


def chat_text(res: httpx2.Response) -> str:
    return res.json()['choices'][0]['message']['content'] or ''
