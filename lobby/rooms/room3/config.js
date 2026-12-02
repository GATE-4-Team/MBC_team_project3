/* 3번 방 기본 정보 — 카드, 게임 화면, 랭킹에 쓰임 */
defineRoom(3, {
  owner: '팀원 3',
  title: '파리 박물관 대탈출',
  concept: 'abroad',          // 카드 태그에 표시: summer=여름, winter=겨울, abroad=해외, cyber=SF
  type: '2D',                // '2D' | '3D'
  level: 3,                   // 난이도 1~5
  color: '#f472b6',           // 대표 색
  art: 'linear-gradient(180deg,#1d4ed8,#fbcfe8)',   // 카드 배경
  bg: 'linear-gradient(180deg,#3b0764,#831843 70%,#78350f)',   // 게임 화면 배경
  icon: '🗼', deco: ['✈️', '🥐', '🖼️'],
  clues: ['🗺️', '🧳', '🖼️', '📷'],     // 데모 퍼즐 단서 (내 게임을 연결하면 안 씀)
  url: '',                        // 내 게임 주소. 예) 'rooms/room3/game/index.html'  (비우면 데모 퍼즐)
  tease: '그림 속 화가가… 나를 닮았다',
});
