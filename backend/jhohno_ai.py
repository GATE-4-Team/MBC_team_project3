"""2번 방 「조오노」 — 아침 식탁 가족(아빠·엄마·누나)의 '직접 말하기' 대답과 큐브 맵 퀴즈를 AI 로 만들기
  POST /ai/jhohno-family  { npc:'dad'|'mom'|'sister', said, recent[] }  →  { line }   (null 이면 게임이 대사 파일의 fallback 대사를 씀)
  POST /ai/jhohno-quiz    { lv:0~3, seen[] }  →  { quiz: { kind:'choice'|'short', q, choices[4], answer, accept[] } }
                          (null 이면 게임 안의 문제 묶음에서 냄. 난이도는 플레이어에게 알려 주지 않음)
  환경 변수: OPENAI_API_KEY (가족 대화), GEMINI_API_KEY (퀴즈. 없으면 OpenAI), JHOHNO_GEMINI_MODELS, JHOHNO_QUIZ_MODEL, JHOHNO_QUIZ_VERIFY
  로그인한 사람만 쓸 수 있음 (game.py 의 ai_user). 키는 서버에만 있음. 게임(.exe)에는 절대 넣지 않음
"""
import asyncio
import json
import random
import re
import time

from fastapi import APIRouter, Request

from .config import OPENAI_BASE, OPENAI_MODEL, env
from .game import ai_user
from .http_utils import chat_text, clean, items, limiter, pick, post_chat, read_json, reply
from .jhohno_prompts import BANNED, CHECK_SYS, LV, NAME, QKINDS, QTOPICS, QUIZ_SYS, RULES, WHO

router = APIRouter(tags=['2번 방'])
limited = limiter(60, 30)      # 한 사람당 1분에 30번 (비용 보호)
over_day = limiter(86400, 300)   # 한 사람당 하루 300번


async def refuse(req: Request) -> int:
    """0 = 써도 됨, 401 = 로그인 안 함, 429 = 너무 많이 씀 (jhohno_argo.py 도 씀)"""
    who = await ai_user(req)
    if not who:
        return 401
    return 429 if limited(who) or over_day(who) else 0


def log(text: str):
    print(f'[jhohno-ai] {text}', flush=True)


# ---------- 가족 대화 ----------
def tidy(text, most: int = 80) -> str | None:
    line = re.sub(r'^(아빠|엄마|누나|나|너|동생|아들)\s*[:：]\s*', '', clean(text, 200))
    line = re.sub(r'''^["'“”‘’]+|["'“”‘’]+$''', '', line).strip()
    if not line or BANNED.search(line):   # 아무도 생일을 기억하지 못해야 함
        return None
    return f'{line[:most - 1]}…' if len(line) > most else line


async def ask(b: dict) -> str | None:
    npc, said = b.get('npc'), clean(b.get('said'), 120)
    if not pick(WHO, npc) or not said:
        return None
    recent = '\n'.join(filter(None, (clean(s, 160) for s in items(b.get('recent'))[-6:])))
    user = f"[최근 대화]\n{recent or '(없음)'}\n[아이가 방금 {NAME[npc]}에게 한 말] {said}"
    try:
        async with asyncio.timeout(8):
            res = await post_chat({'model': OPENAI_MODEL, 'messages': [{'role': 'system', 'content': f'{WHO[npc]}\n{RULES}'}, {'role': 'user', 'content': user}],
                                   'max_completion_tokens': 300}, env('OPENAI_API_KEY'))
        if not res.is_success:
            log(f'OpenAI {res.status_code}')
            return None
        return tidy(chat_text(res))
    except Exception as e:
        log(type(e).__name__)
        return None


@router.post('/ai/jhohno-family')
async def family(req: Request):
    if not env('OPENAI_API_KEY'):
        return reply({'line': None})
    if no := await refuse(req):
        return reply({'line': None}, no)
    try:
        return reply({'line': await ask(await read_json(req))})
    except ValueError:
        return reply({'line': None})


# ---------- 큐브 맵 퀴즈 ----------
def quiz_ok(z) -> dict | None:
    if not isinstance(z, dict) or z.get('kind') not in ('choice', 'short'):
        return None
    kind, q, answer, choices = z['kind'], clean(z.get('q'), 90), clean(z.get('answer'), 20), []
    if not q or not answer or BANNED.search(q) or BANNED.search(answer):
        return None
    if kind == 'choice':
        choices = list(filter(None, (re.sub(r'^[1-4]\s*[.)]\s*', '', clean(c, 30)) for c in items(z.get('choices')))))
        if len(choices) != 4 or answer not in ('1', '2', '3', '4') or any(BANNED.search(c) for c in choices):
            return None
    accept = list(filter(None, (clean(c, 20) for c in items(z.get('accept')))))[:6]
    return {'kind': kind, 'q': q, 'choices': choices, 'answer': answer, 'accept': accept}


