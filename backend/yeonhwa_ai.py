"""3번 방 「붉은 댕기」 — 연화 아씨의 '흐림' 대사, 대본이 못 알아들은 말의 대답, 후일담을 AI 로 만들기
  ANTHROPIC_API_KEY 가 있으면 Claude (claude_ai.py), 없고 OPENAI_API_KEY 가 있으면 OpenAI
  POST /ai/yeonhwa-haze  { why, place, said, recent[], ...지금 상태 }                →  { line }   흐림 대사
                         { kind:'chat', place, said, recent[], base?, ...지금 상태 }  →  { line }   못 알아들은 말·마음/사연 물음
    지금 상태 = { stage, met[], items[], lid, t1, t2 } → 애기씨가 지금 아는 것(knows)을 만듦. 판정·진행은 늘 게임 대본이 함
  POST /ai/r3-epilogue   { step:0~3, kind, picked, prev[], hints }  →  { lines:[[who,text]], choices[], voice[] } 또는 null
  (line 이 null 이거나 답이 null 이면 게임이 대본 대사를 씀)
  ※ 정답 판정은 게임 코드가 함. 여기는 분위기 대사만 만들고, 정답 단어가 섞이면 버림
"""
import asyncio
import json
import re

from fastapi import APIRouter, Request

from .claude_ai import ask_claude
from .config import OPENAI_MODEL, env
from .http_utils import chat_text, clean, items, limiter, pick, post_chat, read_json, reply
from .voice import speak_lines
from .yeonhwa_prompts import BANNED, BANNED_EPI, EPI, ITEM, NOT_HAO, PLACE, SAID, SERVANT, STAGES, SYSTEM, SYSTEM_CHAT, SYSTEM_EPI, WHY

router = APIRouter(tags=['3번 방'])
limited = limiter(60, 30)   # IP당 1분에 30번 (비용 보호)


def banned(line: str, stage: str) -> bool:
    """정답·결말 누설 방지. 이름은 그 장에서 이미 드러난 것만 허용"""
    lv = STAGES.index(stage) if stage in STAGES else 0   # 모르는 장이면 가장 엄하게 (1장)

    def has(shape):
        return re.search(shape, line)
    return bool(BANNED.search(line)
                or (lv < 1 and has('어멈|꽃순|돌쇠'))   # 하인 이름은 세책본 2장에서 드러남
                or (stage == 'page' and has('순이'))   # 마지막 장 빈칸의 답
                or (stage == 'page2' and has('돌쇠'))   # 만나러 가던 이의 답
                or (lv == 1 and has('어긋|맞지 않|안 맞|앞뒤|거짓|수상'))   # 2장 퍼즐(누구 말이 어긋나는지)은 독자가 풂
                or has(r'대본|아씨가 아는 것|네가 아는 것|아씨로서|지시|출력|독자가 방금|\['))   # 지시문을 되뇐 대답


