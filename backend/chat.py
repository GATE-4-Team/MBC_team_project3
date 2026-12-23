"""실시간 채팅: Server-Sent Events(받기) + POST(보내기)
  GET  /chat/stream?ch=lobby&nick=홍길동   실시간 수신 (채널: lobby, room-1 ~ room-4)
  POST /chat/send   { ch, nick, text }    메시지 전송
  POST /chat/event  { kind, nick, room, title, time }  탈출/실패 알림 → 로비에 공지
shortcut: 메모리에만 저장하고 인증이 없음(서버를 다시 켜면 기록이 사라짐), 기록을 남기거나 서버를 여러 개 띄우려면 DB 로
"""
import asyncio
import itertools
import json
import secrets
import time
from collections import defaultdict, deque
from dataclasses import dataclass, field

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from .config import CHANNELS, HISTORY_MAX
from .http_utils import clean, limiter, read_json, reply

router = APIRouter(prefix='/chat', tags=['채팅'])


@dataclass(eq=False)
class Client:
    ch: str
    nick: str
    box: asyncio.Queue = field(default_factory=asyncio.Queue)
    seen: float = 0   # listen_short: 마지막으로 끊긴 때


clients: set[Client] = set()
history = defaultdict(lambda: deque(maxlen=HISTORY_MAX))
seq = itertools.count(1)
waiting: dict[str, Client] = {}   # 터널로 들어온 사람: 번호 → 지금 이어져 있지 않은 연결
AWAY = 15                         # 이 안에 다시 이어지지 않으면 나간 것 (초)
limited = limiter(3, 5)   # 3초에 5개까지 (도배 방지)


def broadcast(ch: str, obj: dict):
    for c in clients:
        if c.ch == ch:
            c.box.put_nowait(obj)


def post(ch: str, **obj):
    msg = {'id': next(seq), 'ts': int(time.time() * 1000), 'ch': ch, **obj}
    history[ch].append(msg)
    broadcast(ch, msg)


def presence(ch: str):
    users = list(dict.fromkeys(c.nick for c in clients if c.ch == ch))
    broadcast(ch, {'type': 'presence', 'ch': ch, 'users': users, 'total': len({c.nick for c in clients})})


def nick_in(ch: str, nick: str) -> bool:
    return any(c.ch == ch and c.nick == nick for c in clients)


def enter(me: Client):
    was_here = nick_in(me.ch, me.nick)
    me.box.put_nowait({'type': 'history', 'ch': me.ch, 'msgs': list(history[me.ch])})
    clients.add(me)
    if not was_here:
        post(me.ch, type='sys', text=f'{me.nick}님이 들어왔어요')
    presence(me.ch)


def leave(me: Client):
    clients.discard(me)
    if not nick_in(me.ch, me.nick):
        post(me.ch, type='sys', text=f'{me.nick}님이 나갔어요')
    presence(me.ch)


async def listen(me: Client):
    try:
        enter(me)
        yield 'retry: 3000\n\n'
        while True:
            try:
                obj = await asyncio.wait_for(me.box.get(), 20)
                yield f'data: {json.dumps(obj)}\n\n'
            except TimeoutError:
                yield ': ping\n\n'
    finally:   # 창을 닫거나 연결이 끊김
        leave(me)


async def listen_short(me: Client, sid: str):
    """무료 터널은 답이 끝나야 넘겨줌 → 새 글이 오면 보내고 끝냄. 브라우저가 번호(Last-Event-ID)를 들고 바로 다시 이어짐"""
    try:
        try:
            out = [await asyncio.wait_for(me.box.get(), 25)]
        except TimeoutError:
            out = [{'type': 'ping'}]
        while not me.box.empty():
            out.append(me.box.get_nowait())
        yield f'retry: 200\nid: {sid}\n' + ''.join(f'data: {json.dumps(o)}\n\n' for o in out)
    finally:
        me.seen, waiting[sid] = time.monotonic(), me
        asyncio.get_running_loop().call_later(AWAY, gone, sid, me)


def gone(sid: str, me: Client):
    if time.monotonic() - me.seen >= AWAY * 0.9 and waiting.pop(sid, None):
        leave(me)


@router.get('/stream')
async def stream(req: Request, ch: str = '', nick: str = ''):
    nick = clean(nick, 30)
    if ch not in CHANNELS or not nick:
        return reply({'error': 'bad channel or nick'}, 400)
    if req.scope.get('tunnel'):
        sid = req.headers.get('last-event-id', '')
        me = waiting.pop(sid, None)
        if not me or (me.ch, me.nick) != (ch, nick):
            sid, me = secrets.token_urlsafe(12), Client(ch, nick)
            enter(me)
        return StreamingResponse(listen_short(me, sid), media_type='text/event-stream', headers={'Cache-Control': 'no-cache'})
    return StreamingResponse(listen(Client(ch, nick)), media_type='text/event-stream', headers={'Cache-Control': 'no-cache'})


@router.post('/send')
async def send(req: Request):
    try:
        b = await read_json(req)
    except ValueError:
        return reply({'error': 'bad request'}, 400)
    ch, nick, text = b.get('ch'), clean(b.get('nick'), 30), clean(b.get('text'), 200)
    if not isinstance(ch, str) or ch not in CHANNELS or not nick or not text:
        return reply({'error': 'invalid'}, 400)
    if limited(f'{req.client.host}|{nick}'):
        return reply({'error': '너무 빨라요. 잠시 후 다시 보내 주세요.'}, 429)
    post(ch, type='msg', nick=nick, text=text)
    return reply({'ok': True})


@router.post('/event')
async def event(req: Request):
    try:
        b = await read_json(req)
    except ValueError:
        return reply({'error': 'bad request'}, 400)
    nick, title, room, at = clean(b.get('nick'), 30), clean(b.get('title'), 30), str(b.get('room')), clean(b.get('time'), 8)
    if not nick or room not in ('1', '2', '3', '4') or limited(f'{req.client.host}|{nick}|ev'):
        return reply({'error': 'invalid'}, 400)
    if b.get('kind') == 'clear':
        post('lobby', type='sys', text=f'🎉 {nick}님이 {room}번 방 「{title}」을(를) {at} 만에 탈출했어요!', kind='clear')
    else:
        post('lobby', type='sys', text=f'🕯️ {nick}님이 {room}번 방 「{title}」에 영원히 갇혔어요…', kind='fail')
    return reply({'ok': True})
