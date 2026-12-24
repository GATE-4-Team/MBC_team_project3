"""2번 방 「조오노」 — 강아지 아르고와의 자유 대화 · 마이크 받아쓰기 · 아르고 목소리 · 모험 일기
  POST /ai/jhohno-argo   { said, map:'tiny'|'cube'|'school'|'prison', objective, helpN:0~2, recent[] }  →  { line, hint:0~3 }   (line 이 null 이면 게임이 못 들은 척함)
  POST /ai/jhohno-stt    { wav: 16kHz 모노 wav 의 base64 }  →  { text }
  POST /ai/jhohno-tts    { text }    →  { wav: base64 | null }   (null 이면 게임이 미리 만든 짧은 반응 소리를 냄)
                         아르고가 방금 한 대답만 읽음 → 아무 글이나 읽어 주는 창구는 없음 (무료 한도·악용 막기)
  POST /ai/jhohno-diary  { record }  →  { diary }   (null 이면 게임 안의 일기)
  환경 변수: GEMINI_API_KEY (대화·받아쓰기·목소리), OPENAI_API_KEY (Gemini 가 안 될 때 대화·일기만)
             JHOHNO_ARGO_MODELS, JHOHNO_ARGO_VOICE (기본 Puck)
             JHOHNO_VOICE_URL (집 컴퓨터 목소리 서버 주소. 비우면 안 씀, 예: http://127.0.0.1:5175/tts)
"""
import asyncio
import re
import time
from collections import OrderedDict

from fastapi import APIRouter, Request

from .config import OPENAI_BASE, OPENAI_MODEL, env
from .http_utils import clean, items, pick, read_json, reply, web
from .jhohno_ai import chat_json, log, refuse, tidy
from .jhohno_prompts import ARGO_BANNED, ARGO_MAPS, ARGO_SYS, DIARY_SYS

router = APIRouter(tags=['2번 방'])

GEMINI = 'https://generativelanguage.googleapis.com/v1beta'
STT_MODELS = ('gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite')
TTS_MODELS = ('gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts')   # 무료는 모델마다 하루 약 10번
DIARY_FIRST = 'gemini-3.6-flash'                                     # 일기는 조금 더 좋은 모델 먼저
MAX_WAV = 1_500_000                                                  # base64 글자 수 (약 30초)


def number(value, most: int) -> int:
    try:
        return max(0, min(most, int(value or 0)))
    except (TypeError, ValueError, OverflowError):
        return 0


def providers() -> list[dict]:
    """대답이 빨라야 해서 가벼운 Gemini 먼저, 다 안 되면 OpenAI"""
    found = []
    if key := env('GEMINI_API_KEY'):
        models = (env('JHOHNO_ARGO_MODELS') or 'gemini-3.1-flash-lite,gemini-flash-lite-latest,gemini-3.6-flash').split(',')
        found = [{'name': f'Gemini({m.strip()})', 'base': f'{GEMINI}/openai', 'key': key, 'model': m.strip(),
                  'spare': 2000, 'extra': {'reasoning_effort': 'low'}} for m in models if m.strip()]
    if key := env('OPENAI_API_KEY'):
        found.append({'name': 'OpenAI', 'base': OPENAI_BASE, 'key': key, 'model': OPENAI_MODEL,
                      'spare': 0, 'extra': {'response_format': {'type': 'json_object'}}})
    return found


async def first_good(found: list[dict], system: str, user: str, max_tokens: int, wait: float, check):
    """차례로 물어보고 check 를 통과한 첫 답"""
    for p in found:
        try:
            async with asyncio.timeout(wait):
                z = await chat_json(p, system, user, max_tokens)
            good = check(z) if isinstance(z, dict) else None
            if good:
                return good
        except Exception as e:
            log(f"아르고 {p['name']} {type(e).__name__}")
    return None


# ---------- 대화 ----------
spoken: OrderedDict[str, str | None] = OrderedDict()   # 아르고가 한 대답 → 만든 목소리(아직이면 None). 최근 200개


DODGE = '멍? 그건 잘 모르겠어! 우리 가던 길부터 찾아보자!'


def argo_ok(z: dict) -> dict | None:
    said = re.sub(r'^아르고\s*[:：]\s*', '', clean(z.get('line'), 200))
    if ARGO_BANNED.search(said):   # 말하면 안 되는 이야기(생일·엔딩) → 다른 모델에 또 묻지 않고 바로 딴청
        return {'line': DODGE, 'hint': 0}
    line = tidy(said)
    if not line:
        return None
    return {'line': line, 'hint': number(z.get('hint'), 3)}


