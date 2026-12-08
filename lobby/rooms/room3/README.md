# 3번 방 — 붉은 댕기 (팀원 3 담당)

조선 후기 괴담 소설 속으로 들어간 독자가, 문밖의 아씨(애기씨)와 대화하며 이야기의 찢긴 마지막 장을 채우는 방. 제한 시간 20분.

이 폴더는 **3번 방 담당자만** 수정해요. 다른 방 폴더나 `js/`, `css/`(공통)는 건드리지 않아요.

| 파일 | 내용 |
|---|---|
| `config.js` | 방 제목, 난이도, 색, 카드 그림, 게임 주소(`url`), 제한 시간(`time: 1200`) |
| `story.js` | 스토리 영상 대본: `intro` / `clear`(보통 결말·트루 결말 둘) / `fail` + 이 방 전용 세트. 게임과 주고받는 메시지도 여기서 받음 |
| `enter.js` / `enter.css` | '간단히' 입장 연출 + 이 방 전용 갇힘 연출 `lockIn`(글자비) |
| `epilogue.js` | 후일담 대본·진행 순서 (참 결말 뒤 결과 화면의 "이어지는 이야기"). 화면은 `story.js` 의 `r3Epilogue`, 시험 `epilogue.test.js` |
| `story-draft.md` | 이야기 설정표 (그날 밤의 진실, 퍼즐 목록) |
| `epilogue-draft.md` | 후일담 뼈대 (설정표, 5단계, 끝 갈래 3가지, 나중에 붙일 AI 입출력) |
| `image-prompts.md` | 그림 생성용 프롬프트 |
| `img-draft/` | Kling 원본(워터마크 지움): 인물 시트·자른 얼굴, 문 뒤 연화 원본(`yeonhwa-ghost-sheet.jpg` → `game/img/yeonhwa-ghost.png`), 미리 보기. 게임은 읽지 않음 (배포 무게를 줄이려고 `game/` 밖에 둠) |
| `game/` | 게임 본체 |

## 게임 구조 (`game/`)
- `yeonhwa.js` — 대본형 AI와 정답 판정 (화면 코드 없음, node 에서 시험 가능)
  - 단계: `locked`(놋쇠 자물쇠) → `open`(증언·시각) → `truth`(사랑채·우물) → `page`(이름) → [`page2`(만나러 가던 이)] → `done`
  - 트루 결말: 족보 탁본 + 순이의 쪽지를 모두 찾은 뒤 이름을 쓰면 `page2` 가 열림
  - 장소 그림 속 누를 자리는 `SPOTS` (그림 기준 %)
- `main.js` — 별당 화면, 세책본, 장소 그림, 대화창, 소리(WebAudio 로 즉석 생성: 비·천둥·발소리·책장)
- `img/` — 게임이 쓰는 그림만 (원본 Kling 그림은 워터마크가 있어 올리지 않음)
  - 대화창 얼굴 `face-*.png`: 연화는 표정 4가지(`calm`·`sad`·`surprised`·`dazed`)를 `main.js` 의 `moodOf` 가 대사 낱말로 고름 (`dazed` 는 참 결말에 이른 뒤에만). 돌쇠·꽃순 어멈은 증언 말풍선 머리에 나옴

시험: `node lobby/rooms/room3/game/yeonhwa.test.js` → `yeonhwa OK`, `node lobby/rooms/room3/epilogue.test.js` → `epilogue OK`

## 애기씨 LLM 대사 (선택)
넋을 놓았을 때와 못 알아들은 말에 한해 OpenAI 가 한 줄을 만들어요. 정답 판정은 늘 `yeonhwa.js` 가 하고, 정답 단어가 섞인 대사는 버려요.
- 서버: `server/yeonhwa-ai.js` (`POST /ai/yeonhwa-haze`), 시험 `node server/yeonhwa-ai.test.js`
- 환경 변수: `OPENAI_API_KEY`(없으면 대본 대사만 씀), `OPENAI_MODEL`(기본 `gpt-4o-mini`), `OPENAI_BASE_URL`
- 키는 저장소에 넣지 말고, 서버를 켜는 터미널에서만 설정해요.

## 로비와 주고받는 것
| 방향 | 메시지 | 뜻 |
|---|---|---|
| 게임 → 로비 | `escape-clear` | 탈출 (공통) |
| 게임 → 로비 | `r3-ending` | 어느 결말 영상을 틀지 (`normal`/`true`) |
| 게임 → 로비 | `r3-hint` | 새 힌트를 받음 → 상단 힌트 횟수 +1 (공통 `G`·`hintCnt` 사용) |
| 로비 → 게임 | `r3-ask-hint` | 상단 힌트 버튼 → 애기씨에게 힌트를 물음 |

공통 파일을 건드린 곳 (PR 때 알릴 것): `js/screens/game.js` 의 `lockIn`·방별 `time` 한 줄씩, `rooms.js` 의 `domestic` 태그, `server.js` 의 `yeonhwa-ai` 한 줄.
이어서: `game.js` 의 하던 판 이어 하기(`?run=`)·방별 실패 끝 화면 `failEnd`, `ranking.js` 의 방별 결과 버튼 `afterResult`, `result.js`·`ranking.js` 의 `noEscaped`(ESCAPED! 장면·빛 번쩍임·결과 화면 색종이 건너뛰기), `index.html` 의 `epilogue.js` 한 줄, `auth.js`·`select.js`·`result.js` 한두 줄.
방 안에서 접힌 채팅을 위 머리줄 오른쪽으로 옮김: `css/chat.css`·`css/game.css` 한 줄씩 (방 화면 아래쪽 버튼을 가리던 문제).

## 스토리 수정하기
- 장면 하나 = `{ dur, layers, cam, subs, cues, amb, fx, in }`
- 쓸 수 있는 도구(`room3d`, `E`, `D`, `sky`, `doorH`, `C.sfx` 등)는 `js/film/engine.js` 맨 위 설명 참고
- 세트를 새로 만들 때는 이름이 다른 방과 겹치지 않게 (예: `room3Hall`)
