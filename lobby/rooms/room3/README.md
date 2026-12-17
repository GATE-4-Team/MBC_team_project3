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
| `img-draft/` | Kling 원본(워터마크 지움): 인물 시트(`portraits-sheet.jpg`), 연화 표정 시트(`yeonhwa-moods-sheet.jpg` → `game/img/face-yeonhwa-*.png`), 문 뒤 연화 원본(`yeonhwa-ghost-sheet.jpg` → `game/img/yeonhwa-ghost.png`). 게임은 시트를 읽지 않음 (배포 무게를 줄이려고 `game/` 밖에 둠). 단 결말 영상 말풍선 얼굴은 여기 `portrait-owner.png`·`portrait-jinsa.png` 를 씀 (`story.js` `R3_FACE`) |
| `game/` | 게임 본체 |
| `voice/` | 녹음 목소리(MP3, 모노 96k). 입장 영상 대사 5개는 `story.js` 장면의 `voice: [[자막 번호, 파일 이름]]`, 애기씨 추임새(`fear`·`gasp`·`sigh`)는 `game/main.js` `voxCue` 가 틂. 녹음할 대사 목록은 `voice-script.md` AI 가 새로 쓴 후일담 대사는 서버(`backend/voice.py`)가 ElevenLabs 로 같은 목소리를 만들어 대사 옆에 실어 보냄 (키·목소리 ID 는 `.env`, 없으면 자막만) |
| `audio-raw/` | 받은 녹음 원본(MP4). 커밋하지 않음 (`.gitignore`) |

## 게임 구조 (`game/`)
- `yeonhwa.js` — 대본형 AI와 정답 판정 (화면 코드 없음, node 에서 시험 가능)
  - 단계: `locked`(놋쇠 자물쇠) → `open`(증언·시각) → `truth`(사랑채·우물) → `page`(이름) → [`page2`(만나러 가던 이)] → `done`
  - 트루 결말: 족보 탁본 + 순이의 쪽지를 모두 찾은 뒤 이름을 쓰면 `page2` 가 열림
  - 장소 그림 속 누를 자리는 `SPOTS` (그림 기준 %)
- `main.js` — 별당 화면, 세책본, 장소 그림, 대화창, 소리(WebAudio 로 즉석 생성: 비·천둥·발소리·책장·방울·종·자물쇠·돌 뚜껑·불꽃·먹 문지르기·속삭임)
- `img/` — 게임이 쓰는 그림만 (원본 Kling 그림은 워터마크가 있어 올리지 않음)
  - 대화창 얼굴 `face-*.png`: 연화는 표정 5가지(`calm`·`sad`·`surprised`·`dazed`·`cold`)를 `main.js` 의 `moodOf` 가 고름 (`cold` 는 넋을 놓은 동안, `dazed` 는 참 결말에 이른 뒤에만, 나머지는 대사 낱말로). 돌쇠·꽃순 어멈·박 서방은 증언 말풍선 머리에 나옴

시험: `node lobby/rooms/room3/game/yeonhwa.test.js` → `yeonhwa OK`, `node lobby/rooms/room3/epilogue.test.js` → `epilogue OK`

## AI 대사 (선택)
판정·진행은 늘 대본(`yeonhwa.js`, `epilogue.js`)이 하고, AI 는 말만 써요. 키가 없거나 AI 가 실패·지연되면, 또는 서버가 걸러 내면 대본 대사가 그대로 나와요.
- 애기씨: 넋을 놓았을 때, 못 알아들은 말, 마음·사연·인사 물음. 지금 장에서 애기씨가 아는 것만 넘기고, 그 장에서 아직 드러나지 않은 이름·정답 단어가 섞이면 버려요. (`POST /ai/yeonhwa-haze`)
- 후일담: 1~4단계의 대사와 선택지 문장. 선택지의 순서·뜻, 끝 갈래, 마지막 줄은 대본 그대로예요. 설정을 뒤집거나 하오체가 아닌 대답은 버려요. (`POST /ai/r3-epilogue`)
- 서버: `backend/yeonhwa_ai.py` · `claude_ai.py` · `voice.py` · `yeonhwa_prompts.py`, 시험 `backend/.venv/Scripts/python -m backend.test_backend`
- 환경 변수: `ANTHROPIC_API_KEY`(있으면 Claude, 기본 모델 `claude-haiku-5-5`, `ANTHROPIC_MODEL` 로 바꿈), 없으면 `OPENAI_API_KEY`(`OPENAI_MODEL` 기본 `gpt-4o-mini`, `OPENAI_BASE_URL`). 둘 다 없으면 대본만 씀
- 키는 저장소에 넣지 말고, 프로젝트 루트의 `.env`(저장소에 안 올라감)나 서버를 켜는 터미널에서만 설정해요.

## 로비와 주고받는 것
| 방향 | 메시지 | 뜻 |
|---|---|---|
| 게임 → 로비 | `escape-clear` | 탈출 (공통) |
| 게임 → 로비 | `r3-ending` | 어느 결말 영상을 틀지 (`normal`/`true`) |
| 게임 → 로비 | `r3-hint` | 새 힌트를 받음 → 상단 힌트 횟수 +1 (공통 `G`·`hintCnt` 사용) |
| 로비 → 게임 | `r3-ask-hint` | 상단 힌트 버튼 → 애기씨에게 힌트를 물음 |

공통 파일을 건드린 곳 (PR 때 알릴 것): `rooms.js` 의 `domestic` 태그, `backend/main.py` 의 `yeonhwa_ai`.
로비 화면(`frontend/src/flow.js`, `screens/Result.jsx`)이 이 방을 위해 읽는 설정: `lockIn`, 방별 `time`, 하던 판 이어 하기(`?run=`), 방별 실패 끝 화면 `failEnd`, 결과 버튼 `afterResult`, `noEscaped`(ESCAPED! 장면·빛 번쩍임·결과 화면 색종이 건너뛰기).
방 안에서 접힌 채팅을 위 머리줄 오른쪽으로 옮김: `css/chat.css`·`css/game.css` 한 줄씩 (방 화면 아래쪽 버튼을 가리던 문제).

## 스토리 수정하기
- 장면 하나 = `{ dur, layers, cam, subs, cues, amb, fx, in }`
- 쓸 수 있는 도구(`room3d`, `E`, `D`, `sky`, `doorH`, `C.sfx` 등)는 `js/film/engine.js` 맨 위 설명 참고
- 세트를 새로 만들 때는 이름이 다른 방과 겹치지 않게 (예: `room3Hall`)
