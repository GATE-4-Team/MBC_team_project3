/* 3번 방 기본 정보 — 카드, 게임 화면, 랭킹에 쓰임 */
defineRoom(3, {
  owner: '팀원 3',
  title: '붉은 댕기',
  concept: 'domestic',        // 카드 태그에 표시: summer=여름, winter=겨울, abroad=해외, cyber=SF, domestic=국내
  type: '2D',                // '2D' | '3D'
  level: 3,                   // 난이도 1~5
  time: 1200,                 // 제한 시간(초) — 퍼즐이 많아 20분 (안 적으면 공통 10분)
  color: '#dc2626',           // 대표 색
  // 카드 배경 (그림 없으면 그라데이션). 경로는 / 로 시작: CSS 변수로 들어가 css/ 폴더 기준으로 풀리는 브라우저가 있음
  art: 'url(/rooms/room3/game/img/card.jpg) center/cover, linear-gradient(180deg,#1c1917,#7f1d1d)',
  bg: 'linear-gradient(180deg,#0c0a09,#3f1d1d 70%,#1c1917)',   // 게임 화면 배경
  icon: '', deco: ['', '', ''],   // 카드 그림 위에 이모지가 겹치지 않게 비움
  clues: ['📖', '🪞', '🪔', '🏮'],     // 데모 퍼즐 단서 (내 게임을 연결하면 안 씀)
  url: 'rooms/room3/game/index.html',   // 내 게임 주소 (비우면 데모 퍼즐)
  tease: '책장을 넘기자, 아씨가 나를 불렀다',
});
