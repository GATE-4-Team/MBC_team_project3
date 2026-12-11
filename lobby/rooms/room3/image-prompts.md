# 3번 방 「붉은 댕기」 이미지 생성 프롬프트

생성한 파일은 `game/img/` 에 아래 파일 이름으로 넣는다. 형식은 PNG(투명) / JPG만 (서버가 webp·gif·jpeg 확장자는 못 보냄).

## 0. 공통 스타일 (모든 프롬프트 맨 끝에 붙이기)

```
Style: Korean ink-wash painting with light color washes (sumuk-damchae), late Joseon dynasty.
Desaturated palette of charcoal black, aged hanji beige and dark wood brown, with deep crimson
red as the only accent color. Warm orange oil-lamp glow against cold blue night shadows.
Quiet, still and eerie atmosphere, subtle paper grain texture.
No text, no watermark, no logos.
```

- "paper door"만 쓰면 일본식(쇼지·기모노)으로 나오기 쉬움 → *Korean hanok, changho lattice, hanbok* 을 꼭 적기
- 투명 PNG가 필요한 오브젝트는 흰 배경으로 생성 → 배경 제거 도구로 지우기
- 생성 사이트의 **공유 카드(프롬프트 박스·아이디가 들어간 이미지)가 아니라 원본 이미지**를 내려받기
- 피, 일그러진 얼굴, 갑자기 튀어나오는 구도는 피하기 (점프 스케어 없는 조용한 공포)

## 꼭 있으면 좋은 것

### 1. `bg.jpg` — 별당 내부 배경 (16:9)
```
A wide, eye-level interior view of an empty Korean hanok women's quarters (byeoldang) at night.
The back wall is made of plain hanji paper panels framed by dark wooden posts, left mostly empty.
Exposed wooden rafters above, polished dark maru floorboards below reflecting a faint warm glow.
The only light is an unseen oil lamp in the lower right, casting long soft shadows across the floor,
while cold moonlight seeps faintly through the paper walls. Centered composition with generous
empty space on the wall and floor.
```

### 2. `door.png` / `door-open.png` — 창호지 문 (3:4)
닫힘 (먼저 생성)
```
A front view of a single traditional Korean changho door seen from inside a dark hanok room.
Square wooden lattice covered with aged mulberry hanji paper, glowing faintly blue from moonlight
outside. A small old brass padlock with three rotating character rings hangs on the wooden bar.
The paper is completely clean, with no shadow or silhouette on it. Isolated object, centered,
on a plain flat white background.
```
열림 (닫힘 이미지를 참조로 넣고 수정)
```
Change: the door now stands open with the padlock and bar removed, and beyond it is pitch-black
darkness with thin streaks of rain. A few wet bare footprints glisten on the wooden threshold.
Keep unchanged: door frame, lattice pattern, wood color, size, angle, lighting and framing.
```

### 3. `mirror.png` — 경대 (2:3)
```
A small Joseon-era lacquered dressing table (gyeongdae) with mother-of-pearl inlay, holding
a round bronze mirror on a folding stand. A wooden comb and a small powder case are neatly placed,
and one empty spot where a hair ribbon used to lie is visible. The mirror reflects only dim darkness.
Three-quarter view, isolated object on a plain flat white background.
```

### 4. `desk-book.png` — 서안과 세책본 (16:9)
```
A low Korean wooden writing desk (seoan) seen from a slight high angle. On it lies an old
hand-bound book, open, its yellowed pages filled with faded vertical hangul brush script that is
illegible. In the margin, a short scribble in crimson ink stands out. A worn red silk string
binds the spine. Isolated object on a plain flat white background.
```

### 5. `lamp.png` — 등잔 (2:3)
```
A traditional Korean oil lamp (deungjan): a small white ceramic oil dish resting on a slender
dark wooden stand, with a single small flickering flame casting a warm orange halo. Front view,
isolated object on a plain flat white background.
```

### 6. `yeonhwa.png` — 연화 아씨 초상 (1:1) ★ 캐릭터 기준 이미지
먼저 확정한 뒤 9번·영상용에 참조로 쓴다. 아래 Locked traits는 매번 그대로 붙인다.
```
A half-body portrait of a 17-year-old Korean noble girl from the late Joseon dynasty.
Locked traits: oval face, calm downturned eyes, pale skin, long black hair in a single thick braid
tied at the end with a crimson daenggi ribbon, pale jade jeogori jacket with a white collar and
a deep crimson chima skirt.
She faces the viewer with a gentle, slightly sad smile. The left half of her face sits in shadow,
lit only by warm lamplight from below right. Plain dark background fading to black.
```

### 7. `hanji.jpg` — 한지 질감 (4:5)
```
A flat, top-down texture of aged Korean hanji mulberry paper, warm beige with visible long fibers,
faint water stains and slightly darkened edges. Even, soft diffused lighting, no objects,
filling the entire frame edge to edge, suitable as a seamless background texture.
```

## 있으면 더 좋은 것

