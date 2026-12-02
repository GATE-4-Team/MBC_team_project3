/* 2번 방 기본 정보 — 카드, 게임 화면, 랭킹에 쓰임 */
defineRoom(2, {
  owner: '팀원 2',
  title: '눈보라 속 산장',
  concept: 'winter',          // 카드 태그에 표시: summer=여름, winter=겨울, abroad=해외, cyber=SF
  type: '3D',                // '2D' | '3D'
  level: 3,                   // 난이도 1~5
  color: '#93c5fd',           // 대표 색
  art: 'linear-gradient(180deg,#0b1630,#64748b)',   // 카드 배경
  bg: 'linear-gradient(180deg,#0f172a,#1e3a5f 70%,#cbd5e1)',   // 게임 화면 배경
  icon: '🏔️', deco: ['❄️', '⛄', '🌲'],
  clues: ['⛄', '🧣', '🔥', '🎿'],     // 데모 퍼즐 단서 (내 게임을 연결하면 안 씀)
  url: '',                        // 내 게임 주소. 예) 'rooms/room2/game/index.html'  (비우면 데모 퍼즐)
  tease: '멈춘 시계, 눈 속에 묻힌 산장',
});
