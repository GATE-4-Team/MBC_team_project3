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
import hashlib
import re
import time
from collections import OrderedDict

from fastapi import APIRouter, Request

from .config import OPENAI_BASE, OPENAI_MODEL, env
from .http_utils import clean, items, pick, read_json, reply, web
from .jhohno_ai import chat_json, log, refuse, tidy
from .jhohno_prompts import ARGO_BANNED, ARGO_MAPS, ARGO_PC, ARGO_PHONE, ARGO_SCENES, ARGO_SYS, DIARY_SYS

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
    said = re.sub(r'\[([▲▼])\]', r'\1', re.sub(r'다고 적혀 있(어|네)', '대', said))
    line = tidy(re.sub(r'[①②③]\s*', '', said), 120)
    if not line:
        return None
    return {'line': line, 'hint': number(z.get('hint'), 3)}


def argo_scene(where: str, todo: str) -> str:
    """화면의 '지금 할 일' 글로 지금 장면을 찾아 그 장면의 진짜 정보만 줌 (앞으로 나올 장면은 안 보냄)"""
    return next((facts for look, facts in ARGO_SCENES[where] if re.search(look, todo)), '(따로 아는 것 없음)')


def argo_help(facts: str, n: int) -> str:
    """① ② ③ 가운데 지금 말해도 되는 데까지만 (AI 가 뒤 힌트를 미리 말하지 않게). 맨 끝 괄호(모르는 것)는 늘 남김"""
    head, *steps = re.split(r'[①②③]\s*', facts)
    if not steps:
        return facts
    note = re.search(r'\([^()]*\)$', facts)
    kept = ' '.join(s.strip() for s in steps[:n + 1])
    return f"{head}\n[지금 말해도 되는 도움] {kept}{' ' + note[0] if note and note[0] not in kept else ''}"


SCHOOL_JUDGE = re.compile(r'이상한 (것|거|게|층|점이)? ?(맞|같|있는 거|있네|있어|야|네|다)|이상한 (거야|거네|층이야)|이상한 현상(이야|이네|인|이 맞)|분명|없었(어|는데)|없던|이상해|정상이(야|네|니까|라)|(다르|달라)(니까|서|네)|(▲|▼)(를|을)? ?(누르자|눌러|누르는 게 (좋|맞))')
SCHOOL_LINE = '나는 봐도 잘 몰라. 1층에서도 그랬는지 떠올려 봐. 정말 다르면 ▼, 다 똑같으면 ▲야.'


def argo_fair(where: str, todo: str, line: str) -> str:
    """학교 층 맞히기에서 AI 가 '이상한 거 맞아' 하고 정답처럼 말해 버리면 바꿔 말함 (1층은 늘 정상이라 괜찮음)"""
    floor = re.match(r'(\d+)층 둘러보고', todo)
    if where != 'school' or not floor or floor[1] == '1' or not SCHOOL_JUDGE.search(line):
        return line
    return line if re.search(r'(으면|다면|면,?) ?(그때 )?(엘리베이터에서 )?[▲▼]', line) and not re.search(r'(것|거|게) 같아|맞네|맞아|거야|거네|현상이|분명|없었어|없던', line) else SCHOOL_LINE


def argo_state(todo: str) -> str:
    """화면 숫자로 하는 셈은 AI 가 자주 틀려서 미리 계산해 줌"""
    m = re.search(r'물 높이 ([\d.]+)m', todo)
    if not m:
        return ''
    left = 6.8 - float(m[1])
    if left <= 0:
        return f'\n[계산] 물 높이 {m[1]}m. 이미 천장에 손이 닿는다. 지금 바로 판다.'
    return f'\n[계산] 물 높이 {m[1]}m. 천장에 손이 닿는 6.8m까지 {left:.1f}m 남았다. (얼마나 남았는지 물으면 이 숫자로 답한다)'


# 사람·장면마다 받은 힌트 수. 게임은 '할 일' 글이 조금만 바뀌어도(남은 시간·떨어진 횟수) 0부터 다시 세서 서버가 함께 셈
helped: OrderedDict[tuple, int] = OrderedDict()


async def ask_argo(b: dict, phone: bool = False, who: str = '') -> dict:
    said = clean(b.get('said'), 160)
    if not said:
        return {'line': None, 'hint': 0}
    past = '\n'.join(filter(None, (clean(s, 160) for s in items(b.get('recent'))[-8:])))
    where = b.get('map') if pick(ARGO_MAPS, b.get('map')) else 'tiny'
    todo = clean(b.get('objective'), 300)
    scene = argo_scene(where, todo)
    n = max(number(b.get('helpN'), 2), helped.get((who, scene), 0) if who else 0)
    user = (f"[이 세상] {ARGO_MAPS[where]}\n\n[지금 장면] {argo_help(scene, n)}\n\n[기기] {ARGO_PHONE if phone else ARGO_PC}\n"
            f"[지금 할 일(화면 왼쪽 위)] {todo or '(없음)'}{argo_state(todo)}\n[helpN] {n}\n[최근 대화]\n{past or '(없음)'}\n[주인공이 방금 한 말] {said}")
    answer = await first_good(sorted(providers(), key=lambda p: p['model'] == DIARY_FIRST), ARGO_SYS, user, 400, 4.5, argo_ok)   # 일기 모델은 느려서 맨 뒤
    if not answer:
        return {'line': None, 'hint': 0}
    answer['line'] = argo_fair(where, todo, answer['line'])
    if re.search(r'몰라|모르겠|모르거든|알 수 없', answer['line']):   # 모른다고 했으면 힌트를 준 것이 아님 (힌트 수·점수에 안 넣음)
        answer['hint'] = 0
    if answer['hint']:
        answer['hint'] = n + 1
        if who:
            helped[(who, scene)] = min(2, n + 1)
            helped.move_to_end((who, scene))
            while len(helped) > 1000:
                helped.popitem(last=False)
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
    phone = 'Android' in req.headers.get('user-agent', '')   # 앱의 언리얼은 자기 이름에 Android 를 적어 보냄
    who = req.headers.get('authorization') or req.cookies.get('esc_sid') or ''
    who = hashlib.sha256(who.encode()).hexdigest() if who else ''   # 로그인 표는 그대로 들고 있지 않음
    return await run(req, lambda b: ask_argo(b, phone, who), {'line': None, 'hint': 0})


@router.post('/ai/jhohno-stt')
async def stt_route(req: Request):
    return await run(req, stt, {'text': ''}, MAX_WAV + 1000)


@router.post('/ai/jhohno-tts')
async def tts_route(req: Request):
    return await run(req, tts, {'wav': None})


@router.post('/ai/jhohno-diary')
async def diary_route(req: Request):
    return await run(req, diary, {'diary': None})
