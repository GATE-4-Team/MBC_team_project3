# 컷 8 준비: 상아색 주사위 면 6장 + 북소리(직접 합성) + 두 번째 글귀
# 실행: python make_dice.py → assets/board/die_1..6.png, window_verse2.png / assets/sounds/drum_hits.wav
import os, math, wave, struct, random
from PIL import Image, ImageDraw, ImageFilter
import make_board

B = os.path.join(os.path.dirname(__file__), '..', 'assets', 'board')
SND = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')
os.makedirs(SND, exist_ok=True)
IVORY = (236, 226, 200)
PIPS = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
        5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}


def die_face(n, S=256):
    im = Image.new('RGB', (S, S), IVORY)
    d = ImageDraw.Draw(im)
    # 가장자리 살짝 어둡게(모서리 둥근 느낌)
    for k in range(10):
        c = tuple(int(v * (0.86 + 0.014 * k)) for v in IVORY)
        d.rounded_rectangle((k, k, S - 1 - k, S - 1 - k), 40, outline=c, width=1)
    r = 30 if n == 1 else 21
    col = (150, 28, 30) if n in (1, 4) else (40, 30, 26)
    for x, y in PIPS[n]:
        cx, cy = S / 2 + x * 66, S / 2 + y * 66
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
        d.ellipse((cx - r + 4, cy - r + 4, cx + r - 6, cy + r - 6), outline=tuple(max(0, v - 25) for v in col), width=2)
    return im.filter(ImageFilter.GaussianBlur(0.6))


def drums(path, sr=44100):
    """멀리서 울리는 큰 북 세 번 (등-, 등-, 두둥-)"""
    hits = [(0.0, 1.0), (0.9, 0.9), (1.7, 0.8), (1.85, 1.0)]
    n = int(sr * 3.6)
    buf = [0.0] * n
    random.seed(7)
    for t0, amp in hits:
        s0 = int(t0 * sr)
        for i in range(int(sr * 1.6)):
            if s0 + i >= n: break
            t = i / sr
            f = 58 + 40 * math.exp(-t * 18)  # 치는 순간 음이 살짝 높았다가 내려감
            body = math.sin(2 * math.pi * f * t) * math.exp(-t * 3.2)
            skin = (random.random() * 2 - 1) * math.exp(-t * 40) * 0.35
            buf[s0 + i] += amp * (body + skin)
    # 멀리서 들리게: 간단한 울림(되울림 두 번)
    out = buf[:]
    for dly, g in ((int(0.13 * sr), 0.35), (int(0.29 * sr), 0.2)):
        for i in range(dly, n): out[i] += buf[i - dly] * g
    m = max(abs(v) for v in out) or 1
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b''.join(struct.pack('<h', int(v / m * 0.85 * 32767)) for v in out))


if __name__ == '__main__':
    for k in range(1, 7): die_face(k).save(os.path.join(B, 'die_%d.png' % k))
    make_board.window_verse(lines=['북소리가 울리면', '길이 너를 부르리라.', '판을 놓치지 마라,', '판이 곧 너의 길이니.']).save(os.path.join(B, 'window_verse2.png'))
    drums(os.path.join(SND, 'drum_hits.wav'))
    print('ok')
