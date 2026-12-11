/* 4번 방 스토리 영상 — 입장(intro) / 클리어(clear) / 실패(fail)
   지금은 비워 둠: 장면이 없으면 로비가 입장 영상 없이 바로 게임으로, 탈출·실패 때는 공통 연출(철창·문, 미궁)만 보여 줌 (js/screens/game.js, result.js)
   나중에 장면을 넣을 때: 장면 문법은 js/film/engine.js 맨 위 설명, 예전 대본은 git 기록에 있음 */
defineRoom(4, { story: { intro: [], clear: [], fail: [] } });
