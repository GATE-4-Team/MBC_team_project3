"""서버 점검 (실제 AI·DB 는 부르지 않음):  backend/.venv/Scripts/python -m backend.test_backend"""
import asyncio
import base64
import json
import os
import re
from contextlib import contextmanager
from datetime import date
from decimal import Decimal
from types import SimpleNamespace as NS

for key in ('OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'GEMINI_API_KEY', 'ELEVENLABS_API_KEY'):
    os.environ[key] = ''   # .env 에 진짜 키가 있어도 쓰지 않게 (config 보다 먼저)

from . import admin, auth, chat, claude_ai, game, guide_ai, http_utils, jhohno_ai, jhohno_argo, logs, outside, saves, scores, voice, yeonhwa_ai, zero_ai  # noqa: E402
from .yeonhwa_ai import epi_check, knows, tidy   # noqa: E402
from .yeonhwa_prompts import SERVANT, SYSTEM, SYSTEM_CHAT, WHY   # noqa: E402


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


def test_jhohno_argo():
    ok = jhohno_argo.argo_ok
    assert ok({'line': '아르고: 멍! 같이 가자!', 'hint': 9}) == {'line': '멍! 같이 가자!', 'hint': 3}
    assert ok({'line': '엔딩은 말이야', 'hint': 2}) == {'line': jhohno_argo.DODGE, 'hint': 0} and ok({'line': None}) is None
    assert jhohno_argo.number('x', 2) == 0 and jhohno_argo.number(5, 2) == 2
    assert jhohno_argo.diary_ok({'diary': '짧음'}) is None
    for line, say in (('(꼬리를 신나게 흔든다) 멍! 저기 봐!', '멍! 저기 봐!'), ('좋아! (귀를 쫑긋) 가자!', '좋아! 가자!'), ('멍멍! (꼬리를 흔든', '멍멍!'), ('*킁킁* 냄새가 나!', '냄새가 나!'), ('(고개를 갸웃한다)', ''), ('멍! 가자!', '멍! 가자!')):
        assert jhohno_argo.aloud(line) == say, line   # 행동 글은 읽지 않음
    assert asyncio.run(jhohno_argo.tts({'text': '아르고가 하지 않은 말'})) == {'wav': None}   # 아무 글이나 읽어 주지 않음


def test_game():
    good = {'run': 'abcd1234', 'score': 800, 'time': 60, 'version': 1, 'ending': 'party'}
    assert game.check_score(good)['stars'] == 3 and game.check_score({**good, 'score': 499})['stars'] == 1
    for change in ({'score': 1001}, {'score': -1}, {'score': True}, {'score': '9'}, {'run': 'a b'}, {'run': None}, {'ending': 'x'}, {'ending': []}, {'time': -1}, {'version': 0}):
        assert game.check_score({**good, **change}) is None, change

    def ask(do, body=None, sid='', auth_=''):
        async def stream():
            yield json.dumps(body or {}).encode()
        r = asyncio.run(do(NS(cookies={'esc_sid': sid}, headers={'authorization': auth_}, client=NS(host='t'), stream=stream)))
        return r.status_code, json.loads(r.body)
    real, game.new_token = game.new_token, lambda uid: f'token-of-{uid}'
    auth.sessions['g'] = ({'id': 7, 'nickname': '철수', 'email': 'x'}, auth.time.time() + 60)
    got = ask(game.link)[1]
    assert ask(game.poll, got)[1] == {'wait': True} and ask(game.poll, {'secret': 'x'})[0] == 404
    assert ask(game.approve, got)[0] == 401 and ask(game.approve, {'code': 'ZZZZZZZ'}, 'g')[0] == 404   # 로그인 안 함 / 없는 번호
    assert ask(game.approve, got, 'g') == (200, {'ok': True}) and ask(game.approve, got, 'g')[0] == 404
    assert ask(game.poll, got)[1] == {'token': 'token-of-7', 'user': {'id': 7, 'nickname': '철수'}} and ask(game.poll, got)[0] == 404   # 한 번만
    game.new_token = real

    was, os.environ['JHOHNO_AI_OPEN'] = os.environ.get('JHOHNO_AI_OPEN', ''), ''
    who = lambda sid: asyncio.run(game.ai_user(NS(cookies={'esc_sid': sid}, headers={})))
    assert who('') is None and who('g') == 'user7'   # AI 는 로그인한 사람만
    os.environ['JHOHNO_AI_OPEN'] = was
    assert ask(game.score, good)[0] == 401

    # 진행 상황: 웹·앱·PC 가 저장 하나를 같이 씀
    db, real_db = {}, (game.token_user, game.load_progress, game.save_progress)

    async def someone(req, fresh=False):
        return {'id': 7, 'nickname': '철수'}

    def save(uid, data, base):
        if base is not None and uid in db and db[uid] != data and game.rev(db[uid]) != base:
            return False
        db[uid] = data
        return True
    game.token_user, game.load_progress, game.save_progress = someone, lambda uid: {'data': db[uid], 'age': 5} if uid in db else None, save

    def load(device):
        return json.loads(asyncio.run(game.get_progress(NS(query_params={'device': device}))).body)
    put = lambda **b: ask(game.put_progress, b)
    assert load('phone-0001')['data'] is None and put(device='phone-0001', data='A', base='')[0] == 200
    assert load('web-000001')['data'] == 'A' and put(device='phone-0001')[1] == put(device='phone-0001', data='B')[1] == {'why': 'device'}   # 웹에서 켜면 폰은 멈춤
    assert put(device='web-000001', data='C')[0] == put(device='web-000001')[0] == 200 and db[7] == 'C'
    assert put(device='pc-0000001', data='D', base=game.rev('A'), start=True)[1] == {'why': 'rev'} and db[7] == 'C'   # 서버 없이 하던 옛 저장이 새 저장을 덮지 않음
    assert put(device='pc-0000001', data='D', base=game.rev('C'), start=True)[0] == 200 and put(device='web-000001')[1] == {'why': 'device'}
    game.holders.clear()   # 서버를 다시 켬
    assert put(device='web-000001', data='E', base=game.rev('C'))[1] == {'why': 'rev'} and put(device='pc-0000001', data='E', base=game.rev('D'))[0] == 200
    assert put()[0] == put(data='')[0] == put(data=3)[0] == put(device='x')[0] == 400 and put(data='F')[0] == 200   # 예전 게임은 device 없이 보냄
    game.token_user, game.load_progress, game.save_progress = real_db
    game.holders.clear()

    # 웹에서 바로 하기: 한 명씩 + 대기 줄
    assert ask(game.get_progress)[0] == ask(game.put_progress, {'data': 'x'})[0] == 401
    was, os.environ['JHOHNO_STREAM_KEY'] = os.environ.get('JHOHNO_STREAM_KEY', ''), 'k'
    keep, game.new_token, game.drop_token = (game.new_token, game.drop_token), lambda uid: f'token-of-{uid}', lambda h: None
    auth.sessions['h'] = ({'id': 8, 'nickname': '영희', 'email': 'y'}, auth.time.time() + 60)

    def pc(do, body, key='k'):
        async def stream():
            yield json.dumps(body).encode()
        r = asyncio.run(do(NS(headers={'x-stream-key': key}, stream=stream)))
        return r.status_code, json.loads(r.body)
    beat = lambda state, key='k': pc(game.stream_set, {'url': 'https://a.example.com', 'state': state}, key)[0]
    see = lambda sid='': ask(game.stream_state, sid=sid)[1]
    assert see('g')['state'] == 'off' and beat('ready', '') == beat('ready', 'x') == 403 and beat('ready') == 200
    assert see('g')['can'] and not see()['can'] and ask(game.play)[0] == ask(game.queue)[0] == 401
    url = ask(game.play, sid='g')[1]['url']
    ticket = url.split('#t=')[1]
    assert see('g')['mine'] and see('h')['state'] == 'turn' and ask(game.play, sid='h')[0] == 409   # 철수가 들어오는 중
    assert pc(game.seat_check, {'ticket': ticket}, 'x')[0] == 403 and pc(game.seat_check, {'ticket': 'no'})[0] == 404
    assert pc(game.seat_check, {'ticket': ticket}) == (200, {'token': 'token-of-7'}) and beat('busy') == 200
    ask(game.queue, sid='h')
    assert (see('h')['waiting'], see('h')['place'], see('h')['can'], see()['waiting']) == (1, 1, False, 1)
    beat('hold')
    assert ask(game.play, sid='g')[1]['url'] == url and ask(game.play, sid='h')[0] == 409   # 방금 나간 사람만 돌아올 수 있음
    beat('loading'), beat('ready')
    assert pc(game.seat_check, {'ticket': ticket})[0] == 404 and not see('g')['can'] and see('h')['can']   # 줄 선 사람 차례
    game.line[8]['turn'] = 0
    assert see('g')['can'] and see('g')['waiting'] == 0   # 차례를 놓치면 줄에서 빠짐
    ask(game.queue, sid='h')
    assert ask(game.queue, {'leave': True}, 'h')[1]['waiting'] == 0
    os.environ['JHOHNO_STREAM_KEY'] = was
    game.new_token, game.drop_token = keep
    game.stream.update(until=0)
    game.seat.clear()
    del auth.sessions['h']
    del auth.sessions['g']


def test_outside():
    ask = lambda ip, *heads: outside.outside_ip({'client': (ip, 1), 'headers': [(b'cf-connecting-ip', h) for h in heads]})
    assert (ask('127.0.0.1', b'1.2.3.4'), ask('127.0.0.1'), ask('192.168.0.5', b'1.2.3.4')) == ('1.2.3.4', None, '192.168.0.5')
    outside.PROXY = b'x-real-ip'   # 배포한 서버: 서비스가 적어 준 주소로 셈
    via = lambda *heads: outside.outside_ip({'client': ('10.0.0.1', 1), 'headers': [(b'cf-connecting-ip', b'9.9.9.9'), *((b'x-real-ip', h) for h in heads)]})
    assert (via(b'1.2.3.4'), via(b'6.6.6.6', b'1.2.3.4'), via(b'1.2.3.4, 10.0.0.2'), via()) == ('1.2.3.4', '1.2.3.4', '1.2.3.4', '10.0.0.1')
    seen = []

    async def app(scope, *_):
        seen.append((scope['client'][0], scope['tunnel'], scope['https']))
    asyncio.run(outside.Outside(app)({'type': 'http', 'method': 'GET', 'path': '/', 'client': ('10.0.0.1', 1), 'headers': [(b'x-real-ip', b'1.2.3.4')]}, None, None))
    outside.PROXY = b''
    asyncio.run(outside.Outside(app)({'type': 'http', 'method': 'GET', 'path': '/', 'client': ('127.0.0.1', 1), 'headers': [(b'cf-connecting-ip', b'1.2.3.4')]}, None, None))
    assert seen == [('1.2.3.4', False, True), ('1.2.3.4', True, True)]
    ai = lambda who: outside.refuse('POST', '/ai/zero-chat', who) is None   # 1번 방도 막힘
    assert [ai('w') for _ in range(21)] == [True] * 20 + [False] and ai('v')
    for path in ('/docs', '/openapi.json', '/rooms/room2/docs/school_rules.md', '/rooms/room2/tools/make_dice.py', '/a/.env', '/a/B.ZIP'):
        assert outside.refuse('GET', path, 'x').status_code == 404, path
    for path in ('/', '/robots.txt', '/sitemap.xml', '/rooms/room2/docs/storybook/index.html', '/rooms/room2/play/play.css', '/api/auth/me'):
        assert outside.refuse('GET', path, 'x') is None, path
    assert [outside.refuse('POST', '/api/auth/login', 'y') is None for _ in range(11)] == [True] * 10 + [False]
    assert outside.refuse('POST', '/api/auth/login', 'z') is None   # 다른 사람은 그대로


def test_chat_short():
    async def run():
        chat.AWAY, was = 0.1, chat.AWAY
        me = chat.Client('room-4', '다솜')
        chat.enter(me)
        first = ''.join([s async for s in chat.listen_short(me, 'n1')])
        assert 'id: n1' in first and '"history"' in first and chat.waiting['n1'] is me
        assert chat.waiting.pop('n1') is me   # 바로 다시 이어짐
        chat.post('room-4', type='msg', nick='가람', text='hi')
        assert '"hi"' in ''.join([s async for s in chat.listen_short(me, 'n1')])
        await asyncio.sleep(0.3)   # 안 돌아옴 → 나감
        assert me not in chat.clients and not chat.waiting
        chat.AWAY = was
    asyncio.run(run())


def test_admin():
    good = {'room': 1, 'run': '123', 'seconds': 5}
    assert admin.check_play(good) == {**good, 'result': 'playing', 'score': None} and admin.check_play({**good, 'result': 'clear', 'score': 900})
    for change in ({'room': 2}, {'room': True}, {'room': '1'}, {'run': 'a b'}, {'run': None}, {'seconds': -1}, {'seconds': 1.5}, {'result': 'x'}, {'result': []}, {'score': '9'}, {'score': -1}):
        assert admin.check_play({**good, **change}) is None, change
    keep, admin.is_admin = admin.is_admin, lambda uid: uid == 1
    auth.sessions.update(a=({'id': 1}, auth.time.time() + 60), b=({'id': 2}, auth.time.time() + 60))
    see = lambda sid: asyncio.run(admin.only_admin(NS(cookies={'esc_sid': sid}), lambda: {'secret': 1})).status_code
    assert (see('a'), see('b'), see('')) == (200, 403, 401)   # 관리자만
    admin.is_admin = keep
    del auth.sessions['a'], auth.sessions['b']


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
    for good in ('abcde1234!', 'Ab1!@#$%^&*', r'''a1"'<>\/~`|;:,.?'''):   # 영문·숫자·특수문자가 모두 있어야 됨
        assert auth.broken('password', good) is None, good
    for bad in ('abc123!@#', 'abcde12345', 'abcdefghi!', '123456789!', 'abcde 1234!', '비밀번호abcde1234!', 'abcde1234!\n', 'a1!' * 34):
        assert auth.broken('password', bad), bad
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
    old, new = {'password': 'oldpass1234'}, {'next': 'newpass567!', 'next2': 'newpass567!'}
    for do in (auth.password, auth.withdraw):
        assert [ask(b, sid, do)[0] for b, sid in (({**new}, 'me'), ({**new, 'password': 'wrong'}, 'me'), ({**new, 'password': ['x']}, 'me'), ({**old, **new}, 'none'))] == [403, 403, 403, 401]
    for bad in ({}, {'next': 'short', 'next2': 'short'}, {**new, 'next2': 'other56789'}):
        assert ask({**old, **bad}, do=auth.password)[0] == 400
    assert not done and len(auth.sessions) == 3
    assert ask({**old, **new}, do=auth.password)[0] == 200 and done == [(1, 'newpass567!', 'me')] and set(auth.sessions) == {'me', 'other'}   # 다른 기기만 로그아웃
    assert ask(old, do=auth.withdraw)[0] == 200 and done[1:] == [(1,)] and set(auth.sessions) == {'other'}
    auth.find_user, auth.save_password, auth.delete_user = real
    auth.sessions.clear()


def test_restore():
    """서버를 다시 켠 뒤(메모리가 빈 뒤) 쿠키만으로 로그인을 되찾음"""
    sid, other, asked = 'a' * 64, 'b' * 64, []
    real = auth.find_session

    def find(s):
        asked.append(s)
        if len(asked) == 1:
            raise auth.pymysql.OperationalError(2003, 'DB 꺼짐')
        return ({'id': 1}, auth.time.time() + 60) if s == sid else None
    auth.find_session = find
    req = lambda s: NS(cookies={'esc_sid': s} if s else {})

    def come(s):
        asyncio.run(auth.restore(req(s)))
        return auth.get_session(req(s))
    assert come(sid) is None and come(sid) == {'id': 1} and come(sid) == {'id': 1} and asked == [sid, sid]   # DB 오류 뒤에는 다시 찾고, 찾은 뒤에는 메모리에서
    assert come(other) is None and come(other) is None and asked[2:] == [other]   # 없던 쿠키로는 한 번만 찾음
    assert come('') is None and come("x' OR 1=1") is None and len(asked) == 3   # 우리 쿠키 모양이 아니면 DB 를 부르지 않음
    auth.find_session = real
    auth.sessions.clear()
    auth.gone.clear()


def test_scores():
    """3번 방은 제 계산법과 화면 시계로, 1번 방은 서버 시계로 점수를 냄 (DB 는 가짜)"""
    from fastapi import FastAPI
    from fastapi.testclient import TestClient
    app = FastAPI()
    app.include_router(scores.router)
    names = ('get_session', 'fetch_run', 'save_clear', 'log_play')
    real, saved, row = {n: getattr(scores, n) for n in names}, [], {}
    scores.get_session = lambda req: {'id': 1, 'role': 'user'}
    scores.fetch_run = lambda run, uid: row or None
    scores.save_clear = lambda *a: saved.append(a)
    scores.log_play = lambda *a: None

    def clear(ago, counted=0, room=3, cleared=0, **b):   # ago: 서버가 판을 연 지 몇 초 됐는지, counted: 서버가 센 힌트
        row.clear()
        row.update(room=room, started_at=scores.time.time() - ago, paid=counted, cleared=cleared)
        res = TestClient(app).post('/api/scores/clear', json={'run': 'a' * 32, 'room': room, 'ending': 'true', **b})
        got = res.json()
        return (got['score'], got['stars'], got['time']) if res.status_code == 200 else res.status_code
    try:
        assert clear(549, 1, time=549, wrong=1) == (943, 3, 549)
        assert clear(549, 1, time=549, wrong=1, ending='normal') == (643, 1, 549)
        assert clear(549, 0, time=549, paid=3) == (903, 3, 549) and clear(549, 3, time=549, paid=0) == (903, 3, 549)   # 힌트는 둘 중 많은 쪽
        assert clear(7800, time=600) == (950, 3, 600)   # 두 시간 쉬었다 이어 함
        assert clear(100, time=900) == (875, 2, 900)    # 게스트로 하다 방 안에서 가입함
        assert clear(290, time=290) == (1028, 3, 290)
        assert clear(5, time=900) == 403 and clear(900, time=5) == 403 and clear(900, time=600, cleared=1) == 409
        assert clear(700, 1, room=1, time=5) == (scores.calc_score(scores.ROOM_CONF[1], 700, 1) + (700,))   # 1번 방은 보낸 시간을 믿지 않음
        assert saved[0][3:5] == (943, 3)
    finally:
        for n, f in real.items():
            setattr(scores, n, f)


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


def test_score_formula():
    """화면(records.js, room3/config.js)과 같은 식인지: 값은 frontend/src/records.test.js 와 같은 표"""
    conf = {'level': 2, 'base': 1200, 'hint': 50}
    assert [scores.calc_score(conf, t, paid)[0] for t, paid in ((0, 0), (600, 2), (99999, 0))] == [1100, 700, 100]
    assert [scores.calc_score(conf, t, paid)[1] for t, paid in ((400, 0), (400, 1), (800, 0), (801, 0))] == [3, 2, 2, 1]
    for args, want in (((0, 0, 0, 'true'), (1100, 3)), ((720, 0, 0, 'true'), (920, 3)), ((720, 1, 0, 'true'), (910, 3)), ((720, 2, 0, 'true'), (890, 2)), ((720, 3, 0, 'true'), (860, 2)),
                       ((900, 10, 0, 'true'), (575, 1)), ((480, 3, 0, 'normal'), (620, 1)), ((720, 0, 4, 'true'), (880, 2)), ((720, 0, 99, 'true'), (820, 2)), ((1300, 99, 99, 'normal'), (100, 1)),
                       ((800, 0, 0, 'true'), (900, 3)), ((800, 0, 1, 'true'), (890, 2))):   # 별 셋은 딱 900점부터
        assert scores.room3_score(*args) == want, args
    assert scores.score_of(3, 720, 1, 0, 'true') == (910, 3)
    assert scores.score_of(4, 720, 1, 9, 'true') == scores.calc_score(scores.ROOM_CONF[4], 720, 1)   # 오답·결말은 3번 방만 셈
    # 서버 ROOM_CONF 가 각 방 config.js 의 level·score.base·score.hint 와 같은지 (회원·게스트 점수가 갈리지 않게)
    root = os.path.join(os.path.dirname(__file__), '..', 'lobby', 'rooms')
    for room in (1, 4):
        text = open(os.path.join(root, f'room{room}', 'config.js'), encoding='utf-8').read()
        level = int(re.search(r'\blevel:\s*(\d+)', text).group(1))
        base, hint = (int(n) for n in re.search(r'score:\s*\{\s*base:\s*(\d+),\s*hint:\s*(\d+)', text).groups())
        assert (scores.ROOM_CONF[room]['level'], scores.ROOM_CONF[room]['base'], scores.ROOM_CONF[room]['hint']) == (level, base, hint), room
    assert scores.score_of(1, 5400, 0, 0, '')[0] == 1000   # 1번 방: 1시간 30분 클리어 & 노힌트 = 1000점 (config.js 주석)


def test_read_json():
    def read(*parts, limit=4096):
        async def stream():
            for p in parts:
                yield p
        return asyncio.run(http_utils.read_json(NS(stream=stream), limit))

    def fails(*parts, **kw):
        try:
            read(*parts, **kw)
        except ValueError:
            return True
        return False
    raw = '{"a":"가가"}'.encode()
    assert read(raw[:7], raw[7:]) == {'a': '가가'}   # 한글 한 글자가 두 조각으로 나뉘어 와도 됨
    assert read(raw, limit=10) == {'a': '가가'} and fails(raw, limit=9)   # 바이트가 아니라 글자 수로 셈
    assert read() == {} and read(b'[1,2]') == {} and read(b'"x"') == {}   # 빈 요청, 묶음({})이 아닌 값
    assert fails(b'{') and fails(b'\xff') and fails(b' ' * 41, limit=10)
    assert http_utils.items([1]) == [1] and http_utils.items('ab') == http_utils.items(None) == http_utils.items({'a': 1}) == []
    assert http_utils.pick({'a': 1}, 'a') == 1 and http_utils.pick({'a': 1}, 'b') is None and http_utils.pick({'a': 1}, ['a']) is None


def test_saves():
    """중간 저장: 입력 검사와 깨진 칸 (DB 는 가짜)"""
    assert [saves.room_of(v) for v in (1, '3', 4)] == [1, 3, 4]
    assert [saves.room_of(v) for v in (0, 5, '03', 3.0, True, None, 'x', [1])] == [0] * 8
    asked, found = [], [{'room': 1, 'data': '{"spent": 5}'}, {'room': 3, 'data': '{깨짐'}]
    real, saves.query = saves.query, lambda sql, args: asked.append((sql.split()[0], args)) or found

    def ask(do, body=None, sid='s', **kw):
        async def stream():
            yield json.dumps(body).encode()
        r = asyncio.run(do(NS(cookies={'esc_sid': sid}, stream=stream), **kw))
        return r.status_code, json.loads(r.body)
    auth.sessions['s'] = ({'id': 7}, auth.time.time() + 60)
    try:
        assert ask(saves.list_saves) == (200, {'ok': True, 'saves': {'1': {'spent': 5}}})   # 깨진 칸은 빼고 나머지는 줌
        assert ask(saves.put_save, {'room': 3, 'data': {'a': 1}})[0] == 200 and asked[-1] == ('INSERT', (7, 3, '{"a": 1}'))
        assert ask(saves.drop_save, room='3')[0] == 200 and asked[-1] == ('DELETE', (7, 3))
        asked.clear()
        for bad in ({'room': 9, 'data': {}}, {'data': {}}, {'room': 3}, {'room': 3, 'data': '글자'}, {'room': 3, 'data': {'a': 'x' * saves.MAX_CHARS}}):
            assert ask(saves.put_save, bad)[0] == 400, str(bad)[:60]
        assert ask(saves.drop_save, room='9')[0] == 400
        for do, kw in ((saves.list_saves, {}), (saves.put_save, {}), (saves.drop_save, {'room': '3'})):   # 로그인 안 함
            assert ask(do, {'room': 3, 'data': {}}, 'none', **kw)[0] == 401
        assert not asked   # 거절한 요청은 DB 까지 가지 않음
    finally:
        saves.query = real
        del auth.sessions['s']


def test_login_device():
    phone = 'Mozilla/5.0 (Linux; Android 15) Chrome/130 Mobile Safari/537.36'
    device = lambda *a: logs.log_login(7, *a).args[-1]
    assert device('login', phone) == (7, 'login', 'phone') and device('signup', 'Mozilla/5.0 (Windows NT 10.0)') == (7, 'signup', 'pc')
    assert device('game', phone) == (7, 'game', 'app') and device('game') == (7, 'game', 'game') and device('login') == (7, 'login', 'pc')


def test_jhohno_providers():
    """AI 를 부르는 차례와 대답 읽기 (부르는 함수는 가짜)"""
    names = ('GEMINI_API_KEY', 'OPENAI_API_KEY', 'JHOHNO_ARGO_MODELS')
    was, real, asked = {n: os.environ.get(n) for n in names}, (jhohno_argo.chat_json, jhohno_ai.post_chat), []
    os.environ.update(dict.fromkeys(names, ''))
    try:
        assert jhohno_argo.providers() == [] == jhohno_ai.providers()   # 키가 없으면 아무도 안 부름
        os.environ.update(GEMINI_API_KEY='g', OPENAI_API_KEY='o', JHOHNO_ARGO_MODELS=' m1, ,m2 ')
        assert [(p['name'], p['key']) for p in jhohno_argo.providers()] == [('Gemini(m1)', 'g'), ('Gemini(m2)', 'g'), ('OpenAI', 'o')]   # OpenAI 는 맨 뒤

        answers = {'a': RuntimeError(), 'b': None, 'c': {'no': 1}, 'd': {'yes': 1}, 'e': {'yes': 2}}

        async def fake(p, *_):
            asked.append(p['name'])
            if isinstance(answers[p['name']], Exception):
                raise answers[p['name']]
            return answers[p['name']]
        jhohno_argo.chat_json = fake
        first = lambda who: asyncio.run(jhohno_argo.first_good([{'name': n} for n in who], '', '', 10, 5, lambda z: z.get('yes')))
        assert first('abcde') == 1 and asked == list('abcd')   # 오류·빈 답·검사 탈락은 넘기고, 되면 거기서 멈춤
        assert first('abc') is None

        res, calls = {}, []

        async def post(*a):
            calls.append(a)
            return res['now']
        jhohno_ai.post_chat = post

        def ask(status, text, model='시험-모델'):
            res['now'] = NS(is_success=status == 200, status_code=status, text=text, json=lambda: {'choices': [{'message': {'content': text}}]})
            return asyncio.run(jhohno_ai.chat_json({'name': 'x', 'model': model, 'key': 'k', 'base': 'b', 'spare': 0, 'extra': {}}, '', '', 10))
        assert ask(200, '```json\n{"q": 1}\n```') == {'q': 1} and ask(200, '그냥 글') is None and ask(500, '') is None
        for text, minutes in (('Please retry in 1h2m3s.', 62), ('Please retry in 30s.', 1), ('quota', 1)):
            jhohno_ai.skip_until.clear()
            assert ask(429, text) is None and abs(jhohno_ai.skip_until['시험-모델'] - jhohno_ai.time.time() - minutes * 60) < 5, text
        n = len(calls)
        assert ask(200, '{"q": 1}') is None and len(calls) == n   # 쉬는 모델은 부르지 않음
        assert ask(200, '{"q": 1}', '다른-모델') == {'q': 1}
    finally:
        jhohno_argo.chat_json, jhohno_ai.post_chat = real
        jhohno_ai.skip_until.clear()
        for n, v in was.items():
            os.environ.pop(n, None) if v is None else os.environ.update({n: v})


def call(do, body=None, sid='', **kw):
    """API 함수를 서버 없이 바로 부름 → (상태 번호, 답)"""
    async def stream():
        yield json.dumps(body or {}).encode()
    r = asyncio.run(do(NS(cookies={'esc_sid': sid}, headers={}, client=NS(host='t'), scope={}, stream=stream), **kw))
    return r.status_code, json.loads(r.body)


def fake_cursor(asked, *results):
    """DB 흉내: 물은 말은 asked 에 적고, 답은 results 를 차례로 줌"""
    left = list(results)

    @contextmanager
    def cursor():
        yield NS(execute=lambda sql, args=(): asked.append(args), fetchall=lambda: left.pop(0))
    return cursor


def test_score_table():
    """1·4번 방: 화면과 같은 표 (frontend/src/lobby.test.js)"""
    for room, elapsed, paid, score, stars in ((1, 600, 0, 1178, 3), (1, 600, 1, 1078, 2), (1, 5400, 0, 1000, 3), (1, 5401, 0, 1000, 2), (1, 10800, 2, 600, 2), (1, 10801, 0, 800, 1),
                                              (4, 60, 0, 1114, 3), (4, 140, 0, 1000, 3), (4, 141, 0, 999, 2), (4, 280, 1, 750, 2), (4, 281, 0, 799, 1), (4, 999999, 0, 100, 1)):
        assert scores.score_of(room, elapsed, paid, 0, '') == (score, stars), (room, elapsed, paid)


def test_clear_rules():
    """클리어 저장: 회원은 서버 기록으로만, 관리자는 시험 저장 가능 (DB 는 가짜)"""
    names = ('get_session', 'fetch_run', 'save_clear', 'log_play', 'create_run', 'add_hint')
    real, saved, hints, now = {n: getattr(scores, n) for n in names}, [], [], {'user': None, 'row': None}
    scores.get_session = lambda req: now['user']
    scores.fetch_run = lambda run, uid: now['row']
    scores.save_clear = lambda *a: saved.append(a)
    scores.log_play = lambda *a: None
    scores.create_run = lambda uid, room: f'run-{uid}-{room}'
    scores.add_hint = lambda *a: hints.append(a)
    run = 'a' * 32

    def clear(ago=1000, paid=0, row_room=None, **b):
        now['row'] = {'room': row_room or b['room'], 'started_at': scores.time.time() - ago, 'paid': paid, 'cleared': 0}
        status, got = call(scores.clear_run, {'run': run, **b})
        return (got['score'], got['stars']) if status == 200 else status
    try:
        assert clear(room=4) == call(scores.start_run, {'room': 4})[0] == call(scores.record_hint, {'run': run})[0] == 401   # 로그인 안 함
        now['user'] = {'id': 1, 'role': 'user'}
        for bad, status in (({'room': 2}, 400), ({'room': 'x'}, 400), ({'room': None}, 400), ({'room': 4, 'ending': 'x' * 81}, 400), ({'room': 4, 'run': 'zz'}, 403), ({'room': 4, 'run': None}, 403),
                            ({'room': 4, 'row_room': 3}, 403), ({'room': 4, 'ago': 30}, 403), ({'room': 1, 'ago': 500}, 403)):   # 다른 방의 판, 너무 빠른 클리어
            assert clear(**bad) == status, bad
        assert not saved
        assert clear(ago=140.5, paid=2, room=4, score=9999) == (900, 2)   # 보낸 점수는 안 믿고, 힌트는 서버가 센 것으로
        for odd in ({'paid': 0}, {'wrong': -1}, {'wrong': True}, {'wrong': '9'}):   # 이상한 값은 0 으로
            assert clear(room=3, time=720, ending='true', **odd) == (920, 3), odd
        assert clear(room=3, time=720, ending=['true']) == (620, 1)   # 글자가 아닌 결말은 없는 셈

        now['user'] = {'id': 9, 'role': 'admin'}
        test = lambda **b: (lambda got: (got['score'], got['stars'], got['time']))(call(scores.clear_run, {'room': 4, **b})[1])
        assert test(time=140) == (1000, 3, 140) and saved[-1][1] is None   # 관리자는 판 번호 없이도
        assert [test(score=n)[1] for n in (800, 799, 500, 499)] == [3, 2, 2, 1] and test(score=800) == (800, 3, 10)
        assert test(time=140, score=10001) == test(time=140, score=True) == (1000, 3, 140)

        assert call(scores.start_run, {'room': '3'})[1] == {'ok': True, 'run': 'run-9-3', 'is_admin': True}
        assert [call(scores.start_run, {'room': r})[0] for r in (2, 'x', None, [1])] == [400] * 4
        assert call(scores.record_hint, {'run': run})[0] == call(scores.record_hint, {'run': "x' OR 1=1"})[0] == 200 and hints == [(run, 9)]
    finally:
        for n, f in real.items():
            setattr(scores, n, f)


def test_score_rows():
    """DB 줄 → 화면에 보낼 모양 (DB 는 가짜)"""
    asked, real = [], (scores.cursor, scores.query_board, admin.cursor, admin.make_tables, admin.rows)
    try:
        scores.cursor = fake_cursor(asked, [{'n': '가람', 's': Decimal('1800')}, {'n': '나래', 's': Decimal('900')}])
        assert json.loads(json.dumps(scores.query_board(7))) == [{'n': '가람', 's': 1800, 'rank': 1}, {'n': '나래', 's': 900, 'rank': 2}] and asked == [(7,)]
        scores.cursor = fake_cursor(asked, [{'room': 3}], [{'room': 3, 'ending_id': 'normal'}, {'room': 1, 'ending_id': 'clear_defend'}, {'room': 3, 'ending_id': 'true'}])
        assert scores.query_me(1) == ([{'room': 3}], {'3': ['normal', 'true'], '1': ['clear_defend']})
        scores.query_board = lambda days: days
        assert [call(scores.board, kind=k)[1]['rows'] for k in ('week', 'month', 'x')] == [7, 30, 30]

        admin.make_tables, admin.cursor = lambda: None, fake_cursor(asked, [{'plays_n': Decimal('3'), 'total_sec': None, 'created_at': Decimal('1.9'), 'nickname': '가람'}])
        assert admin.rows('') == [{'plays_n': 3, 'total_sec': None, 'created_at': 1, 'nickname': '가람'}]
        asked.clear()
        admin.rows = lambda sql, args=(): asked.append(args) or []
        admin.make_users('50%_\\', 2)   # 찾는 말의 % _ \ 는 글자 그대로
        assert asked == [('%50\\%\\_\\\\%', '%50\\%\\_\\\\%', admin.PAGE, admin.PAGE * 2)]
    finally:
        scores.cursor, scores.query_board, admin.cursor, admin.make_tables, admin.rows = real


def test_signup():
    """가입·로그인 입력 검사 (DB·메일 서버 확인은 가짜)"""
    good = {'userid': 'member01', 'name': '홍길동', 'email': 'Hong@Example.com', 'nickname': '길동', 'password': 'abcde1234!', 'password2': 'abcde1234!'}
    mx, made, real = [], [], (auth.has_valid_mx, auth.insert_user, auth.find_user)

    async def fake_mx(email):
        mx.append(email)
        return email.endswith('@example.com')

    def insert(u):
        if u['userid'] == 'taken01':
            raise auth.pymysql.IntegrityError(1062, "Duplicate entry 'taken01' for key 'users.userid'")
        made.append(dict(u))
        return 42
    auth.has_valid_mx, auth.insert_user = fake_mx, insert
    auth.find_user = lambda userid, pw: {'id': 42, 'nickname': '길동'} if pw == good['password'] else None
    auth.sessions.clear()
    try:
        for change in ({'userid': 'short'}, {'userid': '한글아이디예요'}, {'name': '홍<b>'}, {'email': 'a@b'}, {'email': '한글@example.com'}, {'nickname': '길 동'}, {'nickname': ''}, {'nickname': None},
                       {'password': 'short1!', 'password2': 'short1!'}, {'password2': 'abcde1234?'}, {'password': ['x']}):
            assert call(auth.signup, {**good, **change})[0] == 400, change
        assert not mx and not made   # 모양이 틀리면 메일 서버까지 가지 않음
        assert call(auth.signup, {**good, 'email': 'a@nowhere.test'})[0] == 400 and not made
        status, got = call(auth.signup, {**good, 'userid': 'taken01'})
        assert status == 409 and '아이디' in got['error'] and not auth.sessions
        status, got = call(auth.signup, good)
        assert status == 201 and got['user'] == {'id': 42, 'userid': 'member01', 'name': '홍길동', 'email': 'hong@example.com', 'nickname': '길동', 'role': 'user', 'photo': ''}   # 비밀번호는 돌려주지 않음
        assert made[0]['password'] == good['password'] and len(auth.sessions) == 1

        before = set(auth.sessions)
        assert [call(auth.login, b)[0] for b in ({'userid': 'member01'}, {'password': 'x'}, {'userid': 'member01', 'password': ['x']})] == [400] * 3
        assert call(auth.login, {'userid': 'member01', 'password': 'wrong'})[0] == 401 and set(auth.sessions) == before
        assert call(auth.login, {'userid': 'member01', 'password': good['password']})[0] == 200
        assert len(auth.sessions) == 1 and not before & set(auth.sessions)   # 새로 로그인하면 앞의 로그인은 끊김

        for key, word in (('users.email', '이메일'), ('nickname', '닉네임'), ('users.other', '등록된')):
            r = auth.db_error(auth.pymysql.IntegrityError(1062, f"Duplicate entry 'userid' for key '{key}'"))
            assert r.status_code == 409 and word in json.loads(r.body)['error'], key
        assert auth.db_error(auth.pymysql.OperationalError(2003, '꺼짐')).status_code == 503
    finally:
        auth.has_valid_mx, auth.insert_user, auth.find_user = real
        auth.sessions.clear()


def test_session_end():
    now = auth.time.time()
    auth.sessions.update(old=({'id': 1}, now - 1), a=({'id': 1}, now + 60), b=({'id': 1}, now + 60), c=({'id': 2}, now + 60))
    see = lambda sid: auth.get_session(NS(cookies={'esc_sid': sid}))
    assert see('old') is None and 'old' not in auth.sessions and see('a') == {'id': 1}   # 끝난 로그인은 지움
    auth.drop_sessions(1, keep='a')
    assert set(auth.sessions) == {'a', 'c'}
    auth.drop_sessions(1)
    assert set(auth.sessions) == {'c'}
    auth.sessions.clear()


def test_chat_send():
    say = lambda **b: call(chat.send, {'ch': 'room-2', 'nick': '시험이', 'text': '안녕', **b})[0]
    assert say(text=' 안녕\n ') == 200
    last = chat.history['room-2'][-1]
    assert (last['type'], last['nick'], last['text']) == ('msg', '시험이', '안녕')
    n = len(chat.history['room-2'])
    for bad in ({'ch': 'room-9'}, {'ch': ['lobby']}, {'nick': ' '}, {'text': '\n'}, {'text': None}):
        assert say(**bad) == 400, bad
    assert len(chat.history['room-2']) == n
    assert [say() for _ in range(5)] == [200] * 4 + [429] and say(nick='다른이') == 200   # 도배는 그 사람만 막음

    event = lambda **b: call(chat.event, {'kind': 'clear', 'nick': '시험이', 'room': 3, 'title': '붉은 댕기', 'time': '9:05', **b})[0]
    assert event() == 200
    last = chat.history['lobby'][-1]
    assert last['kind'] == 'clear' and all(w in last['text'] for w in ('시험이', '3번 방', '붉은 댕기', '9:05'))
    assert event(kind='fail') == 200 and chat.history['lobby'][-1]['kind'] == 'fail'
    assert [event(room=r) for r in (5, 0, None)] == [400] * 3 and event(nick='') == 400
    for i in range(chat.HISTORY_MAX + 5):
        chat.post('room-1', type='msg', nick='가', text=str(i))
    assert [chat.history['room-1'][k]['text'] for k in (0, -1)] == ['5', str(chat.HISTORY_MAX + 4)]   # 오래된 글부터 잊음


def test_limiter_window():
    at, real = [0], http_utils.time
    http_utils.time = NS(monotonic=lambda: at[0])
    try:
        limited = http_utils.limiter(60, 2)

        def ask(t):
            at[0] = t
            return limited('a')
        assert [ask(t) for t in (0, 1, 2)] == [False, False, True]
        assert ask(60.5) is True and ask(200) is False   # 막힌 요청도 세므로 쉬어야 풀림
    finally:
        http_utils.time = real


def test_yeonhwa_ask():
    """AI 에게 보내는 말과 답 거르기 (부르는 함수는 가짜)"""
    asked, answer, real = [], {'now': '돌쇠는 말수가 적소.'}, yeonhwa_ai.ask_ai

    async def fake(system, user, *_):
        asked.append((system, user))
        return answer['now']
    yeonhwa_ai.ask_ai = fake

    def ask(**b):
        got = asyncio.run(yeonhwa_ai.ask({'said': '뭐래?', **b}))
        return got, *asked[-1]
    try:
        line, system, user = ask(kind='chat', stage='open', servant='dolsoe', base='대본대답', recent=[f'<{i}>' for i in range(10)])
        assert line == answer['now'] and system == SYSTEM_CHAT
        assert all(w in user for w in ('[하인에게 되물음]', SERVANT['dolsoe']['open'], '대본대답', '뭐래?', '<4>', '<9>')) and '<3>' not in user   # 최근 6마디만
        assert SERVANT['dolsoe']['truth'] in ask(kind='chat', stage='truth', servant='dolsoe')[2]
        for b in ({'stage': 'page', 'servant': 'dolsoe'}, {'stage': 'locked', 'servant': 'dolsoe'}, {'stage': 'open', 'servant': 'evil'}, {'stage': 'open', 'servant': ['dolsoe']}):
            assert '[하인에게 되물음]' not in ask(kind='chat', **b)[2], b   # 2·3장의 아는 하인만
        _, system, user = ask(stage='truth', why='well', servant='dolsoe', base='대본대답')   # 흐림 대사: 하인·대본 대답은 안 씀
        assert system == SYSTEM and WHY['well'] in user and '대본대답' not in user and '[하인에게 되물음]' not in user
        for text in ('나는 연화요.', '', None):
            answer['now'] = text
            assert ask(kind='chat', stage='open')[0] is None, text
        answer['now'] = '돌쇠가 만나자 하였소.'   # 그 하인이 말하지 않는 것만 더 거름
        assert ask(kind='chat', stage='open', servant='dolsoe')[0] is None and ask(kind='chat', stage='open')[0]

        answer['now'], n = GOOD, len(asked)
        epilogue = lambda **b: asyncio.run(yeonhwa_ai.ask_epilogue(b))
        assert [epilogue(step=s) for s in (True, -1, 4, '0', None)] == [None] * 5 and len(asked) == n   # 없는 단계는 묻지도 않음
        got = epilogue(step=0, picked='고른말', hints=3, kind='free')
        assert len(got['lines']) == 2 and len(got['choices']) == 3 and got['voice'] is None
        assert '고른말' in asked[-1][1] and '힌트를 3번' in asked[-1][1] and '단, 첫 줄은' not in asked[-1][1]
        assert epilogue(step=3, hints='3', kind='free')['choices'] == [] and '단, 첫 줄은' in asked[-1][1] and '독자의 기록' not in asked[-1][1]
        assert epilogue(step=2) is None   # 이름이 떠오르는 지문이 없음 → 대본으로
    finally:
        yeonhwa_ai.ask_ai = real
    assert call(yeonhwa_ai.haze) == (200, {'line': None}) and call(yeonhwa_ai.epilogue) == (200, None)   # 키가 없으면 대본으로


def test_zero_chat():
    sent, real, res = [], zero_ai.post_chat, {'text': ' 알겠습니다. '}

    async def fake(body, key):
        sent.append(body['messages'])
        if res['text'] is None:
            raise RuntimeError
        return NS(raise_for_status=lambda: None, json=lambda: {'choices': [{'message': {'content': res['text']}}]})
    zero_ai.post_chat = fake
    ask = lambda **b: call(zero_ai.zero_chat, b, 'z')[1]['reply']
    me = {'role': 'user', 'content': '안녕'}
    try:
        assert call(zero_ai.zero_chat, {'messages': [me]}, '가짜')[0] == 401   # 로그인하지 않았으면 (쿠키만 있어도) 막음
        auth.sessions['z'] = ({'id': 7}, 9e9)
        assert ask(messages=[me]) is None and not sent   # 키가 없으면 부르지 않음
        os.environ['OPENAI_API_KEY'] = 'k'
        assert ask(systemPrompt='지시', messages=[me]) == '알겠습니다.' and sent[-1] == [{'role': 'system', 'content': '지시'}, me]
        assert ask(messages='x') and sent[-1] == [{'role': 'system', 'content': ''}]
        for res['text'] in ('  ', None):   # 빈 대답·오류면 게임이 준비된 대답을 씀
            assert ask(messages=[me]) is None
        n = len(sent)
        assert ask(systemPrompt='가' * 9000) is None and len(sent) == n   # 너무 긴 요청
        zero_ai._ZERO_USAGE[('user:7', zero_ai._kst_date_key())] = zero_ai.DAILY_ZERO_LIMIT   # 하루 한도는 다시 로그인해도 계정마다 이어 셈
        auth.sessions['z2'] = auth.sessions['z']
        code, r = call(zero_ai.zero_chat, {'messages': [me]}, 'z2')
        assert code == 429 and r['limitReached'] and len(sent) == n
    finally:
        zero_ai.post_chat = real
        zero_ai._ZERO_USAGE.clear()
        auth.sessions.pop('z', None), auth.sessions.pop('z2', None)
        os.environ['OPENAI_API_KEY'] = ''


def test_jhohno_quiz_stock():
    short = {'kind': 'short', 'q': '수도는?', 'answer': ' 서울 ', 'accept': ['서울시', '', None, *'abcdefg']}
    assert jhohno_ai.quiz_ok(short) == {'kind': 'short', 'q': '수도는?', 'choices': [], 'answer': '서울', 'accept': ['서울시', *'abcde']}
    assert jhohno_ai.quiz_ok({'kind': 'choice', 'q': '문제', 'choices': ['선물', '나', '다', '라'], 'answer': '2'}) is None   # 생일을 떠올리게 하는 보기
    assert jhohno_ai.quiz_ok(None) is None and len(jhohno_ai.tidy('가' * 100)) == 80

    made, real = [], jhohno_ai.make_quiz

    async def fake(lv, seen):
        made.append((lv, seen))
        return {'q': f'새 문제 {len(made)}'}
    jhohno_ai.make_quiz = fake
    take = lambda **b: asyncio.run(jhohno_ai.take_quiz(b))['q']
    try:
        jhohno_ai.stock[:] = [None, {'q': '하나'}, None, {'q': '셋'}]
        assert take(lv=99) == '셋' and jhohno_ai.stock[3] is None and not made   # 쌓아 둔 것부터, 난이도는 0~3 으로
        assert take(lv=1, seen=['하나']) == '새 문제 1' and made == [(1, ['하나'])]   # 이미 본 문제면 새로
        assert take(lv='x', seen='x') == '새 문제 2' and made[-1] == (0, []) and take(lv=float('inf')) == '새 문제 3'
        assert jhohno_ai.recent == ['셋', '새 문제 1', '새 문제 2', '새 문제 3']
    finally:
        jhohno_ai.make_quiz = real
        jhohno_ai.stock[:] = [None] * 4
        jhohno_ai.recent.clear()


def test_argo_ask():
    users, real = [], jhohno_argo.first_good

    async def fake(found, system, user, *_):
        users.append(user)
        return {'line': f'멍 {len(users)}', 'hint': 1}
    jhohno_argo.first_good = fake
    jhohno_argo.spoken.clear()

    async def many(n):
        for _ in range(n):
            await jhohno_argo.ask_argo({'said': '안녕', 'map': 'evil', 'helpN': 9})
    try:
        assert asyncio.run(jhohno_argo.ask_argo({'said': ' '})) == {'line': None, 'hint': 0} and not users
        asyncio.run(many(205))
        assert jhohno_argo.ARGO_MAPS['tiny'] in users[0] and '[helpN] 2' in users[0]   # 모르는 맵·너무 큰 값
        assert len(jhohno_argo.spoken) == 200 and '멍 5' not in jhohno_argo.spoken and '멍 6' in jhohno_argo.spoken   # 읽어 줄 수 있는 말은 최근 200개
        lake = {'said': '도와줘', 'map': 'tiny', 'objective': '벤치 쪽으로 · 앞을 막은 웅덩이 호수 건너기', 'helpN': 0}
        n = len(users)
        assert [asyncio.run(jhohno_argo.ask_argo(lake, who='가'))['hint'] for _ in range(4)] == [1, 2, 3, 3]   # 서버가 사람마다 힌트를 셈
        assert '솜털 씨앗을' not in users[n] and '솜털 씨앗을' in users[n + 2]   # 뒤 힌트는 때가 되어야 AI 에게 줌
        assert asyncio.run(jhohno_argo.ask_argo(lake, who='나'))['hint'] == 1
        assert jhohno_argo.argo_ok({'line': '① 던져 봐. ② 피해!'})['line'] == '던져 봐. 피해!'
        assert '2.6m 남았다' in jhohno_argo.argo_state('비가 와!   ·   물 높이 4.2m / 천장 8m') and '지금 바로 판다' in jhohno_argo.argo_state('물 높이 6.9m / 천장 8m')
        fair = lambda line, floor=6: jhohno_argo.argo_fair('school', f'{floor}층 둘러보고 엘리베이터 ▲ / ▼ 누르기', line)
        for bad in ('시계가 멈춘 건 1층이랑 달라서 이상한 것 같아.', '그럼 이 층은 이상한 게 맞네! ▼를 누르자.', '여기는 정상이야!', '어, 1층 교실에는 그림자가 없었어! 뭔가 이상한 거야. ▼를 눌러봐.', '문이 움직이는 건 분명 이상한 현상이야. 1층과 다르다고 확신한다면 ▼를 눌러서 내려가자.',
                    '문이 움직이는 건 1층에선 없던 일 같아. 1층과 다르다면 ▼를 눌러야 해.'):
            assert fair(bad) == jhohno_argo.SCHOOL_LINE, bad
        for good in ('하나라도 다르면 ▼, 다 똑같으면 ▲를 누르자.', '복도를 끝까지 걷고 교실 안도 들여다보자.', '이상한 것이 있으면 ▼, 없으면 ▲를 눌러.'):
            assert fair(good) == good, good
        assert jhohno_argo.argo_ok({'line': '물은 7m에서 멈춘다고 적혀 있어. [▼]를 눌러.'})['line'] == '물은 7m에서 멈춘대. ▼를 눌러.'
        assert fair('1층은 언제나 정상이야!', 1) == '1층은 언제나 정상이야!'
        assert not re.search('건너편 방 이야기|출구 이야기|좌표', jhohno_argo.ARGO_MAPS['cube'] + str(jhohno_argo.ARGO_SCENES['cube']))   # 큐브 숫자의 뜻은 아르고가 모름
        for where, scenes in jhohno_argo.ARGO_SCENES.items():
            for look, facts in scenes:
                assert where in jhohno_argo.ARGO_MAPS and not jhohno_argo.ARGO_BANNED.search(facts), look
        assert jhohno_argo.diary_ok({'diary': '가' * 60}) is None and jhohno_argo.diary_ok({'diary': '가' * 61})
    finally:
        jhohno_argo.first_good = real
        jhohno_argo.spoken.clear()
        jhohno_argo.helped.clear()


if __name__ == '__main__':
    for name, test in list(globals().items()):
        if name.startswith('test_'):
            test()
            print('통과', name)
