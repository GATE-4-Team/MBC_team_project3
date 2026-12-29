import asyncio
from datetime import datetime

from fastapi import APIRouter, Request

from .admin import KST   # ZoneInfo('Asia/Seoul') 는 윈도우에 시간대 정보가 없어 오류가 남
from .auth import get_session
from .config import OPENAI_MODEL, env
from .http_utils import chat_text, items, post_chat, read_json, reply

router = APIRouter(tags=['1번 방'])

DAILY_ZERO_LIMIT = 100
_ZERO_USAGE: dict[tuple[str, str], int] = {}
_ZERO_LOCK = asyncio.Lock()


def _kst_date_key() -> str:
    return datetime.now(KST).strftime('%Y-%m-%d')


def _get_account_key(req: Request) -> str | None:
    user = get_session(req)
    return f"user:{user['id']}" if user else None


@router.post('/ai/zero-chat')
async def zero_chat(req: Request):
    account_key = _get_account_key(req)
    if not account_key:
        return reply({'ok': False, 'error': 'LOGIN_REQUIRED', 'reply': '로그인 후 이용해 주세요.'}, 401)

    date_key = _kst_date_key()
    usage_key = (account_key, date_key)

    async with _ZERO_LOCK:
        used = _ZERO_USAGE.get(usage_key, 0)
        if used >= DAILY_ZERO_LIMIT:
            return reply({
                'ok': False,
                'limitReached': True,
                'used': used,
                'remaining': 0,
                'reply': f'오늘 AI [ZERO] 질문 한도({DAILY_ZERO_LIMIT}/{DAILY_ZERO_LIMIT}회)를 모두 사용했습니다.',
            }, 429)

    key, text = env('OPENAI_API_KEY'), None
    if key:
        try:
            b = await read_json(req, 8192)
            async with asyncio.timeout(60):
                res = await post_chat({
                    'model': OPENAI_MODEL,
                    'temperature': 0.75,
                    'max_tokens': 260,
                    'messages': [{'role': 'system', 'content': b.get('systemPrompt') or ''}, *items(b.get('messages'))],
                }, key)
            res.raise_for_status()
            text = chat_text(res).strip() or None
        except Exception as e:
            print(f'[zero-ai] {type(e).__name__}', flush=True)

    async with _ZERO_LOCK:
        next_used = _ZERO_USAGE.get(usage_key, 0) + 1
        _ZERO_USAGE[usage_key] = next_used

    return reply({
        'ok': True,
        'reply': text,
        'used': next_used,
        'remaining': max(0, DAILY_ZERO_LIMIT - next_used),
    })