def providers() -> list[dict]:
    """GEMINI_API_KEY 가 있으면 Gemini(무료 등급은 모델마다 하루 20번이라 여러 모델을 차례로), 없으면 OpenAI"""
    if key := env('GEMINI_API_KEY'):
        models = (env('JHOHNO_GEMINI_MODELS') or 'gemini-4-hydrogen,gemini-3.8-flash,gemini-3.6-flash').split(',')
        return [{'name': f'Gemini({m.strip()})', 'base': 'https://generativelanguage.googleapis.com/v1beta/openai', 'key': key, 'model': m.strip(),
                 'spare': 2000, 'extra': {'reasoning_effort': 'low'}} for m in models if m.strip()]   # Gemini 는 생각을 끌 수 없어 여유 토큰
    if key := env('OPENAI_API_KEY'):
        return [{'name': 'OpenAI', 'base': OPENAI_BASE, 'key': key, 'model': env('JHOHNO_QUIZ_MODEL') or OPENAI_MODEL,
                 'spare': 0, 'extra': {'response_format': {'type': 'json_object'}}}]
    return []


skip_until: dict[str, float] = {}   # 하루 한도를 다 쓴 모델은 다시 열릴 때까지 건너뜀


async def chat_json(p: dict, system: str, user: str, max_tokens: int):
    if skip_until.get(p['model'], 0) > time.time():
        return None
    res = await post_chat({'model': p['model'], 'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': user}],
                           'max_completion_tokens': max_tokens + p['spare'], **p['extra']}, p['key'], p['base'])
    if not res.is_success:
        rest = ''
        if res.status_code == 429:
            m = re.search(r'retry in (?:(\d+)h)?(?:(\d+)m)?', res.text)
            minutes = int(m[1] or 0) * 60 + (int(m[2] or 0) or 1) if m else 1
            skip_until[p['model']] = time.time() + minutes * 60
            rest = f' ({minutes}분 쉼)'
        log(f"{p['name']} {res.status_code}{rest}")
        return None
    raw = chat_text(res)
    m = re.search(r'\{[\s\S]*\}', raw)
    try:
        return json.loads(m[0] if m else raw)
    except ValueError:
        log(f"{p['name']} JSON 아님")
        return None


async def make_quiz(lv: int, seen: list) -> dict | None:
    seen = list(filter(None, (clean(s, 90) for s in seen[-12:])))
    kind_name, kind = random.choice(QKINDS)
    topic = f' (주제: {random.choice(QTOPICS)})' if kind == 'choice' and '상식' in kind_name else ''
    past = '\n'.join(seen) or '(없음)'
    user = f'난이도: {LV[lv]}\n종류: {kind_name}{topic} → kind 는 "{kind}"\n이미 낸 문제(겹치지 않게):\n{past}\n새 문제 하나를 JSON으로.'
    for p in providers():
        try:
            async with asyncio.timeout(20):
                quiz = quiz_ok(await chat_json(p, QUIZ_SYS, user, 600))
                if not quiz:
                    continue
                # 한 번 더 검사(사실이 맞고 답이 하나뿐인지)는 무료 한도를 아끼려고 기본으로 끔. 검수 호출이 실패하면 그냥 씀
                checked = None
                if env('JHOHNO_QUIZ_VERIFY') == '1':
                    shown = f"{quiz['q']}\n정답: {quiz['answer']}"
                    if quiz['kind'] == 'choice':
                        shown = f"{quiz['q']}\n보기: {' / '.join(f'{i}. {c}' for i, c in enumerate(quiz['choices'], 1))}\n정답 번호: {quiz['answer']}"
                    checked = await chat_json(p, CHECK_SYS, shown, 100)
            if checked is None or (isinstance(checked, dict) and checked.get('ok') is True):
                log(f"{p['name']}: {quiz['q']} → {quiz['answer']}")
                return quiz
            log(f"{p['name']} 검수 탈락: {quiz['q']} → {quiz['answer']}")
            return None
        except Exception as e:
            log(f"{p['name']} {type(e).__name__}")
    return None


# 미리 만들어 두기: 난이도마다 1문제씩 쌓아 두고 바로 줌 (AI 가 문제를 내는 데 오래 걸려서)
stock: list[dict | None] = [None] * 4
recent: list[str] = []
filling: asyncio.Task | None = None


async def fill(first: float):
    """한 번에 하나씩 천천히 (무료 등급은 분당 요청 수가 적음). first: 처음에 쉬는 시간(초)"""
    await asyncio.sleep(first)
    for _ in range(16):
        if None not in stock:
            return
        lv = stock.index(None)
        quiz = stock[lv] = await make_quiz(lv, recent)
        await asyncio.sleep(4 if quiz else 20)


def refill(first: float = 0):
    global filling
    if providers() and (not filling or filling.done()):
        filling = asyncio.create_task(fill(first))


async def take_quiz(b: dict) -> dict | None:
    try:
        lv = max(0, min(3, int(b.get('lv') or 0)))
    except (TypeError, ValueError, OverflowError):
        lv = 0
    seen = items(b.get('seen'))
    quiz, stock[lv] = stock[lv], None
    if not quiz or quiz['q'] in [clean(s, 90) for s in seen]:
        quiz = await make_quiz(lv, seen)
    if quiz:
        recent.append(quiz['q'])
        del recent[:-30]
    refill()
    return quiz


@router.post('/ai/jhohno-quiz')
async def quiz(req: Request):
    if not providers():
        return reply({'quiz': None})   # 키 없음 → 게임 안 문제
    if no := await refuse(req):
        return reply({'quiz': None}, no)
    try:
        return reply({'quiz': await take_quiz(await read_json(req))})
    except ValueError:
        return reply({'quiz': None})
