# 컷 9 준비: 소용돌이에 날아다니는 조각(시계·지도 조각·별 조각·금빛 불티) + 바람 소리(직접 합성)
# 실행: python make_vortex.py → assets/board/vx_clock.png, vx_map.png, vx_star.png, vx_spark.png / assets/sounds/vortex_wind.wav
import os, math, random, wave, struct
from PIL import Image, ImageDraw, ImageFilter, ImageFont

B = os.path.join(os.path.dirname(__file__), '..', 'assets', 'board')
SND = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')
F = 'C:/Windows/Fonts/'
GOLD = (226, 184, 92)
random.seed(9)


def clock(S=512):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); C = S / 2
    d.ellipse((8, 8, S - 8, S - 8), fill=(70, 48, 26, 255), outline=GOLD, width=18)
    d.ellipse((40, 40, S - 40, S - 40), fill=(238, 226, 196, 255), outline=(150, 112, 50, 255), width=4)
    f = ImageFont.truetype(F + 'georgiab.ttf', 44)
    for k in range(12):
        a = math.radians(k * 30 - 60)
        d.text((C + 170 * math.cos(a), C + 170 * math.sin(a)), ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][k], font=f, fill=(60, 40, 24, 255), anchor='mm')
    for k in range(60):
        a = math.radians(k * 6); r0 = 205 if k % 5 else 196
        d.line((C + r0 * math.cos(a), C + r0 * math.sin(a), C + 214 * math.cos(a), C + 214 * math.sin(a)), fill=(60, 40, 24, 255), width=3 if k % 5 else 6)
    d.line((C, C, C + 95 * math.cos(math.radians(-150)), C + 95 * math.sin(math.radians(-150))), fill=(30, 20, 14, 255), width=14)
    d.line((C, C, C + 150 * math.cos(math.radians(-40)), C + 150 * math.sin(math.radians(-40))), fill=(30, 20, 14, 255), width=8)
    d.ellipse((C - 14, C - 14, C + 14, C + 14), fill=GOLD)
    return im


def map_scrap(S=512):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # 찢긴 종이 모양
    pts = []
    for k in range(40):
        a = k / 40 * 2 * math.pi
        r = 210 + random.uniform(-26, 26)
        pts.append((S / 2 + r * math.cos(a) * 1.08, S / 2 + r * math.sin(a) * 0.86))
    d.polygon(pts, fill=(214, 190, 140, 255))
    for _ in range(900):  # 얼룩
        x, y = random.uniform(60, S - 60), random.uniform(80, S - 80)
        d.point((x, y), fill=(170, 140, 96, 255))
    d.line([(110, 330), (170, 300), (230, 320), (290, 250), (360, 230), (410, 170)], fill=(130, 40, 30, 255), width=6, joint='curve')
    for x, y in [(110, 330), (290, 250), (410, 170)]: d.ellipse((x - 9, y - 9, x + 9, y + 9), outline=(130, 40, 30, 255), width=4)
    d.line((392, 152, 428, 188), fill=(130, 40, 30, 255), width=7); d.line((392, 188, 428, 152), fill=(130, 40, 30, 255), width=7)
    for k in range(5):  # 산·물결 그림
        x = 140 + k * 55; d.polygon([(x, 200), (x + 22, 160), (x + 44, 200)], outline=(90, 70, 50, 255))
    d.arc((120, 360, 260, 420), 200, 340, fill=(60, 90, 120, 255), width=4)
    # 나침반 표시
    cx, cy = 390, 360; d.ellipse((cx - 34, cy - 34, cx + 34, cy + 34), outline=(90, 70, 50, 255), width=3)
    d.polygon([(cx, cy - 30), (cx + 8, cy), (cx, cy + 30), (cx - 8, cy)], fill=(90, 70, 50, 255))
    return im.filter(ImageFilter.GaussianBlur(0.7))


def star(S=512):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); C = S / 2
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5; r = 230 if i % 2 == 0 else 95
        pts.append((C + r * math.cos(a), C + r * math.sin(a)))
    glow = Image.new('L', (S, S), 0); ImageDraw.Draw(glow).polygon(pts, fill=255); glow = glow.filter(ImageFilter.GaussianBlur(22))
    im.putalpha(glow)
    base = Image.new('RGBA', (S, S), (255, 210, 120, 0)); base.putalpha(glow)
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0)); out.alpha_composite(base)
    d = ImageDraw.Draw(out); d.polygon(pts, fill=(255, 230, 160, 255))
    inner = [(C + (p[0] - C) * 0.55, C + (p[1] - C) * 0.55) for p in pts]; d.polygon(inner, fill=(255, 250, 225, 255))
    return out


def spark(S=128):
    im = Image.new('RGBA', (S, S), (255, 214, 130, 0)); a = Image.new('L', (S, S), 0)
    ImageDraw.Draw(a).ellipse((S * 0.3, S * 0.3, S * 0.7, S * 0.7), fill=255)
    im.putalpha(a.filter(ImageFilter.GaussianBlur(S * 0.12)))
    return im


def wind(path, sr=44100, dur=9.0):
    """점점 거세지는 바람 + 낮게 웅웅거리는 소리"""
    n = int(sr * dur); out = []; lp = 0.0; lp2 = 0.0
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 5.0) ** 1.5 * (1.0 if t < dur - 1.2 else max(0.0, (dur - t) / 1.2))
        cut = 0.02 + 0.10 * min(1.0, t / 6.0) * (0.7 + 0.3 * math.sin(t * 2.3))   # 휘이잉 하며 바뀌는 높이
        lp += cut * ((random.random() * 2 - 1) - lp); lp2 += cut * (lp - lp2)
        hum = math.sin(2 * math.pi * (45 + 25 * t / dur) * t) * 0.25
        out.append(env * (lp2 * 3.2 + hum))
    m = max(abs(v) for v in out) or 1
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b''.join(struct.pack('<h', int(v / m * 0.8 * 32767)) for v in out))


if __name__ == '__main__':
    clock().save(os.path.join(B, 'vx_clock.png')); map_scrap().save(os.path.join(B, 'vx_map.png'))
    star().save(os.path.join(B, 'vx_star.png')); spark().save(os.path.join(B, 'vx_spark.png'))
    wind(os.path.join(SND, 'vortex_wind.wav'))
    print('ok')