def knows(b: dict) -> tuple[str, str]:
    """애기씨가 지금 아는 것 (정답·결말은 빼고) → (장, 글). b 는 브라우저가 보낸 값이라 아는 키만 씀"""
    stage = b.get('stage') if b.get('stage') in STAGES else 'locked'
    lv = STAGES.index(stage)
    met = [SAID[m] for m in items(b.get('met')) if pick(SAID, m)]
    held = [ITEM[i] for i in items(b.get('items')) if pick(ITEM, i)]
    k = [
        '윤 진사 댁 막내아씨다. 이레 뒤 한양 권씨 댁으로 혼례를 간다. 가고 싶지 않았다. 아버님은 엄하고, 이 혼인이 집안을 살린다 하셨다.',
        '몸종 순이가 사흘 전 밤에 사라졌다. 패물을 훔쳤다는데 그럴 아이가 아니다. 언문을 가르쳐 주었더니 곧잘 썼다.',
        '자기 이름이 떠오르지 않고, 사흘 전 밤부터의 일이 기억나지 않는다. 몸이 늘 젖어 있는데 까닭을 모른다.',
    ]
    if lv == 0:
        k.append('독자는 별당 안에 갇혀 있고 너는 문 밖 마루에 있다. 문 안팎에 똑같은 놋쇠 글자 자물쇠가 걸려 있다. 사당엔 새 위패가 놓여 가기 꺼려진다.')
    if lv >= 1:
        k.append('별당 문이 열렸다. 집 사람: 부엌 찬모 꽃순 어멈(너를 젖 먹여 키운 유모), 행랑채 머슴 돌쇠(말수 적고 성실함), 대문 문지기 박 서방(힘이 장사). 포도청 나리는 아버님과 술 한잔하고 제대로 살피지도 않고 돌아갔다.')
    if lv == 1:
        k.append(f"지금까지 들은 말 — {' / '.join(met)}. 누구 말이 맞는지, 누구 말끼리 어긋나는지 너는 따져 보지 않았다. 물으면 시각대로 늘어놓아 봐야 알겠다고만 한다." if met
                 else '하인들 말은 아직 듣지 못했다.')
    if lv >= 2:
        k.append('꽃순 어멈이 거짓을 말했다는 것이 드러났다. 그래도 어멈을 미워할 수 없다. 그 밤 우물가에 등롱이 켜졌다 꺼졌고, 아버님은 우물을 돌로 덮게 하고 사랑채 문을 닫아걸었다. 아버님 방도 우물 쪽도 생각만 하면 머리가 아득하다.')
    if lv >= 2 and b.get('lid'):
        k.append('박 서방이 우물 돌 뚜껑을 열었다. 차디찬 물비린내가 어디서 맡아 본 냄새 같다.')
    if lv == 3:
        k.append('찢긴 마지막 장을 찾았다. "우물에 잠든 이는 ______"이라는 빈칸이 있다. 그 답은 너도 모르고, 독자가 채워야 한다.')
    if b.get('t1'):
        k.append('족보 막내딸 칸에서 칼로 긁어 지운 이름을 탁본으로 보았다. 그 이름이 왜인지 귀에 익다.')
    if b.get('t2'):
        k.append('뒷담 기왓장 밑에서 순이가 남긴 서툰 쪽지를 찾았다. 아버님을 의심하게 하는 글이라 믿고 싶지 않다.')
    if lv >= 4:
        k.append('그 밤 너는 별당 자물쇠를 풀고 뒷담으로 가던 길이었다는 걸 알게 됐다. 거울에도 창호지에도 네가 비치지 않는다. 누구를 만나러 가던 길이었는지는 독자가 알려 주어야 한다.')
    if held:
        k.append(f"독자 손에 있는 물건: {', '.join(held)}.")
    return stage, '\n'.join(f'- {s}' for s in k)


def spell(s: str) -> str:
    """AI 가 자주 내는 오탈자 바로잡기: 웨치다 → 외치다"""
    return re.sub('웨(?=[치쳐쳤친침칠칩])', '외', s)


def tidy(text, stage: str = '', extra: re.Pattern | None = None) -> str | None:
    """모델 대답 정리: 따옴표 벗기기, 아직 드러나지 않은 이름·정답 단어가 섞이면 버림, 너무 길면 자름
    extra: 하인에게 되물을 때 그 하인 대답에서 더 거를 말 (SERVANT 의 ban)"""
    line = re.sub(r'^(아씨|독자)\s*[:：]\s*', '', spell(clean(text, 300)))   # 최근 대화 형식을 흉내 낸 '아씨:' 머리말 제거
    line = re.sub(r'''^["'“”‘’「」]+|["'“”‘’「」]+$''', '', line).strip()
    if not line or banned(line, stage) or (extra and extra.search(line)):
        return None
    return f'{line[:129]}…' if len(line) > 130 else line


