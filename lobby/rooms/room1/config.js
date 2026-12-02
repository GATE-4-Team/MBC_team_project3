/* 1번 방 기본 정보 — 카드, 게임 화면, 랭킹에 쓰임 */
defineRoom(1, {
  owner: '팀원 1',
  title: '한여름 해변의 비밀',
  concept: 'summer',          // 카드 태그에 표시: summer=여름, winter=겨울, abroad=해외, cyber=SF
  type: '2D',                // '2D' | '3D'
  level: 2,                   // 난이도 1~5
  color: '#fbbf24',           // 대표 색
  art: 'linear-gradient(180deg,#38bdf8,#fde68a)',   // 카드 배경
  bg: 'linear-gradient(180deg,#0e7490,#164e63 60%,#a16207)',   // 게임 화면 배경
  icon: '🏖️', deco: ['☀️', '🐚', '🌴'],
  clues: ['🐚', '🍉', '🦀', '🕶️'],     // 데모 퍼즐 단서 (내 게임을 연결하면 안 씀)
  url: '',                        // 내 게임 주소. 예) 'rooms/room1/game/index.html'  (비우면 데모 퍼즐)
  tease: '조개 속에서 누군가 나를 불렀다',
});
