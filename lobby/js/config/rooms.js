/* ★ 팀원별 방 설정 (팀원은 여기만 수정) */

/* ==========================================================
   ★ 팀원별 방 설정 — 여기만 고치면 카드/연출/테마가 바뀜 ★
   concept : 'summer' | 'winter' | 'abroad' | 'cyber'  (입장 애니메이션 종류)
   type    : '2D' | '3D'
   url     : 팀원 게임 페이지 주소. 비워두면 데모 퍼즐이 나옴.
             팀원 게임에서 클리어 시  window.parent.postMessage({type:'escape-clear'}, '*')  호출
   ========================================================== */
const ROOMS = [
  { owner: '팀원 1', title: '한여름 해변의 비밀', concept: 'summer', type: '2D', level: 2, color: '#fbbf24',
    art: 'linear-gradient(180deg,#38bdf8,#fde68a)', icon: '🏖️', deco: ['☀️', '🐚', '🌴'], clues: ['🐚', '🍉', '🦀', '🕶️'], url: '', tease: '조개 속에서 누군가 나를 불렀다' },
  { owner: '팀원 2', title: '눈보라 속 산장', concept: 'winter', type: '3D', level: 3, color: '#93c5fd',
    art: 'linear-gradient(180deg,#0b1630,#64748b)', icon: '🏔️', deco: ['❄️', '⛄', '🌲'], clues: ['⛄', '🧣', '🔥', '🎿'], url: '', tease: '멈춘 시계, 눈 속에 묻힌 산장' },
  { owner: '팀원 3', title: '파리 박물관 대탈출', concept: 'abroad', type: '2D', level: 3, color: '#f472b6',
    art: 'linear-gradient(180deg,#1d4ed8,#fbcfe8)', icon: '🗼', deco: ['✈️', '🥐', '🖼️'], clues: ['🗺️', '🧳', '🖼️', '📷'], url: '', tease: '그림 속 화가가… 나를 닮았다' },
  { owner: '팀원 4', title: '사이버 연구소 봉쇄', concept: 'cyber', type: '3D', level: 4, color: '#4ade80',
    art: 'radial-gradient(circle,#064e3b,#000)', icon: '🤖', deco: ['💾', '🔌', '🛰️'], clues: ['💾', '🖥️', '🔌', '🤖'], url: '', tease: '환영합니다, 연구원 #404' },
];
const CONCEPT = { summer: '여름', winter: '겨울', abroad: '해외', cyber: 'SF' };
const TIME_LIMIT = 600;