async def ask_ai(system: str, user: str, max_tokens: int, openai_tokens: int, timeout: float) -> str | None:
    if env('ANTHROPIC_API_KEY'):
        return await ask_claude(system, user, max_tokens, timeout)
    try:
        async with asyncio.timeout(8):
            res = await post_chat({'model': OPENAI_MODEL, 'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': user}],
                                   'max_completion_tokens': openai_tokens}, env('OPENAI_API_KEY'))
        if not res.is_success:
            print(f'[yeonhwa-ai] OpenAI {res.status_code}', flush=True)
            return None
        return chat_text(res)
    except Exception as e:
        print(f'[yeonhwa-ai] {type(e).__name__}', flush=True)
        return None


async def ask(b: dict) -> str | None:
    said = clean(b.get('said'), 120)
    recent = '\n'.join(filter(None, (clean(s, 160) for s in items(b.get('recent'))[-6:])))
    chat = b.get('kind') == 'chat'
    stage, known = knows(b)
    base = clean(b.get('base'), 300) if chat else ''   # 대본이 준비한 대답 (마음·사연 물음일 때). 이 사실을 벗어나지 않게
    sv = pick(SERVANT, b.get('servant')) if chat and stage in ('open', 'truth') else None
    where = f"네가 있는 곳: {pick(PLACE, b.get('place')) or '집 안 어딘가'}."
    situation = f'[상황] {where}' if chat else f"[상황] {pick(WHY, b.get('why')) or '무언가에 크게 놀라 정신이 아득하다'}. {where}"
    if sv:
        name = sv['name']
        answer = '\n'.join(filter(None, [
            f'[하인에게 되물음] 너는 방금 {name} 앞에서 독자의 물음을 대신 물었다. {name}의 대답을 독자에게 전한다 (…라 하오, …하는구려). 하인은 네 앞에서 떨며 짧게 아뢴다.',
            f'[{name}이 말할 수 있는 것] {sv[stage]}',
            f"[{name}이 끝내 말하지 않는 것] {sv['secret']} 이런 물음엔 고개를 숙이고 말을 흐리거나 떨기만 한다. 하인이 모르는 일은 모른다고 한다.",
            f'[{name}이 전에 한 말] {base}' if base else '',
        ])) + '\n'
    else:
        answer = f'[대본의 대답] {base}\n' if base else ''
    user = f"{situation}\n[네가 아는 것]\n{known}\n{answer}[최근 대화]\n{recent or '(없음)'}\n[독자가 방금 한 말] {said}"
    text = await ask_ai(SYSTEM_CHAT if chat else SYSTEM, user, 1024, 400, 8)
    line = tidy(text, stage, sv and sv['ban'])
    if text and not line:
        print(f'[yeonhwa-ai] 대답을 걸러 대본으로: {clean(text, 300)}', flush=True)   # 거르는 기준을 다듬을 때 봄
    return line


# ---------- 후일담 (참 결말 뒤 헌책방) — 뼈대는 lobby/rooms/room3/epilogue.js, 설계는 epilogue-draft.md ----------
# 진행 순서·선택지의 뜻(kind)·끝 갈래·마지막 한 줄은 대본이 정함. AI 는 그 단계의 대사와 선택지 문장만 씀

def epi_check(text, step: int) -> dict | None:
    """AI 대답을 확인해 대사·선택지로. 하나라도 어긋나면 None → 그 단계는 대본으로"""
    text = str(text)
    try:
        o = json.loads(text[text.find('{'):text.rfind('}') + 1])
    except ValueError:
        return None
    if not isinstance(o, dict) or not 2 <= len(items(o.get('lines'))) <= 6:
        return None
    lines = []
    for row in o['lines']:
        if not isinstance(row, dict) or (row.get('who') or '') not in ('', '헌책방 주인'):
            return None
        who, t = row.get('who') or '', spell(clean(row.get('text'), 200))
        if not t:
            return None
        if not who and not re.fullmatch(r'\(.*\)', t):
            t = '(' + re.sub(r'^\(|\)$', '', t) + ')'
        if len(t) > 80 or BANNED_EPI.search(t) or (who and NOT_HAO.search(t)):
            return None
        lines.append([who, t])
    if step == 2 and not any(not who and '떠오' in t for who, t in lines):
        return None   # 장부에 이름이 떠오르는 지문이 있어야 화면 연출(reveal)을 붙임
    n = len(EPI[step]['kinds'])
    choices = [clean(c, 60) for c in items(o.get('choices'))] if n else []
    if len(choices) != n or any(not c or len(c) > 30 or BANNED_EPI.search(c)
                                or re.search(r'(본다|묻는다|말한다|탓한다|감싼다|함|음)\.?$', c) for c in choices):
        return None   # 대사가 아니라 설명("~라고 묻는다")이면 버림
    return {'lines': lines, 'choices': choices}


