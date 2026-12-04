/* 1번 방 기본 정보 — 프로토콜 제로-데이 (팀원 1 담당) */
defineRoom(1, {
  owner: '팀원 1',
  title: '프로토콜 제로-데이',
  concept: 'cyber',           // 카드 태그에 표시: summer=여름, winter=겨울, abroad=해외, cyber=SF
  type: '2D',                 // '2D' | '3D'
  level: 4,                   // 난이도 1~5
  color: '#38bdf8',           // 대표 색 (사이버 시안)
  art: 'linear-gradient(160deg,#0f172a,#1e3a5f 55%,#0ea5e9)',
  bg: 'linear-gradient(180deg,#050814,#0b132b 60%,#020617)',
  icon: '💻', deco: ['🔍', '🔦', '🖥️'],
  clues: ['🗑️', '📱', '🔦', '🖥️'],
  url: 'rooms/room1/game/index.html',
  tease: '조작된 알리바이, UV 빛 아래 드러나는 진범의 흔적',
});