### 8. `place-*.jpg` — 장소 삽화 8장 (16:9)
공통 틀의 `[장소]` 자리에 아래 문장을 넣는다.
```
A misty ink-wash illustration of [장소], inside a Joseon noble family's estate at night in steady rain.
Wide shot from a low distance, edges dissolving into blank paper as if half-remembered.
```
| 파일 | `[장소]` |
|---|---|
| `place-byeol.webp` | the small byeoldang pavilion seen from its courtyard, one paper door glowing faintly |
| `place-shrine.jpg` | an ancestral shrine hall with a dark wooden name board above the door and rows of spirit tablets inside, one new tablet standing apart |
| `place-haeng.jpg` | the servants' quarters by the outer wall, a lone male servant crouched under the eaves as a distant silhouette |
| `place-kitchen.jpg` | a hanok kitchen with a clay stove and iron cauldron, embers glowing, an old woman's silhouette hunched by the fire |
| `place-gate.jpg` | seen from inside a roofed sotsul-daemun (tiled roof, curved eaves); far back, the shut gatehouse and a gatekeeper's silhouette holding a paper lantern in the rain (Kling image-o1 from the old picture) |
| `place-well.jpg` | a stone well in an empty corner of the courtyard, the bucket rope snapped, a thin crimson ribbon floating on the dark water |
| `place-sarang.jpg` | the master's quarters (sarangchae) of a Korean hanok with a dark giwa tiled roof and a raised wooden veranda, every changho paper door shut tight; behind one door a dim lamplight shows the shadow of a tall folding screen and, behind it, the faint silhouette of a seated old man in a gat hat, bent forward |
| `place-wall.jpg` | the back wall of the estate behind the well, a low earthen-and-stone wall topped with dark giwa roof tiles; one roof tile has fallen and shattered on the wet ground, and a small folded scrap of paper is tucked beneath a broken piece; beyond the wall only black night and rain |

- 사랑채: 아버지(윤 진사)가 칩거하는 곳. 얼굴은 보이지 않고 **병풍 너머 그림자만**. 문은 모두 닫힌 채로.
- 뒷담: 우물 바로 뒤 담장. 순이가 쪽지를 숨긴 곳이라 **깨진 기왓장 + 그 밑의 작은 종이**가 꼭 보이게. 담 너머는 비워 둠 (트루 결말에서 돌쇠가 기다리던 자리).
- 담이 일본식 성벽이나 중국식 붉은 담으로 나오면 `Korean hanok estate wall (doldam), low and rustic` 을 덧붙이기.

### 9. `yeonhwa-end.png` — 아씨 결말 버전 (1:1, 6번을 참조로 수정)
```
Change: her skin is now deathly pale with a faint blue tint, her hair and clothes are soaked and
clinging, and tiny droplets of water run down her cheek. Her smile is calm and serene.
Keep unchanged: face shape, eyes, braid, crimson daenggi, clothing colors, pose, framing,
lighting direction and background.
```

### 10. `daenggi.png` / `page-torn.png` — 아이템 (1:1)
```
A single long crimson silk daenggi hair ribbon, soaking wet and dripping, lying in a loose curve.
Top-down view, isolated object on a plain flat white background.
```
```
A torn, water-soaked fragment of an old hanji book page with faded vertical hangul brush script,
the ink bleeding at the wet edges. Top-down view, isolated object on a plain flat white background.
```

### 11. `card.jpg` — 로비 카드 아트 (3:4)
```
A vertical key-art illustration: a Joseon hanok courtyard at night in heavy rain, seen from a low
angle. In the foreground stands a stone well, and a long crimson ribbon trails from its edge into
the darkness. Behind it, a single paper door glows with warm lamplight. Strong vertical composition
with empty dark space at the top.
```

### 12. `rain.png` — 빗줄기 오버레이 (16:9, 검은 배경 → CSS `mix-blend-mode: screen`)
```
Thin, slightly diagonal white rain streaks of varying length and opacity, evenly spread across
the frame, on a solid pure black background. Flat graphic overlay, sharp focus throughout.
```

### 13. `icon-*.png` — 물건 아이콘 9개 (1:1, 흰 배경 → 배경 제거 → 128×128 PNG)

가진 물건 버튼, "세책본 옆에 놓였다" 줄, 물건 보기 제목의 이모지(✉️📜🗒️📄📓🎗️🪢📃🎀)를 바꿀 그림.
화면에선 24~32px로 작게 보이므로 **0번 공통 스타일 대신 아래 아이콘 스타일**을 붙인다.

```
Style: a single-object game inventory icon in Korean ink-wash style (sumuk-damchae), drawn with a
bold confident brush outline and flat light color washes. Aged hanji beige, charcoal black and dark
wood brown, with deep crimson as the only accent color. A simple, instantly readable silhouette that
stays clear at 32 pixels, with minimal fine detail and no background scenery. Soft even light, no
cast shadow. The object is centered and fills about 70% of the frame with even padding, on a plain
flat pure white background. Square 1:1. No readable text or letters, no watermark, no logos.
```