async def ask_epilogue(b: dict) -> dict | None:
    step = b.get('step')
    if type(step) is not int or not 0 <= step < len(EPI):
        return None
    s, picked, hints = EPI[step], clean(b.get('picked'), 60), b.get('hints')
    prev = '\n'.join(filter(None, (clean(t, 100) for t in items(b.get('prev'))[-5:])))
    free = (' 단, 첫 줄은 독자의 물음(장부에 이름이 떠오른 앞선 독자들은 어떻게 되나)에 대한 대답: 끝을 보았으니 그 독자들은 이제 책 밖 제 길로 돌아갔을 것. 연화나 돌쇠 이야기가 아님.'
            if step == 3 and b.get('kind') == 'free' else '')
    kinds = ' / '.join(f'{i}) {k}' for i, k in enumerate(s['kinds'], 1))
    user = '\n'.join(filter(None, [
        f"[지금 단계] {step + 1}/4. 장소: {s['place']}",
        f"[할 일] {s['todo']}{free}",
        f'[독자가 방금 고른 말] 「{picked}」' if picked else '',
        f'[앞 장면에서 주인이 한 말 — 되풀이하지 않음]\n{prev}' if prev else '',
        f'[독자의 기록] 힌트를 {hints}번 받고 끝까지 읽어 냄. 말에 자연스럽게 묻어나도 되고, 안 써도 됨.' if type(hints) is int else '',
        f"[선택지] 독자가 주인에게 실제로 할 말(해요체 대사) {len(s['kinds'])}개를 이 순서로. 아래는 각 말의 뜻일 뿐이니 설명처럼 쓰지 말 것: {kinds}" if kinds
        else '[선택지] 빈 배열 [] 로 둔다 (끝 선택지는 정해져 있음).',
        '[줄 수] 대사와 지문을 합쳐 3~5줄.',
    ]))
    text = await ask_ai(SYSTEM_EPI, user, 2048, 900, 12)   # 여러 줄 JSON 이라 12초까지 기다림 (화면은 장면 전환 중)
    r = epi_check(text, step) if text else None
    if text and not r:
        print(f'[r3-epilogue] {step + 1}단계 대답을 걸러 대본으로: {clean(text, 400)}', flush=True)
    if r:
        r['voice'] = await speak_lines(r['lines'])   # 검사를 통과한 대사만 읽힘. 줄마다 mp3 base64 또는 null
    return r


async def answer(req: Request, make, limit: int, wrap):
    """키가 없거나, 요청이 잘못됐거나, 너무 잦으면 null → 게임은 대본 대사로"""
    if not env('ANTHROPIC_API_KEY') and not env('OPENAI_API_KEY'):
        return reply(wrap(None))
    if limited(req.client.host):
        return reply(wrap(None), 429)
    try:
        body = await read_json(req, limit)
    except ValueError:
        return reply(wrap(None))
    return reply(wrap(await make(body)))


@router.post('/ai/yeonhwa-haze')
async def haze(req: Request):
    return await answer(req, ask, 8192, lambda line: {'line': line})


@router.post('/ai/r3-epilogue')
async def epilogue(req: Request):
    return await answer(req, ask_epilogue, 4096, lambda r: r)
