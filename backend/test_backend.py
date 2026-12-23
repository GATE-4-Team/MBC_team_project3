"""서버 점검 (실제 AI·DB 는 부르지 않음):  backend/.venv/Scripts/python -m backend.test_backend"""
import asyncio
import base64
import json
import os
import re
from datetime import date
from types import SimpleNamespace as NS

for key in ('OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'GEMINI_API_KEY', 'ELEVENLABS_API_KEY'):
    os.environ[key] = ''   # .env 에 진짜 키가 있어도 쓰지 않게 (config 보다 먼저)

from . import auth, chat, claude_ai, guide_ai, http_utils, jhohno_ai, voice   # noqa: E402
from .yeonhwa_ai import epi_check, knows, tidy   # noqa: E402
from .yeonhwa_prompts import SERVANT   # noqa: E402


def test_tidy():
    assert tidy('"…비가 언제 그치려나."') == '…비가 언제 그치려나.'   # 따옴표 벗김
    assert tidy('아씨: "비가 그치지 않소."') == '비가 그치지 않소.'   # 머리말 제거
    assert tidy('첫 줄\n둘째 줄') == '첫 줄 둘째 줄'
    assert tidy('') is None and tidy(None) is None
    assert len(tidy('가' * 250)) <= 130
    for s in ('웨쳤소', '웨치는구려', '웨침이었소'):   # AI 오탈자
        assert tidy(f'돌쇠가 {s}.', 'open') == f"돌쇠가 {s.replace('웨', '외')}."
    for s in ('영모당이오', '꽃순이 그랬소', '돌쇠를 기다렸소', '나는 연화요', '나는 이미 죽었소', '아버님이 밀었소'):   # 정답·결말이 섞이면 버림
        assert tidy(s) is None, s
    for s, stage, ok in (('돌쇠는 말수가 적소.', 'open', True), ('돌쇠는 말수가 적소.', 'page2', False), ('순이가 보고 싶소.', 'truth', True), ('순이가 보고 싶소.', 'page', False),
                         ('돌쇠요', 'hack', False), ('어멈 말은 돌쇠가 본 것과 어긋나오.', 'open', False), ('아씨로서 답한다. 나도 모르겠소.', 'truth', False)):
        assert bool(tidy(s, stage)) is ok, (s, stage)
    assert tidy('돌쇠가 아씨를 기다렸다 하오.', 'truth', SERVANT['dolsoe']['ban']) is None   # 하인이 끝내 말하지 않는 것
    assert tidy('돌쇠가 순이는 착한 아이였다 하오.', 'open', SERVANT['dolsoe']['ban'])


def test_knows():
    stage, text = knows({})
    assert stage == 'locked' and '자물쇠' in text and not re.search('돌쇠|어멈', text)
    _, text = knows({'stage': 'open', 'met': ['park', 'evil', ['x']], 'items': ['note', 3]})
    assert '박 서방: 대문은' in text and '창틈 쪽지' in text and not re.search('evil|돌쇠: 해시|거짓', text)
    assert '거짓' in knows({'stage': 'truth'})[1]
    for stage in ('locked', 'open', 'truth', 'page', 'page2'):   # 어느 장에서도 정답은 알려 주지 않음
        assert not re.search('영모|연화|돌쇠를 만나|죽', knows({'stage': stage, 't1': True, 't2': True, 'lid': True})[1])
    for s in SERVANT.values():
        assert not re.search('연화|죽었|돌쇠를 연모|만나러', s['open'] + s['truth'])


def epi(lines, choices):
    return json.dumps({'lines': [{'who': w, 'text': t} for w, t in lines], 'choices': choices})


GOOD = epi([('헌책방 주인', '어서 오시오. 그 책이구려.'), ('', '방울이 딸랑 운다.')], ['책 속에 있었어요.', '저절로 생겼어요.', '무슨 사연이에요?'])


def test_epilogue():
    assert epi_check(f'```json\n{GOOD}\n```', 0)['lines'][1] == ['', '(방울이 딸랑 운다.)']   # 코드 표시 벗김, 지문은 괄호로
    assert epi_check(GOOD, 2) is None   # 장부 단계: 선택지 2개, 이름이 떠오르는 지문 필요
    assert epi_check('그냥 글', 0) is None and epi_check('{"lines":[1,2]}', 0) is None
    for who, text in (('헌책방 주인', '어서 오세요.'), ('헌책방 주인', '진사가 딸을 밀었소.'), ('헌책방 주인', '순이는 시집가 잘 살았다 하오.'), ('연화', '고맙소.')):
        assert epi_check(epi([(who, text), ('', '(…)')], ['가', '나', '다']), 0) is None, text
    book = [('헌책방 주인', '그렇소.'), ('', '(빈자리에 이름이 떠오른다.)')]
    assert epi_check(epi(book, ['빈 줄은요?', '그분들은요?']), 2)
    assert epi_check(epi(book, ['맨 아래 빈 줄은 뭐냐고 묻는다', '그분들은요?']), 2) is None   # 선택지가 설명이면 버림
    assert epi_check(epi([('헌책방 주인', '당신 자리요.'), ('', '(붓을 내민다.)')], []), 3)['choices'] == []


def test_jhohno():
    assert jhohno_ai.tidy('아빠: "응, 조금만 기다려."') == '응, 조금만 기다려.' and jhohno_ai.tidy('생일 축하해') is None
    z = {'kind': 'choice', 'q': '문제', 'choices': ['1. 가', '2) 나', '다', '라'], 'answer': '2'}
    assert jhohno_ai.quiz_ok(z)['choices'] == ['가', '나', '다', '라']
    for change in ({'answer': '5'}, {'choices': ['가']}, {'q': '생일은?'}, {'kind': 'x'}):
        assert jhohno_ai.quiz_ok({**z, **change}) is None, change


def test_claude_text():
    text, think = NS(type='text', text='비가 그치지 않소.'), NS(type='thinking', thinking='')
    assert claude_ai.text_of(NS(stop_reason='end_turn', content=[think, text])) == text.text
    assert claude_ai.text_of(NS(stop_reason='refusal', content=[text])) is None and claude_ai.text_of(None) is None
    assert asyncio.run(claude_ai.ask_claude('시험', '안녕')) is None   # 키가 비어 있어도 멈추지 않음


def test_guide():
    for n, title in enumerate(('제로-데이', '조오노', '붉은 댕기', '경성 제2병원'), 1):
        card = guide_ai.room_card(n)
        assert title in card and '줄거리: ' in card and len(card) > 200 and '결말 A' not in card, card
        js = (guide_ai.LOBBY / 'rooms' / f'room{n}' / 'config.js').read_text(encoding='utf-8')
        for name in re.findall(r"^\s*\['([^']+)', '", js.split('endings:')[1], re.M):   # 결말은 미리 말하지 않음
            assert name not in card, name
    assert '제한 시간 20분)' in guide_ai.room_card(3) and '제한 시간 8분 30초' in guide_ai.room_card(4) and guide_ai.room_card(9) == '' and guide_ai.rooms()['easy'] == '3번 방 (별 2개)'
    assert guide_ai.split_mood('[joy]\n축하해!') == {'mood': 'joy', 'text': '축하해!'}
    assert guide_ai.split_mood('[evil] 안녕') == {'mood': 'happy', 'text': '안녕'} and guide_ai.split_mood('안녕')['text'] == '안녕' and guide_ai.split_mood('[sad]')['text'] is None
    me, bot = {'me': True, 'text': '안녕'}, {'me': False, 'text': '반가워', 'mood': 'joy'}
    assert guide_ai.talk([bot, me, bot, me]) == [{'role': 'user', 'content': '안녕'}, {'role': 'assistant', 'content': '[joy]\n반가워'}, {'role': 'user', 'content': '안녕'}]
    assert guide_ai.talk([me, bot]) == [] and guide_ai.talk('x') == [] and guide_ai.talk([3, None, {'me': True}]) == []
    assert guide_ai.talk([{**bot, 'mood': ['x']}, me, {**bot, 'mood': ['x']}, me])[1]['content'].startswith('[happy]')
    assert len(guide_ai.talk([me] * 50)) == guide_ai.KEEP


def test_guide_day():
    d1, d2 = date(2026, 1, 1), date(2026, 1, 2)
    each, everyone = guide_ai.DAY_EACH, guide_ai.DAY_ALL
    assert [guide_ai.over_day('a', d1) for _ in range(each + 2)] == [False] * each + [True, True]   # 한 사람 몫
    assert not guide_ai.over_day('b', d1) and not guide_ai.over_day('a', d2)                        # 다른 사람은 되고, 다음 날엔 다시 됨
    assert sum(not guide_ai.over_day(f'ip{n}', d2) for n in range(everyone + 5)) == everyone - 1    # 모두 합친 몫 (앞의 a 하나)
    guide_ai.day.update(date=None)


def test_http_utils():
    assert http_utils.clean(' 가\n나\x00 ', 10) == '가 나' and http_utils.clean(None, 5) == '' and http_utils.clean('\ud800', 5) == '?'
    limited = http_utils.limiter(60, 2)
    assert [limited('a'), limited('a'), limited('a'), limited('b')] == [False, False, True, False]


def test_password():
    long = auth.pw_bytes('a' * 100)   # bcrypt 는 72바이트를 넘으면 오류를 냄
    assert auth.bcrypt.checkpw(long, auth.bcrypt.hashpw(long, auth.bcrypt.gensalt(4)))


def test_profile():
    saved, jpg = [], 'data:image/jpeg;base64,/9j/4AAQ'
    real, auth.save_profile = auth.save_profile, lambda *a: saved.append(a)

    def ask(body, sid='me', do=auth.profile):
        async def stream():
            yield json.dumps(body).encode()
        r = asyncio.run(do(NS(cookies={'esc_sid': sid}, stream=stream)))
        return r.status_code, json.loads(r.body)
    until = auth.time.time() + 60
    auth.sessions.update({k: ({'id': i, 'nickname': '옛이름', 'photo': ''}, until) for k, i in (('me', 1), ('phone', 1), ('other', 2))})
    assert ask({'nickname': '새이름', 'photo': jpg})[1]['user'] == {'id': 1, 'nickname': '새이름', 'photo': jpg} and saved == [(1, '새이름', jpg)]
    assert [auth.sessions[k][0]['nickname'] for k in ('phone', 'other')] == ['새이름', '옛이름']   # 같은 계정의 다른 기기만 따라 바뀜
    assert ask({'nickname': '새이름', 'photo': ''})[0] == 200 and auth.sessions['phone'][0]['photo'] == ''
    for bad in ({'nickname': '새 이름', 'photo': ''}, {'nickname': '가' * 31, 'photo': ''}, {'nickname': '가', 'photo': 'https://example.com/a.jpg'},
                {'nickname': '가', 'photo': 'data:image/svg+xml;base64,PHN2Zz4='}, {'nickname': '가', 'photo': jpg + '"onerror='}, {'nickname': '가', 'photo': jpg + 'A' * 60000}):
        assert ask(bad)[0] == 400, bad
    assert ask({'nickname': '가', 'photo': ''}, sid='none')[0] == 401 and len(saved) == 2
    assert ask({'photo': jpg})[1]['user'] == {'id': 1, 'nickname': '새이름', 'photo': jpg} and ask({'nickname': '둘'})[1]['user']['photo'] == jpg   # 보낸 것만 바뀜
    auth.save_profile = real

    done, real = [], (auth.find_user, auth.save_password, auth.delete_user)
    auth.find_user = lambda userid, pw: pw == 'oldpass1234'
    auth.save_password, auth.delete_user = lambda *a: done.append(a), lambda *a: done.append(a)
    for user, _ in auth.sessions.values():
        user['userid'] = 'member'
    old, new = {'password': 'oldpass1234'}, {'next': 'newpass5678', 'next2': 'newpass5678'}
    for do in (auth.password, auth.withdraw):
        assert [ask(b, sid, do)[0] for b, sid in (({**new}, 'me'), ({**new, 'password': 'wrong'}, 'me'), ({**new, 'password': ['x']}, 'me'), ({**old, **new}, 'none'))] == [403, 403, 403, 401]
    for bad in ({}, {'next': 'short', 'next2': 'short'}, {**new, 'next2': 'other56789'}):
        assert ask({**old, **bad}, do=auth.password)[0] == 400
    assert not done and len(auth.sessions) == 3
    assert ask({**old, **new}, do=auth.password)[0] == 200 and done == [(1, 'newpass5678')] and set(auth.sessions) == {'me', 'other'}   # 다른 기기만 로그아웃
    assert ask(old, do=auth.withdraw)[0] == 200 and done[1:] == [(1,)] and set(auth.sessions) == {'other'}
    auth.find_user, auth.save_password, auth.delete_user = real
    auth.sessions.clear()


def test_voice():
    b64 = base64.b64encode(b'MP3').decode()
    assert asyncio.run(voice.speak_lines([('헌책방 주인', '그렇소.')])) is None   # 키가 없으면 만들지 않음
    os.environ.update(ELEVENLABS_API_KEY='k', ELEVENLABS_VOICE_OWNER='owner-id', ELEVENLABS_VOICE_NARRATOR='narr-id')
    calls, now, most = [], 0, 0

    async def fake(voice_id, text):   # 무료 계정 흉내: 설정한 목소리는 402, 기본 목소리만 됨
        nonlocal now, most
        calls.append((voice_id, text))
        paid = voice_id in ('owner-id', 'narr-id')
        now += not paid
        most = max(most, now)
        await asyncio.sleep(.01)
        now -= not paid
        return NS(is_success=not paid, content=b'MP3', status_code=402, text='paid_plan_required')
    real, voice.request = voice.request, fake
    try:
        assert asyncio.run(voice.speak_lines([('헌책방 주인', '그렇소.'), ('', '(방울이 운다.)')])) == [b64, b64]
        assert calls[1] == ('narr-id', '방울이 운다.') and {v for v, _ in calls[2:]} == set(voice.FREE_VOICE.values())   # 지문은 괄호를 벗기고, 기본 목소리로 다시
        assert asyncio.run(voice.speak_lines([('헌책방 주인', '그렇소.')] * 5)) == [b64] * 5 and most == 2   # 무료 계정은 한 번에 2줄까지
    finally:
        voice.request = real
        os.environ['ELEVENLABS_API_KEY'] = ''


def test_chat():
    async def run():
        a, b = chat.listen(chat.Client('lobby', '가람')), chat.listen(chat.Client('lobby', '나래'))
        assert (await anext(a)).startswith('retry') and (await anext(b)).startswith('retry')
        await b.aclose()   # 나래가 창을 닫음
        got = [json.loads((await anext(a))[6:]) for _ in range(7)]
        assert got[0]['type'] == 'history' and [g['text'] for g in got if g['type'] == 'sys'] == ['가람님이 들어왔어요', '나래님이 들어왔어요', '나래님이 나갔어요']
        assert got[-1]['users'] == ['가람'] and got[-1]['total'] == 1
        await a.aclose()
        assert not chat.clients
    asyncio.run(run())


if __name__ == '__main__':
    for name, test in list(globals().items()):
        if name.startswith('test_'):
            test()
            print('통과', name)