- 9개를 한 번에 맞추려면 **첫 아이콘(쪽지)을 참조 이미지로 걸고** 나머지를 생성 (선 굵기·색이 달라지지 않게)
- 종이류에 글씨가 필요할 땐 *abstract brush strokes, not real characters* 로 (가짜 한글이 생기지 않게)
- `icon-page`, `icon-daenggi` 는 이미 있는 `page-torn.png`, `daenggi.png` 를 줄여 써도 됨 (새로 만들면 9개 화풍이 고름)

| 파일 | 물건 | 프롬프트 (아이콘 스타일 앞에) |
|---|---|---|
| `icon-note.png` | 쪽지 | A small folded letter of thick creamy hanji paper, folded twice into a narrow rectangle, slightly damp and curled at one corner, completely blank. |
| `icon-jokbo.png` | 족보 한 장 | A single sheet of an old Korean family genealogy, yellowed hanji with neat vertical columns of abstract brush strokes; the last column is gouged out by deep diagonal knife scratches. |
| `icon-suni.png` | 순이의 쪽지 | A small crumpled scrap of rain-stained paper with a few clumsy, uneven abstract brush strokes trailing off at the edge, as if written in a hurry by an unpracticed hand. |
| `icon-honseo.png` | 혼서지 | A formal Korean marriage letter: thick white hanji folded into a tall narrow packet, tied around the middle with a thin crimson and indigo silk cord. |
| `icon-diary.png` | 진사의 일기 | A closed Korean thread-bound book with a plain ochre-brown cover and five-hole red-thread stitching on the spine, the lower corner darkened by a spreading ink stain. |
| `icon-piece.png` | 댕기 조각 | A short torn piece of crimson silk ribbon, one end cleanly hemmed and the other end ripped and frayed into loose threads. |
| `icon-rope.png` | 두레박 줄 | A loose coil of old twisted straw rope, still wet and dark, one end snapped and frayed into bristles. |
| `icon-page.png` | 찢긴 마지막 장 | A torn last page of an old hanji book with a ragged diagonal tear, faint abstract vertical brush strokes bleeding at the wet edge. |
| `icon-daenggi.png` | 붉은 댕기 | A long crimson silk daenggi hair ribbon curled into a loose S-shape, its tip torn off and frayed. |

### 14. `place-well.jpg` 다시 만들기 + `place-well-open.jpg` — 우물가 (4:3, 640×482 이상)

지금 우물가 그림은 **우물이 열려 있고 붉은 천이 걸려 있어서** 이야기(돌 뚜껑으로 덮였다가 박 서방이 열고, 댕기는 나중에 우물 속에서 건짐)와 맞지 않습니다. 두 장으로 나눠 만듭니다. 구도·시점·빛은 두 장이 똑같아야 합니다 (같은 시드나 1번째 그림을 참조로 2번째를 수정).

> 2026-12-03: 뚜껑 덮인 우물은 기존 그림을 참조로 Kling(kling-image-o1)에서 만들어 `place-well.jpg` 로 넣음 (워터마크 지움). 열린 우물(`place-well-open.jpg`)도 닫힌 그림을 참조로 붉은 천 없이 새로 만듦 → 뚜껑을 연 뒤와 트루 결말 영상에 씀. 기대 세운 돌판에 두레박이 가려져, 뚜껑을 연 뒤엔 두레박 자리를 숨김(`hideOpen`).

**place-well.jpg (뚜껑 덮인 우물)**
```
A stone well in an empty corner of a Joseon-era courtyard at night in heavy rain, seen from a slightly
raised three-quarter angle, the well in the lower right third of the frame. The round well is sealed with a
single heavy flat stone lid that covers the whole opening; rainwater pools on the lid. A wooden bucket with
a snapped rope lies on its side beside the well. Behind, a dark hanok building and a low wall fade into mist.
No ribbon, no cloth, no people. Ink-wash painting with muted grey tones, only cold blue-grey light.
```

**place-well-open.jpg (뚜껑을 밀어 연 뒤)**
```
Same scene, same composition and camera angle as the reference image. The heavy flat stone lid has been
pushed half aside and leans against the well, revealing a black, still circle of water inside. Fresh drag
marks on the wet stones. The snapped bucket rope lies beside the well. No ribbon, no cloth, no people.
```

- 붉은 댕기는 그리지 않습니다 (우물 속에서 건지는 물건이라 따로 `daenggi.png`가 있음).
- 그림이 들어오면 누를 자리(우물·두레박·사랑채 쪽)를 새 그림에 맞게 다시 잡고, 뚜껑을 열었는지에 따라 두 그림을 바꿔 보여 주도록 연결합니다.

## 추천 순서
1. 6번(아씨)과 1번(배경)으로 화풍 확정
2. 그 이미지를 참조로 2~5번 오브젝트 → 흰 배경 제거
3. 8~12번은 여유 있을 때
