# ESCAPE — 팀 방탈출 프로젝트

## 실행
서버는 FastAPI(Python), 로비 화면은 React 예요.

**1. 처음 한 번만** (Python 3.12, Node, MySQL 이 설치된 컴퓨터)
```powershell
py -3.12 -m venv backend/.venv
backend/.venv/Scripts/python -m pip install -r backend/requirements.txt
npm --prefix frontend install
```
`.env.example` 을 복사해 `.env` 를 만들고 본인 MySQL 정보를 적기. DB 표는 `backend/schema.sql` 을 MySQL 에서 실행해 만듦.

**2. 화면 묶기** (처음 한 번, 그리고 `frontend/` 를 고치거나 pull 로 바뀌었을 때마다)
```powershell
npm --prefix frontend run build
```

**3. 서버 켜기**
```powershell
backend/.venv/Scripts/python -m backend.main
```
→ 브라우저에서 http://localhost:3000 (API 설명서는 http://localhost:3000/docs). 다른 포트로 켜려면 뒤에 `--port=5174`
채팅과 접속 중인 로그인을 메모리에 두므로 서버는 한 개만 띄우기. 로그인은 DB 에도 적어 두어 서버를 다시 켜도 7일 동안 이어짐.

**화면을 고칠 때**: 서버를 `--port=5174` 로 켜 둔 채 `npm --prefix frontend run dev` → http://localhost:5173 (저장하면 바로 바뀜)

**점검**: `backend/.venv/Scripts/python -m backend.test_backend` (AI·DB 를 부르지 않음), `npm --prefix frontend test` (점수·별점·기록)

## 배포
루트의 `Dockerfile` 이 화면 묶기부터 서버 켜기까지 다 해요. Render, Railway 처럼 **서버를 계속 켜 두는 서비스**에 저장소를 연결하면 돼요. 로그인·채팅을 메모리에 두므로 서버는 **한 대만** 켜기 (자동으로 늘리는 기능은 끄기).

`.env` 는 올리지 않고, 서비스의 환경 변수(Environment Variables) 화면에 넣기:

| 이름 | 값 |
|---|---|
| `DB_HOST` `DB_PORT` `DB_USER` `DB_PASSWORD` `DB_NAME` | 클라우드 DB 접속 정보 |
| `CLIENT_IP_HEADER` | 접속한 사람의 주소가 담긴 머리글 이름. Railway 는 `X-Real-IP`, 다른 곳은 그 서비스의 설명서에서 확인. **비워 두면 모든 사람이 사용 횟수를 나눠 쓰고 로그인 쿠키가 https 전용이 되지 않음** |
| `ANTHROPIC_API_KEY` 등 AI 키 | 쓸 것만 (`.env.example` 참고). 월 사용 한도를 건 배포용 키를 따로 만들기 |

`JHOHNO_AI_OPEN` 은 넣지 않기. `PORT` 는 서비스가 넣어 줌.

**휴대폰에 앱으로 설치**: https 주소로 열고 안드로이드 크롬은 메뉴의 [홈 화면에 추가], 아이폰 사파리는 공유의 [홈 화면에 추가]. 이름·색·아이콘은 `lobby/img/app.webmanifest`. 주소가 바뀌면 다시 설치해야 해요.

