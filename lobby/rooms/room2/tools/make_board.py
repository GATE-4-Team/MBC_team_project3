# 조오노 보드판 그림 만들기 (컷 7): 펼친 판 윗면 + 가운데 둥근 창 글귀
# 실행: python make_board.py  → assets/board/ 에 board_top.png, board_back.png, window_verse.png
import math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'board')
os.makedirs(OUT, exist_ok=True)
F = 'C:/Windows/Fonts/'
GOLD = (214, 172, 84)
GOLD_D = (150, 112, 50)
random.seed(424)


def wood(w, h, base=(66, 40, 24)):
    """짙은 호두나무 결 (가로 결)"""
    im = Image.new('RGB', (w, h), base)
    d = ImageDraw.Draw(im)
    for _ in range(int(h * 0.9)):
        y = random.uniform(0, h)
        k = random.uniform(-14, 10)
        c = tuple(max(0, min(255, int(v + k))) for v in base)
        wave = random.uniform(0.5, 3)
        pts = [(x, y + wave * math.sin(x / random.uniform(90, 260))) for x in range(0, w + 40, 40)]
        d.line(pts, fill=c, width=random.choice((1, 1, 2, 3)))
    return im.filter(ImageFilter.GaussianBlur(0.8))


def frame(d, x0, y0, x1, y1, r=18):
    d.rectangle((x0, y0, x1, y1), outline=GOLD, width=10)
    d.rectangle((x0 + 22, y0 + 22, x1 - 22, y1 - 22), outline=GOLD, width=3)
    for cx, cy in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
        d.ellipse((cx - r * 1.6, cy - r * 1.6, cx + r * 1.6, cy + r * 1.6), outline=GOLD, width=6)


def star(d, cx, cy, r, fill):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.42
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=fill)


def board_top(S=2048):
    im = wood(S, S)
    d = ImageDraw.Draw(im)
    frame(d, 40, 40, S - 40, S - 40)
    C = S / 2
    # 칸이 도는 길: 바깥 고리(네모 둘레) → 안쪽 고리 → 가운데 창 앞에서 끝
    def ring(inset, n_side):
        a, b = inset, S - inset
        pts = []
        for i in range(n_side):  # 아래쪽 왼→오, 오른쪽 아래→위, 위쪽 오→왼, 왼쪽 위→아래
            t = i / n_side
            pts.append((a + (b - a) * t, b))
        for i in range(n_side):
            pts.append((b, b - (b - a) * i / n_side))
        for i in range(n_side):
            pts.append((b - (b - a) * i / n_side, a))
        for i in range(n_side):
            pts.append((a, a + (b - a) * i / n_side))
        return pts
    outer = ring(190, 8)        # 32칸
    inner = ring(470, 5)[:-3]   # 17칸 (창 쪽으로 감기며 끝)
    path = outer + inner
    kinds = []
    for i in range(len(path)):
        if i == 0: kinds.append('start')
        elif i == len(path) - 1: kinds.append('end')
        elif i % 7 == 3: kinds.append('star')
        elif i % 9 == 5: kinds.append('trap')
        elif i % 11 == 8: kinds.append('back')
        else: kinds.append('plain')
    # 길 잇는 금선
    d.line(path, fill=GOLD_D, width=6)
    fills = [(222, 205, 168), (176, 196, 178), (204, 160, 128)]
    bold = ImageFont.truetype(F + 'malgunbd.ttf', 34)
    for i, (x, y) in enumerate(path):
        r = 62
        k = kinds[i]
        f = fills[i % 3]
        if k in ('start', 'end'): f = (236, 214, 150)
        d.rounded_rectangle((x - r, y - r, x + r, y + r), 16, fill=f, outline=GOLD, width=5)
        d.rounded_rectangle((x - r + 9, y - r + 9, x + r - 9, y + r - 9), 10, outline=(120, 90, 60), width=2)
        if k == 'star': star(d, x, y, 40, GOLD_D)
        elif k == 'trap':
            d.polygon([(x, y - 38), (x + 40, y + 32), (x - 40, y + 32)], fill=(150, 46, 36))
            d.rectangle((x - 4, y - 14, x + 4, y + 12), fill=(236, 214, 150)); d.rectangle((x - 4, y + 18, x + 4, y + 25), fill=(236, 214, 150))
        elif k == 'back':
            d.polygon([(x - 38, y), (x - 6, y - 28), (x - 6, y - 10), (x + 36, y - 10), (x + 36, y + 10), (x - 6, y + 10), (x - 6, y + 28)], fill=(70, 60, 90))
        elif k == 'start':
            d.text((x, y), '출발', font=bold, fill=(70, 40, 20), anchor='mm')
        elif k == 'end':
            d.text((x, y), '끝', font=bold, fill=(70, 40, 20), anchor='mm')
        else:
            d.ellipse((x - 7, y - 7, x + 7, y + 7), fill=(120, 90, 60))
    # 가운데 둥근 창 자리: 어두운 홈 + 금테 두 겹 (유리는 3D로 따로 얹음)
    R = 390   # 둥근 창 (12/08: 글귀가 잘 보이게 크게)
    d.ellipse((C - R - 34, C - R - 34, C + R + 34, C + R + 34), fill=(40, 24, 14), outline=GOLD, width=12)
    d.ellipse((C - R, C - R, C + R, C + R), fill=(12, 10, 14), outline=GOLD_D, width=6)
    for i in range(24):  # 테두리 눈금
        a = i * math.pi / 12
        x0, y0 = C + (R + 8) * math.cos(a), C + (R + 8) * math.sin(a)
        x1, y1 = C + (R + 26) * math.cos(a), C + (R + 26) * math.sin(a)
        d.line((x0, y0, x1, y1), fill=GOLD, width=4)
    title = ImageFont.truetype(F + 'georgiab.ttf', 92)
    d.text((C, 330), 'JHOHNO', font=title, fill=GOLD, anchor='mm')   # 바깥 길과 안쪽 길 사이
    # 접히는 금(가로 가운데)
    d.line((40, C, S - 40, C), fill=(30, 18, 10), width=5)
    return im


def board_back(w=2048, h=1024):
    im = wood(w, h)
    d = ImageDraw.Draw(im)
    frame(d, 30, 30, w - 30, h - 30)
    d.text((w / 2, h / 2), 'JHOHNO', font=ImageFont.truetype(F + 'georgiab.ttf', 220), fill=GOLD, anchor='mm')
    return im


def window_verse(S=1024, lines=None):
    lines = lines or ['주사위가 멈추는 곳마다', '새로운 길이 열리리니,', '끝 칸에 닿는 이만이', '처음 자리로 돌아오리라.']
    f = ImageFont.truetype(F + 'batang.ttc', 76)
    txt = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(txt)
    for i, ln in enumerate(lines):
        d.text((S / 2, S / 2 + (i - 1.5) * 118), ln, font=f, fill=255, anchor='mm')
    glow = txt.filter(ImageFilter.GaussianBlur(8))
    a = Image.eval(glow, lambda v: min(255, v * 2))
    a = Image.composite(Image.new('L', (S, S), 255), a, txt)
    col = Image.new('RGB', (S, S), (255, 214, 140))
    col.paste((255, 246, 220), mask=txt)
    out = col.convert('RGBA'); out.putalpha(a)
    return out


if __name__ == '__main__':
    board_top().save(os.path.join(OUT, 'board_top.png'))
    board_back().save(os.path.join(OUT, 'board_back.png'))
    window_verse().save(os.path.join(OUT, 'window_verse.png'))
    print('ok', os.path.abspath(OUT))
