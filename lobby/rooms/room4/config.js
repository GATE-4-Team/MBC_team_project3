/* 4번 방 기본 정보 — 카드, 게임 화면, 랭킹에 쓰임 */
defineRoom(4, {
  owner: '팀원 4',
  title: '사이버 연구소 봉쇄',
  concept: 'cyber',          // 카드 태그에 표시: summer=여름, winter=겨울, abroad=해외, cyber=SF
  type: '3D',                // '2D' | '3D'
  level: 4,                   // 난이도 1~5
  color: '#4ade80',           // 대표 색
  art: 'radial-gradient(circle,#064e3b,#000)',   // 카드 배경
  bg: 'radial-gradient(ellipse at center,#052e16,#000 80%)',   // 게임 화면 배경
  icon: '🤖', deco: ['💾', '🔌', '🛰️'],
  clues: ['💾', '🖥️', '🔌', '🤖'],     // 데모 퍼즐 단서 (내 게임을 연결하면 안 씀)
  url: '',                        // 내 게임 주소. 예) 'rooms/room4/game/index.html'  (비우면 데모 퍼즐)
  tease: '환영합니다, 연구원 #404',
});
