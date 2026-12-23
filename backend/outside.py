"""바깥(Cloudflare 터널이나 다른 컴퓨터)에서 들어온 요청이 지나는 문. 이 컴퓨터에서 바로 온 요청은 그대로 지나감
  - 사람마다 따로 세도록 진짜 주소를 넣어 줌 (터널로 오면 모두 127.0.0.1 로 보임)
  - AI 요금 보호, 비밀번호 마구 넣어 보기 막기, 설계 문서·원본 파일·API 설명서 숨기기
"""
import re

from .http_utils import limiter, reply

HIDDEN = re.compile(r'/(docs|redoc|openapi\.json)(/.*)?|.*\.(md|py|sh|zip|blend|sfk|sql|bat)|.*/\..*|.*:.*|.*[. ]', re.I)   # 끝의 점·빈칸·콜론: 윈도에서 같은 파일을 여는 다른 이름
AI = [(limiter(60, 20), '{ip}'), (limiter(86400, 300), '{ip}'), (limiter(86400, 3000), 'all')]   # 1분에 20번, 하루 300번, 모두 합쳐 하루 3000번
PASSWORD = [(limiter(60, 10), '{ip}'), (limiter(86400, 100), '{ip}')]
PASSWORD_PATHS = {'/api/auth/' + p for p in ('login', 'signup', 'password', 'withdraw')}


def outside_ip(scope) -> str | None:
    """바깥에서 왔으면 그 사람의 주소, 이 컴퓨터면 None. 터널 프로그램은 이 컴퓨터에서 돌므로 다른 컴퓨터가 흉내 낸 머리글은 믿지 않음"""
    peer = (scope.get('client') or ('',))[0]
    if peer not in ('127.0.0.1', '::1', '::ffff:127.0.0.1'):
        return peer or '?'
    return next((v.decode('latin-1')[:45] for k, v in scope['headers'] if k == b'cf-connecting-ip'), None)


def refuse(method: str, path: str, ip: str):
    if HIDDEN.fullmatch(path):
        return reply({'error': 'not found'}, 404)
    limits = PASSWORD if path in PASSWORD_PATHS else AI if path.startswith('/ai/') else []
    if method == 'POST' and any([limited(key.format(ip=ip)) for limited, key in limits]):
        return reply({'error': '너무 자주 보냈어요. 잠시 후 다시 해 주세요.'}, 429)
    return None


class Outside:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope['type'] == 'http' and (ip := outside_ip(scope)):
            tunnel = ip != (scope.get('client') or ('',))[0]
            scope = {**scope, 'client': (ip, 0), 'outside': True, 'tunnel': tunnel}   # tunnel: https 이고, 답이 끝나야 넘어감
            if no := refuse(scope['method'], scope['path'], ip):
                return await no(scope, receive, send)
        await self.app(scope, receive, send)