## 폴더 구조
```
backend/                  서버 (Python FastAPI)
  main.py                 시작점, 로비 화면과 lobby/ 파일 제공
  config.py, db.py        설정값(.env), MySQL 연결
  auth.py, saves.py       로그인·회원정보 / 중간 저장
  chat.py                 실시간 채팅
  guide_ai.py             로비 안내 AI (방 설명은 각 방 config.js 에서 읽음)
  zero_ai.py              1번 방 AI
  game.py                 2번 방 컴퓨터용 게임의 로그인 연결, 점수 저장, 웹에서 바로 하기(대기 줄·이어하기)
  admin.py, logs.py       관리자 화면, 로그인·플레이 기록 (관리자로 만들기: python -m backend.admin 아이디)
  outside.py              인터넷으로 들어온 요청 거르기 (사용 횟수 제한, 문서 숨김)
  jhohno_ai.py            2번 방 AI (가족 대화, 퀴즈)
  jhohno_argo.py          2번 방 AI (아르고 대화, 마이크, 아르고 목소리, 모험 일기)
  yeonhwa_ai.py           3번 방 AI (claude_ai.py 대사, voice.py 목소리)
  *_prompts.py            AI 에게 주는 지시문
  schema.sql              DB 표 정의
  test_backend.py         점검

frontend/                 로비 화면 (React + Vite)
  index.html              lobby/ 의 CSS·JS 를 불러오는 순서 (순서가 중요. 방 파일을 추가하면 여기 적기)
  src/main.jsx, App.jsx   시작점, 화면·모달 틀
  src/store.js            화면 상태
  src/flow.js             로그인, 방 입장, 시간, 탈출·실패 처리
  src/records.js          점수, 별점, 랭킹 계산 (records.test.js 점검)
  src/fit.js              해상도가 달라도 로비를 같은 모양으로 확대·축소 (fit.test.js 점검)
  src/botPlace.js         로비 안내 AI 자리·흔들기 계산 (botPlace.test.js 점검)
  src/crop.js             프로필 사진의 크기·위치 계산 (crop.test.js 점검)
  src/screens/            Intro(로그인 앞 영상), Auth, Settings, Select, Profile(이름 메뉴·회원정보), Game, Result, Rank, Chat, Bot(로비 안내 AI)

lobby/                    ── 방 게임과, 로비가 함께 쓰는 스타일·소리·영상 ──
  css/
    base.css              색 변수, 리셋, 배경
    intro.css             0. 로그인 앞 인트로 영상 (video/escape-intro.mp4, 세로 화면은 escape-intro-9x16.mp4)
    auth.css              1. 로그인 / 회원가입 / 설정
    select.css            2. 방 선택 카드
    enter-fx.css          3. 입장 연출 공통 (캡션, 철창/탈출)
    game.css              4. 게임 화면
    result.css            5. 결과 / 랭킹
    modal.css             모달 창
    film.css              🎬 스토리 영상 (CSS 3D)
    chat.css              💬 채팅 패널
    bot.css               로비 안내 AI (네온 얼굴, 대화창)
    responsive.css        작은 화면 대응
  js/
    core/rooms.js         방 목록 + defineRoom() (각 방이 스스로 등록)
    core/utils.js         $, wait 등 공통 함수
    core/sound.js         효과음 (WebAudio)
    core/bgm.js           배경음 (로그인 창부터 방 선택까지)
    core/hush.js          모바일에서 창이 내려가면 로비·방 소리 멈춤
    core/background.js    배경 불씨 효과
    effects/enter-fx.js   입장 연출 공통 (파티클, 철창 갇힘)
    film/engine.js        🎬 영상 엔진 (카메라, 자막, 전환, 배경음)
    film/materials.js     🎬 여러 방이 같이 쓰는 재질 (나무 벽/바닥)
    film/labyrinth.js     실패 엔딩: 끝없는 미궁
  rooms/                  ★ 방별 폴더 — 팀원은 자기 방 폴더만 수정
    room1 ~ room4/
      config.js           방 정보 (제목, 난이도, 색, 게임 주소)
      story.js            📖 이 방 스토리 영상 (입장 / 클리어 / 실패) + 전용 세트
      enter.js            이 방 짧은 입장 연출 (지금은 안 씀: '스토리 안보기'는 연출 없이 바로 게임)
      enter.css           위 연출 스타일
      game/               이 방 방탈출 게임 (직접 만들기)
      README.md           방 담당자 안내

backup/                   백업 폴더 (날짜별 복사본)
backup.ps1                백업 스크립트
```

## 역할 분담 예시
| 담당 | 파일 |
|---|---|
| 팀원 1~4 | `lobby/rooms/roomN/` (내 방 폴더만) |
| 로비/화면 | `frontend/src/*`, `lobby/css/*` |
| 영상 엔진 (공통) | `lobby/js/film/*`, `lobby/css/film.css` |
| 서버/채팅 | `backend/*`, `frontend/src/screens/Chat.jsx` |

## 팀원 게임 연결
1. 게임을 `lobby/rooms/roomN/game/` 에 넣기
2. `lobby/rooms/roomN/config.js` 에서 `url: 'rooms/roomN/game/index.html'`
3. 클리어 시 `window.parent.postMessage({ type: 'escape-clear' }, '*')`

## Git 브랜치 규칙
저장소: https://github.com/GATE-4-Team/MBC_team_project3

| 브랜치 | 용도 |
|---|---|
| `main` | 발표/제출용 완성본. 직접 push 금지 |
| `develop` | 개발 통합 브랜치. 기능 브랜치를 여기로 합침 |
| `feature/이름-기능` | 각자 작업 (예: `feature/room1-puzzle`, `feature/chat-emoji`) |

```powershell
git clone https://github.com/GATE-4-Team/MBC_team_project3.git
cd MBC_team_project3
git switch develop
git switch -c feature/room1-puzzle      # 내 작업 브랜치 만들기
# ... 작업 ...
git add .
git commit -m "room1: 퍼즐 추가"
git push -u origin feature/room1-puzzle # GitHub에서 develop 으로 Pull Request
```
작업 시작 전에는 항상 `git switch develop` → `git pull` 로 최신 코드를 받으세요.

## 백업
```powershell
.\backup.ps1 메모
```
→ `backup\날짜_시간_메모\` 에 전체 복사본 저장 (`backup/` 은 git에 올라가지 않음 — 각자 PC 보관용)

"스크립트를 실행할 수 없습니다" 오류가 나면:
```powershell
powershell -ExecutionPolicy Bypass -File .\backup.ps1 메모
```
