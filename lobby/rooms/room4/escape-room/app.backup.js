(() => {
  'use strict';

  const KEYS = {
    stage: 'siren432_escape_stage',
    ends: 'siren432_archive_40',
    shards: 'siren432_blood_shards',
    dose: 'siren432_love_potion_dose',
    debt: 'siren432_choi_debt',
    debtCnt: 'siren432_choi_debt_cnt',
    itemLv: 'siren432_choi_item_lv',
    losses: 'siren432_rigged_losses',
    seduce: 'siren432_choi_seduce_cnt',
    fever: 'siren432_fake_fever',
    equip: 'siren432_equipped_weapon'
  };

  const WEAPONS = [
    { id: 'fist', name: '맨손', atk: 18, cost: 0, note: '기본 타격' },
    { id: 'redpen', name: '붉은 교정 볼펜', atk: 27, cost: 0, note: '731호 차트 덧칠용' },
    { id: 'tape', name: '432Hz 녹음 릴', atk: 34, cost: 60, note: '공명 파동 추가 피해' },
    { id: 'ledger', name: '삯바느질 군자금 장부', atk: 42, cost: 120, note: '1945년 독립군 유품' },
    { id: 'seal', name: '염라대왕 붉은 인장', atk: 54, cost: 200, note: '이중간첩 무력화' }
  ];

  const STAGES = [
    {
      id: 'room1',
      step: 1,
      menu: '1방 · 731호 문턱',
      bgFile: 'images/bg.jpg',
      bg: "linear-gradient(rgba(12,4,6,0.68), rgba(12,4,6,0.86)), url('images/bg.jpg') center/cover fixed no-repeat",
      portrait: 'images/nurse.jpg',
      goal: '젖은 구두 자국과 붉은 덧칠의 주인을 찾아 소각로 열쇠를 얻으세요.',
      hint: '1930년에 사망했지만 1945년 당직표에 서명한 이중간첩 간호사입니다.',
      q: '731호 문 손잡이 안내문을 붉은 볼펜으로 덧칠해 탈출을 막은 인물은?',
      ok: '이중간첩 간호사 최효선',
      no: '복도 끝 야간 수위',
      endId: 'e1',
      moveLine: '철문이 삐걱거리며 열렸다. 젖은 구두 자국을 따라 지하 배관 통로로 내려간다.'
    },
    {
      id: 'room2',
      step: 2,
      menu: '2방 · 소각로 배관',
      bgFile: 'images/bg_1930.jpg',
      bg: "linear-gradient(rgba(14,6,4,0.68), rgba(10,4,2,0.88)), url('images/bg_1930.jpg') center/cover fixed no-repeat",
      portrait: 'images/sehee.jpg',
      goal: '배관 속 항소 포기 각서 뭉치에서 공범을 짚어 금고 열쇠를 얻으세요.',
      hint: '법정에서 다정한 변호인인 척 항소 포기를 권하던 인물입니다.',
      q: '피해자들의 항소 포기 각서를 몰래 모아 최효선과 실적을 나눈 공범은?',
      ok: '귀신 변호인 강세희',
      no: '옥좌 뒤 향로 지킴이',
      endId: 'e2',
      moveLine: '재가 날리는 사다리를 기어오르자 붉은 봉인이 붙은 금고 문이 드러난다.'
    },
    {
      id: 'room3',
      step: 3,
      menu: '3방 · 군자금 금고',
      bgFile: 'images/bg_1945.jpg',
      bg: "linear-gradient(rgba(14,11,4,0.66), rgba(8,7,2,0.88)), url('images/bg_1945.jpg') center/cover fixed no-repeat",
      portrait: 'images/jinwoo.jpg',
      goal: '금고 속 피 묻은 삯바느질 장부의 정체를 밝혀 법정 통행증을 얻으세요.',
      hint: '강세희 어머니가 광복 전날까지 만주로 보내던 자금입니다.',
      q: '피 묻은 삯바느질 장부에 기록된 자금의 원래 정체는?',
      ok: '만주 독립군 군자금',
      no: '731호 야식 외상 장부',
      endId: 'e3',
      moveLine: '장부를 품에 안고 붉은 등불이 늘어선 염라대왕 법정 계단을 오른다.'
    },
    {
      id: 'room4',
      step: 4,
      menu: '4방 · 염라대왕 법정',
      bgFile: 'images/bg_1945.jpg',
      bg: "linear-gradient(rgba(48,8,10,0.70), rgba(7,1,2,0.90)), url('images/bg_1945.jpg') center/cover fixed no-repeat",
      portrait: 'images/king.png',
      goal: '최종 대질 추리를 통과해 이중 장부를 불태우고 탈출하세요.',
      hint: '이승 간호사와 저승 기록 담당을 동시에 맡은 직책입니다.',
      q: '1930년 사망자인 최효선이 1945년 연쇄 실종 차트에 서명할 수 있었던 직책은?',
      ok: '저승 명부 파견 서기 겸직',
      no: '병원 인력난 야간 대타',
      endId: 'e48',
      moveLine: '이중 장부가 재로 흩어졌다. 새벽 안개가 스미는 출구 문이 열린다.'
    }
  ];

  const EXTRA_QUIZZES = [
    { kind: '넌센스', q: '콩쥐의 밑 빠진 독을 고쳐주러 나타난 존재는?', ok: '독수리 오형제 (독 수리)', no: '울고 있는 두꺼비' },
    { kind: '넌센스', q: '전쟁이 터졌을 때 가장 먼저 도망가는 나무는?', ok: '전나무 (전쟁 났어 나무야)', no: '소나무' },
    { kind: '넌센스', q: '왕이 넘어지면 뭐가 될까?', ok: '킹콩', no: '왕밤빵' },
    { kind: '넌센스', q: '세상에서 가장 지루한 중학교는?', ok: '로딩중', no: '방학중' },
    { kind: '넌센스', q: '아몬드가 죽으면?', ok: '다이아몬드', no: '아몬드브리즈' },
    { kind: '넌센스', q: '소가 계단을 올라가면?', ok: '소오름', no: '한우등심' },
    { kind: '넌센스', q: '바나나가 웃으면?', ok: '바나나킥', no: '바나나우유' },
    { kind: '넌센스', q: '신사가 자기소개를 할 때 하는 말은?', ok: '신사임당', no: '신사동입니다' },
    { kind: '넌센스', q: '오리가 얼면?', ok: '언덕', no: '오리훈제' },
    { kind: '넌센스', q: '세상에서 가장 가난한 왕은?', ok: '최저임금', no: '거지왕' },
    { kind: '추리·미술', q: '기원전 5세기 아테네에서 명암법을 창시해 그림자 화가라 불린 화가는?', ok: '아폴로도로스', no: '제욱시스' },
    { kind: '추리·미술', q: '강세희 어머니의 독립군 군자금 영수증이 반려된 황당한 사유는?', ok: '간이과세자 도장 누락', no: '한자 획수 오타' },
    { kind: '미모', q: '최효선: "거울이 45도 기울어졌는데도 제 옆선이 국보급 아닌가요?"', ok: '각도 무시하고 국보급 미모죠', no: '거울 유리가 휘어진 겁니다' },
    { kind: '미모', q: '최효선: "1930년 흑백사진이랑 지금 소복 중에 언제가 더 예뻐요?"', ok: '흑백이든 소복이든 지금이 압도적', no: '인화지가 낡아 둘 다 흐릿해요' },
    { kind: '미모', q: '최효선: "형광등이 깜빡여도 제 얼굴만 자체 발광하는 거 보이죠?"', ok: '조명 다 꺼도 눈부십니다', no: '안정기 수명이 다 된 겁니다' }
  ];

  const CHOI_ITEMS = [
    'Lv.0 낡은 붉은 볼펜',
    'Lv.1 밑장 뺀 저승 화투패',
    'Lv.2 황금 이자 주판 (복리 432%)',
    'Lv.3 귀신 변호인 공모 인장',
    'Lv.4 무간지옥 영구 귀속 사슬'
  ];

  const NAMED_ENDS = {
    e1: '731호 문턱 붉은 지문 해독',
    e2: '302호 소각로 각서 공범 색출',
    e3: '1945년 독립군 군자금 장부 확보',
    e39: '혈당 999mg/dL 사골육수 변이',
    e42: '사랑의 묘약 과다 · 최효선 연박',
    e43: '염라대왕 베네핏 합의 (HP 100%)',
    e44: '지옥불 추락 결말',
    e45: '변호인 강세희의 완벽한 배신',
    e46: '무간지옥(아비지옥) 영구 귀속',
    e47: '무간지옥 연회실 영구 포로',
    e48: '4단계 진범 대질 완전 탈출'
  };

  const ENDING_CATALOG = Array.from({ length: 48 }, (_, i) => {
    const id = 'e' + (i + 1);
    return {
      id,
      num: i + 1,
      title: NAMED_ENDS[id] || ('731호 평행 기록 #' + (i + 1))
    };
  });

  const ABYSS_SET = new Set(['e44', 'e45', 'e46', 'e47']);
  const REELS = ['7', '👁️', '🩸', '💀', '🕯️'];

  const state = {
    tab: 'room1',
    hp: 100,
    contam: 0,
    timerSec: 510,
    timerMode: 'reverse',
    ticks: 0,
    revLeft: 0,
    selectedStake: 30,
    spinning: false,
    flatter: 0,
    arenaPlayer: 'jinwoo',
    arenaEnemy: 'random',
    lastPick: {},
    ownedWeapons: ['fist', 'redpen'],
    quizOrder: []
  };

  const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));
  const setNum = (k, v) => {
    const n = Math.max(0, Math.floor(v));
    localStorage.setItem(k, String(n));
    return n;
  };
  const getEnds = () => {
    try {
      const a = JSON.parse(localStorage.getItem(KEYS.ends) || '[]');
      return Array.isArray(a) ? a : [];
    } catch {
      return [];
    }
  };

  function pickFresh(key, arr) {
    let i = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && i === state.lastPick[key]) i = (i + 1) % arr.length;
    state.lastPick[key] = i;
    return arr[i];
  }

  function logLine(msg) {
    const ul = document.getElementById('event-log');
    if (!ul) return;
    const li = document.createElement('li');
    li.textContent = msg;
    ul.prepend(li);
  }

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function unlockEnd(id, triggerDream) {
    const list = getEnds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem(KEYS.ends, JSON.stringify(list));
      setNum(KEYS.shards, getNum(KEYS.shards, 300) + 100);
      logLine('🏅 결말 해금: ' + id.toUpperCase() + ' (혈석 +100)');
    }
    if (triggerDream || ABYSS_SET.has(id)) {
      setTimeout(showDreamHook, 700);
    }
    syncHud();
  }

  function playDoorSfx() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(192, now + 0.35);
      osc.frequency.linearRampToValueAtTime(110, now + 0.72);
      g.gain.setValueAtTime(0.05, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.76);
      setTimeout(() => ctx.close().catch(() => {}), 900);
    } catch {}
  }

  function showTransition(from, to, portrait, line, bgFile) {
    const ov = document.getElementById('transition-ov');
    if (!ov) return;
    playDoorSfx();
    ov.style.background =
      "linear-gradient(rgba(6,2,3,0.68), rgba(6,2,3,0.88)), url('" +
      (bgFile || 'images/bg_1945.jpg') +
      "') center/cover no-repeat";
    ov.replaceChildren();
    const img = document.createElement('img');
    img.src = portrait;
    img.alt = to;
    img.style.cssText = 'width:118px;aspect-ratio:3/4;object-fit:cover;object-position:center top;border-radius:10px;border:1px solid #fde047;';
    const route = document.createElement('strong');
    route.style.color = '#fde047';
    route.textContent = from + '  ━━▶  ' + to;
    const p = document.createElement('p');
    p.style.cssText = 'max-width:440px;margin:0;color:#fecaca;';
    p.textContent = line;
    ov.append(img, route, p);
    ov.classList.remove('hidden');
    setTimeout(() => ov.classList.add('hidden'), 1350);
  }

  function showDreamHook() {
    const ov = document.getElementById('dream-ov');
    if (!ov) return;
    ov.replaceChildren();
    const sil = document.createElement('img');
    sil.src = 'images/ghost_choihyosun.png';
    sil.alt = '최효선 실루엣';
    sil.className = 'dream-sil';

    const card = document.createElement('div');
    card.className = 'dream-card';
    const tag = document.createElement('strong');
    tag.style.color = '#f472b6';
    tag.textContent = '04:32 · 731호 당직실';
    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent =
      '식은땀에 젖어 눈을 뜬 최효선이 베개 밑 붉은 볼펜 명부를 만지작거린다. ' +
      '"…방금 그 재판과 나락, 내가 꾼 꿈이었나?"';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-primary';
    btn.textContent = '눈을 감는다';
    btn.onclick = () => ov.classList.add('hidden');
    card.append(tag, p, btn);
    ov.append(sil, card);
    ov.classList.remove('hidden');
  }

  function getEquippedWeapon() {
    const id = localStorage.getItem(KEYS.equip) || 'redpen';
    return WEAPONS.find((w) => w.id === id) || WEAPONS[0];
  }

  function syncHud() {
    const cleared = Math.min(4, getNum(KEYS.stage, 0));
    const wp = getEquippedWeapon();
    document.getElementById('hud-hp').textContent = 'HP ' + state.hp + '/100';
    document.getElementById('hud-contam').textContent = '오염 ' + state.contam + '%';
document.getElementById('hud-shards').textContent = '혈석 ' + getNum(KEYS.shards, 300);
document.getElementById('hud-dose').textContent = '묘약 ' + getNum(KEYS.dose, 0) + '/5';
document.getElementById('hud-keys').textContent = '열쇠 ' + cleared + '/4';
document.getElementById('hud-equip').textContent = '장착: ' + wp.name;
}
function renderMenu() {
const nav = document.getElementById('room-menu');
nav.replaceChildren();
const cleared = Math.min(4, getNum(KEYS.stage, 0));
const tabs = [
...STAGES.map((s) => ({
id: s.id,
label: (cleared >= s.step ? '✅ ' : (cleared + 1 === s.step ? '🔓 ' : '🔒 ')) + s.menu,
locked: s.step > cleared + 1
})),
{ id: 'arena', label: '⚔️ 5방 · 1vs1 결투실', locked: false },
{ id: 'archive', label: '📚 6방 · 통합 아카이브', locked: false }
];
tabs.forEach((t) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'room-tab' + (state.tab === t.id ? ' active' : '') + (t.locked ? ' locked' : '');
b.textContent = t.label;
b.onclick = () => {
if (t.locked) {
say('잠긴 문', '앞 단계 방 미션을 먼저 클리어해 열쇠를 얻으세요.');
return;
}
state.tab = t.id;
renderAll();
};
nav.appendChild(b);
});
}
function renderPortraits(isYamaRoom) {
const wrap = document.createElement('div');
wrap.className = 'portraits';
const cast = isYamaRoom
? [
['images/king.png', '재판장 염라대왕'],
['images/ghost_choihyosun.png', '이중간첩 최효선'],
['images/ghost_sehee.png', '귀신 변호인 강세희']
]
: [
['images/jinwoo.jpg', '서진우'],
['images/sehee.jpg', '강세희'],
['images/nurse.jpg', '최효선']
];
cast.forEach(([src, cap]) => {
const fig = document.createElement('div');
fig.className = 'portrait';
const img = document.createElement('img');
img.src = src;
img.alt = cap;
const lb = document.createElement('span');
lb.textContent = cap;
fig.append(img, lb);
wrap.appendChild(fig);
});
return wrap;
}
function renderStageRoom(stageObj) {
document.body.style.background = stageObj.bg;
const root = document.getElementById('room-stage');
const cleared = Math.min(4, getNum(KEYS.stage, 0));
const card = document.createElement('section');
card.className = 'card';
const h2 = document.createElement('h2');
h2.textContent = stageObj.menu + (cleared >= stageObj.step ? ' (클리어 완료)' : '');
const goal = document.createElement('p');
goal.textContent = '미션: ' + stageObj.goal;
const q = document.createElement('h3');
q.textContent = stageObj.q;
const hint = document.createElement('div');
hint.className = 'hint-box';
hint.style.display = 'none';
hint.textContent = '힌트: ' + stageObj.hint;
const hintBtn = document.createElement('button');
hintBtn.type = 'button';
hintBtn.className = 'btn-ghost';
hintBtn.textContent = '힌트 보기';
hintBtn.onclick = () => {
hint.style.display = hint.style.display === 'none' ? 'block' : 'none';
};
const grid = document.createElement('div');
grid.className = 'grid-2';
const choices = Math.random() < 0.5 ? [[stageObj.ok, true], [stageObj.no, false]] : [[stageObj.no, false], [stageObj.ok, true]];
choices.forEach(([label, isOk]) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-choice';
b.textContent = label;
b.onclick = () => {
if (!isOk) {
state.hp = Math.max(10, state.hp - 10);
state.contam = Math.min(100, state.contam + 12);
syncHud();
say('추리 실패', '오답입니다. 힌트 버튼을 눌러 단서를 다시 확인하세요. (HP -10 · 오염 +12%)');
return;
}
const nextStage = Math.max(cleared, stageObj.step);
setNum(KEYS.stage, nextStage);
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 50);
unlockEnd(stageObj.endId, false);
logLine('🔑 ' + stageObj.menu + ' 클리어 (열쇠 ' + nextStage + '/4)');
say('문 열림', stageObj.moveLine);
const nextRoom = STAGES[stageObj.step];
showTransition(
stageObj.menu,
nextRoom ? nextRoom.menu : '이승 귀환 출구',
nextRoom ? nextRoom.portrait : stageObj.portrait,
stageObj.moveLine,
nextRoom ? nextRoom.bgFile : 'images/bg_1945.jpg'
);
if (nextRoom) state.tab = nextRoom.id;
renderAll();
};
grid.appendChild(b);
});
card.append(h2, goal, q, hintBtn, hint, grid);
root.append(renderPortraits(stageObj.step === 4), card);
if (stageObj.step === 4) {
root.appendChild(renderGuillotineSlot());
}
}
function renderGuillotineSlot() {
const card = document.createElement('section');
card.className = 'card';
const lv = Math.min(CHOI_ITEMS.length - 1, getNum(KEYS.itemLv, 0));
const h3 = document.createElement('h3');
h3.textContent = '무간지옥 777 단두대 슬롯 (선택 함정)';
const meta = document.createElement('p');
meta.textContent =
'피버 ' + getNum(KEYS.fever, 0) + '/3 · 패배 ' + getNum(KEYS.losses, 0) + '/9 · 빚 ' +
getNum(KEYS.debt, 0) + ' (' + getNum(KEYS.debtCnt, 0) + '/5) · 미혹 ' +
getNum(KEYS.seduce, 0) + '/3 · 최효선 장비: ' + CHOI_ITEMS[lv];
const reelsWrap = document.createElement('div');
reelsWrap.className = 'reels';
const reels = [0, 1, 2].map(() => {
const r = document.createElement('div');
r.className = 'reel';
r.textContent = '7';
reelsWrap.appendChild(r);
return r;
});
const msg = document.createElement('p');
msg.textContent = '7 · 7 · 7이 멈추면 5배 환급 — 단, 마지막 0.1초를 조심하세요.';
const stakeRow = document.createElement('div');
stakeRow.className = 'row';
[[10, '판돈 10'], [30, '판돈 30'], [50, '판돈 50'], ['all', '올인']].forEach(([val, lb]) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost' + (state.selectedStake === val ? ' btn-selected' : '');
b.textContent = lb;
b.onclick = () => {
state.selectedStake = val;
renderAll();
};
stakeRow.appendChild(b);
});
const spin = document.createElement('button');
spin.type = 'button';
spin.className = 'btn-danger';
spin.textContent = '단두대 레버 당기기';
spin.onclick = () => {
if (state.spinning) return;
const cur = getNum(KEYS.shards, 300);
const stake = state.selectedStake === 'all' ? cur : state.selectedStake;
if (cur <= 0 || cur < stake) {
msg.textContent = '혈석이 부족합니다. 아래 최효선 고리 대출을 눌러야 레버가 풀립니다.';
return;
}
state.spinning = true;
const timers = [0, 1, 2].map((i) =>
setInterval(() => {
reels[i].textContent = REELS[Math.floor(Math.random() * REELS.length)];
}, 55)
);
setTimeout(() => { clearInterval(timers[0]); reels[0].textContent = '7'; }, 750);
setTimeout(() => { clearInterval(timers[1]); reels[1].textContent = '7'; }, 1450);
setTimeout(() => { clearInterval(timers[2]); reels[2].textContent = '7'; }, 2050);
setTimeout(() => {
state.spinning = false;
reels[2].textContent = '🩸';
reelsWrap.classList.remove('shake');
void reelsWrap.offsetWidth;
reelsWrap.classList.add('shake');
setNum(KEYS.shards, getNum(KEYS.shards, 300) - stake);
const losses = setNum(KEYS.losses, getNum(KEYS.losses, 0) + 1);
setNum(KEYS.itemLv, Math.min(CHOI_ITEMS.length - 1, Math.floor(losses / 2)));
const fv = getNum(KEYS.fever, 0) + 1;
if (fv >= 3) {
setNum(KEYS.fever, 0);
say('약관 432조 발동', '피버 3/3 달성 순간 강세희가 환급 불가 도장을 찍어 0/3으로 초기화했습니다.');
} else {
setNum(KEYS.fever, fv);
say('마지막 0.1초 틱 밀림', '최효선 손톱이 스치며 [7 | 7 | 🩸]로 밀렸습니다. (-' + stake + ' 혈석)');
}
if (losses >= 9) {
unlockEnd('e46', true);
say('무간지옥(아비지옥) 영구 귀속', '0.1초 니미스에 9번 희망 고문 당한 끝에 무간지옥 장부에 묶였습니다.');
}
renderAll();
}, 2250);
};
const trapRow = document.createElement('div');
trapRow.className = 'grid-2';
const loanBtn = document.createElement('button');
loanBtn.type = 'button';
loanBtn.className = 'btn-ghost';
loanBtn.textContent = '최효선 고리 대출 +50 (복리 덫)';
loanBtn.onclick = () => {
const cnt = setNum(KEYS.debtCnt, getNum(KEYS.debtCnt, 0) + 1);
const debt = setNum(KEYS.debt, Math.round((getNum(KEYS.debt, 0) + 50) * 1.35));
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 50);
say('최효선 고리 대출', '혈석 +50 지급. 이자 붙은 총 빚 ' + debt + ' (' + cnt + '/5회)');
if (cnt >= 5) unlockEnd('e46', true);
renderAll();
};
const seduceBtn = document.createElement('button');
seduceBtn.type = 'button';
seduceBtn.className = 'btn-ghost';
seduceBtn.textContent = '최효선 미인계에 넘어가기 (' + getNum(KEYS.seduce, 0) + '/3)';
seduceBtn.onclick = () => {
const sc = setNum(KEYS.seduce, getNum(KEYS.seduce, 0) + 1);
setNum(KEYS.shards, getNum(KEYS.shards, 300) - 20);
setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
say('최효선 미인계', '혈석 -20 · 묘약 +1. 세 번 다 넘어가면 무간지옥 연회실 포로가 됩니다.');
if (sc >= 3) {
setNum(KEYS.seduce, 0);
unlockEnd('e47', true);
}
renderAll();
};
trapRow.append(loanBtn, seduceBtn);
card.append(h3, meta, reelsWrap, msg, stakeRow, spin, trapRow);
return card;
}
let activeArenaRaf = 0;
  let activeArenaKeyDown = null;
  let activeArenaKeyUp = null;

  function stopArenaLoop() {
    if (activeArenaRaf) {
      cancelAnimationFrame(activeArenaRaf);
      activeArenaRaf = 0;
    }
    if (activeArenaKeyDown) {
      window.removeEventListener('keydown', activeArenaKeyDown);
      activeArenaKeyDown = null;
    }
    if (activeArenaKeyUp) {
      window.removeEventListener('keyup', activeArenaKeyUp);
      activeArenaKeyUp = null;
    }
  }

  function renderArenaRoom() {
    stopArenaLoop();
    document.body.style.background =
      "linear-gradient(rgba(12,4,6,0.72), rgba(12,4,6,0.90)), url('images/bg_1930.jpg') center/cover fixed no-repeat";
    const root = document.getElementById('room-stage');
    const card = document.createElement('section');
    card.className = 'card';

    const h2 = document.createElement('h2');
    h2.textContent = '5방 · 1vs1 실시간 빙의 결투실';

    const names = { nurse: '최효선', sehee: '강세희', jinwoo: '서진우' };
    const imgs = {
      nurse: 'images/nurse.jpg',
      sehee: 'images/sehee.jpg',
      jinwoo: 'images/jinwoo.jpg'
    };

    const pRow = document.createElement('div');
    pRow.className = 'row';
    pRow.append('내 빙의:');
    ['jinwoo', 'sehee', 'nurse'].forEach((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-ghost' + (state.arenaPlayer === id ? ' btn-selected' : '');
      b.textContent = names[id];
      b.onclick = () => {
        state.arenaPlayer = id;
        renderAll();
      };
      pRow.appendChild(b);
    });

    const eRow = document.createElement('div');
    eRow.className = 'row';
    eRow.append('1vs1 상대:');
    [['random', '랜덤'], ['nurse', '최효선'], ['sehee', '강세희'], ['jinwoo', '서진우']].forEach(([id, lb]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-ghost' + (state.arenaEnemy === id ? ' btn-selected' : '');
      b.textContent = lb;
      b.onclick = () => {
        state.arenaEnemy = id;
        renderAll();
      };
      eRow.appendChild(b);
    });

    const wp = getEquippedWeapon();
    const guide = document.createElement('p');
    guide.textContent =
      '장착 무기: ' + wp.name + ' (공격력 ' + wp.atk + ') · 이동: WASD / 방향키 · 공격: 클릭 / J · 회피: Space';

    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 360;
    canvas.style.cssText =
      'width:100%;height:auto;border-radius:10px;border:1px solid #dc2626;background:#0b0406;cursor:crosshair;';
    const ctx = canvas.getContext('2d');

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'btn-danger';
    startBtn.textContent = '1vs1 실시간 결투 시작';

    startBtn.onclick = () => {
      stopArenaLoop();
      const pool = ['nurse', 'sehee', 'jinwoo'].filter((id) => id !== state.arenaPlayer);
      const enemyId = pool.includes(state.arenaEnemy)
        ? state.arenaEnemy
        : pool[Math.floor(Math.random() * pool.length)];

      const bgImg = new Image();
      bgImg.src = 'images/bg_1930.jpg';
      const pImg = new Image();
      pImg.src = imgs[state.arenaPlayer];
      const eImg = new Image();
      eImg.src = imgs[enemyId];

      const keys = Object.create(null);
      const player = {
        x: 180,
        y: 185,
        hp: state.hp,
        maxHp: 100,
        dash: 0,
        dashCd: 0,
        atkCd: 0,
        swing: 0
      };
      const enemy = {
        x: 580,
        y: 185,
        hp: 140 + getNum(KEYS.itemLv, 0) * 18,
        maxHp: 140 + getNum(KEYS.itemLv, 0) * 18,
        cd: 55,
        tele: 0,
        tx: 180,
        ty: 185,
        flash: 0
      };

      let ended = false;

      const doAttack = () => {
        if (ended || player.atkCd > 0) return;
        player.atkCd = 20;
        player.swing = 12;
        const dist = Math.hypot(enemy.x - player.x, enemy.y - player.y);
        if (dist <= 112) {
          enemy.hp = Math.max(0, enemy.hp - wp.atk);
          enemy.flash = 10;
          const ang = Math.atan2(enemy.y - player.y, enemy.x - player.x);
          enemy.x = Math.max(46, Math.min(canvas.width - 46, enemy.x + Math.cos(ang) * 28));
          enemy.y = Math.max(58, Math.min(canvas.height - 46, enemy.y + Math.sin(ang) * 28));
          if (enemy.hp <= 0) {
            ended = true;
            stopArenaLoop();
            state.hp = Math.max(10, Math.round(player.hp));
            const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
            setNum(KEYS.shards, getNum(KEYS.shards, 300) + 60);
            unlockEnd('e42', false);
            say(
              '1vs1 결투 승리',
              names[enemyId] + ' 제압! 혈석 +60 적립, 승리 약관으로 사랑의 묘약 +1 (' + dose + '/5).'
            );
            syncHud();
          }
        }
      };

      activeArenaKeyDown = (e) => {
        const k = e.key?.toLowerCase();
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
          e.preventDefault();
        }
        keys[k] = true;
        if (k === 'j') doAttack();
        if ((k === ' ' || k === 'shift') && player.dashCd <= 0) {
          player.dash = 15;
          player.dashCd = 46;
        }
      };
      activeArenaKeyUp = (e) => {
        keys[e.key?.toLowerCase()] = false;
      };
      window.addEventListener('keydown', activeArenaKeyDown);
      window.addEventListener('keyup', activeArenaKeyUp);
      canvas.onmousedown = () => doAttack();

      const drawFighter = (x, y, img, label, border, flash) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, 28, 0, Math.PI * 2);
        ctx.clip();
        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, x - 28, y - 28, 56, 56);
        } else {
          ctx.fillStyle = border;
          ctx.fillRect(x - 28, y - 28, 56, 56);
        }
        ctx.restore();

        ctx.lineWidth = 3;
        ctx.strokeStyle = flash > 0 ? '#fde047' : border;
        ctx.beginPath();
        ctx.arc(x, y, 28, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fef2f2';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 44);
      };

      const tick = () => {
        if (ended || !document.body.contains(canvas)) {
          stopArenaLoop();
          return;
        }

        let mx = 0;
        let my = 0;
        if (keys['w'] || keys['arrowup']) my -= 1;
        if (keys['s'] || keys['arrowdown']) my += 1;
        if (keys['a'] || keys['arrowleft']) mx -= 1;
        if (keys['d'] || keys['arrowright']) mx += 1;
        const speed = player.dash > 0 ? 8.6 : 4.1;
        if (mx || my) {
          const len = Math.hypot(mx, my);
          player.x = Math.max(42, Math.min(canvas.width - 42, player.x + (mx / len) * speed));
          player.y = Math.max(58, Math.min(canvas.height - 46, player.y + (my / len) * speed));
        }
        if (player.dash > 0) player.dash -= 1;
        if (player.dashCd > 0) player.dashCd -= 1;
        if (player.atkCd > 0) player.atkCd -= 1;
        if (player.swing > 0) player.swing -= 1;
        if (enemy.flash > 0) enemy.flash -= 1;

        if (enemy.tele > 0) {
          enemy.tele -= 1;
          if (enemy.tele === 0) {
            const hitDist = Math.hypot(player.x - enemy.tx, player.y - enemy.ty);
            if (hitDist <= 68 && player.dash <= 0) {
              const dmg = 14 + getNum(KEYS.itemLv, 0) * 3;
              player.hp = Math.max(0, player.hp - dmg);
              state.hp = Math.max(10, Math.round(player.hp));
              syncHud();
              if (player.hp <= 0) {
                ended = true;
                stopArenaLoop();
                state.hp = 15;
                syncHud();
                say('1vs1 결투 패배', names[enemyId] + '의 붉은 장판에 쓰러졌습니다. HP 15로 복귀합니다.');
              }
            }
          }
        } else {
          const ang = Math.atan2(player.y - enemy.y, player.x - enemy.x);
          enemy.x = Math.max(46, Math.min(canvas.width - 46, enemy.x + Math.cos(ang) * 2.1));
          enemy.y = Math.max(58, Math.min(canvas.height - 46, enemy.y + Math.sin(ang) * 2.1));
          enemy.cd -= 1;
          if (enemy.cd <= 0) {
            enemy.tele = 44;
            enemy.tx = player.x;
            enemy.ty = player.y;
            enemy.cd = 62;
          }
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (bgImg.complete && bgImg.naturalWidth > 0) {
          ctx.globalAlpha = 0.34;
          ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
          ctx.globalAlpha = 1;
        }

        if (enemy.tele > 0) {
          const ratio = 1 - enemy.tele / 44;
          ctx.fillStyle = 'rgba(220, 38, 38, 0.28)';
          ctx.beginPath();
          ctx.arc(enemy.tx, enemy.ty, 68, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(enemy.tx, enemy.ty, 68 * ratio, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (player.swing > 0) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(player.x, player.y, 82, 0, Math.PI * 2);
          ctx.stroke();
        }

        drawFighter(
          player.x,
          player.y,
          pImg,
          names[state.arenaPlayer],
          player.dash > 0 ? '#38bdf8' : '#4ade80',
          0
        );
        drawFighter(enemy.x, enemy.y, eImg, names[enemyId], '#f472b6', enemy.flash);

        ctx.fillStyle = '#1f090d';
        ctx.fillRect(18, 14, 240, 14);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(18, 14, 240 * (Math.max(0, player.hp) / player.maxHp), 14);

        ctx.fillStyle = '#1f090d';
        ctx.fillRect(canvas.width - 258, 14, 240, 14);
        ctx.fillStyle = '#ec4899';
ctx.fillRect(canvas.width - 258, 14, 240 * (Math.max(0, enemy.hp) / enemy.maxHp), 14);
activeArenaRaf = requestAnimationFrame(tick);
};
activeArenaRaf = requestAnimationFrame(tick);
};
card.append(h2, pRow, eRow, guide, startBtn, canvas);
root.append(renderPortraits(false), card);
}


 function renderArchiveRoom() {
    document.body.style.background =
      "linear-gradient(rgba(12,4,6,0.74), rgba(12,4,6,0.92)), url('images/bg.jpg') center/cover fixed no-repeat";
    const root = document.getElementById('room-stage');

    const gearCard = document.createElement('section');
    gearCard.className = 'card';
    const gh = document.createElement('h2');
    gh.textContent = '무기 · 유품 장착';
    const gGrid = document.createElement('div');
    gGrid.className = 'grid-3';
    const curId = getEquippedWeapon().id;

    WEAPONS.forEach((w) => {
      const box = document.createElement('div');
      box.className = 'dex-card' + (w.id === curId ? ' unlocked' : '');
      const owned = state.ownedWeapons.includes(w.id);
      box.innerHTML = '<strong>' + w.name + '</strong><div>공격력 ' + w.atk + ' · ' + w.note + '</div>';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-ghost';
      btn.style.marginTop = '6px';
      btn.textContent = w.id === curId ? '장착됨' : (owned ? '장착하기' : '혈석 ' + w.cost + ' 해금');
      btn.onclick = () => {
        if (!owned) {
          const curShards = getNum(KEYS.shards, 300);
          if (curShards < w.cost) {
            say('혈석 부족', w.name + ' 해금에는 혈석 ' + w.cost + '개가 필요합니다.');
            return;
          }
          setNum(KEYS.shards, curShards - w.cost);
          state.ownedWeapons.push(w.id);
        }
        localStorage.setItem(KEYS.equip, w.id);
        say('장비 교체', '[' + w.name + '] 장착 완료. 결투실 공격력이 ' + w.atk + '으로 바뀝니다.');
        renderAll();
      };
      box.appendChild(btn);
      gGrid.appendChild(box);
    });
    gearCard.append(gh, gGrid);

    const funCard = document.createElement('section');
    funCard.className = 'card';
    const fh = document.createElement('h3');
    fh.textContent = '돌발 심문 (넌센스 · 추리 · 미모) & 비상 간식';
    const fRow = document.createElement('div');
    fRow.className = 'row';
    const quizBtn = document.createElement('button');
    quizBtn.type = 'button';
    quizBtn.className = 'btn-primary';
    quizBtn.textContent = '돌발 심문 뽑기 (셔플 덱)';
    const quizSlot = document.createElement('div');

    quizBtn.onclick = () => {
      if (!state.quizOrder.length) {
        state.quizOrder = EXTRA_QUIZZES.map((_, i) => i).sort(() => Math.random() - 0.5);
      }
      const item = EXTRA_QUIZZES[state.quizOrder.pop()];
      quizSlot.replaceChildren();
      const q = document.createElement('p');
      q.textContent = '[' + item.kind + '] ' + item.q;
      const opts = document.createElement('div');
      opts.className = 'grid-2';
      const pair = Math.random() < 0.5 ? [[item.ok, true], [item.no, false]] : [[item.no, false], [item.ok, true]];
      pair.forEach(([tx, ok]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-choice';
        b.textContent = tx;
        b.onclick = () => {
          quizSlot.replaceChildren();
          if (item.kind === '미모' && ok) {
            state.flatter += 1;
            setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
            say('최효선 미모 찬양', '묘약 +1 적립 (' + state.flatter + '/3). 3회 누적 시 4방 염라 법정으로 소환됩니다.');
            if (state.flatter >= 3) {
              state.flatter = 0;
              setNum(KEYS.stage, Math.max(getNum(KEYS.stage, 0), 3));
              state.tab = 'room4';
            }
          } else if (ok) {
            state.hp = Math.min(100, state.hp + 8);
            state.contam = Math.max(0, state.contam - 10);
            say('심문 통과', '정답입니다. (HP +8 · 오염 -10%)');
          } else {
            state.hp = Math.max(10, state.hp - 12);
            state.contam = Math.min(100, state.contam + 14);
            say('심문 실패', '오답입니다. (HP -12 · 오염 +14%)');
          }
          renderAll();
        };
        opts.appendChild(b);
      });
      quizSlot.append(q, opts);
    };

    const snackBtn = document.createElement('button');
    snackBtn.type = 'button';
    snackBtn.className = 'btn-danger';
    snackBtn.textContent = '비상 간식 원샷 벌칙 실행';
    snackBtn.onclick = () => {
      state.hp = Math.max(10, state.hp - 15);
      state.contam = Math.min(100, state.contam + 25);
      unlockEnd('e39', false);
      say(
        '혈당 999mg/dL 변이',
        pickFresh('snack', [
          '두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림이 섞여 바닥이 12시간 고아낸 사골육수로 변했습니다.',
          '최효선: "병실 바닥에 왜 파 송송 뜬 특대 설렁탕 냄새가 진동하죠?"',
          '강세희: "탄산이랑 바닐라 아이스크림이 432Hz 스피커로 넘쳐 지지직거려요."'
        ])
      );
      syncHud();
    };
    fRow.append(quizBtn, snackBtn);
    funCard.append(fh, fRow, quizSlot);

    const dexCard = document.createElement('section');
    dexCard.className = 'card';
    const unlocked = new Set(getEnds());
    const dh = document.createElement('h3');
    dh.textContent = '통합 결말 도감 (' + unlocked.size + ' / ' + ENDING_CATALOG.length + ')';
    const dGrid = document.createElement('div');
    dGrid.className = 'grid-3';
    ENDING_CATALOG.forEach((e) => {
      const ok = unlocked.has(e.id);
      const cell = document.createElement('div');
      cell.className = 'dex-card' + (ok ? ' unlocked' : '');
      cell.textContent = (ok ? '✅ ' : '🔒 ') + '#' + e.num + ' ' + (ok ? e.title : '미해금 결말');
      dGrid.appendChild(cell);
    });
    dexCard.append(dh, dGrid);

    root.append(gearCard, funCard, dexCard);
  }

  function renderAll() {
    syncHud();
    renderMenu();
    const root = document.getElementById('room-stage');
    root.replaceChildren();
    const st = STAGES.find((s) => s.id === state.tab);
    if (st) renderStageRoom(st);
    else if (state.tab === 'arena') renderArenaRoom();
    else renderArchiveRoom();
  }

  function replyFreeChat(text) {
    if (/동생|엄마|어머니|독립|군자금|돈줄|만주|상해|광복|밀정|가방|장부|삯바느질/.test(text)) {
      return [
        '최효선 · 강세희 (눈시울을 붉히며)',
        pickFresh('melo', [
          '최효선: "동생 이름 함부로 올리지 마세요… 강세희 쌤 어머니가 만주로 보내던 군자금 장부, 제 붕대 속에 숨겨 뒀는데 피자설기 치즈로 붙어 안 떼져요."',
          '강세희: "엄마가 삯바느질로 모은 돈줄 가방을 731호 침대 밑에 묻어 두셨어요… 눈물 닦다 두바이 쿠키 부스러기만 묻었네요."'
        ])
      ];
    }
    if (/병맛|ㅋㅋ|ㅎㅎ|드립|킹받|레전드|뇌절|억까|알빠노|중꺾마|현타|팩폭|존버|폼미쳤|국밥|라면|치킨/.test(text)) {
      return [
        '서진우 (진지한 1945년 표정이 무너지며)',
        pickFresh('meme', [
          '"' + text + '"라니… 432Hz 세뇌 장치가 어이없어서 퓨즈 하나 나갔습니다. 수리비는 독립군 돈줄에서 빼야겠네요."',
          '최효선: "이 심각한 병실에서 그런 드립 치시면 제 동생 볼 면목이 없잖아요… 아, 웃음 참다 묘약 한 방울 흘렸네."'
        ])
      ];
    }
    return [
      pickFresh('spk', ['최효선', '강세희', '서진우']),
      pickFresh('open', [
        '"' + text + '" — 1945년 독립군 연락망 라디오가 지지직거리더니 엉뚱하게 트로트 전주가 흘러나왔습니다.',
        '"' + text + '"라고 적자 베개 밑 붉은 볼펜 명부에 줄이 하나 더 그어졌습니다.'
      ])
    ];
  }

  document.getElementById('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('live-chat-input');
    const text = (inp.value || '').trim();
    if (!text) return;
    inp.value = '';
    logLine('🗣️ ' + text);
    const [sp, tx] = replyFreeChat(text);
    say(sp, tx);
  });

  document.getElementById('btn-reset-run').addEventListener('click', () => {
    setNum(KEYS.stage, 0);
    state.hp = 100;
    state.contam = 0;
    state.tab = 'room1';
    say('731호 당직실', '진행을 1방부터 다시 시작합니다.');
    renderAll();
  });

  document.getElementById('hud-timer').addEventListener('click', () => {
    state.timerMode = state.timerMode === 'reverse' ? 'ending' : 'reverse';
    say('타이머 설정', '00:00 도달 동작: ' + (state.timerMode === 'reverse' ? '역행 전환' : '바로 결말'));
  });

  setInterval(() => {
    state.ticks += 1;
    if (state.revLeft === 0 && state.ticks >= 120 && state.ticks % 150 === 0) {
      state.revLeft = 18;
    }
    if (state.revLeft > 0) {
      state.revLeft -= 1;
      state.timerSec = Math.min(510, state.timerSec + 1);
    } else {
      state.timerSec = Math.max(0, state.timerSec - 1);
      if (state.timerSec === 0) {
        if (state.timerMode === 'reverse') state.revLeft = 25;
        else unlockEnd('e44', true);
      }
    }
    const mm = String(Math.floor(state.timerSec / 60)).padStart(2, '0');
    const ss = String(state.timerSec % 60).padStart(2, '0');
    document.getElementById('hud-timer').textContent = (state.revLeft > 0 ? '↺ ' : '⏳ ') + mm + ':' + ss;
  }, 1000);

  renderAll();
})();
(() => {
  'use strict';

  function trigger3DRoomEnter() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    stage.classList.remove('room-3d-enter');
    void stage.offsetWidth;
    stage.classList.add('room-3d-enter');
  }

  function play3DWalkTransition(routeText) {
    document.getElementById('fx-3d-door-ov')?.remove();

    const ov = document.createElement('div');
    ov.id = 'fx-3d-door-ov';

    const leftDoor = document.createElement('div');
    leftDoor.className = 'door-leaf left';
    const rightDoor = document.createElement('div');
    rightDoor.className = 'door-leaf right';

    const corridor = document.createElement('div');
    corridor.className = 'corridor-3d';

    const floor = document.createElement('div');
    floor.className = 'corridor-floor';

    const walker = document.createElement('div');
    walker.className = 'walker-3d';

    const avatar = document.createElement('img');
    avatar.src = 'images/jinwoo.jpg';
    avatar.alt = '플레이어 이동';

    const caption = document.createElement('div');
    caption.style.cssText =
      'padding:5px 12px;border-radius:999px;background:rgba(12,4,6,0.88);' +
      'border:1px solid #fde047;color:#fde047;font-size:12.5px;font-weight:700;';
    caption.textContent = routeText || '다음 구역으로 이동 중...';

    walker.append(avatar, caption);
    corridor.append(floor, walker);
    ov.append(leftDoor, rightDoor, corridor);
    document.body.appendChild(ov);

    requestAnimationFrame(() => {
      ov.classList.add('open');
    });

    setTimeout(() => {
      ov.remove();
      trigger3DRoomEnter();
    }, 1450);
  }

  document.addEventListener('click', (e) => {
    const tab = e.target.closest && e.target.closest('#room-menu .room-tab');
    if (!tab || tab.classList.contains('locked')) return;
    setTimeout(trigger3DRoomEnter, 20);
  });

  const trOv = document.getElementById('transition-ov');
  if (trOv) {
    const obs = new MutationObserver(() => {
      if (trOv.classList.contains('hidden')) return;
      const route = (trOv.querySelector('strong')?.textContent || '').trim();
      play3DWalkTransition(route);
    });
    obs.observe(trOv, { attributes: true, attributeFilter: ['class'] });
  }

  document.addEventListener('mousemove', (e) => {
    const card = document.querySelector('#room-stage .card');
    if (!card) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    card.style.transform =
      'rotateY(' + (nx * 2.6).toFixed(2) + 'deg) rotateX(' + (-ny * 2.1).toFixed(2) + 'deg)';
  });

  trigger3DRoomEnter();
})();
(() => {
  'use strict';

  const FPV_SCENES = {
    '1방': {
      bg: 'images/bg.jpg',
      doorName: '731호 철문',
      clues: [
        { x: 20, y: 72, label: '젖은 구두', text: '구두 앞코가 복도가 아니라 병실 안쪽을 향해 놓여 있다.' },
        { x: 26, y: 34, label: '벽면 당직표', text: '1930년 사망자 최효선의 서명이 1945년 칸에 또렷이 찍혀 있다.' },
        { x: 78, y: 46, label: '붉은 볼펜', text: '문 손잡이 안내문을 붉은 잉크로 덧칠한 흔적과 촉촉한 펜촉.' }
      ]
    },
    '2방': {
      bg: 'images/bg_1930.jpg',
      doorName: '배관 비밀문',
      clues: [
        { x: 19, y: 40, label: '소각로 밸브', text: '타다 남은 종이 뭉치 사이로 항소 포기 각서 귀퉁이가 보인다.' },
        { x: 77, y: 30, label: '찢어진 손수건', text: '법정에서 눈물을 닦던 변호인 강세희의 자수와 같은 실밥이다.' },
        { x: 79, y: 74, label: '실적 분배표', text: '최효선과 강세희가 사건 건당 수당을 반씩 나눈 메모가 남아 있다.' }
      ]
    },
    '3방': {
      bg: 'images/bg_1945.jpg',
      doorName: '금고 철문',
      clues: [
        { x: 22, y: 66, label: '낡은 바늘쌈', text: '강세희 어머니가 밤새 삯바느질을 하던 핏자국 밴 골무가 들어 있다.' },
        { x: 24, y: 30, label: '만주 송금표', text: '광복 전날까지 만주 독립군 연락책으로 넘어간 자금 내역서.' },
        { x: 78, y: 52, label: '붉은 봉인', text: '간이과세자 도장이 빠졌다는 억지 사유로 반려된 군자금 장부.' }
      ]
    },
    '4방': {
      bg: 'images/bg_1945.jpg',
      doorName: '최종 대질석',
      clues: [
        { x: 21, y: 36, label: '저승 출근부', text: '최효선이 이승 간호사와 저승 명부 파견 서기를 겸직한 기록.' },
        { x: 79, y: 38, label: '공모 인장', text: '항소 포기 각서와 군자금 금고 봉인에 찍힌 동일한 붉은 인장.' },
        { x: 77, y: 74, label: '432Hz 릴', text: '테이프 뒷면에 1945년 731호 연쇄 실종자 4명의 이름이 적혀 있다.' }
      ]
    }
  };

  const foundMap = Object.create(null);
  const unlockedMap = Object.create(null);

  function mountFpvScene() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const quizCard = stage.querySelector('section.card');
    if (!quizCard) return;
    const heading = (quizCard.querySelector('h2')?.textContent || '').trim();
    const roomKey = Object.keys(FPV_SCENES).find((k) => heading.startsWith(k));
    if (!roomKey) return;
    if (stage.querySelector('.fpv-room')) return;

    const scene = FPV_SCENES[roomKey];
    if (!foundMap[roomKey]) foundMap[roomKey] = new Set();
    const foundSet = foundMap[roomKey];

    const fpv = document.createElement('div');
    fpv.className = 'fpv-room';
    fpv.style.backgroundImage =
      "linear-gradient(rgba(10,3,5,0.22), rgba(10,3,5,0.42)), url('" + scene.bg + "')";

    const light = document.createElement('div');
    light.className = 'fpv-flashlight';

    const hud = document.createElement('div');
    hud.className = 'fpv-hud';
    const leftBadge = document.createElement('span');
    leftBadge.className = 'fpv-badge';
    leftBadge.textContent = '1인칭 탐색 · ' + roomKey;
    const rightBadge = document.createElement('span');
    rightBadge.className = 'fpv-badge';
    hud.append(leftBadge, rightBadge);

    const door = document.createElement('button');
    door.type = 'button';
    door.className = 'fpv-door';

    const note = document.createElement('div');
    note.className = 'fpv-note';
    note.textContent = '마우스로 손전등을 비춰 방 안의 단서 3개를 먼저 조사하세요.';

    const syncView = () => {
      const cnt = foundSet.size;
      const allFound = cnt >= scene.clues.length;
      rightBadge.textContent = '단서 ' + cnt + '/' + scene.clues.length;
      door.classList.toggle('ready', allFound);
      door.textContent = allFound
        ? '🔓 ' + scene.doorName + ' 열기 (추리 시작)'
        : '🔒 ' + scene.doorName + ' (단서 ' + cnt + '/3)';
      quizCard.classList.toggle('fpv-quiz-hidden', !unlockedMap[roomKey]);
    };

    door.onclick = () => {
      if (foundSet.size < scene.clues.length) {
        note.textContent =
          '문이 굳게 잠겨 있다. 빛나는 단서 ' + (scene.clues.length - foundSet.size) + '개를 더 조사해야 한다.';
        return;
      }
      unlockedMap[roomKey] = true;
      note.textContent = scene.doorName + ' 잠금 해제! 아래 추리 문제를 풀어 다음 방으로 이동하세요.';
      syncView();
    };

    scene.clues.forEach((clue, idx) => {
      const spot = document.createElement('button');
      spot.type = 'button';
      spot.className = 'fpv-hotspot' + (foundSet.has(idx) ? ' found' : '');
      spot.style.left = clue.x + '%';
      spot.style.top = clue.y + '%';
      spot.textContent = (foundSet.has(idx) ? '✓ ' : '🔍 ') + clue.label;
      spot.onclick = () => {
        foundSet.add(idx);
        spot.classList.add('found');
        spot.textContent = '✓ ' + clue.label;
        note.textContent = '[' + clue.label + '] ' + clue.text;
        syncView();
      };
      fpv.appendChild(spot);
    });

    fpv.addEventListener('mousemove', (e) => {
      const rect = fpv.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      fpv.style.setProperty('--fx', px.toFixed(1) + '%');
      fpv.style.setProperty('--fy', py.toFixed(1) + '%');
      const bx = 50 + (px - 50) * 0.14;
      const by = 50 + (py - 50) * 0.14;
      fpv.style.backgroundPosition = bx.toFixed(1) + '% ' + by.toFixed(1) + '%';
    });

    fpv.append(light, hud, door, note);
    stage.insertBefore(fpv, quizCard);
    syncView();
  }

  setInterval(mountFpvScene, 120);
})();
(() => {
  'use strict';

  let peekTimer = 0;

  function syncScenePortraitVisibility(forcePeekMs) {
    const stage = document.getElementById('room-stage');
    if (!stage) return;

    if (forcePeekMs > 0) {
      stage.classList.add('scene-active');
      clearTimeout(peekTimer);
      peekTimer = setTimeout(() => {
        syncScenePortraitVisibility(0);
      }, forcePeekMs);
      return;
    }

    const quizCard = stage.querySelector('section.card');
    const quizOpen = Boolean(
      quizCard &&
      stage.querySelector('.fpv-room') &&
      !quizCard.classList.contains('fpv-quiz-hidden')
    );
    const arenaPlaying = Boolean(stage.querySelector('canvas'));

    stage.classList.toggle('scene-active', quizOpen || arenaPlaying);
  }

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!target || !target.closest) return;

    if (target.closest('.fpv-hotspot')) {
      syncScenePortraitVisibility(2400);
      return;
    }

    if (target.closest('.fpv-door') || target.closest('.btn-danger')) {
      setTimeout(() => syncScenePortraitVisibility(0), 40);
      return;
    }

    if (target.closest('#room-menu .room-tab')) {
      clearTimeout(peekTimer);
      setTimeout(() => syncScenePortraitVisibility(0), 40);
    }
  });

  syncScenePortraitVisibility(0);
})();
(() => {
  'use strict';

  const SHARDS_KEY = 'siren432_blood_shards';
  const EQUIP_WP_KEY = 'siren432_equipped_weapon';
  const EQUIP_ITEM_KEY = 'siren432_equipped_battle_item';
  const OWNED_WP_KEY = 'siren432_owned_weapons_v2';
  const OWNED_ITEM_KEY = 'siren432_owned_battle_items_v2';

  const ARENA_WEAPONS = [
    { id: 'fist', name: '맨손', atk: 18, cost: 0 },
    { id: 'redpen', name: '붉은 교정 볼펜', atk: 27, cost: 0 },
    { id: 'pipe', name: '녹슨 소각로 쇠파이프', atk: 31, cost: 40 },
    { id: 'tape', name: '432Hz 녹음 릴', atk: 34, cost: 60 },
    { id: 'mirror', name: '깨진 731호 거울 조각', atk: 38, cost: 90 },
    { id: 'ledger', name: '삯바느질 군자금 장부', atk: 42, cost: 120 },
    { id: 'dagger', name: '1930년 은장도', atk: 46, cost: 150 },
    { id: 'abacus', name: '황동 저승 주판', atk: 50, cost: 180 },
    { id: 'seal', name: '염라대왕 붉은 인장', atk: 54, cost: 200 },
    { id: 'flaregun', name: '광복군 신호 권총', atk: 62, cost: 260 }
  ];

  const BATTLE_ITEMS = [
    { id: 'bandage', name: '붕대 롤', cost: 0, desc: 'HP +35 회복' },
    { id: 'cola', name: '얼음 콜라', cost: 0, desc: '다음 공격 2배 피해' },
    { id: 'ricecake', name: '피자설기 방패', cost: 40, desc: 'HP +20 · 오염 -10%' },
    { id: 'potion', name: '사랑의 묘약 원액', cost: 60, desc: '즉시 추가타 38 피해' },
    { id: 'flash', name: '432Hz 섬광탄', cost: 80, desc: '즉시 추가타 45 피해' },
    { id: 'broth', name: '특대 사골 육수', cost: 100, desc: 'HP +45 · 오염 -25%' }
  ];

  const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));
  const setNum = (k, v) => {
    const n = Math.max(0, Math.floor(v));
    localStorage.setItem(k, String(n));
    return n;
  };
  const readList = (k, fb) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(k) || 'null');
      return Array.isArray(parsed) && parsed.length ? parsed : fb.slice();
    } catch {
      return fb.slice();
    }
  };

  let doubleNextHit = false;
  let itemUsedInBout = false;

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function currentWeapon() {
    const id = localStorage.getItem(EQUIP_WP_KEY) || 'redpen';
    return ARENA_WEAPONS.find((w) => w.id === id) || ARENA_WEAPONS[0];
  }

  function currentItem() {
    const id = localStorage.getItem(EQUIP_ITEM_KEY) || 'bandage';
    return BATTLE_ITEMS.find((it) => it.id === id) || BATTLE_ITEMS[0];
  }

  function useBattleItem() {
    if (itemUsedInBout) {
      say('전투 아이템', '이번 판에서는 이미 보조 아이템을 사용했습니다.');
      return;
    }
    const it = currentItem();
    itemUsedInBout = true;

    const hpEl = document.getElementById('hud-hp');
    const ctEl = document.getElementById('hud-contam');
    const curHp = Number((hpEl?.textContent || '').match(/\d+/)?.[0] || '100');
    const curCt = Number((ctEl?.textContent || '').match(/\d+/)?.[0] || '0');

    if (it.id === 'bandage' && hpEl) hpEl.textContent = 'HP ' + Math.min(100, curHp + 35) + '/100';
    if (it.id === 'cola') doubleNextHit = true;
    if (it.id === 'ricecake') {
      if (hpEl) hpEl.textContent = 'HP ' + Math.min(100, curHp + 20) + '/100';
      if (ctEl) ctEl.textContent = '오염 ' + Math.max(0, curCt - 10) + '%';
    }
    if (it.id === 'potion' || it.id === 'flash') doubleNextHit = true;
    if (it.id === 'broth') {
      if (hpEl) hpEl.textContent = 'HP ' + Math.min(100, curHp + 45) + '/100';
      if (ctEl) ctEl.textContent = '오염 ' + Math.max(0, curCt - 25) + '%';
    }
    say('아이템 발동', '[' + it.name + '] 사용 완료 (' + it.desc + ')');
  }

  function mountArenaLoadout() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const card = stage.querySelector('section.card');
    if (!card || !(card.querySelector('h2')?.textContent || '').includes('결투실')) return;
    if (card.querySelector('[data-arena-loadout="1"]')) return;

    const ownedWp = readList(OWNED_WP_KEY, ['fist', 'redpen']);
    const ownedIt = readList(OWNED_ITEM_KEY, ['bandage', 'cola']);

    const box = document.createElement('div');
    box.dataset.arenaLoadout = '1';
    box.style.cssText =
      'display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:10px;' +
      'border:1px solid #f59e0b;background:rgba(20,7,10,0.82);font-size:12px;';

    const render = () => {
      box.replaceChildren();
      const eqW = currentWeapon();
      const eqI = currentItem();

      const head = document.createElement('div');
      head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';
      const title = document.createElement('strong');
      title.style.color = '#fde047';
      title.textContent = '결투 무장: ' + eqW.name + ' (공격력 ' + eqW.atk + ') · 아이템: ' + eqI.name;
      const useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-primary';
      useBtn.textContent = '아이템 사용 [E]';
      useBtn.onclick = useBattleItem;
      head.append(title, useBtn);

      const wpRow = document.createElement('div');
      wpRow.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;';
      ARENA_WEAPONS.forEach((w) => {
        const has = ownedWp.includes(w.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-ghost' + (w.id === eqW.id ? ' btn-selected' : '');
        b.style.fontSize = '11.5px';
        b.textContent = has ? w.name + ' (' + w.atk + ')' : '🔒 ' + w.name + ' (' + w.cost + ')';
        b.onclick = () => {
          if (!has) {
            const shards = getNum(SHARDS_KEY, 300);
            if (shards < w.cost) {
              say('혈석 부족', w.name + ' 해금에는 혈석 ' + w.cost + '개가 필요합니다.');
              return;
            }
            setNum(SHARDS_KEY, shards - w.cost);
            ownedWp.push(w.id);
            localStorage.setItem(OWNED_WP_KEY, JSON.stringify(ownedWp));
            const shEl = document.getElementById('hud-shards');
            if (shEl) shEl.textContent = '혈석 ' + getNum(SHARDS_KEY, 300);
          }
          localStorage.setItem(EQUIP_WP_KEY, w.id);
          const eqEl = document.getElementById('hud-equip');
          if (eqEl) eqEl.textContent = '장착: ' + w.name;
          say('무기 장착', '[' + w.name + '] 장착 완료 (공격력 ' + w.atk + ')');
          render();
        };
        wpRow.appendChild(b);
      });

      const itRow = document.createElement('div');
      itRow.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;';
      BATTLE_ITEMS.forEach((it) => {
        const has = ownedIt.includes(it.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-ghost' + (it.id === eqI.id ? ' btn-selected' : '');
        b.style.fontSize = '11.5px';
        b.textContent = has ? '🧪 ' + it.name : '🔒 ' + it.name + ' (' + it.cost + ')';
        b.title = it.desc;
        b.onclick = () => {
          if (!has) {
            const shards = getNum(SHARDS_KEY, 300);
            if (shards < it.cost) {
              say('혈석 부족', it.name + ' 해금에는 혈석 ' + it.cost + '개가 필요합니다.');
              return;
            }
            setNum(SHARDS_KEY, shards - it.cost);
            ownedIt.push(it.id);
            localStorage.setItem(OWNED_ITEM_KEY, JSON.stringify(ownedIt));
            const shEl = document.getElementById('hud-shards');
            if (shEl) shEl.textContent = '혈석 ' + getNum(SHARDS_KEY, 300);
          }
          localStorage.setItem(EQUIP_ITEM_KEY, it.id);
          say('아이템 장착', '[' + it.name + '] 장착 — ' + it.desc);
          render();
        };
        itRow.appendChild(b);
      });

      box.append(head, wpRow, itRow);
    };

    render();
    const canvas = card.querySelector('canvas');
    card.insertBefore(box, canvas || null);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (b && (b.textContent || '').includes('결투 시작')) {
      itemUsedInBout = false;
      doubleNextHit = false;
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key?.toLowerCase() === 'e' && document.querySelector('#room-stage canvas')) {
      useBattleItem();
    }
  });

  setInterval(mountArenaLoadout, 160);
})();
(() => {
  'use strict';

  const ENDS_KEY = 'siren432_archive_40';
  const DOSE_KEY = 'siren432_love_potion_dose';
  const NIGHTS_KEY = 'siren432_curse_nights';
  const FLATTER_KEY = 'siren432_flatter_count';

  const SNACK_MUTATIONS = [
    ['🍬 1차 변이 · 혈당 999mg/dL', '두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림을 한꺼번에 털어 넣자 바닥 핏자국이 12시간 고아낸 뽀얀 사골육수로 변했습니다. (HP -15 · 오염 +25%)'],
    ['🍲 2차 변이 · 사골 깍두기 국물 침수', '최효선이 숟가락을 떨어뜨리며 정색합니다. "병실 바닥에 왜 파 송송 뜬 특대 설렁탕 냄새가 진동하죠?" (HP -15 · 오염 +25%)'],
    ['🧊 3차 변이 · 콜라 거품 역류 경보', '강세희가 코를 막고 뒷걸음질 칩니다. "탄산이랑 바닐라 아이스크림이 432Hz 스피커로 넘쳐 지지직거려요." (HP -15 · 오염 +25%)'],
    ['🔥 4차 변이 · 염라대왕 야식 압수', '저승 명부에서 붉은 도장이 날아옵니다. "피자설기 한 조각 안 남기면 지옥불 화력 두 배랍니다." (HP -15 · 오염 +25%)'],
    ['🥟 5차 변이 · 찹쌀떡 자물쇠 봉인', '서진우가 문고리를 잡고 멈칫합니다. "녹아내린 과일찹쌀떡이 731호 열쇠 구멍을 시멘트처럼 막았습니다." (HP -15 · 오염 +25%)'],
    ['🍨 6차 변이 · 1945년 군자금 영수증 침수', '바닐라 아이스크림 국물이 삯바느질 장부 여백에 스며들어 독립군 암호가 [특대 곰탕]으로 번졌습니다. (HP -15 · 오염 +25%)']
  ];

  const FULL_QUIZ_DECK = [
    { kind: '황당 넌센스', q: '콩쥐의 밑 빠진 독을 고쳐주러 나타난 존재는?', ok: '독수리 오형제 (독 수리)', no: '울고 있는 두꺼비' },
    { kind: '황당 넌센스', q: '전쟁이 터졌을 때 가장 먼저 놀라서 도망가는 나무는?', ok: '전나무 (전쟁 났어 나무야)', no: '소나무' },
    { kind: '황당 넌센스', q: '왕이 넘어지면 뭐가 될까?', ok: '킹콩', no: '왕밤빵' },
    { kind: '황당 넌센스', q: '세상에서 가장 지루한 중학교는?', ok: '로딩중', no: '방학중' },
    { kind: '황당 넌센스', q: '아몬드가 죽으면 뭐라고 부를까?', ok: '다이아몬드', no: '아몬드브리즈' },
    { kind: '황당 넌센스', q: '소가 계단을 올라가면 뭐가 될까?', ok: '소오름', no: '한우등심' },
    { kind: '황당 넌센스', q: '바나나가 웃으면?', ok: '바나나킥', no: '바나나우유' },
    { kind: '황당 넌센스', q: '신사가 자기소개를 할 때 하는 말은?', ok: '신사임당', no: '신사동입니다' },
    { kind: '황당 넌센스', q: '오리가 얼면 뭐가 될까?', ok: '언덕', no: '오리훈제' },
    { kind: '황당 넌센스', q: '세상에서 가장 가난한 왕은?', ok: '최저임금', no: '거지왕' },
    { kind: '황당 넌센스', q: '세상에서 가장 빠른 닭은?', ok: '후다닥', no: '양념통닭' },
    { kind: '황당 넌센스', q: '어부가 가장 싫어하는 연예인은?', ok: '배철수', no: '강호동' },
    { kind: '혼합 추리 · 고대 미술사', q: '기원전 5세기 아테네에서 명암법(스키아그라피아)을 창시해 그림자 화가라 불린 화가는?', ok: '아폴로도로스', no: '제욱시스' },
    { kind: '혼합 추리 · 고대 미술사', q: '알렉산드로스 대왕이 초상화를 오직 이 사람에게만 그리게 한 궁정 화가는?', ok: '아펠레스', no: '파라시오스' },
    { kind: '혼합 추리 · 고대 미술사', q: '1930년에 사망한 최효선이 1945년 731호 당직표에 서명할 수 있었던 공식 직책은?', ok: '저승 명부 파견 서기 (이중간첩)', no: '경성 제국대학 야간 인턴' },
    { kind: '혼합 추리 · 고대 미술사', q: '432Hz 파동이 120초 이후 150초마다 18초씩 거꾸로 감기는 진짜 이유는?', ok: '가계약 도장 잉크가 마르기 전 시간 되감기', no: '병실 벽시계 건전지 방전' },
    { kind: '혼합 추리 · 고대 미술사', q: '강세희 어머니가 삯바느질로 모은 독립군 군자금 영수증이 반려된 황당한 사유는?', ok: '간이과세자 도장 누락', no: '한자 획수 오타' },
    { kind: '혼합 추리 · 고대 미술사', q: '731호 문 손잡이 안내문을 몰래 덧칠해 탈출 동선을 꼰 필기구는?', ok: '붉은 볼펜', no: '파란 만년필' },
    { kind: '최효선 미모 답정너', q: '최효선: "거울이 45도 기울어졌는데도 제 옆선이 이 정도면 사기 아닌가요?"', ok: '😍 각도 무시하고 국보급 미모죠', no: '🪞 거울 유리 자체가 휘어진 겁니다' },
    { kind: '최효선 미모 답정너', q: '최효선: "1930년 흑백 증명사진이랑 지금 소복 차림 중에 언제가 더 예뻐요?"', ok: '😍 흑백이든 소복이든 지금이 압도적', no: '📷 인화지가 오래돼서 둘 다 흐릿해요' },
    { kind: '최효선 미모 답정너', q: '최효선: "731호 형광등이 깜빡거려도 제 얼굴만 자체 발광하는 거 보이죠?"', ok: '😍 병실 조명 다 꺼도 눈부십니다', no: '💡 안정기 수명이 다 된 것뿐입니다' },
    { kind: '최효선 미모 답정너', q: '최효선: "432Hz 스피커 잡음 속에서도 제 목소리만 맑게 들리지 않나요?"', ok: '😍 새벽 라디오 DJ 하셔도 되겠습니다', no: '📻 스피커 콘지가 찢어진 소리입니다' },
    { kind: '최효선 미모 답정너', q: '최효선: "염라대왕 법정 조명 아래서도 제 미모가 판결을 뒤집을 급이죠?"', ok: '😍 무죄 석방에 기립박수 나올 미모죠', no: '⚖️ 법정 조명이 너무 어두울 뿐입니다' }
  ];

  let snackIdx = -1;
  let snackCount = 0;
  let quizOrder = [];
  let quizCombo = 0;

  const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));
  const setNum = (k, v) => {
    const n = Math.max(0, Math.floor(v));
    localStorage.setItem(k, String(n));
    return n;
  };

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function shiftHud(hpDelta, ctDelta) {
    const hpEl = document.getElementById('hud-hp');
    const ctEl = document.getElementById('hud-contam');
    if (hpEl) {
      const m = (hpEl.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
      const cur = m ? Number(m[1]) : 100;
      const mx = m ? Number(m[2]) : 100;
      const next = Math.max(1, Math.min(mx, cur + hpDelta));
      hpEl.textContent = 'HP ' + next + '/' + mx;
    }
    if (ctEl) {
      const cm = (ctEl.textContent || '').match(/(\d+)/);
      const cur = cm ? Number(cm[1]) : 0;
      const next = Math.max(0, Math.min(100, cur + ctDelta));
      ctEl.textContent = '오염 ' + next + '%';
    }
  }

  function saveArchiveEnd(id) {
    try {
      const arr = JSON.parse(localStorage.getItem(ENDS_KEY) || '[]');
      if (Array.isArray(arr) && !arr.includes(id)) {
        arr.push(id);
        localStorage.setItem(ENDS_KEY, JSON.stringify(arr));
      }
    } catch {}
  }

  function grantPotionAndNight(addDose, addNight, reasonText) {
    const nextDose = setNum(DOSE_KEY, getNum(DOSE_KEY) + addDose);
    const prevNights = Math.max(1, getNum(NIGHTS_KEY, 1));
    const nextNights = addNight > 0 ? Math.max(2, prevNights + addNight) : prevNights;
    setNum(NIGHTS_KEY, nextNights);

    const badge = document.getElementById('hud-dose');
    if (badge) {
      badge.textContent = '묘약 ' + nextDose + '/5 (연박 ' + nextNights + '일밤)';
    }
    saveArchiveEnd('e42');
    say('💗 묘약 +' + addDose + ' · 최효선 ' + nextNights + '일밤 연장', reasonText);
  }

  function drawQuizCard() {
    if (!quizOrder.length) {
      quizOrder = FULL_QUIZ_DECK.map((_, i) => i);
      for (let i = quizOrder.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = quizOrder[i];
        quizOrder[i] = quizOrder[j];
        quizOrder[j] = tmp;
      }
    }
    return FULL_QUIZ_DECK[quizOrder.pop()];
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('button');
    if (!btn) return;
    const label = (btn.textContent || '').trim();

    if (/원샷 벌칙|퍼먹기/.test(label)) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      snackIdx = (snackIdx + 1) % SNACK_MUTATIONS.length;
      snackCount += 1;
      const [head, body] = SNACK_MUTATIONS[snackIdx];
      shiftHud(-15, 25);
      saveArchiveEnd('e39');
      say(head + ' (' + snackCount + '회째)', body);
      return;
    }

    if (label.includes('돌발 심문 뽑기')) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      const slot = btn.parentElement && btn.parentElement.nextElementSibling;
      if (!slot) return;
      const item = drawQuizCard();
      slot.replaceChildren();

      const q = document.createElement('p');
      q.textContent = '[' + item.kind + ' · 남은 덱 ' + quizOrder.length + '/' + FULL_QUIZ_DECK.length + '] ' + item.q;

      const opts = document.createElement('div');
      opts.className = 'grid-2';
      const isBeauty = item.kind === '최효선 미모 답정너';
      const pair = isBeauty
        ? [[item.ok, true], [item.no, false]]
        : (Math.random() < 0.5 ? [[item.ok, true], [item.no, false]] : [[item.no, false], [item.ok, true]]);

      pair.forEach(([tx, ok]) => {
        const ob = document.createElement('button');
        ob.type = 'button';
        ob.className = 'btn-choice';
        ob.textContent = tx;
        ob.onclick = () => {
          slot.replaceChildren();
          if (isBeauty) {
            quizCombo = 0;
            if (ok) {
              const fl = setNum(FLATTER_KEY, getNum(FLATTER_KEY) + 1);
              grantPotionAndNight(
                1,
                fl >= 3 ? 1 : 0,
                '최효선: "미모 칭찬 감사합니다~ 사랑의 묘약 +1 적립! (가계약 ' + fl + '/3)"'
              );
              if (fl >= 3) {
                setNum(FLATTER_KEY, 0);
                const yamaTab = Array.from(document.querySelectorAll('#room-menu .room-tab')).find((t) =>
                  (t.textContent || '').includes('4방')
                );
                if (yamaTab) {
                  yamaTab.classList.remove('locked');
                  yamaTab.click();
                }
              }
            } else {
              shiftHud(-12, 14);
              say('❌ 최효선 미모 부정 감점', '최효선: "조명 탓이라고 하셨죠? 차트에 붉은 줄 긋겠습니다." (HP -12 · 오염 +14%)');
            }
            return;
          }

          if (ok) {
            quizCombo += 1;
            shiftHud(8, -10);
            if (quizCombo >= 3) {
              quizCombo = 0;
              grantPotionAndNight(
                2,
                1,
                '최효선: "3연속 정답이라니 얄미워서 사랑의 묘약 +2 추가 주입! 연박 일정도 하루 늘렸어요."'
              );
              return;
            }
            say('✅ 심문 통과 (' + quizCombo + '/3연속)', '정답 인정! (HP +8 · 오염 -10% · 3연속 시 묘약 +2 및 연박 연장)');
          } else {
            quizCombo = 0;
            shiftHud(-12, 14);
            say('❌ 심문 실패 (연속 초기화)', '오답 감점! (HP -12 · 오염 +14%)');
          }
        };
        opts.appendChild(ob);
      });

      slot.append(q, opts);
    }
  }, true);
})();
(() => {
  'use strict';

  const KEYS = {
    shards: 'siren432_blood_shards',
    dose: 'siren432_love_potion_dose',
    debt: 'siren432_choi_debt',
    debtCnt: 'siren432_choi_debt_cnt',
    itemLv: 'siren432_choi_item_lv',
    losses: 'siren432_rigged_losses',
    seduce: 'siren432_choi_seduce_cnt',
    fever: 'siren432_fake_fever',
    ends: 'siren432_archive_40'
  };

  const CHOI_ITEMS = [
    'Lv.0 낡은 붉은 볼펜',
    'Lv.1 밑장 뺀 저승 화투패',
    'Lv.2 황금 이자 주판 (복리 432%)',
    'Lv.3 귀신 변호인 공모 인장',
    'Lv.4 무간지옥 영구 귀속 사슬'
  ];

  const YAMA_KEYWORD_RULES = [
    {
      words: ['동생', '엄마', '어머니', '독립', '군자금', '돈줄', '만주', '상해', '밀정', '가방', '장부', '삯바느질'],
      shards: 35,
      replies: [
        '염라대왕: "[{w}] 기록이 1945년 군자금 명부와 일치한다. 정상 참작 혈석 +35!"',
        '귀신 최효선: "동생이랑 강세희 쌤 어머니 돈줄까지 법정에서 꺼내시면 반칙이잖아요…"',
        '변호인 강세희: "엄마가 삯바느질로 모은 장부까지 아시다니 이번엔 변호 논리가 막히네요."'
      ]
    },
    {
      words: ['강세희', '공범', '페이크', '함정', '변호', '모의'],
      shards: 30,
      replies: [
        '염라대왕: "[{w}] 공모 흔적을 대조하니 변호인과 원고 귀신이 수당을 반씩 나눴구나! 혈석 +30"',
        '귀신 최효선: "어머, 강세희 쌤! 실적 분배 메모 아직 소각로에 안 넣었어요?"',
        '변호인 강세희: "들킬수록 제 눈물 연기 단가가 떨어지잖아요, 조용히 하세요."'
      ]
    },
    {
      words: ['이중간첩', '겸직', '파견', '서기', '실적', '가계약', '1930'],
      shards: 25,
      replies: [
        '염라대왕: "[{w}] 건은 저승 감사원 직권 조사 대상이다. 최효선 출근부 압수! 혈석 +25"',
        '귀신 최효선: "1930년 퇴직 후 야근 대체 휴무로 잠깐 뛰었을 뿐이라니까요!"',
        '서진우: "사망 후 15년째 야근 수당을 청구한 사례는 명부에도 처음입니다."'
      ]
    },
    {
      words: ['432', '테이프', '녹음', '증거', '영수증', '볼펜', '붉은', '묘약'],
      shards: 20,
      replies: [
        '염라대왕: "물증 [{w}] 감정 통과! 단두대 릴 압력을 한 칸 늦춰 주마. 혈석 +20"',
        '귀신 최효선: "그 영수증 모서리에 피자설기 기름 묻어서 증거 능력 없거든요?"',
        '변호인 강세희: "물증 하나 인정됐다고 무죄 도장이 바로 찍히진 않을 텐데요."'
      ]
    },
    {
      words: ['억울', '무죄', '선처', '반성', '살려', '죄송', '부탁'],
      shards: 5,
      replies: [
        '염라대왕: "[{w}] 같은 감정 호소만으론 약하다. [군자금·공범·이중간첩·영수증] 단어를 대라! 혈석 +5"',
        '귀신 최효선: "후훗, 싹싹 비는 각도가 아주 예쁘시네요. 한 번 더 해 보세요."'
      ]
    }
  ];

  const lastPick = Object.create(null);
  let yamaStake = 30;
  let yamaSpinning = false;

  const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));
  const setNum = (k, v) => {
    const n = Math.max(0, Math.floor(v));
    localStorage.setItem(k, String(n));
    return n;
  };

  function pickFresh(key, list) {
    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === lastPick[key]) {
      idx = (idx + 1) % list.length;
    }
    lastPick[key] = idx;
    return list[idx];
  }

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function appendLog(line) {
    const ul = document.getElementById('event-log');
    if (!ul) return;
    const li = document.createElement('li');
    li.textContent = line;
    ul.prepend(li);
  }

  function refreshTopHud() {
    const sh = document.getElementById('hud-shards');
    const ds = document.getElementById('hud-dose');
    if (sh) sh.textContent = '혈석 ' + getNum(KEYS.shards, 300);
    if (ds) ds.textContent = '묘약 ' + getNum(KEYS.dose, 0) + '/5';
  }

  function unlockEnd(id) {
    try {
      const arr = JSON.parse(localStorage.getItem(KEYS.ends) || '[]');
      if (Array.isArray(arr) && !arr.includes(id)) {
        arr.push(id);
        localStorage.setItem(KEYS.ends, JSON.stringify(arr));
      }
    } catch {}
  }

  function refreshYamaMeta(card) {
    const meta = card && card.querySelector('p');
    if (!meta) return;
    const lv = Math.min(CHOI_ITEMS.length - 1, getNum(KEYS.itemLv, 0));
    meta.textContent =
      '판돈 ' + (yamaStake === 'all' ? '올인' : yamaStake) +
      ' · 피버 ' + getNum(KEYS.fever, 0) + '/3 · 패배 ' + getNum(KEYS.losses, 0) + '/9 · 빚 ' +
      getNum(KEYS.debt, 0) + ' (' + getNum(KEYS.debtCnt, 0) + '/5) · 미혹 ' +
      getNum(KEYS.seduce, 0) + '/3 · 최효선 장비: ' + CHOI_ITEMS[lv];
  }

  function mountYamaKeywordBox() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const heading = stage.querySelector('section.card h2')?.textContent || '';
    if (!heading.includes('4방')) return;
    if (stage.querySelector('[data-yama-kw-box="1"]')) return;

    const kwCard = document.createElement('section');
    kwCard.className = 'card';
    kwCard.dataset.yamaKwBox = '1';

    const title = document.createElement('h3');
    title.textContent = '염라대왕 법정 키워드 변론';

    const hint = document.createElement('p');
    hint.textContent = '인정 키워드: 독립 · 군자금 · 장부 · 삯바느질 · 공범 · 강세희 · 이중간첩 · 1930 · 영수증 · 녹음 · 432 · 선처';

    const form = document.createElement('form');
    form.className = 'chat-row';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = '법정 키워드를 넣어 변론하세요 (예: 강세희 공범 장부)';
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn-primary';
    submitBtn.textContent = '변론 제출';
    form.append(input, submitBtn);

    const out = document.createElement('div');
    out.className = 'hint-box';
    out.textContent = '키워드를 제출하면 염라대왕·최효선·강세희가 즉시 대조 판정합니다.';

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const raw = (input.value || '').trim();
      if (!raw) return;
      input.value = '';
      appendLog('⚖️ [법정 키워드] ' + raw);

      let matched = null;
      let hitWord = '';
      for (const rule of YAMA_KEYWORD_RULES) {
        const found = rule.words.find((w) => raw.includes(w));
        if (found) {
          matched = rule;
          hitWord = found;
          break;
        }
      }

      if (matched) {
        setNum(KEYS.shards, getNum(KEYS.shards, 300) + matched.shards);
        const line = pickFresh('yama_kw_' + hitWord, matched.replies).replace(/\{w\}/g, hitWord);
        out.textContent = line;
        say('⚖️ 키워드 변론 인정 [' + hitWord + ']', line);
        refreshTopHud();
        return;
      }

      const miss = pickFresh('yama_kw_miss', [
        '염라대왕: "법정에서 딴소리 금지다! [군자금·공범·이중간첩·영수증·432] 중 하나를 대라."',
        '귀신 최효선: "키워드 없는 변명은 각하예요. 단두대 레버나 한 번 더 당기시죠?"',
        '변호인 강세희: "변론 요지가 빗나갔어요. 인정 키워드 목록을 다시 보시는 게 좋겠어요."'
      ]);
      out.textContent = miss;
      say('⚖️ 키워드 변론 각하', miss);
    });

    kwCard.append(title, hint, form, out);
    stage.appendChild(kwCard);
  }

  function buildBgradeReply(text) {
    if (/동생|엄마|어머니|독립|군자금|돈줄|만주|상해|광복|밀정|가방|장부|삯바느질/.test(text)) {
      return [
        pickFresh('melo_sp', ['최효선 (눈시울이 붉어지며)', '강세희 (손수건으로 눈가를 누르며)', '서진우 (비장하게 헛기침하며)']),
        pickFresh('melo_tx', [
          '"' + text + '" 얘기 꺼내지 마세요… 만주로 보내던 독립군 군자금 영수증에 피자설기 치즈가 눌어붙어서 아직도 안 떼져요."',
          '엄마가 삯바느질로 모은 돈줄 가방이 731호 침대 밑에 있는데, 최효선 쌤이 거기에 두바이 쿠키 부스러기를 쏟아 놨습니다.',
          '비장한 1945년 독립 자금 이야기 맞는데 암호명이 [특대 사골 깍두기 국물]이라 눈물이 절반만 납니다.'
        ])
      ];
    }

    if (/탈출|힌트|열쇠|단서|어떻게|방법|공략|문/.test(text)) {
      return [
        '서진우 (손전등 각도를 고쳐 잡으며)',
        pickFresh('clue_tx', [
          '"' + text + '" — 각 방 손전등 화면에서 단서 3개를 다 찍어야 중앙 철문이 열립니다. 4방 법정에선 키워드 변론창도 같이 써 보세요.',
          '급하다고 문부터 흔들면 최효선이 신나서 차트에 빨간 별표를 세 개씩 추가합니다. 단서부터 챙기시죠.'
        ])
      ];
    }

    if (/사랑|예쁘|이쁘|좋아|귀엽|멋있|최고/.test(text)) {
      return [
        '최효선 (볼펜을 빙글 돌리며)',
        pickFresh('love_tx', [
          '"' + text + '"라니… 심박수가 432Hz로 뛰시는 거 보니까 사랑의 묘약이 제대로 도는 중이네요.',
          '그런 멘트를 병실에서 아무렇지 않게 던지시면 1박 연장이 자동으로 2박으로 늘어납니다.'
        ])
      ];
    }

    return [
      pickFresh('bgrade_sp', [
        '최효선 (진지한 표정이 0.2초 만에 무너지며)',
        '강세희 (법전 뒤에 숨어 웃음을 참으며)',
        '서진우 (1945년 감성이 잠시 고장 나며)'
      ]),
      pickFresh('bgrade_tx', [
        '"' + text + '"라니… 방금 432Hz 세뇌 스피커가 어이없어서 블루투스 연결이 스스로 끊겼습니다.',
        '염라대왕님이 명부 붓을 멈추고 "방금 [' + text + ']라고 친 사람, 국밥 한 그릇 사 먹이고 심문하라"고 전하셨습니다.',
        '1945년 경성 한복판에서 "' + text + '" 같은 드립을 들으니 귀신보다 현타가 먼저 퇴근하네요.',
        '최효선이 방금 문장을 궁서체로 받아 적다가 웃음 참는 바람에 사랑의 묘약 병뚜껑을 날려 먹었습니다.',
        '강세희: "어머, 의뢰인님. 그 멘트 그대로 법정에 내시면 무죄 대신 명예 개그맨 도장이 찍혀요."',
        '"' + text + '" — 복도 끝 환기구에서 왠지 라면 끓는 소리와 박수 소리가 동시에 들려옵니다.'
      ])
    ];
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('#room-stage button');
    if (!btn) return;
    const label = (btn.textContent || '').trim();
    const card = btn.closest('section.card');
    if (!card) return;

    if (/^(판돈 10|판돈 30|판돈 50|올인)$/.test(label)) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      yamaStake = label === '올인' ? 'all' : Number(label.replace(/\D+/g, ''));
      btn.parentElement?.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('btn-selected', b === btn);
      });
      refreshYamaMeta(card);
      say('단두대 판돈 변경', '선택된 판돈: ' + (yamaStake === 'all' ? '전액 올인' : '혈석 ' + yamaStake));
      return;
    }

    if (label.includes('최효선 고리 대출')) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      const cnt = setNum(KEYS.debtCnt, getNum(KEYS.debtCnt, 0) + 1);
      const debt = setNum(KEYS.debt, Math.round((getNum(KEYS.debt, 0) + 50) * 1.35));
      setNum(KEYS.shards, getNum(KEYS.shards, 300) + 50);
      refreshTopHud();
      refreshYamaMeta(card);
      say(
        '최효선 고리 대출 (' + cnt + '/5회)',
        pickFresh('loan_tx', [
          '혈석 +50 지급 완료! 복리 이자가 붙어 총 빚은 ' + debt + '입니다.',
          '최효선: "따시면 갚으시면 되죠~ 물론 이 슬롯에서 따실 수 있다면요. (총 빚 ' + debt + ')"'
        ])
      );
      if (cnt >= 5) unlockEnd('e46');
      return;
    }

    if (label.includes('최효선 미인계에 넘어가기')) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      const sc = setNum(KEYS.seduce, getNum(KEYS.seduce, 0) + 1);
      setNum(KEYS.shards, getNum(KEYS.shards, 300) - 20);
      const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
      btn.textContent = '최효선 미인계에 넘어가기 (' + sc + '/3)';
