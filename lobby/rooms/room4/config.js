/* 4번 방 기본 정보 — 경성 제2병원 : 심판의 병실 (카드, 게임 화면, 랭킹에 쓰임) */
defineRoom(4, {
  owner: '팀원 4',
  title: '경성 제2병원 : 심판의 병실',
  concept: 'domestic',       // 카드 태그에 표시: summer=여름, winter=겨울, abroad=해외, cyber=SF, domestic=국내
  type: '2D',                // '2D' | '3D'
  level: 4,                   // 난이도 1~5
  color: '#f43f5e',           // 대표 색 (핏빛 장미색 — 3번 방 붉은색과 구분)
  art: 'linear-gradient(180deg,rgba(40,4,8,.15),rgba(20,0,4,.45)), url(/rooms/room4/escape-room/images/bg.jpg) center/cover, #0a0506',   // 카드 배경 (낡은 격리 병실)
  bg: 'radial-gradient(ellipse at center,#1f0a0d,#050507 80%)',   // 게임 화면 배경
  icon: '', deco: ['', '', ''],   // 카드 그림 위에 이모지가 겹치지 않게 비움
  clues: ['💉', '🗝️', '📜', '🛏️'],     // 데모 퍼즐 단서 (내 게임을 연결하면 안 씀)
  url: 'rooms/room4/escape-room/index.html',   // 내 게임 주소
  tease: '격리 병실의 철문 너머, 간호사 최효선이 당신을 지켜보고 있다',
});
