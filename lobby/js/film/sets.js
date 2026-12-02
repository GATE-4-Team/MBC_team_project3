/* 🎬 스토리용 세트 (오두막, 산장, 박물관, 연구소…) */

/* ==========================================================
   📖 스토리 — 컨셉별 [입장(왜 갇혔는지 모른 채)] [클리어(진실)] [실패(영원히)]
   ========================================================== */
const WOOD = 'repeating-linear-gradient(90deg,#6b4628 0 110px,#5a3a20 110px 116px)';
const WOODC = 'repeating-linear-gradient(90deg,#3d2a18 0 110px,#33220f 110px 116px)';
const PLANK = 'repeating-linear-gradient(180deg,#7a5532 0 140px,#5e3f22 140px 146px)';
const MARBLE = 'linear-gradient(135deg,#ebe5d9,#d1c7b5 60%,#e3dccd)';
const CHECK = 'repeating-conic-gradient(#d9d2c3 0 25%,#7f776a 0 50%) 0 0/260px 260px';
const beachDay = () => [sky(SKY.day), sun(380, -300, -1600),
  ground('linear-gradient(180deg,#0b5f96 0%,#1c9fd8 60%,#5cc8ee 76%,#e6f7fc 79%,#f2d9a0 81%,#e8c27a 100%)')];
const beachSunset = () => [sky(SKY.sunset), sun(-200, 40, -1700, '#fff1c9', '#ff8a4c'),
  ground('linear-gradient(180deg,#3b2a5a 0%,#8a3a66 50%,#f39b78 77%,#ffd0a8 79%,#d9a066 81%,#7a4f33 100%)')];
const cabin = (door = doorH(780), extra = '') => room3d({ wall: WOOD, floor: PLANK, ceil: WOODC,
  backHTML: winH(180, 230, 380, 250, 'linear-gradient(180deg,#7cc8f0,#2a8cc4 55%,#e8c27a 56%)') + door + extra });
const cabinProps = () => [D(-380, FL - 70, -1300, 420, 140, 'background:linear-gradient(#5a3a20,#3d2714);border-radius:6px'),
  E('🐚', -380, FL - 190, -1300, 90), E('🕯️', 430, st(110), -1700, 110)];
const lodge = (o = {}) => room3d({ wall: WOOD, floor: PLANK, ceil: WOODC,
  backHTML: `<div class="fire3 ${o.cold ? 'cold' : ''}" style="left:200px">${o.cold ? '🪵' : '🔥'}</div>` + clockH(1180, 140, 230, o.h ?? 355, o.m ?? 354)
    + doorH(760, { icon: o.door ?? '', style: o.cold ? 'box-shadow:inset 0 -200px 0 #e8eef5' : '' }) + (o.extra || '') });
const museum = (o = {}) => room3d({ wall: MARBLE, floor: CHECK, ceil: '#cfc6b6',
  backHTML: frameH(650, 140, 500, 580, o.painting ?? big('🧑‍🎨', 280), { id: 'pf', cls: o.glow ? 'glowbox' : '' }),
  leftHTML: frameH(380, 260, 360, 300, big('🌻')) + doorH(1300, { cls: 'stone', icon: o.locked ? '🔒' : '' }) + frameH(1900, 260, 360, 300, big('🌊')),
  rightHTML: frameH(380, 260, 360, 300, big('⛵')) + doorH(1100, { cls: 'stone', icon: o.locked ? '🔒' : '' }) + frameH(1700, 260, 360, 300, big('🌹')) });
const LAB_W = 'linear-gradient(180deg,#dfe8eb 0 46%,#22d3ee 46% 47.5%,#c4d2d6 47.5%)';
const labHall = (o = {}) => room3d({ w: 1400, h: 900, d: 3200, wall: LAB_W, ceil: 'repeating-linear-gradient(90deg,#0f1c1f 0 300px,#a5f3fc 300px 310px)',
  floor: 'repeating-linear-gradient(180deg,#1b2a2e 0 200px,#22d3ee 200px 204px)', back: '#0b1416', backHTML: doorH(580, { cls: 'lab', id: 'ld', icon: o.icon ?? '', style: 'height:600px' }) });
const cell = (scr = 'TEST #404<small>IN PROGRESS</small>', red = true, door = '🔒') => room3d({ w: 1600, h: 1000, d: 2200,
  wall: 'linear-gradient(180deg,#26343a,#121b1e)', floor: 'repeating-linear-gradient(90deg,#141d20 0 160px,#0b1214 160px 164px)', ceil: '#0b1214',
  backHTML: `<div class="screen3 ${red ? 'red' : ''}" data-id="scr" style="left:120px;top:150px;width:780px;font-size:72px">${scr}</div>` + doorH(1050, { cls: 'lab', icon: door, id: 'ld' }) });
