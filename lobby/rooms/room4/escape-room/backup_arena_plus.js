(() => {
  'use strict';

  const WEAPONS = {
    scalpel: { name: '🔪 1930년 혈흔의 메스', atk: 24, cd: 12, range: 145, color: '#ef4444', fx: 'crit' },
    fan: { name: '🪡 백합 독침 부채', atk: 19, cd: 15, range: 215, color: '#e879f9', fx: 'poison' },
    chain: { name: '⛓️ 731 구속 쇠사슬', atk: 30, cd: 20, range: 190, color: '#38bdf8', fx: 'push' },
    flamer: { name: '🔥 연옥의 화염방사기', atk: 25, cd: 14, range: 235, color: '#f97316', fx: 'burn' },
    pistol: { name: '🔫 14년식 특무대 권총', atk: 36, cd: 19, range: 360, color: '#facc15', fx: 'snipe' },
    saw: { name: '⚡ 테슬라 고압 전기톱', atk: 21, cd: 9, range: 155, color: '#22d3ee', fx: 'shock' },
    fork: { name: '🔱 432Hz 파괴의 소리굽쇠', atk: 29, cd: 17, range: 250, color: '#c084fc', fx: 'wave' },
    spear: { name: '💉 백합 신경 장창', atk: 32, cd: 16, range: 245, color: '#34d399', fx: 'pierce' },
    redpen: { name: '🖊️ 몽당 붉은 볼펜 (교정)', atk: 40, cd: 15, range: 220, color: '#fb7185', fx: 'erase' },
    scythe: { name: '🌙 월식의 대형 수술낫', atk: 35, cd: 18, range: 225, color: '#f43f5e', fx: 'lifesteal' }
  };

  const ITEMS = {
    grenade: { name: '💣 백린 소이 수류탄', uses: 3, desc: '전방 광역 폭발 55 피해 + 화상' },
    gas: { name: '🧪 신경 독가스 앰플', uses: 3, desc: '전원 맹독 중독 + 28 피해' },
    kunai: { name: '🗡️ 은장도 표창 5연사', uses: 4, desc: '부채꼴 원거리 표창 5발 발사' },
    mine: { name: '⚡ 고압 전류 지뢰', uses: 2, desc: '주변 감전 기절 + 68 피해' },
    ampoule: { name: '💉 백합화 재생 앰플', uses: 3, desc: '체력 +42 즉시 회복' },
    whiteout: { name: '🩹 수정액(화이트) 섬광', uses: 2, desc: '적 2.5초 완전 정지 + 무적 2초' },
    hourglass: { name: '⏳ 뒤틀린 모래시계', uses: 2, desc: '필살기 쿨타임 즉시 초기화 + 슬로우' },
    sagol: { name: '🍲 특제 한우 사골육수', uses: 2, desc: '체력 +30 & 5초간 공격력 1.6배' }
  };

  function tone(f1, f2, dur, type) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sawtooth';
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), now + dur);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
    setTimeout(() => ctx.close().catch(() => {}), dur * 1000 + 80);
  }

  function openSelector() {
    const backdrop = document.getElementById('modal-backdrop');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-content');
    if (!backdrop || !title || !body) return;

    const mk = (t, txt, cls) => {
      const e = document.createElement(t);
      if (txt) e.textContent = txt;
      if (cls) e.className = cls;
      if (t === 'button') e.type = 'button';
      return e;
    };

    const card = mk('div', null, 'panel-card');
    const cSel = mk('select');
    [
      ['nurse', '💉 최효선 (원혼의 간호사)'],
      ['sehee', '😭 강세희 (야누스)'],
      ['jinwoo', '⛓️ 서진우 (실험체 02호)']
    ].forEach(([v, l]) => {
      const o = mk('option', l);
      o.value = v;
      cSel.appendChild(o);
    });

    const wSel = mk('select');
    Object.entries(WEAPONS).forEach(([k, w]) => {
      const o = mk('option', w.name + ' (ATK ' + w.atk + ' / 사거리 ' + w.range + ')');
      o.value = k;
      wSel.appendChild(o);
    });

    const iSel = mk('select');
    Object.entries(ITEMS).forEach(([k, it]) => {
      const o = mk('option', it.name + ' (' + it.uses + '회) — ' + it.desc);
      o.value = k;
      iSel.appendChild(o);
    });

    [cSel, wSel, iSel].forEach((s) => {
      s.style.cssText = 'padding:8px; background:#090b12; color:#fff; border:1px solid #475569; border-radius:6px;';
    });

    const go = mk('button', '🔥 스펙타클 결투장 입장 (무기 10종 · 아이템 8종)', 'btn-primary');
    go.addEventListener('click', () => {
      backdrop.classList.remove('open');
      backdrop.classList.add('hidden');
      startArena(cSel.value, wSel.value, iSel.value);
    });

    card.append(
      mk('label', '빙의 인물'),
      cSel,
      mk('label', '주무기 (10종)'),
      wSel,
      mk('label', '보조 아이템 (8종 · [Space])'),
      iSel,
      go
    );
    title.textContent = '⚔️ 확장 결투장 무기고 세팅';
    body.replaceChildren(card);
    backdrop.classList.remove('hidden');
    backdrop.classList.add('open');
  }

  function startArena(who, wKey, iKey) {
    document.getElementById('dnf-arena-overlay')?.remove();
    const wp = WEAPONS[wKey] || WEAPONS.scalpel;
    const it = ITEMS[iKey] || ITEMS.grenade;

    const sprites = {
      nurse: new Image(),
      sehee: new Image(),
      jinwoo: new Image(),
      bg: new Image()
    };
    sprites.nurse.src = 'images/nurse.jpg';
    sprites.sehee.src = 'images/sehee.jpg';
    sprites.jinwoo.src = 'images/jinwoo.jpg';
    sprites.bg.src = 'images/bg_1945.jpg';

    const wrap = document.createElement('div');
    wrap.id = 'dnf-arena-overlay';
    wrap.style.cssText = 'position:fixed; inset:0; background:#030407; z-index:9999; display:flex; flex-direction:column; justify-content:space-between; align-items:center; padding:10px;';

    const top = document.createElement('div');
    top.style.cssText = 'width:100%; max-width:1040px; display:flex; justify-content:space-between; align-items:center; color:#fde047; font-size:13px;';
    const headerTxt = document.createElement('strong');
    headerTxt.textContent = '⚔️ ' + wp.name + '  |  ' + it.name;
    const exitBtn = document.createElement('button');
    exitBtn.type = 'button';
    exitBtn.className = 'btn-hud';
    exitBtn.textContent = '나가기';
    top.append(headerTxt, exitBtn);

    const canvas = document.createElement('canvas');
    canvas.width = 1040;
    canvas.height = 500;
    canvas.style.cssText = 'width:100%; max-width:1040px; max-height:74vh; background:#07080d; border:1px solid #475569;';

    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap;';
    const mkBtn = (label, cls) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-action ' + (cls || '');
      b.textContent = label;
      return b;
    };
    const bZ = mkBtn('⚔️ 연타 (Z)', 'btn-danger');
    const bX = mkBtn('💥 오의 필살 (X)', 'btn-accent');
    const bC = mkBtn('💨 잔상 회피 (C)');
    const bSp = mkBtn(it.name + ' (' + it.uses + ')', 'btn-heal');
    bar.append(bZ, bX, bC, bSp);

    wrap.append(top, canvas, bar);
    document.body.appendChild(wrap);
    const ctx = canvas.getContext('2d');

    const maxHp = who === 'sehee' ? 90 : 130;
    const p = {
      id: who,
      x: 220,
      y: 365,
      facing: 1,
      hp: maxHp,
      maxHp,
      atkCd: 0,
      skillCd: 0,
      dodge: 0,
      buff: 0,
      flash: 0,
      combo: 0,
      comboT: 0,
      uses: it.uses
    };
    const enemies = [
      {
        id: who === 'sehee' ? 'nurse' : 'sehee',
        name: who === 'sehee' ? '최효선' : '강세희',
        color: '#f472b6',
        hp: 165,
        maxHp: 165,
        x: 760,
        y: 315,
        cd: 60,
        tele: 0,
        stun: 0,
        burn: 0,
        poison: 0,
        flash: 0
      },
      {
        id: who === 'jinwoo' ? 'nurse' : 'jinwoo',
        name: who === 'jinwoo' ? '최효선' : '서진우',
        color: '#38bdf8',
        hp: 180,
        maxHp: 180,
        x: 840,
        y: 425,
        cd: 75,
        tele: 0,
        stun: 0,
        burn: 0,
        poison: 0,
        flash: 0
      }
    ];

    const slashes = [];
    const rings = [];
    const sparks = [];
    const ghosts = [];
    const shots = [];
    const pops = [];
    const keys = {};
    let running = true;
    let hitStop = 0;
    let shake = 0;
    let screenFlash = 0;
    let slowMo = 0;

    const pop = (x, y, txt, col, big) => {
      pops.push({ x, y, txt, col, big: !!big, life: 44 });
    };

    const burst = (x, y, col, n) => {
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * 9 + 2.5;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 2,
          r: Math.random() * 4 + 1.5,
          col: i % 2 ? col : '#fff',
          life: 22 + Math.floor(Math.random() * 14)
        });
      }
      rings.push({ x, y, r: 12, maxR: n * 4.5, col, life: 16 });
    };

    const damageEnemy = (en, raw, label) => {
      const crit = Math.random() < (wp.fx === 'crit' ? 0.45 : 0.25);
      const mult = (p.buff > 0 ? 1.6 : 1) * (crit ? 1.45 : 1);
      const dmg = Math.floor(raw * mult);
      en.hp = Math.max(0, en.hp - dmg);
      en.flash = 9;
      en.x = Math.max(65, Math.min(975, en.x + p.facing * (wp.fx === 'push' ? 68 : 28)));
      if (wp.fx === 'poison') en.poison = 210;
      if (wp.fx === 'burn') en.burn = 210;
      if (wp.fx === 'shock') en.stun = 50;
      if (wp.fx === 'lifesteal') p.hp = Math.min(p.maxHp, p.hp + Math.ceil(dmg * 0.2));
      p.combo += 1;
      p.comboT = 130;
      hitStop = crit ? 4 : 2;
      shake = Math.max(shake, crit ? 12 : 6);
      burst(en.x, en.y - 70, wp.color, crit ? 18 : 10);
      pop(en.x, en.y - 150, (label || (crit ? 'CRIT! -' : '-')) + dmg, crit ? '#fde047' : wp.color, crit);
    };

    const doZ = () => {
      if (!running || p.atkCd > 0) return;
      p.atkCd = wp.cd;
      tone(290, 75, 0.14, 'sawtooth');
      ghosts.push({ x: p.x, y: p.y, id: p.id, facing: p.facing, col: wp.color, life: 12 });
      const hx = p.x + p.facing * (wp.range * 0.6);
      slashes.push({ x: hx, y: p.y - 70, r: wp.range * 0.58, facing: p.facing, col: wp.color, w: 10, life: 14 });
      enemies.forEach((en) => {
        if (en.hp > 0 && Math.abs(en.x - hx) <= wp.range * 0.85 && Math.abs(en.y - p.y) <= 68) {
          damageEnemy(en, wp.atk);
        }
      });
    };

    const doX = () => {
      if (!running || p.skillCd > 0) return;
      p.skillCd = 190;
      screenFlash = 14;
      shake = 18;
      hitStop = 6;
      tone(520, 48, 0.42, 'sawtooth');
      for (let k = 0; k < 4; k += 1) {
ghosts.push({ x: p.x + p.facing * k * 28, y: p.y, id: p.id, facing: p.facing, col: '#f43f5e', life: 18 - k * 2 });
}
p.x = Math.max(70, Math.min(970, p.x + p.facing * 120));
slashes.push({ x: p.x + p.facing * 80, y: p.y - 72, r: 210, facing: p.facing, col: '#f43f5e', w: 20, life: 24 });
burst(p.x + p.facing * 90, p.y - 70, '#fde047', 34);
enemies.forEach((en) => {
if (en.hp > 0 && Math.abs(en.x - p.x) <= 270 && Math.abs(en.y - p.y) <= 120) {
en.stun = 60;
damageEnemy(en, wp.atk * 2.2, 'ULTIMATE -');
}
});
};
const doC = () => {
if (!running || p.dodge > 0) return;
for (let k = 0; k < 3; k += 1) {
ghosts.push({ x: p.x - p.facing * k * 34, y: p.y, id: p.id, facing: p.facing, col: '#38bdf8', life: 16 - k * 3 });
}
p.dodge = 26;
p.x = Math.max(65, Math.min(975, p.x - p.facing * 145));
pop(p.x, p.y - 140, 'PHANTOM STEP', '#38bdf8', false);
};
const doSp = () => {
if (!running || p.uses <= 0) return;
p.uses -= 1;
bSp.textContent = it.name + ' (' + p.uses + ')';
screenFlash = 10;
shake = 12;
tone(640, 120, 0.25, 'triangle');
if (iKey === 'ampoule') {
p.hp = Math.min(p.maxHp, p.hp + 42);
burst(p.x, p.y - 65, '#4ade80', 22);
pop(p.x, p.y - 150, '+42 HP 회복', '#4ade80', true);
} else if (iKey === 'sagol') {
p.hp = Math.min(p.maxHp, p.hp + 30);
p.buff = 300;
burst(p.x, p.y - 65, '#fde047', 26);
pop(p.x, p.y - 155, '🍲 사골 버프 ATK ×1.6!', '#fde047', true);
} else if (iKey === 'whiteout') {
p.dodge = 120;
enemies.forEach((en) => {
if (en.hp > 0) en.stun = 150;
});
pop(520, 180, '🩹 수정액 덮어쓰기 : 적 정지!', '#e2e8f0', true);
} else if (iKey === 'hourglass') {
p.skillCd = 0;
slowMo = 210;
pop(520, 180, '⏳ 시간 감속 & 필살기 초기화!', '#38bdf8', true);
} else if (iKey === 'kunai') {
[-50, -25, 0, 25, 50].forEach((dy) => {
shots.push({ x: p.x + p.facing * 32, y: p.y + dy, vx: p.facing * 15, dmg: 26, life: 55 });
});
} else if (iKey === 'grenade') {
const tx = Math.max(80, Math.min(960, p.x + p.facing * 210));
burst(tx, p.y - 60, '#f97316', 38);
enemies.forEach((en) => {
if (en.hp > 0 && Math.abs(en.x - tx) <= 220) {
en.burn = 220;
damageEnemy(en, 55, 'BOOM -');
}
});
} else if (iKey === 'gas') {
burst(p.x + p.facing * 180, p.y - 60, '#c084fc', 32);
enemies.forEach((en) => {
if (en.hp > 0) {
en.poison = 280;
damageEnemy(en, 28, 'TOXIC -');
}
});
} else if (iKey === 'mine') {
burst(p.x, p.y - 40, '#facc15', 36);
enemies.forEach((en) => {
if (en.hp > 0 && Math.abs(en.x - p.x) <= 280) {
en.stun = 115;
damageEnemy(en, 68, 'SHOCK -');
}
});
}
};
const close = (msg) => {
running = false;
window.removeEventListener('keydown', onDown);
window.removeEventListener('keyup', onUp);
wrap.remove();
const spk = document.getElementById('vn-speaker');
const txt = document.getElementById('vn-text');
if (spk) spk.textContent = '확장 결투장 결과';
if (txt) txt.textContent = msg;
};
const onDown = (e) => {
const k = e.key.toLowerCase();
keys[k] = true;
if (k === 'z') doZ();
if (k === 'x') doX();
if (k === 'c') doC();
if (e.key === ' ') {
e.preventDefault();
doSp();
}
};
const onUp = (e) => {
keys[e.key.toLowerCase()] = false;
};
window.addEventListener('keydown', onDown);
window.addEventListener('keyup', onUp);
bZ.addEventListener('click', doZ);
bX.addEventListener('click', doX);
bC.addEventListener('click', doC);
bSp.addEventListener('click', doSp);
exitBtn.addEventListener('click', () => close('결투장에서 복귀했습니다.'));
function loop() {
if (!running) return;
if (hitStop > 0) {
hitStop -= 1;
requestAnimationFrame(loop);
return;
}
const timeScale = slowMo > 0 ? 0.45 : 1;
if (slowMo > 0) slowMo -= 1;
if (p.buff > 0) p.buff -= 1;
if (p.atkCd > 0) p.atkCd -= 1;
if (p.skillCd > 0) p.skillCd -= 1;
if (p.dodge > 0) p.dodge -= 1;
if (p.flash > 0) p.flash -= 1;
if (p.comboT > 0) p.comboT -= 1;
else p.combo = 0;
let mx = 0;
let my = 0;
if (keys.arrowleft || keys.a) mx -= 1;
if (keys.arrowright || keys.d) mx += 1;
if (keys.arrowup || keys.w) my -= 1;
if (keys.arrowdown || keys.s) my += 1;
if (mx !== 0) p.facing = mx > 0 ? 1 : -1;
const spd = who === 'sehee' ? 5.6 : 4.7;
p.x = Math.max(60, Math.min(980, p.x + mx * spd));
p.y = Math.max(265, Math.min(468, p.y + my * spd * 0.72));
enemies.forEach((en) => {
if (en.hp <= 0) return;
if (en.flash > 0) en.flash -= 1;
if (en.burn > 0) {
en.burn -= 1;
if (en.burn % 45 === 0) en.hp = Math.max(0, en.hp - 6);
}
if (en.poison > 0) {
en.poison -= 1;
if (en.poison % 45 === 0) en.hp = Math.max(0, en.hp - 5);
}
if (en.stun > 0) {
en.stun -= 1;
return;
}
const dx = p.x - en.x;
const dy = p.y - en.y;
if (en.tele > 0) {
en.tele -= timeScale;
if (en.tele <= 0) {
rings.push({ x: en.x, y: en.y, r: 10, maxR: 110, col: '#ef4444', life: 14 });
if (Math.abs(dx) <= 95 && Math.abs(dy) <= 45 && p.dodge === 0) {
p.hp = Math.max(0, p.hp - 13);
p.flash = 10;
shake = 10;
burst(p.x, p.y - 65, '#ef4444', 12);
pop(p.x, p.y - 145, '-13 피격', '#ef4444', true);
}
}
} else {
if (Math.abs(dx) > 80) en.x += Math.sign(dx) * 2.5 * timeScale;
if (Math.abs(dy) > 18) en.y += Math.sign(dy) * 1.9 * timeScale;
en.cd -= timeScale;
if (en.cd <= 0 && Math.abs(dx) <= 90 && Math.abs(dy) <= 40) {
en.tele = 32;
en.cd = 88;
}
}
});
if (p.hp <= 0) {
close('2인의 협공에 쓰러졌습니다.');
return;
}
if (enemies.every((e) => e.hp <= 0)) {
close('압도적인 화력으로 두 상대를 모두 제압했습니다!');
return;
}
ctx.save();
if (shake > 0) {
ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
shake *= 0.86;
if (shake < 0.4) shake = 0;
}
ctx.clearRect(-20, -20, 1080, 540);
if (sprites.bg.complete && sprites.bg.naturalWidth > 0) {
ctx.globalAlpha = 0.45;
ctx.drawImage(sprites.bg, 0, 0, 1040, 260);
ctx.globalAlpha = 1;
}
const fg = ctx.createLinearGradient(0, 245, 0, 500);
fg.addColorStop(0, '#130e17');
fg.addColorStop(1, '#292026');
ctx.fillStyle = fg;
ctx.fillRect(0, 245, 1040, 255);
for (let i = ghosts.length - 1; i >= 0; i -= 1) {
const g = ghosts[i];
g.life -= 1;
ctx.save();
ctx.globalAlpha = g.life / 28;
ctx.fillStyle = g.col;
ctx.beginPath();
ctx.roundRect(g.x - 42, g.y - 135, 84, 130, 14);
ctx.fill();
ctx.restore();
if (g.life <= 0) ghosts.splice(i, 1);
}
const units = [
{ y: p.y, u: p, isP: true },
...enemies.filter((e) => e.hp > 0).map((e) => ({ y: e.y, u: e, isP: false }))
].sort((a, b) => a.y - b.y);
units.forEach(({ u, isP }) => {
const sc = 0.8 + ((u.y - 265) / 203) * 0.4;
const dir = isP ? p.facing : (p.x >= u.x ? 1 : -1);
const w = 98 * sc;
const h = 142 * sc;
ctx.save();
ctx.translate(u.x, u.y);
if (!isP && u.tele > 0) {
ctx.fillStyle = 'rgba(239,68,68,0.34)';
ctx.beginPath();
ctx.ellipse(0, 0, 86 * sc, 26 * sc, 0, 0, Math.PI * 2);
ctx.fill();
}
ctx.fillStyle = 'rgba(0,0,0,0.8)';
ctx.beginPath();
ctx.ellipse(0, 0, 44 * sc, 12 * sc, 0, 0, Math.PI * 2);
ctx.fill();
ctx.save();
ctx.scale(dir, 1);
ctx.beginPath();
ctx.roundRect(-w / 2, -h, w, h, 14 * sc);
ctx.save();
ctx.clip();
const img = sprites[u.id];
if (img && img.complete && img.naturalWidth > 0) ctx.drawImage(img, -w / 2, -h, w, h);
else {
ctx.fillStyle = isP ? '#facc15' : u.color;
ctx.fillRect(-w / 2, -h, w, h);
}
if (u.flash > 0) {
ctx.fillStyle = 'rgba(255,255,255,0.7)';
ctx.fillRect(-w / 2, -h, w, h);
}
ctx.restore();
ctx.strokeStyle = isP ? '#fde047' : u.color;
ctx.lineWidth = isP ? 3 : 2;
ctx.stroke();
ctx.restore();
if (!isP) {
ctx.fillStyle = '#09090b';
ctx.fillRect(-38, -h - 12, 76, 5);
ctx.fillStyle = u.color;
ctx.fillRect(-37, -h - 11, 74 * (u.hp / u.maxHp), 3);
}
ctx.restore();
});
for (let i = shots.length - 1; i >= 0; i -= 1) {
const s = shots[i];
s.x += s.vx;
s.life -= 1;
ctx.fillStyle = '#38bdf8';
ctx.fillRect(s.x - 10, s.y - 68, 20, 4);
enemies.forEach((en) => {
if (en.hp > 0 && Math.abs(en.x - s.x) < 48 && Math.abs(en.y - s.y) < 48) {
damageEnemy(en, s.dmg, 'THROW -');
s.life = 0;
}
});
if (s.life <= 0) shots.splice(i, 1);
}
for (let i = slashes.length - 1; i >= 0; i -= 1) {
const sl = slashes[i];
sl.life -= 1;
ctx.save();
ctx.strokeStyle = sl.col;
ctx.shadowColor = sl.col;
ctx.shadowBlur = 22;
ctx.lineWidth = sl.w;
ctx.beginPath();
ctx.arc(sl.x, sl.y, sl.r, sl.facing > 0 ? -1.0 : 2.1, sl.facing > 0 ? 1.0 : 4.1);
ctx.stroke();
ctx.restore();
if (sl.life <= 0) slashes.splice(i, 1);
}
for (let i = rings.length - 1; i >= 0; i -= 1) {
const rg = rings[i];
rg.life -= 1;
rg.r += (rg.maxR - rg.r) * 0.25;
ctx.strokeStyle = rg.col;
ctx.globalAlpha = rg.life / 16;
ctx.lineWidth = 3;
ctx.beginPath();
ctx.ellipse(rg.x, rg.y, rg.r, rg.r * 0.35, 0, 0, Math.PI * 2);
ctx.stroke();
ctx.globalAlpha = 1;
if (rg.life <= 0) rings.splice(i, 1);
}
for (let i = sparks.length - 1; i >= 0; i -= 1) {
const sp = sparks[i];
sp.x += sp.vx;
sp.y += sp.vy;
sp.vy += 0.3;
sp.life -= 1;
ctx.fillStyle = sp.col;
ctx.beginPath();
ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
ctx.fill();
if (sp.life <= 0) sparks.splice(i, 1);
}
for (let i = pops.length - 1; i >= 0; i -= 1) {
const pt = pops[i];
pt.y -= 1.4;
pt.life -= 1;
ctx.font = pt.big ? '900 20px sans-serif' : 'bold 15px sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = '#000';
ctx.fillText(pt.txt, pt.x + 2, pt.y + 2);
ctx.fillStyle = pt.col;
ctx.fillText(pt.txt, pt.x, pt.y);
if (pt.life <= 0) pops.splice(i, 1);
}
if (screenFlash > 0) {
ctx.fillStyle = 'rgba(255,255,255,' + (screenFlash / 26) + ')';
ctx.fillRect(0, 0, 1040, 500);
screenFlash -= 1;
}
ctx.restore();
ctx.fillStyle = '#18181b';
ctx.fillRect(22, 18, 270, 20);
ctx.fillStyle = p.hp <= 30 ? '#ef4444' : '#22c55e';
ctx.fillRect(22, 18, 270 * (p.hp / p.maxHp), 20);
ctx.strokeStyle = '#fde047';
ctx.strokeRect(22, 18, 270, 20);
ctx.fillStyle = '#fff';
ctx.font = 'bold 12px monospace';
ctx.textAlign = 'left';
const coolText = p.skillCd <= 0 ? 'READY [X]' : (p.skillCd / 60).toFixed(1) + 's';
ctx.fillText('HP ' + p.hp + '/' + p.maxHp + '  |  ULT: ' + coolText, 28, 32);
if (p.combo >= 2) {
ctx.fillStyle = '#fde047';
ctx.font = '900 32px sans-serif';
ctx.textAlign = 'right';
ctx.fillText(p.combo + ' HITS!', 1015, 50);
}
requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
}
function setupReverseTimer() {
let fallbackSec = 510;
let maxCapSec = 510;
let lastShown = '';
let zeroMode = 'reverse';
let zeroHandled = false;
let elapsedTicks = 0;
let reverseTicksLeft = 0;
const timerBadge = document.getElementById('hud-timer');
if (timerBadge) {
timerBadge.style.cursor = 'pointer';
timerBadge.title = '클릭해서 00:00 도달 시 동작 전환 (역행 전환 / 바로 엔딩)';
timerBadge.addEventListener('click', () => {
zeroMode = zeroMode === 'reverse' ? 'ending' : 'reverse';
zeroHandled = false;
const label = zeroMode === 'reverse' ? '역행 전환' : '바로 엔딩';
const vnText = document.getElementById('vn-text');
if (vnText) vnText.textContent = '[타이머 설정] 00:00 도달 시 동작이 [' + label + ']으로 바뀌었습니다.';
});
}
function finishByTimeout(title, desc) {
if (zeroHandled) return;
zeroHandled = true;
const backdrop = document.getElementById('modal-backdrop');
const titleEl = document.getElementById('modal-title');
const bodyEl = document.getElementById('modal-content');
if (!backdrop || !titleEl || !bodyEl) return;
const card = document.createElement('div');
card.className = 'panel-card';
const p = document.createElement('p');
p.textContent = desc;
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'btn-primary';
btn.textContent = '다시 시작하기';
btn.addEventListener('click', () => window.location.reload());
card.append(p, btn);
titleEl.textContent = title;
bodyEl.replaceChildren(card);
backdrop.classList.remove('hidden');
backdrop.classList.add('open');
}
setInterval(() => {
if (zeroHandled) return;
const intro = document.getElementById('intro-overlay');
const timerEl = document.getElementById('hud-timer');
if (!timerEl || (intro && intro.classList.contains('active'))) return;
if (!lastShown) {
const sel = document.getElementById('intro-time-select');
const initVal = sel ? Number(sel.value) || 510 : 510;
fallbackSec = initVal;
maxCapSec = initVal;
}
elapsedTicks += 1;
if (reverseTicksLeft === 0 && elapsedTicks >= 120 && elapsedTicks % 150 === 0) {
reverseTicksLeft = 18;
const vnText = document.getElementById('vn-text');
if (vnText) {
vnText.textContent = '🕰️ [시간 역행] 시계 바늘이 헛돌며 남은 시간이 거꾸로 올라가기 시작합니다!';
}
}
if (reverseTicksLeft > 0) {
reverseTicksLeft -= 1;
fallbackSec = Math.min(maxCapSec, fallbackSec + 1);
timerEl.style.color = '#38bdf8';
} else {
fallbackSec = Math.max(0, fallbackSec - 1);
timerEl.style.color = '';
}
const m = String(Math.floor(fallbackSec / 60)).padStart(2, '0');
const s = String(fallbackSec % 60).padStart(2, '0');
lastShown = (reverseTicksLeft > 0 ? '↺ ' : '⏳ ') + m + ':' + s;
timerEl.textContent = lastShown;
if (fallbackSec <= 0) {
if (zeroMode === 'ending') {
finishByTimeout(
'⏰ [타임오버 엔딩] 멈춰버린 00:00의 병실',
'제한 시간이 끝나자 병실의 산소와 조명이 차단되며 철문이 영구 봉쇄되었습니다.'
);
} else if (reverseTicksLeft === 0) {
reverseTicksLeft = 25;
const vnText = document.getElementById('vn-text');
if (vnText) {
vnText.textContent = '🕰️ [00:00 역류] 음수로 떨어지는 대신 태엽이 반대로 풀리며 시간이 되감깁니다!';
}
}
}
}, 1000);
}
function mount() {
const oldBtn = document.getElementById('btn-arena-menu');
if (oldBtn) {
const mergedBtn = oldBtn.cloneNode(false);
mergedBtn.textContent = '🔥 빙의 결투장 (무기10·템8)';
mergedBtn.className = 'btn-action btn-danger';
mergedBtn.addEventListener('click', openSelector);
oldBtn.replaceWith(mergedBtn);
}
document.getElementById('btn-arena-plus')?.remove();
setupReverseTimer();
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', mount);
} else {
mount();
}
})();