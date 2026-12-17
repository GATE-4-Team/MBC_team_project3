"""3번 방 후일담: AI 가 새로 쓴 대사를 녹음과 같은 목소리로 읽기 (ElevenLabs 글→음성)
  yeonhwa_ai.py 가 검사를 통과한 AI 대사에만 부름 → 아무 글이나 읽어 주는 창구는 없음 (비용·악용 막기)
  환경 변수:  ELEVENLABS_API_KEY        (없으면 늘 None → 화면은 자막만)
             ELEVENLABS_VOICE_OWNER    헌책방 주인 목소리 ID
             ELEVENLABS_VOICE_NARRATOR 지문(괄호 글)을 읽는 목소리 ID (없으면 지문은 소리 없이)
             ELEVENLABS_MODEL          (기본 eleven_v4: 녹음을 만든 모델)   ELEVENLABS_BASE_URL (시험용)
  키는 서버에만 있음. 브라우저엔 만든 mp3 를 base64 로 대사 옆에 실어 보냄
"""
import asyncio
import base64
import re
from urllib.parse import quote

from .config import env
from .http_utils import web

WAIT = 7   # 목소리 만들기는 한 번 요청에 이 시간(초)까지. 넘긴 줄은 소리 없이 (화면은 그동안 장면 전환 중)
# 무료 계정은 라이브러리 목소리를 API로 못 씀(402 paid_plan_required) → 그 뒤로는 ElevenLabs 기본 목소리로 읽음
# 유료로 올린 뒤 서버를 다시 켜면 .env 에 적은 목소리로 돌아감
FREE_VOICE = {'owner': 'pqHfZKP75CvOlQylNhV4', 'narrator': 'JBFqnCBsd6RMkjVDRZzb'}   # Bill(나이 든 남자) / George(이야기꾼)
free_plan = False
busy = 0
turn = asyncio.Condition()


async def request(voice: str, text: str):
    model = env('ELEVENLABS_MODEL') or 'eleven_v4'
    base = (env('ELEVENLABS_BASE_URL') or 'https://api.elevenlabs.io').rstrip('/')
    body = {'text': text, 'model_id': model}
    if re.match(r'eleven_v[34]', model):   # language_code 는 v3·v4 계열만 받음
        body['language_code'] = 'ko'
    return await web().post(f"{base}/v1/text-to-speech/{quote(voice, safe='')}?output_format=mp3_44100_64", json=body,
                            headers={'xi-api-key': env('ELEVENLABS_API_KEY')})


async def speak(who: str, text: str) -> str | None:
    """한 줄 → mp3 base64, 못 만들면 None. 지문은 괄호를 벗겨 읽힘"""
    global free_plan, busy
    role = 'owner' if who else 'narrator'
    chosen = env(f'ELEVENLABS_VOICE_{role.upper()}')
    if not env('ELEVENLABS_API_KEY') or not chosen:
        return None
    if not who:
        text = re.sub(r'^\(|\)$', '', text)
    while True:
        async with turn:   # 한꺼번에 보내는 줄 수: 무료 계정은 2줄까지 (넘으면 429)
            await turn.wait_for(lambda: busy < (2 if free_plan else 8))
            busy += 1
        voice = FREE_VOICE[role] if free_plan else chosen
        try:
            res = await request(voice, text)
        finally:
            busy -= 1
            async with turn:
                turn.notify_all()
        if res.is_success:
            return base64.b64encode(res.content).decode()
        if res.status_code == 402 and voice != FREE_VOICE[role] and 'paid_plan_required' in res.text:
            if not free_plan:
                print('[r3-voice] 무료 계정이라 설정한 목소리를 못 씀 → 기본 목소리로 읽음', flush=True)
            free_plan = True
            continue
        print(f'[r3-voice] ElevenLabs {res.status_code}', flush=True)
        return None


async def speak_lines(lines: list) -> list | None:
    """여러 줄을 한꺼번에 (모두 합쳐 WAIT 초 안에). 키가 없으면 만들지 않음"""
    if not env('ELEVENLABS_API_KEY'):
        return None

    async def one(who, text):
        try:
            async with asyncio.timeout(WAIT):
                return await speak(who, text)
        except Exception as e:   # 시간 초과·연결 실패 → 그 줄만 소리 없이
            print(f'[r3-voice] {type(e).__name__}', flush=True)
    return await asyncio.gather(*(one(who, text) for who, text in lines))
