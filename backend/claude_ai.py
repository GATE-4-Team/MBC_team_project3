"""Claude 부르기: 3번 방 대사 (yeonhwa_ai.py), 로비 안내 AI (guide_ai.py)
  환경 변수:  ANTHROPIC_API_KEY, ANTHROPIC_MODEL (기본 claude-haiku-5-5: 짧은 대사라 가장 싸고 빠른 모델)
  실패·거절·시간 초과면 None → 게임은 대본 대사를 씀. 키는 서버에만 있음 (브라우저로 보내지 않음)
"""
from functools import lru_cache

import anthropic

from .config import env

MODEL = env('ANTHROPIC_MODEL') or 'claude-haiku-5-5'


@lru_cache
def client() -> anthropic.AsyncAnthropic:
    return anthropic.AsyncAnthropic(max_retries=0)   # 키는 SDK 가 환경 변수에서 직접 읽음


def text_of(msg) -> str | None:
    """응답에서 대사 글자만 (생각 블록은 건너뜀). 안전 거절(refusal)이면 None"""
    if not msg or msg.stop_reason == 'refusal':
        return None
    return ''.join(b.text for b in msg.content if b.type == 'text') or None


async def ask_claude(system: str, user: str | list[dict], max_tokens: int = 1024, timeout: float = 8) -> str | None:
    # user: 한마디면 글자, 주고받은 대화면 messages 목록
    # 게임 화면이 "…" 로 기다리므로 정한 시간에 끊고 다시 시도하지 않음 (실패하면 대본 대사가 대신 나옴)
    try:
        return text_of(await client().messages.create(
            model=MODEL,
            max_tokens=max_tokens,              # 대사는 짧지만 생각(thinking) 토큰도 여기서 함께 씀 (후일담 JSON 은 더 크게)
            output_config={'effort': 'low'},    # 한두 문장 대사라 깊이 생각할 필요 없음 → 빠르고 쌈
            system=system,
            messages=[{'role': 'user', 'content': user}] if isinstance(user, str) else user,
            timeout=timeout,
        ))
    except anthropic.AuthenticationError:
        print('[claude] 키가 잘못됨 (401)', flush=True)
    except anthropic.RateLimitError:
        print('[claude] 요청이 너무 많음 (429)', flush=True)
    except Exception as e:   # 키가 비었거나 연결이 안 될 때도 게임은 대본으로 이어 감
        print(f'[claude] {getattr(e, "status_code", type(e).__name__)}', flush=True)
    return None
