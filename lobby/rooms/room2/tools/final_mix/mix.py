# 1장 최종 소리 믹스: 영상(목소리 포함) + 효과음 + 음악 -> ch1_final.mp4 (H.264 + AAC)
# 사용: python mix.py <ffmpeg.exe 경로>
# 각 줄: (파일, 시작 초(영상 기준), 파일 안에서 시작 초, 길이, 볼륨, 페이드인, 페이드아웃)
import subprocess, sys, os

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'assets'))
V = os.path.join(R, 'video', 'ch1_rough_v13.mp4')   # 영상 + 목소리(대사 4줄)
OUT = os.path.join(R, 'video', 'ch1_final.mp4')
S = lambda n: os.path.join(R, 'audio', 'sfx', n + '.mp3')
M = lambda n: os.path.join(R, 'audio', 'music', n + '.mp3')

BED = [  # 음악·환경음 (대사가 나오면 자동으로 작아짐)
    (M('sad_piano'),       0.0,  0.0, 21.0, 0.30, 1.5, 2.0),   # 컷 1~4: 쓸쓸한 생일, 트럭 직전에 사라짐
    (M('sad_piano'),      28.6, 40.0,  4.2, 0.18, 1.0, 1.2),   # 4-3: 멍하게 앉은 장면, 아주 작게
    (S('birds'),           0.0,  3.0, 10.0, 0.22, 1.0, 1.5),   # 컷 1~2 창밖 새소리
    (S('kitchen'),         0.0,  5.0, 10.1, 0.30, 0.5, 0.8),   # 컷 1~2 부엌
    (S('birds'),          10.1, 20.0, 15.0, 0.15, 0.8, 1.0),   # 컷 3~4 바깥
    (M('magical_fantasy'), 33.3,  0.0, 18.9, 0.19, 2.0, 1.2),   # 컷 5~7 신비, 주사위 직전 정적
    (S('wind'),           58.5, 10.0,  9.0, 0.55, 3.0, 1.2),   # 8-2 끝~컷 9 바람
    (S('forest'),         67.2,  5.0,  8.0, 0.40, 2.0, 1.5),   # 컷 10 숲
    (M('tree_of_life'),   67.8,  0.0,  7.4, 0.28, 2.0, 1.5),   # 컷 10 낯선 세계
]
SFX = [  # 효과음 (줄지 않음)
    (S('spoon'),           5.1,  0.5,  2.0, 0.45, 0.1, 0.4),   # 아침상
    (S('footsteps'),      10.1,  2.0,  5.4, 0.45, 0.3, 0.4),   # 컷 3 산책
    (S('panting'),        10.3,  0.0,  5.2, 0.40, 0.3, 0.4),
    (S('truck_horn'),     19.4,  0.0,  2.5, 0.62, 0.0, 0.3),   # 컷 4 경적
    (S('brake'),          21.8,  0.0,  2.2, 0.62, 0.0, 0.3),   # 급브레이크
    (S('bark'),           33.4,  0.0,  1.3, 0.55, 0.0, 0.3),   # 컷 5 아르고가 짖음 -> 조용
    (S('bulb'),           34.2,  0.0,  2.5, 0.50, 0.0, 0.5),   # 가로등 켜짐
    (S('vanish'),         41.1,  0.0,  2.8, 0.55, 0.0, 0.5),   # 6-2 노신사 사라짐
    (S('sparkle'),        46.3,  0.0,  5.5, 0.35, 1.0, 1.5),   # 컷 7 보드가 빛남
    (S('dice'),           56.0,  0.0,  1.4, 0.90, 0.0, 0.2),   # 주사위가 보드에 떨어짐
    (S('drums'),          56.8,  0.0,  7.5, 0.45, 1.0, 0.5),   # 멀리서 북소리
    (S('spell'),          56.7,  0.0,  5.8, 0.45, 0.3, 1.0),   # 문구가 떠오름
    (S('drums'),          62.1,  0.0,  5.0, 0.52, 0.0, 1.0),   # 컷 9 북소리 크게
    (S('sparkle'),        62.5,  5.0,  4.6, 0.50, 0.5, 1.0),   # 빛 회오리
]

def chain(i, f, at, ss, dur, vol, fi, fo):
    return (f"[{i}:a]atrim={ss}:{ss+dur},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,"
            f"afade=t=in:d={fi},afade=t=out:st={max(0,dur-fo)}:d={fo},volume={vol},"
            f"adelay={int(at*1000)}:all=1")

ff = sys.argv[1]
args = [ff, '-v', 'error', '-y', '-i', V]
parts, bed, fx = [], [], []
for n, item in enumerate(BED + SFX, start=1):
    args += ['-i', item[0]]
    tag = f"b{n}" if n <= len(BED) else f"s{n}"
    parts.append(chain(n, *item) + f"[{tag}]")
    (bed if n <= len(BED) else fx).append(f"[{tag}]")
g = ';'.join(parts)
g += f";[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[vo][key]"
g += f";{''.join(bed)}amix=inputs={len(bed)}:normalize=0[bedmix]"
g += ";[bedmix][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[ducked]"
g += f";{''.join(fx)}amix=inputs={len(fx)}:normalize=0[fxmix]"
g += ";[vo]volume=1.05[vo2];[ducked][fxmix][vo2]amix=inputs=3:normalize=0,alimiter=limit=0.9,apad[a]"
args += ['-filter_complex', g, '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-crf', '18',
         '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest',
         '-movflags', '+faststart', OUT]
subprocess.run(args, check=True)
print('ok', OUT)
