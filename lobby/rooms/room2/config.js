/* 2번 방 기본 정보 — 카드, 게임 화면, 랭킹에 쓰임 */
defineRoom(2, {
  owner: '팀원 2',
  title: '조오노',
  concept: 'abroad',          // 카드 태그에 표시: summer=여름, winter=겨울, abroad=해외, cyber=SF
  type: '3D',                // '2D' | '3D'
  level: 4,                   // 난이도 1~5
  color: '#f1c66b',           // 대표 색
  art: 'linear-gradient(180deg,#3a2a12,#c8962e)',   // 카드 배경
  bg: 'linear-gradient(180deg,#120c06,#3a2a12)',   // 게임 화면 배경
  icon: '🎲', deco: ['🎲', '🐶', '⏳'],
  clues: ['⛄', '🧣', '🔥', '🎿'],     // 데모 퍼즐 단서 (내 게임을 연결하면 안 씀)
  url: 'rooms/room2/play/index.html',                        // 내 게임 주소. 예) 'rooms/room2/game/index.html'  (비우면 데모 퍼즐)
  tease: '아무도 기억 못 하는 생일, 주사위를 굴리면 세상이 멈춘다',
});
