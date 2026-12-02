# 4번 방 (팀원 4)

이 폴더에 내 방탈출 게임 파일(index.html, css/, js/, 이미지 등)을 넣으세요.

1. `lobby/js/config/rooms.js` 에서 4번째 방의 `url` 을 `'rooms/room4/index.html'` 로 바꾸기
2. 게임을 클리어하면 아래 한 줄 호출 → 로비가 탈출 영상을 재생해요

```js
window.parent.postMessage({ type: 'escape-clear' }, '*');
```
