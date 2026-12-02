# 3번 방 — 파리 박물관 대탈출 (팀원 3 담당)

이 폴더는 **3번 방 담당자만** 수정해요. 다른 방 폴더나 `js/`, `css/`(공통)는 건드리지 않아요.

| 파일 | 내용 |
|---|---|
| `config.js` | 방 제목, 난이도, 색, 카드 그림, 게임 주소(`url`) |
| `story.js` | 스토리 영상 대본: `intro`(입장 — 왜 갇혔는지 모른 채) / `clear`(탈출 — 진실) / `fail`(실패 — 영원히) + 이 방 전용 세트 |
| `enter.js` | 설정에서 '간단히'를 골랐을 때의 짧은 입장 연출 |
| `enter.css` | 위 입장 연출에 쓰는 스타일 |
| `game/` | 내 방탈출 게임 (직접 만들기) |

## 내 게임 연결하기
1. `game/index.html` 에 게임을 만든다 (css, js, 이미지도 `game/` 안에)
2. `config.js` 의 `url` 을 `'rooms/room3/game/index.html'` 로 바꾼다
3. 게임을 클리어하면 아래 한 줄을 호출 → 로비가 탈출(clear) 영상을 재생해요

```js
window.parent.postMessage({ type: 'escape-clear' }, '*');
```

## 스토리 수정하기
- 장면 하나 = `{ dur, layers, cam, subs, cues, amb, fx, in }`
- 쓸 수 있는 도구(`room3d`, `E`, `D`, `sky`, `doorH`, `C.sfx` 등)는 `js/film/engine.js` 맨 위 설명 참고
- 세트를 새로 만들 때는 이름이 다른 방과 겹치지 않게 (예: `room3Hall`)