async def ask_argo(b: dict) -> dict:
    said = clean(b.get('said'), 160)
    if not said:
        return {'line': None, 'hint': 0}
    past = '\n'.join(filter(None, (clean(s, 160) for s in items(b.get('recent'))[-8:])))
    user = (f"[지금 세상] {pick(ARGO_MAPS, b.get('map')) or ARGO_MAPS['tiny']}\n[지금 할 일(화면 왼쪽 위)] {clean(b.get('objective'), 120) or '(없음)'}\n"
            f"[helpN] {number(b.get('helpN'), 2)}\n[최근 대화]\n{past or '(없음)'}\n[주인공이 방금 한 말] {said}")
    answer = await first_good(providers(), ARGO_SYS, user, 400, 4.5, argo_ok)
    if not answer:
        return {'line': None, 'hint': 0}
    spoken.setdefault(answer['line'], None)
    spoken.move_to_end(answer['line'])
    while len(spoken) > 200:
        spoken.popitem(last=False)
    return answer


# ---------- 마이크 받아쓰기 · 목소리 ----------
tts_skip: dict[str, float] = {}   # 하루 한도를 다 쓴 목소리 모델은 1시간 건너뜀


async def gemini(model: str, body: dict, wait: float) -> list | None:
    try:
        async with asyncio.timeout(wait):
            res = await web().post(f'{GEMINI}/models/{model}:generateContent', json=body, headers={'x-goog-api-key': env('GEMINI_API_KEY')})
        if not res.is_success:
            log(f'목소리 {model} {res.status_code}')
            if res.status_code == 429 and model in TTS_MODELS:
                tts_skip[model] = time.time() + 3600
            return None
        return res.json()['candidates'][0]['content']['parts']
    except Exception as e:
        log(f'목소리 {model} {type(e).__name__}')
        return None


async def stt(b: dict) -> dict:
    wav = b.get('wav')
    if not isinstance(wav, str) or not wav or len(wav) > MAX_WAV or not env('GEMINI_API_KEY'):
        return {'text': ''}
    ask = '이 한국어 음성을 들리는 그대로 받아써. 받아쓴 글만 출력. 아무 말도 없으면 빈칸.'
    for model in STT_MODELS:
        parts = await gemini(model, {'contents': [{'parts': [{'text': ask}, {'inlineData': {'mimeType': 'audio/wav', 'data': wav}}]}]}, 8)
        if parts:
            return {'text': clean(' '.join(p.get('text', '') for p in parts), 160)}
    return {'text': ''}


def aloud(line: str) -> str:
    """소리 내어 읽을 글: (꼬리를 흔든다), *멍* 같은 행동 글은 화면에만 보이고 읽지 않음"""
    text = re.sub(r'\([^()]*(?:\)|$)|（[^（）]*(?:）|$)|\*[^*]*\*', ' ', line)
    text = re.sub(r'\s+', ' ', text).strip()
    return text if re.search(r'\w', text) else ''


async def make_voice(text: str) -> str | None:
    voice = {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': env('JHOHNO_ARGO_VOICE') or 'Puck'}}}
    for model in TTS_MODELS if env('GEMINI_API_KEY') else ():
        if tts_skip.get(model, 0) > time.time():
            continue
        # 대사만 보냄: 말투 지시를 붙이면 그 지시까지 소리 내어 읽음
        parts = await gemini(model, {'contents': [{'parts': [{'text': text}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': voice}}, 12)
        for p in parts or ():
            if data := (p.get('inlineData') or {}).get('data'):
                return data
    if url := env('JHOHNO_VOICE_URL'):
        try:
            async with asyncio.timeout(15):
                res = await web().post(url, json={'text': text, 'voice': 'argo'})
            return res.json().get('wav') if res.is_success else None
        except Exception as e:
            log(f'목소리 서버 {type(e).__name__}')
    return None


async def tts(b: dict) -> dict:
    text = clean(b.get('text'), 160)
    if text not in spoken:
        return {'wav': None}
    say = aloud(text)
    wav = spoken[text] or (await make_voice(say) if say else None)   # 행동 글뿐이면 게임이 짧은 반응 소리를 냄
    if text in spoken:
        spoken[text] = wav
    return {'wav': wav}


# ---------- 모험 일기 ----------
def diary_ok(z: dict) -> str | None:
    text = clean(z.get('diary'), 700)
    return text if len(text) > 60 else None


async def diary(b: dict) -> dict:
    record = clean(b.get('record'), 1200)
    if not record:
        return {'diary': None}
    found = sorted(providers(), key=lambda p: p['model'] != DIARY_FIRST)
    return {'diary': await first_good(found, DIARY_SYS, f'[내 기록]\n{record}', 1200, 12, diary_ok)}


async def run(req: Request, work, empty: dict, limit: int = 8000):
    if no := await refuse(req):
        return reply(empty, no)
    try:
        return reply(await work(await read_json(req, limit)))
    except ValueError:
        return reply(empty)


@router.post('/ai/jhohno-argo')
async def argo_route(req: Request):
    return await run(req, ask_argo, {'line': None, 'hint': 0})


@router.post('/ai/jhohno-stt')
async def stt_route(req: Request):
    return await run(req, stt, {'text': ''}, MAX_WAV + 1000)


@router.post('/ai/jhohno-tts')
async def tts_route(req: Request):
    return await run(req, tts, {'wav': None})


@router.post('/ai/jhohno-diary')
async def diary_route(req: Request):
    return await run(req, diary, {'diary': None})
