"""1번 방 AI ZERO:  POST /ai/zero-chat  { systemPrompt, messages[] }  →  { reply }  (OPENAI_API_KEY 가 없거나 실패하면 null)"""
import asyncio

from fastapi import APIRouter, Request

from .config import OPENAI_MODEL, env
from .http_utils import chat_text, items, post_chat, read_json, reply

router = APIRouter(tags=['1번 방'])


@router.post('/ai/zero-chat')
async def zero_chat(req: Request):
    key, text = env('OPENAI_API_KEY'), None
    if key:
        try:
            b = await read_json(req, 8192)
            async with asyncio.timeout(60):
                res = await post_chat({'model': OPENAI_MODEL, 'temperature': 0.75, 'max_tokens': 260,
                                       'messages': [{'role': 'system', 'content': b.get('systemPrompt') or ''}, *items(b.get('messages'))]}, key)
            res.raise_for_status()
            text = chat_text(res).strip() or None
        except Exception as e:   # 무엇이 잘못돼도 게임은 준비된 대답으로 이어 감
            print(f'[zero-ai] {type(e).__name__}', flush=True)
    return reply({'reply': text})