refreshTopHud();
refreshYamaMeta(card);
say(
'최효선 미인계 (' + sc + '/3)',
pickFresh('seduce_tx', [
'최효선: "제 편 들어주셔서 고마워요~ 혈석 20개랑 묘약(' + dose + '/5)은 잘 챙겨 둘게요."',
'강세희: "어머, 최효선 쌤 혼자 실적 독식하시면 제 변호인 체면이 뭐가 돼요?"'
])
);
if (sc >= 3) {
setNum(KEYS.seduce, 0);
unlockEnd('e47');
}
return;
}
if (label.includes('단두대 레버 당기기')) {
e.preventDefault();
e.stopPropagation();
e.stopImmediatePropagation();
if (yamaSpinning) return;
const cur = getNum(KEYS.shards, 300);
const stake = yamaStake === 'all' ? cur : yamaStake;
if (cur <= 0 || cur < stake) {
say('혈석 부족', '혈석이 부족합니다. [최효선 고리 대출 +50]을 눌러야 레버가 풀립니다.');
return;
}
yamaSpinning = true;
const reels = Array.from(card.querySelectorAll('.reel'));
const syms = ['7', '👁️', '🩸', '💀', '🕯️'];
const timers = reels.map((el) =>
setInterval(() => {
el.textContent = syms[Math.floor(Math.random() * syms.length)];
}, 55)
);
setTimeout(() => {
clearInterval(timers[0]);
if (reels[0]) reels[0].textContent = '7';
}, 550);
setTimeout(() => {
clearInterval(timers[1]);
if (reels[1]) reels[1].textContent = '7';
}, 1100);
setTimeout(() => {
timers.forEach((t) => clearInterval(t));
if (reels[2]) reels[2].textContent = pickFresh('reel_miss', ['🩸', '💀', '👁️']);
yamaSpinning = false;
setNum(KEYS.shards, getNum(KEYS.shards, 300) - stake);
const losses = setNum(KEYS.losses, getNum(KEYS.losses, 0) + 1);
const lv = Math.min(CHOI_ITEMS.length - 1, Math.floor(losses / 2));
setNum(KEYS.itemLv, lv);
const fv = getNum(KEYS.fever, 0) + 1;
if (fv >= 3) {
setNum(KEYS.fever, 0);
say('약관 432조 발동', '피버 3/3 도달 순간 강세희가 환급 불가 도장을 찍어 0/3으로 초기화했습니다! (-' + stake + ' 혈석)');
} else {
setNum(KEYS.fever, fv);
say(
'0.1초 틱 밀림 (' + losses + '/9패)',
pickFresh('slot_loss_tx', [
'최효선 손톱이 마지막 릴을 툭 쳐서 빗나갔습니다. (-' + stake + ' 혈석 · ' + CHOI_ITEMS[lv] + ')',
'강세희: "아이고 한 끗 차이네요! 피버 ' + fv + '/3이라 다음 판은 진짜 될지도요(거짓)."'
])
);
}
refreshTopHud();
refreshYamaMeta(card);
if (losses >= 9) unlockEnd('e46');
}, 1650);
}
}, true);
document.addEventListener('submit', async (e) => {
const form = e.target;
if (!form || form.id !== 'chat-form') return;
e.preventDefault();
e.stopPropagation();
e.stopImmediatePropagation();
const inp = document.getElementById('live-chat-input');
const text = (inp?.value || '').trim();
if (!text) return;
inp.value = '';
appendLog('🗣️ ' + text);
if (typeof window.SIREN_AI_ENDPOINT === 'string' && window.SIREN_AI_ENDPOINT) {
try {
const res = await fetch(window.SIREN_AI_ENDPOINT, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ message: text, style: 'bgrade-thriller' })
});
const data = await res.json();
if (data && data.reply) {
say(data.speaker || '731호 당직실', data.reply);
return;
}
} catch {}
}
const [sp, tx] = buildBgradeReply(text);
say(sp, tx);
}, true);
setInterval(mountYamaKeywordBox, 180);
})();
(() => {
  'use strict';

  window.SIREN_AI_ENDPOINT = window.SIREN_AI_ENDPOINT || 'http://127.0.0';

  const SHARDS_KEY = 'siren432_blood_shards';
  const DOSE_KEY = 'siren432_love_potion_dose';
  const NIGHTS_KEY = 'siren432_curse_nights';

  const EXTRA_YAMA_RULES = [
    {
      words: ['사골', '설렁탕', '두바이', '피자설기', '콜라', '아이스크림'],
      shards: 22,
      lines: [
        '염라대왕: "[{w}] 야식 변이 증거 채택! 법정 바닥에 파 냄새 진동하는구나. 혈석 +22"',
        '귀신 최효선: "그건 당직실 야식이지 범행 도구가 아니라니까요!"'
      ]
    },
    {
      words: ['731', '소각로', '구두', '인장', '배관', '당직표'],
      shards: 28,
      lines: [
        '염라대왕: "현장 물증 [{w}] 일련번호가 1945년 명부와 똑같다! 혈석 +28"',
        '변호인 강세희: "소각로 배관까지 뜯어 보셨을 줄은 몰랐네요…"'
      ]
    },
    {
      words: ['무간지옥', '아비지옥', '꿈', '04:32', '볼펜'],
      shards: 32,
      lines: [
        '염라대왕: "[{w}] 기록까지 들추다니! 최효선 베개 밑 명부를 압수하라. 혈석 +32"',
        '귀신 최효선: "잠깐, 04:32 꿈 메모는 개인 일기장이라 압수 금지예요!"'
      ]
    }
  ];

  const CRYPTIC_ROOM_QUIZZES = [
    {
      q: '[난해 추리] 1930년에 사망한 최효선의 서명이 1945년 731호 당직표에 남은 이유는?',
      ok: '저승 명부 파견 서기 겸직',
      no: '경성 제국대학 야간 대타'
    },
    {
      q: '[난해 추리] 432Hz 타이머가 120초 이후 150초마다 18초씩 역행하는 진짜 원인은?',
      ok: '가계약 도장 잉크 건조 전 되감기',
      no: '복도 벽시계 건전지 접촉 불량'
    },
    {
      q: '[난해 추리] 강세희 어머니의 만주 독립군 군자금 영수증이 반려된 황당한 사유는?',
      ok: '간이과세자 도장 누락',
      no: '봉투 우표 거꾸로 부착'
    },
    {
      q: '[난해 추리] 731호 문턱 앞 젖은 구두 두 켤레가 복도가 아닌 안쪽을 향한 뜻은?',
      ok: '밖에서 나간 게 아니라 안에서 가둔 흔적',
      no: '야간 수위가 물걸레질 후 정렬'
    },
    {
      q: '[난해 추리] 기원전 5세기 아테네에서 명암법(스키아그라피아)을 창시한 그림자 화가는?',
      ok: '아폴로도로스',
      no: '파라시오스'
    },
    {
      q: '[난해 추리] 제욱시스가 그린 포도를 새들이 쪼아 먹자 커튼 그림으로 되받아친 화가는?',
      ok: '파라시오스',
      no: '폴리그노토스'
    },
    {
      q: '[난해 추리] 항소 포기 각서와 군자금 금고 봉인을 대조했을 때 겹치는 유일한 물증은?',
      ok: '동일한 이빨 빠진 붉은 공모 인장',
      no: '같은 문방구에서 산 갱지 두께'
    },
    {
      q: '[난해 추리] 04:32 당직실 베개 밑에 접힌 4단계 명부의 잉크가 아직 마르지 않은 이유는?',
      ok: '최효선의 꿈과 현실 재판이 같은 장부를 공유',
      no: '장마철 병실 습도 98%'
    }
  ];

  const BEAUTY_TRAP_QUIZZES = [
    {
      q: '최효선: "거울이 45도 기울어졌는데도 제 옆선이 국보급 아닌가요?"',
      a: '각도 무시하고 국보급 미모죠',
      b: '거울 유리가 휘어진 겁니다'
    },
    {
      q: '최효선: "1930년 흑백 증명사진이랑 지금 소복 중에 언제가 더 예뻐요?"',
      a: '흑백이든 소복이든 지금이 압도적',
      b: '인화지가 낡아 둘 다 흐릿해요'
    },
    {
      q: '최효선: "731호 형광등이 깜빡여도 제 얼굴만 자체 발광하죠?"',
      a: '병실 조명 다 꺼도 눈부십니다',
      b: '안정기 수명이 다 된 겁니다'
    },
    {
      q: '최효선: "432Hz 잡음 속에서도 제 목소리만 맑게 들리지 않나요?"',
      a: '새벽 라디오 DJ 하셔도 되겠습니다',
      b: '스피커 콘지가 찢어진 소리입니다'
    },
    {
      q: '최효선: "염라대왕 법정 조명 아래서도 제 미모가 판결을 뒤집을 급이죠?"',
      a: '기립박수 나올 무죄 미모죠',
      b: '법정 조명이 너무 어두울 뿐입니다'
    },
    {
      q: '최효선: "붕대 감은 왼쪽 뺨이랑 안 감은 오른쪽 뺨 중 어디가 더 치명적이에요?"',
      a: '양쪽 다 문화재 지정감입니다',
      b: '소독약 냄새 때문에 판별 불가'
    },
    {
      q: '최효선: "소각로 재를 뒤집어썼는데도 스모키 메이크업 같지 않나요?"',
      a: '파리 패션위크 바로 나가셔도 됩니다',
      b: '그냥 연탄재 묻은 얼굴입니다'
    },
    {
      q: '최효선: "제가 붉은 볼펜 물고 차트 넘길 때 심장 멎으셨죠?"',
      a: '심전도 모니터가 직선 됐습니다',
      b: '잉크 입에 묻을까 봐 걱정됐습니다'
    },
    {
      q: '최효선: "강세희 쌤이랑 나란히 서면 누가 더 주인공 상이에요?"',
      a: '당연히 최효선 쌤 원톱 주연이죠',
      b: '염라대왕님이 제일 시선 강탈입니다'
    },
    {
      q: '최효선: "이 미모로 1박 연장 각서 내미는데 안 찍고 배겨요?"',
      a: '도장 열 번 찍고 연박하겠습니다',
      b: '소비자보호원에 신고하겠습니다'
    }
  ];

  const BGRADE_BEAUTY_PENALTIES = [
    '칭찬 과다 판정! 최효선이 쑥스럽다며 사골 깍두기 국물로 세수를 시켰습니다. (HP -9 · 오염 +11% · 묘약 +1)',
    '솔직함 과다 판정! 최효선이 삐져서 흑백사진 포토샵 복원비로 혈석 15개를 뜯어 갔습니다. (HP -11 · 오염 +13% · 묘약 +1)',
    '심장 과부하 판정! 432Hz 스피커에서 트로트 반주가 터지며 연박 1일밤이 강제 적립됐습니다. (HP -8 · 오염 +12% · 묘약 +1)',
    '주접 감점 판정! 강세희가 옆에서 법전으로 책상을 내리치며 벌금 영수증을 끊었습니다. (HP -10 · 오염 +10% · 묘약 +1)',
    '눈치 없음 판정! 최효선이 붉은 볼펜으로 이마에 [재심 대상] 도장을 꾹 찍었습니다. (HP -12 · 오염 +14% · 묘약 +1)'
  ];

  const EXTRA_SURPRISE_QUIZZES = [
    { kind: '황당 넌센스', q: '칼이 정색하면 뭐라고 부를까?', ok: '검정색', no: '식칼' },
    { kind: '황당 넌센스', q: '울다가 그친 사람을 다섯 글자로 줄이면?', ok: '아까운사람', no: '눈물닦은놈' },
    { kind: '황당 넌센스', q: '광부가 가장 좋아하는 노래는?', ok: '캐롤 (캐러 가자)', no: '애국가' },
    { kind: '황당 넌센스', q: '세상에서 가장 억울한 도형은?', ok: '원통', no: '삼각형' },
    { kind: '난해 추리', q: '알렉산드로스 대왕이 초상화 제작을 독점 허락한 고대 그리스 화가는?', ok: '아펠레스', no: '제욱시스' },
    { kind: '난해 추리', q: '델포이 크니도스인들의 회랑 벽화를 남긴 기원전 5세기 화가는?', ok: '폴리그노토스', no: '아폴로도로스' }
  ];

  const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));
  const setNum = (k, v) => {
    const n = Math.max(0, Math.floor(v));
    localStorage.setItem(k, String(n));
    return n;
  };

  let penaltyCursor = 0;
  let extraOrder = [];

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function applyBeautyPenalty(choiceLabel) {
    const hpEl = document.getElementById('hud-hp');
    const ctEl = document.getElementById('hud-contam');
    const dsEl = document.getElementById('hud-dose');

    const hpLoss = 8 + (penaltyCursor % 5);
    const ctGain = 10 + (penaltyCursor % 5);
    const msg = BGRADE_BEAUTY_PENALTIES[penaltyCursor % BGRADE_BEAUTY_PENALTIES.length];
    penaltyCursor += 1;

    if (hpEl) {
      const m = (hpEl.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
      const cur = m ? Number(m[1]) : 100;
      const mx = m ? Number(m[2]) : 100;
      hpEl.textContent = 'HP ' + Math.max(1, cur - hpLoss) + '/' + mx;
    }
    if (ctEl) {
      const m = (ctEl.textContent || '').match(/(\d+)/);
      const cur = m ? Number(m[1]) : 0;
      ctEl.textContent = '오염 ' + Math.min(100, cur + ctGain) + '%';
    }
    setNum(SHARDS_KEY, Math.max(0, getNum(SHARDS_KEY, 300) - 10));
    const dose = setNum(DOSE_KEY, getNum(DOSE_KEY, 0) + 1);
    const nights = setNum(NIGHTS_KEY, Math.max(2, getNum(NIGHTS_KEY, 1) + 1));
    if (dsEl) dsEl.textContent = '묘약 ' + dose + '/5 (연박 ' + nights + '일밤)';

    const shEl = document.getElementById('hud-shards');
    if (shEl) shEl.textContent = '혈석 ' + getNum(SHARDS_KEY, 300);

    say('💀 최효선 미모 함정 발동 [' + choiceLabel + ']', msg);
  }

  function injectCrypticRoomQuiz() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const card = stage.querySelector('section.card');
    if (!card || card.dataset.crypticApplied) return;
    const h2Text = card.querySelector('h2')?.textContent || '';
    if (!/^[1-4]방/.test(h2Text)) return;

    card.dataset.crypticApplied = '1';
    const picked = CRYPTIC_ROOM_QUIZZES[Math.floor(Math.random() * CRYPTIC_ROOM_QUIZZES.length)];
    const qEl = card.querySelector('h3');
    const btns = Array.from(card.querySelectorAll('.grid-2 button'));
    if (!qEl || btns.length < 2) return;

    qEl.textContent = picked.q;
    const okBtn = btns.find((b) =>
      /최효선|강세희|군자금|겸직/.test(b.textContent || '')
    ) || btns[0];
    const noBtn = btns.find((b) => b !== okBtn) || btns[1];
    okBtn.textContent = picked.ok;
    noBtn.textContent = picked.no;
  }

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!form || !form.closest('[data-yama-kw-box="1"]')) return;
    const inp = form.querySelector('input');
    const raw = (inp?.value || '').trim();
    if (!raw) return;

    for (const rule of EXTRA_YAMA_RULES) {
      const hit = rule.words.find((w) => raw.includes(w));
      if (!hit) continue;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      inp.value = '';
      setNum(SHARDS_KEY, getNum(SHARDS_KEY, 300) + rule.shards);
      const shEl = document.getElementById('hud-shards');
      if (shEl) shEl.textContent = '혈석 ' + getNum(SHARDS_KEY, 300);
      const line = rule.lines[Math.floor(Math.random() * rule.lines.length)].replace(/\{w\}/g, hit);
      const out = form.parentElement?.querySelector('.hint-box');
      if (out) out.textContent = line;
      say('⚖️ 확장 키워드 인정 [' + hit + ']', line);
      return;
    }
  }, true);

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('button');
    if (!btn) return;
    if (!(btn.textContent || '').includes('돌발 심문 뽑기')) return;
    if (Math.random() >= 0.62) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const slot = btn.parentElement && btn.parentElement.nextElementSibling;
    if (!slot) return;
    slot.replaceChildren();

    if (Math.random() < 0.68) {
      const item = BEAUTY_TRAP_QUIZZES[Math.floor(Math.random() * BEAUTY_TRAP_QUIZZES.length)];
      const q = document.createElement('p');
      q.textContent = '[최효선 미모 함정 · 어떤 답을 골라도 병맛 패널티] ' + item.q;
      const grid = document.createElement('div');
      grid.className = 'grid-2';
      [item.a, item.b].forEach((choiceText) => {
        const ob = document.createElement('button');
        ob.type = 'button';
        ob.className = 'btn-choice';
        ob.textContent = choiceText;
        ob.onclick = () => {
          slot.replaceChildren();
          applyBeautyPenalty(choiceText);
        };
        grid.appendChild(ob);
      });
      slot.append(q, grid);
      return;
    }

    if (!extraOrder.length) {
      extraOrder = EXTRA_SURPRISE_QUIZZES.map((_, i) => i).sort(() => Math.random() - 0.5);
    }
    const extra = EXTRA_SURPRISE_QUIZZES[extraOrder.pop()];
    const q = document.createElement('p');
    q.textContent = '[' + extra.kind + '] ' + extra.q;
    const grid = document.createElement('div');
    grid.className = 'grid-2';
    const pair = Math.random() < 0.5 ? [[extra.ok, true], [extra.no, false]] : [[extra.no, false], [extra.ok, true]];
    pair.forEach(([tx, ok]) => {
      const ob = document.createElement('button');
      ob.type = 'button';
      ob.className = 'btn-choice';
      ob.textContent = tx;
      ob.onclick = () => {
        slot.replaceChildren();
        if (ok) {
          setNum(SHARDS_KEY, getNum(SHARDS_KEY, 300) + 15);
          say('✅ 돌발 심문 통과', '정답 인정! 혈석 +15 적립.');
        } else {
          applyBeautyPenalty(tx);
        }
      };grid.appendChild(ob);
});
slot.append(q, grid);
}, true);
setInterval(injectCrypticRoomQuiz, 160);
})();
(() => {
  'use strict';

  const SHARDS_KEY = 'siren432_blood_shards';
  const DOSE_KEY = 'siren432_love_potion_dose';
  const NIGHTS_KEY = 'siren432_curse_nights';

  const MORE_CRYPTIC_QUIZZES = [
    {
      q: '[난해 추리] 731호 소각로 재 속에서 타지 않고 남은 종이 조각의 공통점은?',
      ok: '염라대왕 붉은 인장이 찍힌 항소 포기 각서',
      no: '당직실 구내식당 식권 묶음'
    },
    {
      q: '[난해 추리] 1945년 8월 14일 밤 군자금 금고가 안에서만 잠겨 있던 까닭은?',
      ok: '강세희가 변호인 위임장을 빼돌리며 빗장을 건 것',
      no: '태풍 바람에 철문이 저절로 닫힌 것'
    },
    {
      q: '[난해 추리] 432Hz 녹음 릴을 거꾸로 돌렸을 때 04:32 지점에서 들리는 소리는?',
      ok: '최효선이 붉은 볼펜 뚜껑을 닫으며 웃는 숨소리',
      no: '수원역 막차 안내 방송'
    },
    {
      q: '[난해 추리] 고대 그리스 도기화에서 검은 실루엣으로 인물을 먼저 그린 기법은?',
      ok: '흑회식 도기화',
      no: '프레스코 템페라'
    },
    {
      q: '[난해 추리] 이중간첩 최효선이 이승 급여와 저승 수당을 동시에 받은 증빙은?',
      ok: '1930년 사망자 명부 여백의 겸직 파견 도장',
      no: '야간 당직 간호조무사 출근 카드'
    },
    {
      q: '[난해 추리] 무간지옥 777 단두대 슬롯이 3/3 피버에서 환급을 거부하는 근거는?',
      ok: '깨알 글씨 약관 432조 (귀신 법정 내 환급 불가)',
      no: '혈석 동전 투입구 동전 걸림'
    }
  ];

  const MORE_BEAUTY_TRAPS = [
    {
      q: '최효선: "수액 줄이 엉켜도 제 손가락 각도는 화보 컷 아닌가요?"',
      a: '링거 줄까지 런웨이 소품 같습니다',
      b: '간호 사실습 재수강 각입니다'
    },
    {
      q: '최효선: "피 묻은 명부 들고 서 있어도 청순 가련 분위기 나죠?"',
      a: '사극 여주인공 엔딩 컷입니다',
      b: '세무조사 나온 감사관 같습니다'
    },
    {
      q: '최효선: "1930년부터 지금까지 늙지 않은 비결이 미모 덕분 맞죠?"',
      a: '시간도 얼굴 보고 멈춘 겁니다',
      b: '사망 처리돼서 주민등록이 멈춘 겁니다'
    },
    {
      q: '최효선: "제가 눈 한 번 깜빡이면 731호 먼지도 반짝이지 않나요?"',
      a: '병실 미세먼지가 글리터로 보입니다',
      b: '환기구 필터 교체 시기입니다'
    },
    {
      q: '최효선: "염라대왕님도 제 프로필 사진 보고 재판 미루셨다니까요?"',
      a: '저승 서버가 미모 때문에 다운됐군요',
      b: '와이파이가 지하에서 안 터진 겁니다'
    }
  ];

  const MORE_BGRADE_PENALTIES = [
    '과몰입 판정! 최효선이 감동했다며 미지근한 얼음 콜라에 깍두기 국물을 타 줬습니다. (HP -9 · 오염 +12% · 묘약 +1)',
    '드립 역풍 판정! 강세희가 432Hz 확성기로 방금 대답을 복도 전체에 3회 반복 송출했습니다. (HP -10 · 오염 +13% · 묘약 +1)',
    '증거 훼손 판정! 최효선이 웃다가 피자설기 치즈를 군자금 영수증에 떨어뜨렸습니다. (HP -8 · 오염 +11% · 묘약 +1)',
    '야근 전가 판정! 서진우가 한숨 쉬며 731호 바닥 물걸레질 당번표를 떠넘겼습니다. (HP -11 · 오염 +10% · 묘약 +1)',
    '초상권 청구 판정! 최효선이 흑백 증명사진 열람료로 혈석 12개를 즉시 차감했습니다. (HP -7 · 오염 +14% · 묘약 +1)'
  ];

  const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));
  const setNum = (k, v) => {
    const n = Math.max(0, Math.floor(v));
    localStorage.setItem(k, String(n));
    return n;
  };

  let idx = 0;

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function applyExtraPenalty(pickedText) {
    const hpEl = document.getElementById('hud-hp');
    const ctEl = document.getElementById('hud-contam');
    const dsEl = document.getElementById('hud-dose');
    const shEl = document.getElementById('hud-shards');

    const hpDrop = 7 + (idx % 5);
    const ctAdd = 10 + (idx % 5);
    const text = MORE_BGRADE_PENALTIES[idx % MORE_BGRADE_PENALTIES.length];
    idx += 1;

    if (hpEl) {
      const m = (hpEl.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
      const cur = m ? Number(m[1]) : 100;
      const mx = m ? Number(m[2]) : 100;
      hpEl.textContent = 'HP ' + Math.max(1, cur - hpDrop) + '/' + mx;
    }
    if (ctEl) {
      const m = (ctEl.textContent || '').match(/(\d+)/);
      const cur = m ? Number(m[1]) : 0;
      ctEl.textContent = '오염 ' + Math.min(100, cur + ctAdd) + '%';
    }
    const nextShards = setNum(SHARDS_KEY, Math.max(0, getNum(SHARDS_KEY, 300) - 12));
    const nextDose = setNum(DOSE_KEY, getNum(DOSE_KEY, 0) + 1);
    const nextNights = setNum(NIGHTS_KEY, Math.max(2, getNum(NIGHTS_KEY, 1) + 1));
    if (shEl) shEl.textContent = '혈석 ' + nextShards;
    if (dsEl) dsEl.textContent = '묘약 ' + nextDose + '/5 (연박 ' + nextNights + '일밤)';

    say('💀 최효선 미모 추가 함정 [' + pickedText + ']', text);
  }

  setInterval(() => {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const card = stage.querySelector('section.card');
    if (!card || card.dataset.moreCrypticApplied) return;
    const h2 = card.querySelector('h2')?.textContent || '';
    if (!/^[1-4]방/.test(h2)) return;
    card.dataset.moreCrypticApplied = '1';

    if (Math.random() < 0.5) return;
    const picked = MORE_CRYPTIC_QUIZZES[Math.floor(Math.random() * MORE_CRYPTIC_QUIZZES.length)];
    const qEl = card.querySelector('h3');
    const btns = Array.from(card.querySelectorAll('.grid-2 button'));
    if (!qEl || btns.length < 2) return;

    qEl.textContent = picked.q;
    const okBtn =
      btns.find((b) => /최효선|강세희|군자금|겸직|인장|빗장|432|도장/.test(b.textContent || '')) ||
      btns[0];
    const noBtn = btns.find((b) => b !== okBtn) || btns[1];
    okBtn.textContent = picked.ok;
    noBtn.textContent = picked.no;
  }, 190);

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('button');
    if (!btn || !(btn.textContent || '').includes('돌발 심문 뽑기')) return;
    if (Math.random() >= 0.45) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const slot = btn.parentElement && btn.parentElement.nextElementSibling;
    if (!slot) return;
    slot.replaceChildren();

    const item = MORE_BEAUTY_TRAPS[Math.floor(Math.random() * MORE_BEAUTY_TRAPS.length)];
    const q = document.createElement('p');
    q.textContent = '[최효선 미모 추가 함정 · 무조건 병맛 패널티] ' + item.q;
    const grid = document.createElement('div');
    grid.className = 'grid-2';
    [item.a, item.b].forEach((choiceText) => {
      const ob = document.createElement('button');
      ob.type = 'button';
      ob.className = 'btn-choice';
      ob.textContent = choiceText;
      ob.onclick = () => {
        slot.replaceChildren();
        applyExtraPenalty(choiceText);
      };
      grid.appendChild(ob);
    });
    slot.append(q, grid);
  }, true);
})();
(() => {
  'use strict';

  const SHARDS_KEY = 'siren432_blood_shards';
  const RULES = [
    {
      words: ['동생', '엄마', '어머니', '독립', '군자금', '돈줄', '만주', '상해', '밀정', '가방', '장부', '삯바느질'],
      shards: 35,
      reply: '염라대왕: "[{w}] 기록이 1945년 군자금 명부와 일치한다. 정상 참작 혈석 +35!"'
    },
    {
      words: ['강세희', '공범', '페이크', '함정', '변호', '모의'],
      shards: 30,
      reply: '염라대왕: "[{w}] 공모 흔적 확인! 변호인과 원고 귀신이 수당을 반씩 나눴구나. 혈석 +30"'
    },
    {
      words: ['이중간첩', '겸직', '파견', '서기', '실적', '가계약', '1930'],
      shards: 25,
      reply: '염라대왕: "[{w}] 건은 저승 감사원 직권 조사 대상이다. 최효선 출근부 압수! 혈석 +25"'
    },
    {
      words: ['432', '테이프', '녹음', '증거', '영수증', '볼펜', '붉은', '묘약'],
      shards: 20,
      reply: '염라대왕: "물증 [{w}] 감정 통과! 혈석 +20"'
    },
    {
      words: ['사골', '설렁탕', '두바이', '피자설기', '콜라', '아이스크림', '731', '소각로', '구두', '인장', '배관', '당직표', '무간지옥', '아비지옥', '꿈', '04:32'],
      shards: 24,
      reply: '염라대왕: "현장 변이 물증 [{w}] 채택! 혈석 +24"'
    },
    {
      words: ['억울', '무죄', '선처', '반성', '살려', '죄송', '부탁'],
      shards: 5,
      reply: '염라대왕: "[{w}] 같은 감정 호소만으론 약하다. [군자금·공범·이중간첩·영수증]을 대라! 혈석 +5"'
    }
  ];

  function runKeywordVerdict(kwBox) {
    const inp = kwBox.querySelector('input');
    const out = kwBox.querySelector('.hint-box');
    const raw = (inp?.value || '').trim();
    if (!raw) {
      if (out) out.textContent = '변론할 키워드를 먼저 입력하세요. (예: 군자금, 공범, 이중간첩, 영수증)';
      return;
    }
    inp.value = '';

    let matched = null;
    let hit = '';
    for (const r of RULES) {
      const found = r.words.find((w) => raw.includes(w));
      if (found) {
        matched = r;
        hit = found;
        break;
      }
    }

    let speaker = '⚖️ 키워드 변론 각하';
    let message = '염라대왕: "[' + raw + ']에는 핵심 단서가 없다! [독립·군자금·장부·공범·이중간첩·영수증·432]를 넣어라."';

    if (matched) {
      const cur = Math.max(0, Number(localStorage.getItem(SHARDS_KEY) || '300'));
      const next = cur + matched.shards;
      localStorage.setItem(SHARDS_KEY, String(next));
      const shEl = document.getElementById('hud-shards');
      if (shEl) shEl.textContent = '혈석 ' + next;
      speaker = '⚖️ 키워드 변론 인정 [' + hit + ']';
      message = matched.reply.replace(/\{w\}/g, hit);
    }

    if (out) {
      out.textContent = message;
      out.style.borderLeftColor = matched ? '#4ade80' : '#ef4444';
    }
    const spEl = document.getElementById('vn-speaker');
    const txEl = document.getElementById('vn-text');
    if (spEl) spEl.textContent = speaker;
    if (txEl) txEl.textContent = message;

    const log = document.getElementById('event-log');
    if (log) {
      const li = document.createElement('li');
      li.textContent = '⚖️ [법정 변론] ' + raw + ' → ' + (matched ? '+' + matched.shards + ' 혈석' : '각하');
      log.prepend(li);
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('[data-yama-kw-box="1"] button');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    runKeywordVerdict(btn.closest('[data-yama-kw-box="1"]'));
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const inp = e.target;
    const kwBox = inp && inp.closest && inp.closest('[data-yama-kw-box="1"]');
    if (!kwBox) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    runKeywordVerdict(kwBox);
  }, true);
})();
(() => {
  'use strict';

  const lastByKey = Object.create(null);
  const countByKey = Object.create(null);

  const REACTION_POOLS = {
    hint: [
      '붉은 잉크가 마르지 않은 날짜 칸(1930 vs 1945)을 먼저 대조해 보세요.',
      '항소 포기 각서와 군자금 금고 봉인에 찍힌 인장 이빨 빠진 위치가 같습니다.',
      '문턱 앞 구두 앞코가 복도가 아닌 병실 안쪽을 향한 게 핵심입니다.',
      '법정 키워드 변론창에 [군자금], [공범], [이중간첩], [04:32] 중 하나를 넣어 보세요.'
    ],
    door: [
      '철문 경첩에서 432Hz 금속음이 울리며 자물쇠 걸쇠가 한 칸 풀렸습니다.',
      '문틈 사이로 젖은 소독약 냄새와 사골 육수 냄새가 동시에 새어 나옵니다.',
      '문고리 안쪽 붉은 볼펜 자국이 방금 그은 것처럼 번져 있습니다.'
    ],
    clue: [
      '단서 모서리에 1945년 8월 14일 밤 당직 도장이 희미하게 남아 있습니다.',
      '뒤집어 보니 최효선 필체로 "연박 연장 시 이자 할인" 메모가 적혀 있습니다.',
      '강세희 손수건 실밥과 같은 붉은 명주실 한 올이 걸려 있습니다.'
    ],
    tab: [
      '구역 조명이 바뀌며 복도 끝 형광등이 두 번 깜빡였습니다.',
      '발밑 타일 아래에서 1930년 배관 울림이 낮게 전해집니다.',
      '새 구역 문턱에 붉은 볼펜 뚜껑 하나가 굴러다닙니다.'
    ],
    fallback: [
      '최효선: "방금 누르신 기록, 731호 차트 여백에 별표로 찍어 뒀어요."',
      '강세희: "의뢰인님 손놀림이 예사롭지 않으시네요. 장부 한 장 더 넘겨 둘게요."',
      '서진우: "방금 조작으로 432Hz 파형이 미세하게 흔들렸습니다. 계속 진행하시죠."',
      '염라대왕: "명부 붓끝이 반응했다. 다음 단서를 이어서 짚어 보아라."'
    ]
  };

  function pickNonRepeating(key, pool) {
    const count = (countByKey[key] || 0) + 1;
    countByKey[key] = count;
    let idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === lastByKey[key]) {
      idx = (idx + 1) % pool.length;
    }
    lastByKey[key] = idx;
    return { text: pool[idx], count };
  }

  function classifyButton(btn, label) {
    if (btn.classList.contains('fpv-hotspot')) return 'clue';
    if (btn.classList.contains('fpv-door')) return 'door';
    if (btn.classList.contains('room-tab')) return 'tab';
    if (label.includes('힌트')) return 'hint';
    return 'fallback';
  }

  function showInlinePulse(btn, text) {
    const host = btn.closest('section.card, .fpv-room, .dialogue-dock') || document.getElementById('room-stage');
    if (!host) return;
    let badge = host.querySelector('[data-live-toast="1"]');
    if (!badge) {
      badge = document.createElement('div');
      badge.dataset.liveToast = '1';
      badge.style.cssText =
        'margin-top:6px;padding:7px 10px;border-radius:8px;font-size:12px;font-weight:700;' +
        'border-left:3px solid #fde047;background:rgba(24,8,12,0.92);color:#fef08a;';
      host.appendChild(badge);
    }
    badge.textContent = text;
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('button');
    if (!btn || btn.classList.contains('locked')) return;
    const label = (btn.textContent || '').trim();
    if (!label) return;

    const beforeSpeaker = (document.getElementById('vn-speaker')?.textContent || '').trim();
    const beforeText = (document.getElementById('vn-text')?.textContent || '').trim();

    setTimeout(() => {
      const spEl = document.getElementById('vn-speaker');
      const txEl = document.getElementById('vn-text');
      const afterSpeaker = (spEl?.textContent || '').trim();
      const afterText = (txEl?.textContent || '').trim();

      const unchanged = afterSpeaker === beforeSpeaker && afterText === beforeText;
      if (!unchanged) {
        showInlinePulse(btn, '[' + afterSpeaker + '] ' + afterText);
        return;
      }

      const kind = classifyButton(btn, label);
      const picked = pickNonRepeating(kind + ':' + label.slice(0, 12), REACTION_POOLS[kind]);
      const nextSpeaker = '731호 반응 · ' + label.slice(0, 14) + ' (' + picked.count + '회)';
      if (spEl) spEl.textContent = nextSpeaker;
      if (txEl) txEl.textContent = picked.text;
      showInlinePulse(btn, '[' + nextSpeaker + '] ' + picked.text);
    }, 35);
  }, false);
})();
(() => {
  'use strict';

  const SECRET_FILES = {
    '1방': '기밀 메모 #01 · 젖은 구두 안창에서 [NO.05] 환자 팔찌 조각이 나왔다. 1945년 8월 14일 밤 마지막으로 군자금 장부를 옮기던 5번째 인물의 번호다.',
    '2방': '기밀 메모 #02 · 강세희가 공모에 가담한 이유는 최효선이 1930년에 잃어버린 동생 이름을 저승 명부에서 지우겠다고 협박했기 때문이다.',
    '3방': '기밀 메모 #03 · 432Hz 스피커는 세뇌음이 아니라 04:32에 멈춘 사망 시각을 덮어써 재판을 무한 반복시키는 시간 고정 장치다.',
    '4방': '기밀 메모 #04 · 베개 밑 붉은 볼펜 명부 마지막 줄엔 서진우도 최효선도 아닌 [NO.05 본인 서명]이 젖은 잉크로 남아 있다.'
  };

  function enhanceFpvDepth() {
    const fpv = document.querySelector('#room-stage .fpv-room');
    if (!fpv || fpv.dataset.depthReady) return;
    fpv.dataset.depthReady = '1';

    const dust = document.createElement('div');
    dust.className = 'fpv-dust';

    const ghost = document.createElement('img');
    ghost.src = 'images/ghost_choihyosun.png';
    ghost.alt = '';
    ghost.className = 'fpv-ghost-flash';

    fpv.append(dust, ghost);

    const card = document.querySelector('#room-stage section.card');
    const h2 = card?.querySelector('h2')?.textContent || '';
    const key = Object.keys(SECRET_FILES).find((k) => h2.startsWith(k));
    if (!key) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-ghost';
    btn.textContent = '기밀 진실 파일 열람 (' + key + ')';

    const box = document.createElement('div');
    box.className = 'secret-truth-box';
    box.style.display = 'none';
    box.textContent = SECRET_FILES[key];

    btn.onclick = () => {
      const opening = box.style.display === 'none';
      box.style.display = opening ? 'block' : 'none';
      if (opening) {
        ghost.classList.add('show');
        setTimeout(() => ghost.classList.remove('show'), 360);
      }
    };

    card.append(btn, box);
  }

  setInterval(enhanceFpvDepth, 180);
})();
(() => {
  'use strict';

  const ENDS_KEY = 'siren432_archive_40';
  const STAGE_KEY = 'siren432_escape_stage';

  let bgmTimer = 0;

  function playSuddenBgradeBgm() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [261.63, 329.63, 392.0, 329.63, 440.0, 392.0, 329.63, 293.66];
      let step = 0;

      if (bgmTimer) clearInterval(bgmTimer);
      bgmTimer = setInterval(() => {
        if (step >= notes.length) {
          clearInterval(bgmTimer);
          bgmTimer = 0;
          setTimeout(() => ctx.close().catch(() => {}), 250);
          return;
        }
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = step % 2 === 0 ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(notes[step], now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
        step += 1;
      }, 175);
    } catch {}
  }

  function showTragicEscapeAndWriterDream() {
    if (document.getElementById('tragic-writer-ov')) return;

    const ov = document.createElement('div');
    ov.id = 'tragic-writer-ov';
    ov.style.cssText =
      'position:fixed;inset:0;z-index:27000;display:flex;align-items:center;justify-content:center;' +
      'padding:20px;overflow:hidden;background:rgba(4,1,2,0.96);color:#fef2f2;';

    const sil = document.createElement('img');
    sil.src = 'images/ghost_choihyosun.png';
    sil.alt = '최효선 실루엣';
    sil.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center;' +
      'opacity:0.15;filter:grayscale(1) contrast(1.4) blur(1px);pointer-events:none;';

    const card = document.createElement('div');
    card.style.cssText =
      'position:relative;z-index:2;width:100%;max-width:480px;display:flex;flex-direction:column;' +
      'gap:12px;padding:22px;border-radius:12px;border:1px solid #dc2626;' +
      'background:rgba(16,5,8,0.9);text-align:center;line-height:1.65;';

    const tag = document.createElement('strong');
    tag.style.cssText = 'font-size:12px;letter-spacing:0.08em;color:#fca5a5;';
    tag.textContent = '비극 엔딩 · 문은 열렸지만 아무도 돌아오지 못했다';

    const tragedy = document.createElement('p');
    tragedy.style.cssText = 'margin:0;font-size:13.5px;color:#fecaca;';
    tragedy.textContent =
      '4개의 문을 모두 열었지만 1945년 군자금 장부는 재로 흩어졌고, ' +
      '강세희와 서진우의 이름은 04:32 사망자 명부에서 끝내 지워지지 않았다.';

    const trueHook = document.createElement('p');
    trueHook.style.cssText =
      'margin:0;padding:10px 12px;border-radius:8px;border:1px dashed #f472b6;' +
      'background:rgba(45,10,22,0.65);font-size:12.5px;color:#fbcfe8;';
    trueHook.textContent =
      '[잠긴 찐엔딩 잔상 · 해금 불가] 원룸 책상 위에서 엎드려 잠든 작가지망생 최효선이 ' +
      '식은 커피 옆 공모전 탈락 원고지를 덮으며 중얼거린다. ' +
      '"…병실이랑 염라대왕이랑 독립군 군자금까지, 방금 다 내가 꾼 꿈이었네."';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-ghost';
    closeBtn.style.alignSelf = 'center';
    closeBtn.textContent = '원고지를 덮는다';
    closeBtn.onclick = () => ov.remove();

    card.append(tag, tragedy, trueHook, closeBtn);
    ov.append(sil, card);
    document.body.appendChild(ov);
  }

  let prevStage = Math.max(0, Number(localStorage.getItem(STAGE_KEY) || '0'));
  let lastLine = '';

  setInterval(() => {
    const sp = (document.getElementById('vn-speaker')?.textContent || '').trim();
    const tx = (document.getElementById('vn-text')?.textContent || '').trim();
    const merged = sp + ' ' + tx;

    if (merged !== lastLine) {
      lastLine = merged;
      if (/동생|엄마|어머니|군자금|돈줄|삯바느질|눈시울|눈물/.test(merged)) {
        playSuddenBgradeBgm();
        const txEl = document.getElementById('vn-text');
        if (txEl && !txEl.textContent.includes('♪ 딴따다단')) {
          txEl.textContent += ' [♪ 딴따다단~ 뜬금 뽕짝 BGM 송출 중]';
        }
      }
    }

    const curStage = Math.max(0, Number(localStorage.getItem(STAGE_KEY) || '0'));
    if (curStage >= 4 && prevStage < 4) {
      try {
        const arr = JSON.parse(localStorage.getItem(ENDS_KEY) || '[]');
        if (Array.isArray(arr) && !arr.includes('e48')) {
          arr.push('e48');
          localStorage.setItem(ENDS_KEY, JSON.stringify(arr));
        }
      } catch {}
      setTimeout(showTragicEscapeAndWriterDream, 1500);
    }
    prevStage = curStage;
  }, 220);
})();
(() => {
  'use strict';

  const ROOM_LOCKS = {
    '1방': {
      code: '1930',
      pair: ['젖은 구두', '벽면 당직표'],
      solvedNote: '조합 성공! 1930년 사망 기록이 문턱 자물쇠 번호 [1930]과 일치합니다.'
    },
    '2방': {
      code: '1945',
      pair: ['소각로 밸브', '실적 분배표'],
      solvedNote: '조합 성공! 항소 포기 각서 작성 연도 [1945]가 드러났습니다.'
    },
    '3방': {
      code: '0432',
      pair: ['만주 송금표', '붉은 봉인'],
      solvedNote: '조합 성공! 멈춰 선 사망 시각이자 주파수 코드 [0432]가 맞춰졌습니다.'
    },
    '4방': {
      code: '0432',
      pair: ['저승 출근부', '432Hz 릴'],
      solvedNote: '조합 성공! 최종 봉인 해제 코드 [0432]가 확인됐습니다.'
    }
  };

  const inventory = [];
  let selected = [];
  const dialValues = Object.create(null);

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function ensureEvidenceBar() {
    let bar = document.getElementById('evidence-bar');
    if (bar) return bar;
    const menu = document.getElementById('room-menu');
    if (!menu || !menu.parentNode) return null;
    bar = document.createElement('section');
    bar.id = 'evidence-bar';
    bar.className = 'evidence-bar';
    menu.parentNode.insertBefore(bar, menu.nextSibling);
    return bar;
  }

  function renderEvidenceBar() {
    const bar = ensureEvidenceBar();
    if (!bar) return;
    bar.replaceChildren();

    const label = document.createElement('strong');
    label.style.cssText = 'font-size:12px;color:#fde047;';
    label.textContent = '증거 인벤토리 (' + inventory.length + ') · 2개 선택 조합:';
    bar.appendChild(label);

    if (!inventory.length) {
      const empty = document.createElement('span');
      empty.style.cssText = 'font-size:12px;color:#d6b8be;';
      empty.textContent = '방 안의 단서를 누르면 여기에 실물 증거가 쌓입니다.';
      bar.appendChild(empty);
      return;
    }

    inventory.forEach((name) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'evidence-chip' + (selected.includes(name) ? ' picked' : '');
      chip.textContent = name;
      chip.onclick = () => {
        if (selected.includes(name)) {
          selected = selected.filter((x) => x !== name);
        } else {
          selected.push(name);
        }

        if (selected.length === 2) {
          const [a, b] = selected;
          selected = [];
          const hit = Object.entries(ROOM_LOCKS).find(([, cfg]) =>
            cfg.pair.includes(a) && cfg.pair.includes(b)
          );
          if (hit) {
            say('🧩 증거 조합 성공 (' + hit[0] + ')', hit[1].solvedNote);
          } else {
            say('🧩 증거 조합 불일치', '[' + a + ']와 [' + b + ']는 서로 다른 방의 단서입니다.');
          }
        }
        renderEvidenceBar();
      };
      bar.appendChild(chip);
    });
  }

  function mountDialLock() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const card = stage.querySelector('section.card');
    if (!card || card.querySelector('.dial-lock')) return;
    const h2Text = card.querySelector('h2')?.textContent || '';
    const roomKey = Object.keys(ROOM_LOCKS).find((k) => h2Text.startsWith(k));
    if (!roomKey) return;

    const grid = card.querySelector('.grid-2');
    const choiceBtns = grid ? Array.from(grid.querySelectorAll('button')) : [];
    if (!grid || choiceBtns.length < 2) return;

    grid.style.display = 'none';
    if (!dialValues[roomKey]) dialValues[roomKey] = [0, 0, 0, 0];
    const digits = dialValues[roomKey];
    const cfg = ROOM_LOCKS[roomKey];

    const wrap = document.createElement('div');
    wrap.className = 'dial-lock';

    const guide = document.createElement('div');
    guide.style.cssText = 'font-size:12.5px;color:#fecaca;text-align:center;';
    guide.textContent =
      '4자리 숫자 다이얼 자물쇠 (상단 증거 2개 조합: ' + cfg.pair[0] + ' + ' + cfg.pair[1] + ')';

    const row = document.createElement('div');
    row.className = 'dial-row';

    const digitEls = digits.map((d, idx) => {
      const wheel = document.createElement('div');
      wheel.className = 'dial-wheel';

      const up = document.createElement('button');
      up.type = 'button';
      up.textContent = '▲';

      const view = document.createElement('div');
      view.className = 'dial-digit';
      view.textContent = String(d);

      const down = document.createElement('button');
      down.type = 'button';
      down.textContent = '▼';

      up.onclick = () => {
        digits[idx] = (digits[idx] + 1) % 10;
        view.textContent = String(digits[idx]);
      };
      down.onclick = () => {
        digits[idx] = (digits[idx] + 9) % 10;
        view.textContent = String(digits[idx]);
      };

      wheel.append(up, view, down);
      row.appendChild(wheel);
      return view;
    });

    const msg = document.createElement('div');
    msg.style.cssText = 'font-size:12px;color:#fde68a;text-align:center;min-height:18px;';

    const unlockBtn = document.createElement('button');
    unlockBtn.type = 'button';
    unlockBtn.className = 'btn-primary';
    unlockBtn.textContent = '자물쇠 해제 시도';
    unlockBtn.onclick = () => {
      const entered = digits.join('');
      if (entered === cfg.code) {
        msg.textContent = '철컥! [' + entered + '] 일치 — 문이 열립니다.';
        const okBtn =
          choiceBtns.find((b) =>
            /최효선|강세희|군자금|겸직|인장|빗장|432|도장|아폴로|파라시오스|서명/.test(b.textContent || '')
          ) || choiceBtns[0];
        okBtn.click();
        return;
      }
      msg.textContent = '달칵… [' + entered + '] 오답입니다. 증거 2개를 조합해 번호를 확인하세요.';
      const wrongBtn = choiceBtns.find((b) =>
        !/최효선|강세희|군자금|겸직|인장|빗장|432|도장|아폴로|파라시오스|서명/.test(b.textContent || '')
      );
      if (wrongBtn) wrongBtn.click();
    };

    wrap.append(guide, row, unlockBtn, msg);
    grid.parentNode.insertBefore(wrap, grid.nextSibling);
    void digitEls;
  }

  document.addEventListener('click', (e) => {
    const spot = e.target.closest && e.target.closest('.fpv-hotspot');
    if (!spot) return;
    const raw = (spot.textContent || '').replace(/^[✓🔍]\s*/, '').trim();
    if (!raw) return;
    if (!inventory.includes(raw)) {
      inventory.push(raw);
      renderEvidenceBar();
    }
  });

  renderEvidenceBar();
  setInterval(mountDialLock, 150);
})();
(() => {
  'use strict';

  const PAIR_PREFIX = [
    { pair: ['젖은 구두', '벽면 당직표'], room: '1방', prefix: '19' },
    { pair: ['소각로 밸브', '실적 분배표'], room: '2방', prefix: '19' },
    { pair: ['만주 송금표', '붉은 봉인'], room: '3방', prefix: '04' },
    { pair: ['저승 출근부', '432Hz 릴'], room: '4방', prefix: '04' }
  ];

  let pickedChips = [];
  let keyCursor = 0;

  function setWheelDigit(wheel, targetDigit) {
    if (!wheel) return;
    const digitEl = wheel.querySelector('.dial-digit');
    const upBtn = wheel.querySelectorAll('button')[0];
    if (!digitEl || !upBtn) return;

    const cur = Number((digitEl.textContent || '0').trim()) || 0;
    const steps = (targetDigit - cur + 10) % 10;
    for (let i = 0; i < steps; i += 1) {
      upBtn.click();
    }
  }

  document.addEventListener('click', (e) => {
    const chip = e.target.closest && e.target.closest('#evidence-bar .evidence-chip');
    if (!chip) return;
    const name = (chip.textContent || '').trim();
    if (!name) return;

    if (pickedChips.includes(name)) {
      pickedChips = pickedChips.filter((x) => x !== name);
      return;
    }
    pickedChips.push(name);
    if (pickedChips.length < 2) return;

    const [first, second] = pickedChips;
    pickedChips = [];
    const matched = PAIR_PREFIX.find(
      (cfg) => cfg.pair.includes(first) && cfg.pair.includes(second)
    );
    if (!matched) return;

    setTimeout(() => {
      const wheels = document.querySelectorAll('#room-stage .dial-lock .dial-wheel');
      if (wheels.length < 2) return;
      setWheelDigit(wheels[0], Number(matched.prefix[0]));
      setWheelDigit(wheels[1], Number(matched.prefix[1]));
      keyCursor = 2;
    }, 30);
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const lock = document.querySelector('#room-stage .dial-lock');
    if (!lock) return;
    const card = lock.closest('section.card');
    if (card && card.classList.contains('fpv-quiz-hidden')) return;

    const wheels = lock.querySelectorAll('.dial-wheel');
    if (wheels.length < 4) return;

    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      setWheelDigit(wheels[keyCursor % 4], Number(e.key));
      keyCursor = (keyCursor + 1) % 4;
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      keyCursor = (keyCursor + 3) % 4;
      setWheelDigit(wheels[keyCursor], 0);
      return;
    }

    if (e.key === 'Enter') {
      const unlockBtn = Array.from(lock.querySelectorAll('button')).find((b) =>
        (b.textContent || '').includes('자물쇠 해제')
      );
      if (unlockBtn) {
        e.preventDefault();
        unlockBtn.click();
      }
    }
  });
})();
(() => {
  'use strict';

  const failByRoom = Object.create(null);

  function play432Alarm() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;

      [432, 438].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.setValueAtTime(freq * 0.94, now + 0.28);
        osc.frequency.setValueAtTime(freq, now + 0.52);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
        gain.gain.setValueAtTime(0.075, now + 0.65);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.96);
      });

      setTimeout(() => ctx.close().catch(() => {}), 1100);
    } catch {}
  }

  function addContamPenalty(amount) {
    const ctEl = document.getElementById('hud-contam');
    if (!ctEl) return 0;
    const match = (ctEl.textContent || '').match(/(\d+)/);
    const cur = match ? Number(match[1]) : 0;
    const next = Math.min(100, cur + amount);
    ctEl.textContent = '오염 ' + next + '%';
    return next;
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('#room-stage .dial-lock button');
    if (!btn || !(btn.textContent || '').includes('자물쇠 해제')) return;

    const lock = btn.closest('.dial-lock');
    const card = btn.closest('section.card');
    const roomKey = (card?.querySelector('h2')?.textContent || 'room').slice(0, 2);

    setTimeout(() => {
      const msgEl = lock && lock.lastElementChild;
      const text = (msgEl?.textContent || '').trim();
      if (!text.includes('오답')) return;

      const count = (failByRoom[roomKey] || 0) + 1;
      failByRoom[roomKey] = count;

      if (count % 3 !== 0) {
        msgEl.textContent = text + ' (오답 누적 ' + (count % 3) + '/3)';
        return;
      }

      play432Alarm();
      const nextContam = addContamPenalty(18);
      lock.classList.remove('shake');
      void lock.offsetWidth;
      lock.classList.add('shake');

      const alertText =
        '432Hz 경보 발동! 비밀번호 3회 오답으로 오염도가 +18% 상승했습니다. (현재 오염 ' + nextContam + '%)';
      msgEl.textContent = alertText;

      const spEl = document.getElementById('vn-speaker');
      const txEl = document.getElementById('vn-text');
      if (spEl) spEl.textContent = '🚨 432Hz 자물쇠 경보 (' + roomKey + ')';
      if (txEl) txEl.textContent = alertText;
    }, 20);
  });
})();
(() => {
  'use strict';

  const STAGE_KEY = 'siren432_escape_stage';
  const DOSE_KEY = 'siren432_love_potion_dose';
  const BEAUTY_YES_KEY = 'siren432_beauty_yes_count';

  let transferring = false;

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function summonToYamaRoom(reasonText) {
    if (transferring) return;
    transferring = true;

    const curStage = Math.max(0, Number(localStorage.getItem(STAGE_KEY) || '0'));
    if (curStage < 3) {
      localStorage.setItem(STAGE_KEY, '3');
    }

    const tabs = Array.from(document.querySelectorAll('#room-menu .room-tab'));
    const yamaTab = tabs.find((t) => (t.textContent || '').includes('4방'));
    if (yamaTab) {
      yamaTab.classList.remove('locked');
      yamaTab.click();
    }

    say('⚖️ 4방 · 염라대왕 법정 강제 이송', reasonText);

    const log = document.getElementById('event-log');
    if (log) {
      const li = document.createElement('li');
      li.textContent = '⚖️ 강제 소환: ' + reasonText;
      log.prepend(li);
    }

    setTimeout(() => {
      transferring = false;
    }, 600);
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('button');
    if (!btn) return;
    const text = (btn.textContent || '').trim();
    const isPraiseChoice =
      btn.classList.contains('btn-choice') &&
      /국보급|압도적|눈부십|DJ|기립박수|문화재|런웨이|사극|시간도 얼굴|글리터|서버가 미모|도장 열 번|원톱 주연|직선 됐/.test(text);

    if (!isPraiseChoice) return;

    const nextYes = Math.max(0, Number(localStorage.getItem(BEAUTY_YES_KEY) || '0')) + 1;
    localStorage.setItem(BEAUTY_YES_KEY, String(nextYes));

    if (nextYes >= 3) {
      localStorage.setItem(BEAUTY_YES_KEY, '0');
      setTimeout(() => {
        summonToYamaRoom('최효선 미모 질문에 3번 호응해 가계약이 체결되며 염라대왕 법정으로 소환됐습니다.');
      }, 60);
    }
  });

  setInterval(() => {
    if (transferring) return;
    const activeTab = document.querySelector('#room-menu .room-tab.active');
    const alreadyInYama = Boolean(activeTab && (activeTab.textContent || '').includes('4방'));

    const ctEl = document.getElementById('hud-contam');
    const ctMatch = (ctEl?.textContent || '').match(/(\d+)/);
    const contam = ctMatch ? Number(ctMatch[1]) : 0;

    if (contam >= 100) {
      if (ctEl) ctEl.textContent = '오염 50%';
      summonToYamaRoom('432Hz 오염도가 100%에 닿아 염라대왕 법정으로 강제 이송됐습니다. (오염 50% 재조정)');
      return;
    }

    const dose = Math.max(0, Number(localStorage.getItem(DOSE_KEY) || '0'));
    if (dose >= 5) {
      localStorage.setItem(DOSE_KEY, '0');
      const dsEl = document.getElementById('hud-dose');
      if (dsEl) dsEl.textContent = '묘약 0/5';
      if (!alreadyInYama) {
        summonToYamaRoom('사랑의 묘약을 5번 복용해 효력이 완성되며 염라대왕 법정으로 끌려갔습니다.');
      } else {
        say('⚖️ 사랑의 묘약 5/5 만료', '이미 염라대왕 법정 안이라 최효선이 추가 각서를 바로 들이밉니다.');
      }
    }
  }, 220);
})();
(() => {
  'use strict';

  const SEDUCE_KEY = 'siren432_choi_seduce_cnt';
  const BEAUTY_YES_KEY = 'siren432_beauty_yes_count';

  let pendingSkip = false;
  let lastSpeaker = '';

  const getNum = (k) => Math.max(0, Number(localStorage.getItem(k) || '0'));

  function resistedChoiTemptation() {
    return getNum(SEDUCE_KEY) === 0 && getNum(BEAUTY_YES_KEY) === 0;
  }

  function applySkipIfEligible() {
    if (!pendingSkip) return;
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const card = stage.querySelector('section.card');
    if (!card || !(card.querySelector('h2')?.textContent || '').includes('4방')) return;

    pendingSkip = false;

    const spEl = document.getElementById('vn-speaker');
    const txEl = document.getElementById('vn-text');

    if (!resistedChoiTemptation()) {
      if (spEl) spEl.textContent = '🔒 대질 직행 차단 (유혹 흔적 감지)';
      if (txEl) {
        txEl.textContent =
          '최효선의 유혹·미모 호응 기록이 남아 있어 손전등 탐색을 건너뛸 수 없습니다. 단서 3개를 직접 조사하세요.';
      }
      return;
    }

    card.classList.remove('fpv-quiz-hidden');
    stage.classList.add('scene-active');
    const door = stage.querySelector('.fpv-door');
    if (door) {
      door.classList.add('ready');
      door.textContent = '🔓 유혹 저항 확인 · 대질 화면 직행';
    }
    const note = stage.querySelector('.fpv-note');
    if (note) {
      note.textContent = '최효선 유혹에 한 번도 넘어가지 않아 4방 손전등 탐색을 건너뛰고 대질 화면을 열었습니다.';
    }
    if (spEl) spEl.textContent = '⚡ 대질 화면 직행 성공';
    if (txEl) txEl.textContent = '유혹 저항 유지 확인! 손전등 탐색 없이 바로 4방 대질 자물쇠가 열렸습니다.';
  }

  setInterval(() => {
    const sp = (document.getElementById('vn-speaker')?.textContent || '').trim();
    if (sp !== lastSpeaker && sp.includes('강제 이송')) {
      pendingSkip = true;
      setTimeout(applySkipIfEligible, 80);
    }
    lastSpeaker = sp;
    if (pendingSkip) applySkipIfEligible();
  }, 120);
})();
(() => {
  'use strict';

  const STAGE_KEY = 'siren432_escape_stage';

  const CASE_NOTES = [
    {
      minStage: 0,
      title: '기본 배경 · 1945년 731호 병실',
      body: '광복 직전인 1945년 밤, 731호 복도 스피커에서 432Hz 잡음이 끊이지 않는다. 문턱 밖으로 나가려면 방 안 단서 3개를 조사하고 4자리 자물쇠를 풀어야 한다.'
    },
    {
      minStage: 0,
      title: '인물 메모 · 최효선 · 강세희 · 서진우',
      body: '간호사 최효선은 1930년 사망 기록이 있는데도 1945년 당직표에 이름이 올라 있다. 강세희는 법정 변호인을 자처하고, 서진우는 병실 기록의 모순을 추적 중이다.'
    },
    {
      minStage: 1,
      title: '확인된 사실 #1 · 붉은 볼펜 덧칠',
      body: '731호 문 손잡이 안내문을 덧칠한 붉은 잉크는 최효선의 차트 필적과 같다. 구두 앞코 역시 바깥이 아닌 병실 안쪽을 향해 있었다.'
    },
    {
      minStage: 2,
      title: '확인된 사실 #2 · 항소 포기 각서',
      body: '302호 소각로 배관에서 나온 항소 포기 각서에는 강세희 손수건과 같은 명주실이 엉켜 있었고, 실적 수당을 반씩 나눈 분배표가 함께 발견됐다.'
    },
    {
      minStage: 3,
      title: '확인된 사실 #3 · 삯바느질 군자금 장부',
      body: '금고 속 장부는 강세희 어머니가 광복 전날까지 만주 독립군 연락책에 보내던 군자금 기록이었다. 간이과세자 도장 누락이라는 억지 사유로 반려돼 있었다.'
    },
    {
      minStage: 4,
      title: '봉인 해제 직전 · 최종 기록',
      body: '이중 장부는 불탔지만 핵심 진실(04:32 시각의 의미와 마지막 서명자)은 아직 봉인돼 있다.'
    }
  ];

  function mountCaseNotebook() {
    const stats = document.querySelector('.top-hud .hud-stats');
    if (!stats || document.getElementById('btn-case-notebook')) return;

    const btn = document.createElement('button');
    btn.id = 'btn-case-notebook';
    btn.type = 'button';
    btn.className = 'btn-ghost';
    btn.textContent = '사건 수첩';

    const panel = document.createElement('section');
    panel.id = 'case-notebook-panel';
    panel.className = 'card';
    panel.style.cssText =
      'display:none;max-width:960px;width:calc(100% - 28px);margin:8px auto 0;border-color:#fde047;';

    const renderNotes = () => {
      const stage = Math.max(0, Math.min(4, Number(localStorage.getItem(STAGE_KEY) || '0')));
      panel.replaceChildren();

      const head = document.createElement('div');
      head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;';
      const title = document.createElement('strong');
      title.style.color = '#fde047';
      title.textContent = '사건 수첩 (스포일러 제외 · 현재 진행 ' + stage + '/4)';
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'btn-ghost';
      close.textContent = '접기';
      close.onclick = () => {
        panel.style.display = 'none';
      };
      head.append(title, close);
      panel.appendChild(head);

      CASE_NOTES.forEach((note) => {
        const item = document.createElement('div');
        item.style.cssText =
          'padding:8px 10px;border-radius:8px;border:1px solid #5c1d28;background:#120508;font-size:12.5px;';
        if (stage >= note.minStage) {
          item.innerHTML =
            '<strong style="color:#fecaca;">' + note.title + '</strong><div>' + note.body + '</div>';
        } else {
          item.style.opacity = '0.55';
          item.textContent = '🔒 ' + note.minStage + '방 클리어 후 공개되는 사건 기록';
        }
        panel.appendChild(item);
      });

      const spoilerLock = document.createElement('div');
      spoilerLock.style.cssText =
        'padding:8px 10px;border-radius:8px;border:1px dashed #f472b6;color:#fbcfe8;font-size:12px;';
      spoilerLock.textContent = '🔒 기밀 봉인: 04:32의 진짜 이유 · 마지막 서명자 · 꿈의 주인 (엔딩 전 비공개)';
      panel.appendChild(spoilerLock);
    };

    btn.onclick = () => {
      const opening = panel.style.display === 'none';
      if (opening) renderNotes();
      panel.style.display = opening ? 'flex' : 'none';
    };

    stats.insertBefore(btn, stats.firstChild);
    const menu = document.getElementById('room-menu');
    if (menu && menu.parentNode) {
      menu.parentNode.insertBefore(panel, menu);
    }
  }

  setInterval(mountCaseNotebook, 200);
})();
(() => {
  'use strict';

  const STAGE_KEY = 'siren432_escape_stage';

  const CHARACTER_CARDS = [
    {
      name: '최효선',
      role: '731호 당직 간호사 · 이중 기록 의혹',
      img: 'images/nurse.jpg',
      base: '1930년 사망 기록이 남아 있지만 1945년 당직표에 서명이 올라 있다. 붉은 볼펜으로 차트를 고치는 버릇이 있다.',
      links: [
        { minStage: 0, text: '→ 서진우: 731호 기록의 날짜 모순을 따지는 추적자와 신경전을 벌인다.' },
        { minStage: 2, text: '→ 강세희: 소각로 분배표에서 사건 건당 수당을 반씩 나눈 흔적이 드러났다.' }
      ]
    },
    {
      name: '강세희',
      role: '자칭 법정 변호인',
      img: 'images/sehee.jpg',
      base: '다정한 말투로 조언하지만 중요한 순간마다 항소 포기 쪽으로 대화를 유도한다.',
      links: [
        { minStage: 0, text: '→ 플레이어: 법정 변호를 맡겠다며 접근하지만 속내는 아직 알 수 없다.' },
        { minStage: 3, text: '→ 어머니의 장부: 광복 전날까지 만주 독립군으로 보내던 삯바느질 군자금과 연결돼 있다.' }
      ]
    },
    {
      name: '서진우',
      role: '731호 기록 추적자',
      img: 'images/jinwoo.jpg',
      base: '1945년 병실 당직표와 432Hz 스피커 잡음 사이의 모순을 메모하며 단서를 모은다.',
      links: [
        { minStage: 0, text: '→ 최효선: 1930년 사망 기록과 1945년 서명이 겹치는 이유를 캐묻고 있다.' },
        { minStage: 1, text: '→ 731호 문턱: 안쪽을 향한 젖은 구두와 붉은 볼펜 덧칠을 첫 물증으로 지목했다.' }
      ]
    },
    {
      name: '염라대왕',
      role: '4방 최종 법정 재판장',
      img: 'images/king.png',
      base: '이승과 저승 명부가 엇갈린 사건을 심리하며, 키워드 물증이 맞을 때만 정상 참작을 허용한다.',
      links: [
        { minStage: 0, text: '→ 최효선 · 강세희: 두 사람이 올린 차트와 각서의 진위를 법정에서 대조한다.' },
        { minStage: 4, text: '→ 최종 심리: 이중 장부는 불탔지만 마지막 봉인 기록은 아직 비공개 상태다.' }
      ]
    }
  ];

  function renderRelationView(panel) {
    const stage = Math.max(0, Math.min(4, Number(localStorage.getItem(STAGE_KEY) || '0')));
    let holder = panel.querySelector('[data-relation-view="1"]');
    if (!holder) {
      holder = document.createElement('div');
      holder.dataset.relationView = '1';
      holder.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;';
      panel.appendChild(holder);
    }
    holder.replaceChildren();

    CHARACTER_CARDS.forEach((ch) => {
      const card = document.createElement('div');
      card.style.cssText =
        'padding:10px;border-radius:9px;border:1px solid #5c1d28;background:#120508;' +
        'display:flex;flex-direction:column;gap:6px;font-size:12px;';

      const top = document.createElement('div');
      top.style.cssText = 'display:flex;align-items:center;gap:8px;';
      const img = document.createElement('img');
      img.src = ch.img;
      img.alt = ch.name;
      img.style.cssText =
        'width:42px;height:52px;object-fit:cover;object-position:center top;border-radius:6px;border:1px solid #f59e0b;';
      const titleWrap = document.createElement('div');
      titleWrap.innerHTML =
        '<strong style="color:#fde047;">' + ch.name + '</strong>' +
        '<div style="font-size:11px;color:#fca5a5;">' + ch.role + '</div>';
      top.append(img, titleWrap);

      const base = document.createElement('div');
      base.style.color = '#fef2f2';
      base.textContent = ch.base;

      card.append(top, base);

      ch.links.forEach((lk) => {
        const line = document.createElement('div');
        if (stage >= lk.minStage) {
          line.style.color = '#bae6fd';
          line.textContent = lk.text;
        } else {
          line.style.color = '#a8a29e';
          line.textContent = '🔒 ' + lk.minStage + '방 클리어 후 관계 단서 공개';
        }
        card.appendChild(line);
      });

      holder.appendChild(card);
    });
  }

  function enhanceNotebookTabs() {
    const panel = document.getElementById('case-notebook-panel');
    if (!panel || panel.style.display === 'none') return;
    if (panel.querySelector('[data-notebook-tabs="1"]')) return;

    const head = panel.firstElementChild;
    if (!head) return;

    const tabBar = document.createElement('div');
    tabBar.dataset.notebookTabs = '1';
    tabBar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';

    const notesBtn = document.createElement('button');
    notesBtn.type = 'button';
    notesBtn.className = 'btn-ghost btn-selected';
    notesBtn.textContent = '사건 기록';

    const relBtn = document.createElement('button');
    relBtn.type = 'button';
    relBtn.className = 'btn-ghost';
    relBtn.textContent = '인물 관계도';

    const setMode = (mode) => {
      const isRel = mode === 'rel';
      notesBtn.classList.toggle('btn-selected', !isRel);
      relBtn.classList.toggle('btn-selected', isRel);

      Array.from(panel.children).forEach((child) => {
        if (child === head || child === tabBar || child.dataset.relationView === '1') return;
        child.style.display = isRel ? 'none' : '';
      });

      if (isRel) {
        renderRelationView(panel);
        const relView = panel.querySelector('[data-relation-view="1"]');
        if (relView) relView.style.display = 'grid';
      } else {
        const relView = panel.querySelector('[data-relation-view="1"]');
        if (relView) relView.style.display = 'none';
      }
    };

    notesBtn.onclick = () => setMode('notes');
    relBtn.onclick = () => setMode('rel');

    tabBar.append(notesBtn, relBtn);
    head.parentNode.insertBefore(tabBar, head.nextSibling);
  }

  setInterval(enhanceNotebookTabs, 160);
})();
(() => {
  'use strict';

  const NAMES = { nurse: '최효선', sehee: '강세희', jinwoo: '서진우' };
  const IMGS = {
    nurse: 'images/nurse.jpg',
    sehee: 'images/sehee.jpg',
    jinwoo: 'images/jinwoo.jpg'
  };
  const cache = Object.create(null);

  function loadImg(src) {
    if (!cache[src]) {
      const img = new Image();
      img.src = src;
      cache[src] = img;
    }
    return cache[src];
  }

  function drawPreviewCircle(ctx, x, y, src, label, border) {
    const img = loadImg(src);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.clip();
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, x - 36, y - 36, 72, 72);
    } else {
      ctx.fillStyle = border;
      ctx.fillRect(x - 36, y - 36, 72, 72);
    }
    ctx.restore();

    ctx.lineWidth = 3;
    ctx.strokeStyle = border;
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fef2f2';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 56);
  }

  function syncArenaCastPreview() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const h2Text = stage.querySelector('section.card h2')?.textContent || '';
    if (!h2Text.includes('결투실')) return;

    stage.classList.add('scene-active');

    const canvas = stage.querySelector('canvas');
    if (!canvas || canvas.dataset.boutRunning === '1') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const selectedBtns = Array.from(stage.querySelectorAll('.row .btn-selected'));
    const pName = (selectedBtns[0]?.textContent || '서진우').trim();
    const eName = (selectedBtns[1]?.textContent || '랜덤').trim();

    const pId = Object.keys(NAMES).find((k) => NAMES[k] === pName) || 'jinwoo';
    const eId = Object.keys(NAMES).find((k) => NAMES[k] === eName) || (pId === 'nurse' ? 'sehee' : 'nurse');

    const bg = loadImg('images/bg_1930.jpg');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (bg.complete && bg.naturalWidth > 0) {
      ctx.globalAlpha = 0.34;
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }

    drawPreviewCircle(ctx, 190, 185, IMGS[pId], '내 빙의: ' + NAMES[pId], '#4ade80');
    drawPreviewCircle(
      ctx,
      570,
      185,
      IMGS[eId],
      eName === '랜덤' ? '상대: 랜덤 (' + NAMES[eId] + ' 등)' : '상대: ' + NAMES[eId],
      '#f472b6'
    );

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VS', canvas.width / 2, 192);
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('#room-stage button');
    if (!btn) return;
    if ((btn.textContent || '').includes('결투 시작')) {
      const canvas = document.querySelector('#room-stage canvas');
      if (canvas) canvas.dataset.boutRunning = '1';
    }
  });

  setInterval(syncArenaCastPreview, 180);
})();
(() => {
  'use strict';

  const SHARDS_KEY = 'siren432_blood_shards';
  const DOSE_KEY = 'siren432_love_potion_dose';
  const ITEM_LV_KEY = 'siren432_choi_item_lv';

  const CHOI_TAUNTS = [
    '최효선 (붉은 볼펜을 턱에 대며): "어머, 아직도 1930년 날짜 계산 중이세요? 손가락 펴 드릴까요?"',
    '최효선 (서진우 팔짱을 슬쩍 끼며): "진우 씨, 저 딱딱한 사람 말고 제 당직실 차트 같이 정리해요~"',
    '최효선 (피식 웃으며): "강세희 쌤이 울어 주니까 진짜 자기편 같죠? 수당 반띵 영수증 보여 드릴까요?"',
    '최효선 (다이얼 옆을 톡 치며): "아이고, 손톱이 스쳐서 자물쇠 숫자가 한 칸 돌아갔네? 미안해요~"',
    '최효선 (귓속말): "동생분 생각해서라도 얌전히 연박 도장 찍으세요. 밖으로 나가 봤자 04:32에 다시 제 침대 옆이에요."'
  ];

  const CLASH_DIALOGUES = [
    [
      '강세희 (눈시울을 붉히며): "엄마가 삯바느질로 모은 만주 독립군 군자금이에요! 최효선 쌤이 붉은 인장만 안 찍었어도…"',
      '최효선 (코웃음 치며): "어머, 눈물 연기 톤 좋네요~ 근데 금고 빗장 안에서 잠근 손이 누구였더라?"'
    ],
    [
      '최효선 (염라대왕 귓가에 속삭이며): "대왕님, 저 피고인이 방금 병실 야식(피자설기·콜라)으로 명부 바닥을 사골육수로 만들었어요!"',
      '강세희 (법전을 내리치며): "모함입니다! 의뢰인님, 제 말만 믿고 항소 포기 각서에만 서명하세요(속삭임)."'
    ],
    [
      '최효선 (서진우 넥타이를 고쳐 매주며): "진우 씨, 이렇게 잘생긴 추적자가 왜 고지식하게 1945년 장부만 파고 있어요?"',
      '서진우 (얼굴이 붉어져 뒷걸음질 치며): "거, 거리 두십시오! 최효선 간호사, 공무 집행 방해로 기록하겠습니다!"'
    ],
    [
      '염라대왕 (호통치며): "시끄럽다! 최효선 네 놈의 1930년 겸직 출근부도, 강세희 네 놈의 이중 인장도 내 소매에 다 있다!"',
      '최효선 (입술을 깨물며): "치… 대왕님 앞에서만 잘난 척하기는. 이따 단두대 슬롯에서 다 털어 드릴게요."'
    ]
  ];

  let clashIdx = 0;
  let tauntIdx = 0;

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function nudgeContam(delta) {
    const ctEl = document.getElementById('hud-contam');
    if (!ctEl) return;
    const cur = Number((ctEl.textContent || '').match(/(\d+)/)?.[1] || '0');
    ctEl.textContent = '오염 ' + Math.max(0, Math.min(100, cur + delta)) + '%';
  }

  function showPersonaClashBanner(title, lineA, lineB) {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    let banner = stage.querySelector('[data-persona-clash="1"]');
    if (!banner) {
      banner = document.createElement('div');
      banner.dataset.personaClash = '1';
      banner.style.cssText =
        'padding:10px 12px;border-radius:10px;border:1px solid #f472b6;' +
        'background:linear-gradient(90deg,rgba(80,7,36,0.88),rgba(24,8,14,0.92));' +
        'color:#ffe4e6;font-size:12.5px;display:flex;flex-direction:column;gap:4px;';
      stage.insertBefore(banner, stage.firstChild);
    }
    banner.replaceChildren();
    const head = document.createElement('strong');
    head.style.color = '#fde047';
    head.textContent = title;
    const p1 = document.createElement('div');
    p1.textContent = lineA;
    const p2 = document.createElement('div');
    p2.style.color = '#bae6fd';
    p2.textContent = lineB;
    banner.append(head, p1, p2);
  }

  // 14초마다 최효선이 불쑥 끼어들어 도발 + 가끔 자물쇠 다이얼 1칸 훼방
  setInterval(() => {
    const stage = document.getElementById('room-stage');
    if (!stage || stage.querySelector('canvas')) return;

    const taunt = CHOI_TAUNTS[tauntIdx % CHOI_TAUNTS.length];
    tauntIdx += 1;

    const wheels = stage.querySelectorAll('.dial-lock .dial-wheel');
    if (wheels.length === 4 && Math.random() < 0.45) {
      const targetWheel = wheels[Math.floor(Math.random() * 4)];
      const upBtn = targetWheel.querySelectorAll('button')[0];
      if (upBtn) upBtn.click();
      nudgeContam(4);
      say('😈 최효선 훼방 발동 (다이얼 1칸 조작 · 오염 +4%)', taunt);
      return;
    }

    if (taunt.includes('서진우')) {
      nudgeContam(3);
    }
    say('😈 최효선 끼어들기', taunt);
  }, 14000);

  // 4방 진입 또는 법정 액션 시 최효선 vs 강세희 대립 & 염라대왕 이간질 자동 출력
  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('button');
    if (!btn) return;
    const label = (btn.textContent || '').trim();

    if (
      label.includes('4방') ||
      label.includes('단두대') ||
      label.includes('고리 대출') ||
      label.includes('미인계') ||
      label.includes('변론 제출')
    ) {
      const pair = CLASH_DIALOGUES[clashIdx % CLASH_DIALOGUES.length];
      clashIdx += 1;
      setTimeout(() => {
        showPersonaClashBanner('🔥 법정 신경전 · 최효선 vs 강세희', pair[0], pair[1]);
      }, 60);
    }

    // 5방 결투실에서 서진우 선택 시 최효선 유혹 도발
    if (label === '서진우') {
      nudgeContam(5);
      say(
        '💋 최효선 유혹 도발 (오염 +5%)',
        '최효선: "어머, 진우 씨 몸으로 들어오셨네요? 가까이 오시면 제가 봐드릴 수도 있는데~" · 서진우: "흔들리지 마십시오!"'
      );
    }
  });

  // 4방 법정 카드 안에 [최효선 이간질 역공] 버튼 추가 (원래 스토리 설정 활용)
  setInterval(() => {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const kwBox = stage.querySelector('[data-yama-kw-box="1"]');
    if (!kwBox || kwBox.querySelector('[data-story-counter="1"]')) return;

    const row = document.createElement('div');
    row.dataset.storyCounter = '1';
    row.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';

    const counters = [
      {
        label: '📜 1930년 사망자 명부 들이밀기',
        msg: '염라대왕: "1930년 사망자 최효선이 1945년 수당을 타갔구나! 최효선 장비 1단계 강등 · 혈석 +30"',
        shardDelta: 30,
        lvDelta: -1
      },
      {
        label: '🧵 강세희 어머니 군자금 봉인 추궁',
        msg: '강세희 (눈물 멈추며): "엄마 삯바느질 돈줄까지 꺼내시면 제가 최효선 쌤 편을 못 들잖아요…" · 혈석 +25',
        shardDelta: 25,
        lvDelta: 0
      },
      {
        label: '🍲 야식 사골육수 변이 폭로',
        msg: '최효선: "피자설기랑 콜라 섞은 건 당신이면서 왜 제 차트에 엎질러요?!" · 묘약 +1',
        shardDelta: 15,
        doseDelta: 1
      }
    ];

    counters.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-ghost';
      b.style.fontSize = '12px';
      b.textContent = c.label;
      b.onclick = () => {
        const sh = Math.max(0, Number(localStorage.getItem(SHARDS_KEY) || '300') + c.shardDelta);
        localStorage.setItem(SHARDS_KEY, String(sh));
        const shEl = document.getElementById('hud-shards');
        if (shEl) shEl.textContent = '혈석 ' + sh;

        if (c.lvDelta) {
          const lv = Math.max(0, Number(localStorage.getItem(ITEM_LV_KEY) || '0') + c.lvDelta);
          localStorage.setItem(ITEM_LV_KEY, String(lv));
        }
        if (c.doseDelta) {
          const ds = Math.max(0, Number(localStorage.getItem(DOSE_KEY) || '0') + c.doseDelta);
          localStorage.setItem(DOSE_KEY, String(ds));
          const dsEl = document.getElementById('hud-dose');
          if (dsEl) dsEl.textContent = '묘약 ' + ds + '/5';
        }

        say('⚖️ 스토리 역공 적중', c.msg);
      };
      row.appendChild(b);
    });

    kwBox.appendChild(row);
  }, 200);
})();
(() => {
  'use strict';

  const ENDS_KEY = 'siren432_archive_40';
  const JINWOO_FALL_KEY = 'siren432_jinwoo_tempt_cnt';

  const SABOTAGE_MODES = [
    { label: '😈 훼방: 보통', ms: 14000, prob: 0.45 },
    { label: '😈 훼방: 집요', ms: 7000, prob: 0.75 },
    { label: '😈 훼방: 잠잠', ms: 25000, prob: 0.15 }
  ];

  let modeIdx = 0;
  let customSabotageTimer = 0;

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function recordEnd49() {
    try {
      const arr = JSON.parse(localStorage.getItem(ENDS_KEY) || '[]');
      if (Array.isArray(arr) && !arr.includes('e49')) {
        arr.push('e49');
        localStorage.setItem(ENDS_KEY, JSON.stringify(arr));
      }
    } catch {}
  }

  function showJinwooFallEnding() {
    if (document.getElementById('jinwoo-fall-ov')) return;
    recordEnd49();

    const ov = document.createElement('div');
    ov.id = 'jinwoo-fall-ov';
    ov.style.cssText =
      'position:fixed;inset:0;z-index:28000;display:flex;align-items:center;justify-content:center;' +
      'padding:20px;background:rgba(6,2,4,0.95);color:#fef2f2;';

    const card = document.createElement('div');
    card.style.cssText =
      'width:100%;max-width:460px;display:flex;flex-direction:column;gap:12px;padding:22px;' +
      'border-radius:12px;border:1px solid #f472b6;background:#16060b;text-align:center;line-height:1.6;';

    const portraits = document.createElement('div');
    portraits.style.cssText = 'display:flex;justify-content:center;gap:12px;';
    ['images/jinwoo.jpg', 'images/nurse.jpg'].forEach((src) => {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.style.cssText =
        'width:84px;aspect-ratio:3/4;object-fit:cover;object-position:center top;' +
        'border-radius:8px;border:1px solid #f472b6;';
      portraits.appendChild(img);
    });

    const title = document.createElement('strong');
    title.style.cssText = 'color:#f472b6;font-size:14px;';
    title.textContent = '💋 [배드 엔딩 #49] 1945년 추적자 서진우의 함락';

    const body = document.createElement('p');
    body.style.cssText = 'margin:0;font-size:13px;color:#fde2e4;';
    body.textContent =
      '고지식하던 추적자 서진우가 최효선의 세 번째 귓속말에 끝내 무너졌다. ' +
      '압수했던 1945년 군자금 장부는 붉은 볼펜으로 덮였고, 두 사람은 04:32 당직실에 나란히 남았다.';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-primary';
    closeBtn.style.alignSelf = 'center';
    closeBtn.textContent = '당직실 문을 닫는다';
    closeBtn.onclick = () => ov.remove();

    card.append(portraits, title, body, closeBtn);
    ov.appendChild(card);
    document.body.appendChild(ov);
    say('💋 배드 엔딩 #49 해금', '서진우가 최효선의 유혹에 완전히 넘어가 추적 기록이 봉인됐습니다.');
  }

  function pushJinwooTemptation(sourceLabel) {
    const next = Math.max(0, Number(localStorage.getItem(JINWOO_FALL_KEY) || '0')) + 1;
    localStorage.setItem(JINWOO_FALL_KEY, String(next));

    if (next >= 3) {
      localStorage.setItem(JINWOO_FALL_KEY, '0');
      showJinwooFallEnding();
      return;
    }

    say(
      '💘 서진우 이성 흔들림 (' + next + '/3 · ' + sourceLabel + ')',
      '최효선: "진우 씨, 귀 끝까지 빨개졌네요~ 한 번만 더 흔들리시면 제 편 되시는 거예요."'
    );
  }

  function restartSabotageLoop() {
    if (customSabotageTimer) clearInterval(customSabotageTimer);
    const cfg = SABOTAGE_MODES[modeIdx];
    customSabotageTimer = setInterval(() => {
      const stage = document.getElementById('room-stage');
      if (!stage || stage.querySelector('canvas')) return;
      const wheels = stage.querySelectorAll('.dial-lock .dial-wheel');
      if (wheels.length < 4 || Math.random() >= cfg.prob) return;

      const target = wheels[Math.floor(Math.random() * 4)];
      const up = target.querySelectorAll('button')[0];
      if (up) up.click();
      say(cfg.label + ' 발동', '최효선이 붉은 볼펜 끝으로 자물쇠 다이얼 한 칸을 슬쩍 돌려 놓았습니다!');
    }, cfg.ms);
  }

  function mountSabotageToggle() {
    const stats = document.querySelector('.top-hud .hud-stats');
    if (!stats || document.getElementById('btn-sabotage-mode')) return;

    const btn = document.createElement('button');
    btn.id = 'btn-sabotage-mode';
    btn.type = 'button';
    btn.className = 'btn-ghost';
    btn.textContent = SABOTAGE_MODES[modeIdx].label;
    btn.onclick = () => {
      modeIdx = (modeIdx + 1) % SABOTAGE_MODES.length;
      const cfg = SABOTAGE_MODES[modeIdx];
      btn.textContent = cfg.label;
      restartSabotageLoop();
      say('최효선 훼방 난이도 변경', cfg.label + ' (' + (cfg.ms / 1000) + '초 간격 · 확률 ' + Math.round(cfg.prob * 100) + '%)');
    };
    stats.insertBefore(btn, stats.firstChild);
    restartSabotageLoop();
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('#room-stage button');
    if (!btn) return;
    if ((btn.textContent || '').trim() === '서진우') {
      setTimeout(() => pushJinwooTemptation('빙의 선택'), 80);
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!form || form.id !== 'chat-form') return;
    const text = (document.getElementById('live-chat-input')?.value || '').trim();
    if (/진우|서진우|유혹|반했|흔들/.test(text)) {
      setTimeout(() => pushJinwooTemptation('자유 채팅 자극'), 120);
    }
  }, true);

  setInterval(mountSabotageToggle, 220);
})();
(() => {
  'use strict';

  const ENDS_KEY = 'siren432_archive_40';
  const JINWOO_FALL_KEY = 'siren432_jinwoo_tempt_cnt';

  function readEnds() {
    try {
      const arr = JSON.parse(localStorage.getItem(ENDS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function syncJinwooHudAndDex() {
    const stats = document.querySelector('.top-hud .hud-stats');
    if (stats) {
      let badge = document.getElementById('hud-jinwoo-tempt');
      if (!badge) {
        badge = document.createElement('span');
        badge.id = 'hud-jinwoo-tempt';
        badge.className = 'pill';
        const resetBtn = document.getElementById('btn-reset-run');
        stats.insertBefore(badge, resetBtn || null);
      }
      const cnt = Math.max(0, Math.min(3, Number(localStorage.getItem(JINWOO_FALL_KEY) || '0')));
      badge.textContent = '💘 진우 흔들림 ' + cnt + '/3';
      badge.style.borderColor = cnt >= 2 ? '#f472b6' : '';
      badge.style.color = cnt >= 2 ? '#fbcfe8' : '';
    }

    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const headings = Array.from(stage.querySelectorAll('section.card h3'));
    const dexHeading = headings.find((h) => (h.textContent || '').includes('통합 결말 도감'));
    if (!dexHeading) return;

    const dexCard = dexHeading.closest('section.card');
    const grid = dexCard && dexCard.querySelector('.grid-3');
    if (!grid) return;

    const unlocked = new Set(readEnds());
    const hasE49 = unlocked.has('e49');

    let card49 = grid.querySelector('[data-end-id="e49"]');
    if (!card49) {
      card49 = document.createElement('div');
      card49.dataset.endId = 'e49';
      grid.appendChild(card49);
    }
    card49.className = 'dex-card' + (hasE49 ? ' unlocked' : '');
    card49.textContent = hasE49
      ? '✅ #49 1945년 추적자 서진우의 함락'
      : '🔒 #49 미해금 결말';

    const nextHeading = '통합 결말 도감 (' + unlocked.size + ' / 49)';
    if (dexHeading.textContent !== nextHeading) {
      dexHeading.textContent = nextHeading;
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('#btn-reset-run');
    if (!btn) return;
    localStorage.setItem(JINWOO_FALL_KEY, '0');
    syncJinwooHudAndDex();
  });

  setInterval(syncJinwooHudAndDex, 180);
  syncJinwooHudAndDex();
})();