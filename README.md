# ESCAPE — 팀 방탈출 프로젝트

## 실행
```powershell
node server.js
```
→ 브라우저에서 http://localhost:3000 (채팅 때문에 꼭 서버로 실행)

## 폴더 구조
```
server.js                 서버 시작점
server/
  config.js               포트, 채팅 채널, 제한값
  chat.js                 실시간 채팅 (SSE 받기 + POST 보내기, 탈출 공지)
  static.js               lobby/ 화면 파일 제공
  http-utils.js           공통 도우미

lobby/                    ── 화면 (브라우저) ──
  index.html              화면 뼈대(HTML)만. CSS/JS는 아래 파일들을 불러옴
  css/
    base.css              색 변수, 리셋, 배경
    auth.css              1. 로그인 / 회원가입 / 설정
    select.css            2. 방 선택 카드
    enter-fx.css          3. 입장 연출 공통 (캡션, 철창/탈출)
    game.css              4. 게임 화면
    result.css            5. 결과 / 랭킹
    modal.css             모달 창
    film.css              🎬 스토리 영상 (CSS 3D)
    chat.css              💬 채팅 패널
    responsive.css        작은 화면 대응
  js/                     ※ index.html 에서 불러오는 순서가 중요
    core/rooms.js         방 목록 + defineRoom() (각 방이 스스로 등록)
    core/utils.js         $, show, wait 등 공통 함수
    core/sound.js         효과음 (WebAudio)
    core/background.js    배경 불씨 효과
    screens/auth.js       로그인 / 회원가입 / 설정
    screens/select.js     방 선택, 모달
    effects/enter-fx.js   입장 연출 공통 (파티클, 철창 갇힘)
    film/engine.js        🎬 영상 엔진 (카메라, 자막, 전환, 배경음)
    film/materials.js     🎬 여러 방이 같이 쓰는 재질 (나무 벽/바닥)
    film/labyrinth.js     실패 엔딩: 끝없는 미궁
    screens/game.js       방 입장 + 게임 화면 (팀원 게임 iframe / 데모 퍼즐)
    screens/result.js     탈출 / 실패 처리
    screens/ranking.js    기록, 랭킹, 결과 화면
    chat/chat.js          💬 실시간 채팅
    main.js               시작점
  rooms/                  ★ 방별 폴더 — 팀원은 자기 방 폴더만 수정
    room1 ~ room4/
      config.js           방 정보 (제목, 난이도, 색, 게임 주소)
      story.js            📖 이 방 스토리 영상 (입장 / 클리어 / 실패) + 전용 세트
      enter.js            이 방 짧은 입장 연출 (간단히 모드)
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
| 로비/화면 | `lobby/css/*`, `lobby/js/screens/*` |
| 영상 엔진 (공통) | `lobby/js/film/*`, `lobby/css/film.css` |
| 서버/채팅 | `server/*`, `lobby/js/chat/chat.js` |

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
