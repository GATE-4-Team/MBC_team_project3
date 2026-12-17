(() => {
  'use strict';

  const ENDS = 'siren432_archive_40';
  const SHARDS = 'siren432_blood_shards';
  const DOSE_KEY = 'siren432_love_potion_dose';
  const DEBT_KEY = 'siren432_choi_debt';
  const DEBT_CNT_KEY = 'siren432_choi_debt_cnt';
  const ITEM_LV_KEY = 'siren432_choi_item_lv';
  const LOSS_CNT_KEY = 'siren432_rigged_losses';
  const SEDUCE_CNT_KEY = 'siren432_choi_seduce_cnt';
  const FEVER_KEY = 'siren432_fake_fever';

  const CHOI_ITEMS = [
    'Lv.0 낡은 붉은 볼펜',
    'Lv.1 밑장 뺀 저승 화투패',
    'Lv.2 황금 이자 주판 (복리 432%)',
    'Lv.3 귀신 변호인 공모 인장',
    'Lv.4 무간지옥 영구 귀속 사슬'
  ];

  const HORROR_INTERROGATIONS = [
    {
      q: '염라대왕: "731호 문 손잡이에 붉은 글씨를 덧칠해 산 사람을 가둔 자는 누구냐?"',
      ok: '이중간첩 간호사 최효선',
      no: '복도 끝 야간 수위',
      okMsg: '염라대왕: "정확히 짚었구나. 최효선의 손톱이 잠깐 멈췄다."',
      noMsg: '최효선: "어머, 헛다리 짚으셨네요? 제 장비에 피 한 방울 더 발라 둘게요."'
    },
    {
      q: '염라대왕: "다정한 변호인 탈을 쓰고 네 항소 포기 각서를 노리는 공범은?"',
      ok: '귀신 변호인 강세희',
      no: '옥좌 뒤 향로 지킴이',
      okMsg: '염라대왕: "강세희 소매에서 붉은 공모 인장이 떨어졌구나!"',
      noMsg: '강세희: "저를 믿으시다니… 정말 착하고 다루기 쉬우시네요."'
    },
    {
      q: '염라대왕: "강세희 어머니가 삯바느질로 모은 장부의 진짜 주인은 누구냐?"',
      ok: '만주 독립군 군자금',
      no: '731호 야식 외상 장부',
      okMsg: '염라대왕: "그 이름 앞에서는 단두대 릴도 6초간 숨을 죽인다."',
      noMsg: '최효선: "조상님 장부도 못 알아보시면 이승으로 돌아갈 자격 없죠."'
    },
    {
      q: '최효선 (귓속말): "1930년에 이미 숨이 멎은 제가 왜 아직도 당신 차트를 쥐고 있을까요?"',
      ok: '저승 명부 파견 서기 겸직',
      no: '병원 인력난 야간 대타',
      okMsg: '염라대왕: "이중 근무 약점을 찔렸구나! 최효선이 입술을 깨문다."',
      noMsg: '최효선: "대타라뇨, 섭섭하게. 저는 정식 실적 수집가예요."'
    }
  ];

  const REEL_SYMBOLS = ['7', '👁️', '🩸', '💀', '🕯️'];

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

  function recordEnd(id) {
    try {
      const arr = JSON.parse(localStorage.getItem(ENDS) || '[]');
      if (!arr.includes(id)) {
        arr.push(id);
        localStorage.setItem(ENDS, JSON.stringify(arr));
      }
    } catch {}
  }

  function healFull() {
    const t = document.getElementById('hud-hp-text');
    const f = document.getElementById('hud-hp-fill');
    const c = document.getElementById('hud-contam-badge');
    if (t) {
      const m = (t.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
      const mx = m ? m[2] : '100';
      t.textContent = mx + '/' + mx;
    }
    if (f) f.style.width = '100%';
    if (c) c.textContent = '🌀 432Hz 오염: 0%';
  }

  function shakeElement(el, intensity, ms) {
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      if (elapsed >= ms) {
        clearInterval(timer);
        el.style.transform = '';
        return;
      }
      const dx = (Math.random() - 0.5) * 2 * intensity;
      const dy = (Math.random() - 0.5) * 2 * (intensity * 0.6);
      el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
    }, 32);
  }

  function openGate() {
    const bd = document.getElementById('modal-backdrop');
    const ti = document.getElementById('modal-title');
    const bo = document.getElementById('modal-content');
    if (!bd || !ti || !bo) return;

    const c = document.createElement('div');
    c.className = 'panel-card';
    c.style.cssText = 'display:flex;flex-direction:column;gap:8px;border-color:#dc2626;';

    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = '붉은 심문석과 무간지옥 777 단두대 슬롯만 놓인 염라대왕의 밀실입니다.';

    const b1 = document.createElement('button');
    b1.type = 'button';
    b1.className = 'btn-primary';
    b1.textContent = '🕯️ 베네핏 : 최효선과 하룻밤 (HP 100% · 오염 0%)';
    b1.onclick = () => {
      healFull();
      recordEnd('e43');
      say('귀신 최효선', '심문 대신 제 옆자리를 고르셨네요. 체력과 오염도는 씻어 드렸어요.');
      bd.classList.remove('open');
      bd.classList.add('hidden');
    };

    const b2 = document.createElement('button');
    b2.type = 'button';
    b2.className = 'btn-action btn-danger';
    b2.textContent = '🩸 공포 심문 & 777 단두대 슬롯 입장';
    b2.onclick = () => {
      bd.classList.remove('open');
      bd.classList.add('hidden');
      openChamber();
    };

    c.append(p, b1, b2);
    ti.textContent = '⚖️ 염라대왕의 심판방';
    bo.replaceChildren(c);
    bd.classList.remove('hidden');
    bd.classList.add('open');
  }

  function openChamber() {
    document.getElementById('yama-ov')?.remove();

    let selectedStake = 30;
    let rage = Math.min(80, 20 + getNum(DOSE_KEY) * 6);
    let spinning = false;
    let quizIdx = 0;
    let quizTimer = null;

    const ov = document.createElement('div');
    ov.id = 'yama-ov';
    ov.style.cssText =
      'position:fixed;inset:0;z-index:20000;display:flex;justify-content:center;align-items:flex-start;' +
      'padding:16px 12px;overflow-y:auto;pointer-events:auto;' +
      'background:radial-gradient(circle at 50% 0%,#450a0a 0%,#090203 68%,#000 100%);';

    const box = document.createElement('div');
    box.style.cssText =
      'position:relative;z-index:2;width:100%;max-width:780px;display:flex;flex-direction:column;' +
      'gap:11px;padding:16px;border-radius:14px;border:1px solid #dc2626;' +
      'background:linear-gradient(180deg,#180607 0%,#0c0304 100%);' +
      'box-shadow:0 0 42px rgba(220,38,38,0.32);color:#fef2f2;font-size:13px;line-height:1.45;';

    const topBar = document.createElement('div');
    topBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';
    const hudLine = document.createElement('div');
    hudLine.style.cssText = 'font-weight:700;color:#fca5a5;';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-hud';
    closeBtn.textContent = '나가기';
    closeBtn.style.cursor = 'pointer';
    closeBtn.onclick = () => {
      if (quizTimer) clearInterval(quizTimer);
      ov.remove();
    };
    topBar.append(hudLine, closeBtn);

    const stage = document.createElement('div');
    stage.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:10px;';
    const mkPortrait = (src, cap, border) => {
      const card = document.createElement('div');
      card.style.cssText =
        'display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:10px;' +
        'background:#070202;border:1px solid ' + border + ';';
      const img = document.createElement('img');
      img.src = src;
      img.alt = cap;
      img.style.cssText =
        'display:block;width:100%;aspect-ratio:3/4;max-height:155px;' +
        'object-fit:cover;object-position:center top;border-radius:6px;filter:contrast(1.08);';
      const lb = document.createElement('span');
      lb.textContent = cap;
      lb.style.cssText = 'font-size:11px;font-weight:700;color:#fecaca;text-align:center;';
      card.append(img, lb);
      return card;
    };
    stage.append(
      mkPortrait('images/king.png', '⚖️ 재판장 염라대왕', '#dc2626'),
      mkPortrait('images/ghost_choihyosun.png', '👻 이중간첩 최효선', '#ec4899'),
      mkPortrait('images/ghost_sehee.png', '🕯️ 귀신 변호인 강세희', '#38bdf8')
    );

    const voiceBox = document.createElement('div');
    voiceBox.style.cssText =
      'padding:9px 12px;border-radius:8px;background:rgba(69,10,10,0.52);' +
      'border-left:3px solid #ef4444;color:#fee2e2;min-height:38px;';
    voiceBox.textContent = '염라대왕: "심문을 버티든가, 단두대 슬롯에 혈석을 걸든가. 둘 다 네 숨통을 죌 것이다."';

    const syncHud = () => {
      const lv = Math.min(CHOI_ITEMS.length - 1, getNum(ITEM_LV_KEY));
      hudLine.textContent =
        '혈석 ' + getNum(SHARDS, 300) +
        ' | 열받음 ' + rage + '%' +
        ' | 빚 ' + getNum(DEBT_KEY) + ' (' + getNum(DEBT_CNT_KEY) + '/5)' +
        ' | 최효선 장비: ' + CHOI_ITEMS[lv];
    };

    const dropAvici = (code, title, reason) => {
      if (quizTimer) clearInterval(quizTimer);
      recordEnd(code);
      ov.remove();
      say(title, reason);
    };

    // ① 공포 심문 구역
    const quizCard = document.createElement('div');
    quizCard.style.cssText =
      'display:flex;flex-direction:column;gap:8px;padding:11px;border-radius:10px;' +
      'border:1px solid #991b1b;background:rgba(24,6,8,0.92);';
    const quizHead = document.createElement('div');
    quizHead.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;';
    const quizTitle = document.createElement('span');
    quizTitle.style.cssText = 'font-weight:700;color:#fca5a5;';
    quizTitle.textContent = '🩸 공포 심문 (제한시간 6초)';
    const quizStartBtn = document.createElement('button');
    quizStartBtn.type = 'button';
    quizStartBtn.className = 'btn-hud';
    quizStartBtn.textContent = '심문 시작';
    quizStartBtn.style.cursor = 'pointer';
    quizHead.append(quizTitle, quizStartBtn);

    const quizBody = document.createElement('div');
    quizBody.style.cssText = 'display:flex;flex-direction:column;gap:6px;color:#fecaca;';
    quizBody.textContent = '심문 버튼을 누르면 6초 초침과 함께 붉은 추궁이 시작됩니다.';
    quizCard.append(quizHead, quizBody);

    quizStartBtn.onclick = () => {
      if (quizTimer) clearInterval(quizTimer);
      const item = HORROR_INTERROGATIONS[quizIdx % HORROR_INTERROGATIONS.length];
      quizIdx += 1;
      let left = 6.0;
      let settled = false;

      quizBody.replaceChildren();
      const qEl = document.createElement('div');
      qEl.style.cssText = 'font-weight:700;color:#fff1f2;';
      qEl.textContent = item.q;
      const bar = document.createElement('div');
      bar.style.cssText = 'height:5px;border-radius:4px;background:#ef4444;width:100%;transition:width 0.1s linear;';
      const ansRow = document.createElement('div');
      ansRow.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;';

      const settle = (ok, msg) => {
        if (settled) return;
settled = true;
clearInterval(quizTimer);
quizTimer = null;
if (ok) {
rage = Math.max(0, rage - 10);
setNum(SHARDS, getNum(SHARDS, 300) + 15);
voiceBox.textContent = msg + ' (열받음 -10% · 혈석 +15)';
} else {
rage = Math.min(100, rage + 18);
const nextLv = Math.min(CHOI_ITEMS.length - 1, getNum(ITEM_LV_KEY) + 1);
setNum(ITEM_LV_KEY, nextLv);
shakeElement(box, 9, 320);
voiceBox.textContent = msg + ' (열받음 +18% · 최효선 장비 강화)';
}
quizBody.textContent = ok ? '✅ 심문 통과 — 잠시 숨을 돌렸습니다.' : '❌ 심문 붕괴 — 붉은 인장이 한 칸 더 찍혔습니다.';
syncHud();
if (rage >= 100) {
dropAvici('e46', '🕳️ 무간지옥(아비지옥) 영구 귀속 엔딩', '심문 공포에 숨이 꺾이며 무간지옥 심연으로 끌려 내려갔습니다.');
}
};
const choices = Math.random() < 0.5 ? [[item.ok, true], [item.no, false]] : [[item.no, false], [item.ok, true]];
choices.forEach(([label, isOk]) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-action';
b.style.cursor = 'pointer';
b.textContent = label;
b.onclick = () => settle(isOk, isOk ? item.okMsg : item.noMsg);
ansRow.appendChild(b);
});
quizBody.append(qEl, bar, ansRow);
quizTimer = setInterval(() => {
left -= 0.1;
bar.style.width = Math.max(0, (left / 6) * 100) + '%';
if (left <= 0) {
settle(false, '염라대왕: "6초 침묵! 공포에 질려 혀가 굳었구나."');
}
}, 100);
};
// ② 단 하나의 대형 스펙터클 카지노: 무간지옥 777 단두대 슬롯
const slotCard = document.createElement('div');
slotCard.style.cssText =
'display:flex;flex-direction:column;gap:9px;padding:12px;border-radius:10px;' +
'border:1px solid #f43f5e;background:radial-gradient(circle at top,#3b0714,#0d0306 75%);';
const slotHead = document.createElement('div');
slotHead.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';
const slotTitle = document.createElement('span');
slotTitle.style.cssText = 'font-weight:700;color:#fecdd3;';
slotTitle.textContent = '🎰 무간지옥 777 단두대 슬롯';
const feverBadge = document.createElement('span');
feverBadge.style.cssText = 'font-size:12px;font-weight:700;color:#fde047;';
slotHead.append(slotTitle, feverBadge);
const reelFrame = document.createElement('div');
reelFrame.style.cssText =
'display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:10px;border-radius:10px;' +
'background:#050102;border:2px solid #7f1d1d;';
const reels = [0, 1, 2].map(() => {
const cell = document.createElement('div');
cell.style.cssText =
'height:82px;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:900;' +
'border-radius:8px;background:linear-gradient(180deg,#1a0608 0%,#090203 50%,#1a0608 100%);' +
'border:1px solid #ef4444;color:#fde047;text-shadow:0 0 18px rgba(239,68,68,0.85);';
cell.textContent = '7';
reelFrame.appendChild(cell);
return cell;
});
const slotMsg = document.createElement('div');
slotMsg.style.cssText = 'font-size:12.5px;color:#fde68a;font-weight:700;min-height:20px;text-align:center;';
slotMsg.textContent = '7 · 7 · 7이 멈추면 원금 5배 환급 — 단, 마지막 0.1초를 조심하십시오.';
const stakeRow = document.createElement('div');
stakeRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';
const syncStakeBtns = () => {
stakeRow.querySelectorAll('button[data-stake]').forEach((b) => {
const on = String(selectedStake) === b.dataset.stake;
b.style.outline = on ? '2px solid #fde047' : 'none';
b.style.opacity = on ? '1' : '0.68';
});
feverBadge.textContent = '역전 피버 ' + getNum(FEVER_KEY) + '/3';
};
[[10, '판돈 10'], [30, '판돈 30'], [50, '판돈 50'], ['all', '🔥 올인']].forEach(([val, lb]) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-hud';
b.dataset.stake = String(val);
b.textContent = lb;
b.style.cursor = 'pointer';
b.onclick = () => {
selectedStake = val;
syncStakeBtns();
};
stakeRow.appendChild(b);
});
const spinBtn = document.createElement('button');
spinBtn.type = 'button';
spinBtn.className = 'btn-action btn-danger';
spinBtn.style.cssText = 'font-size:14px;font-weight:800;padding:10px;cursor:pointer;';
spinBtn.textContent = '⚡ 단두대 레버 당기기';
const trapRow = document.createElement('div');
trapRow.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;';
const loanBtn = document.createElement('button');
loanBtn.type = 'button';
loanBtn.className = 'btn-hud';
loanBtn.style.cursor = 'pointer';
loanBtn.textContent = '💸 최효선 고리 대출 +50';
loanBtn.onclick = () => {
const cnt = setNum(DEBT_CNT_KEY, getNum(DEBT_CNT_KEY) + 1);
const debt = setNum(DEBT_KEY, Math.round((getNum(DEBT_KEY) + 50) * 1.35));
setNum(SHARDS, getNum(SHARDS, 300) + 50);
rage = Math.min(100, rage + 6);
voiceBox.textContent = '최효선: "혈석 50개 드렸어요. 복리 빚은 ' + debt + '입니다, 도망 못 가세요."';
syncHud();
if (cnt >= 5) {
dropAvici('e46', '🕳️ 무간지옥(아비지옥) 영구 귀속 엔딩', '고리 대출 5회 누적으로 족쇄가 잠겨 무간지옥 장부를 영원히 갚게 됐습니다.');
}
};
const seduceBtn = document.createElement('button');
seduceBtn.type = 'button';
seduceBtn.className = 'btn-hud';
seduceBtn.style.cssText = 'cursor:pointer;border-color:#f472b6;';
seduceBtn.textContent = '💋 최효선 미인계 (' + getNum(SEDUCE_CNT_KEY) + '/3)';
seduceBtn.onclick = () => {
const sc = setNum(SEDUCE_CNT_KEY, getNum(SEDUCE_CNT_KEY) + 1);
setNum(SHARDS, getNum(SHARDS, 300) - 20);
setNum(DOSE_KEY, getNum(DOSE_KEY) + 1);
rage = Math.min(100, rage + 8);
seduceBtn.textContent = '💋 최효선 미인계 (' + sc + '/3)';
voiceBox.textContent = '최효선 (귓속말): "한 번만 더 제 편 드시면 판돈 대신 당신 이름을 명부에 묶을게요."';
syncHud();
if (sc >= 3) {
setNum(SEDUCE_CNT_KEY, 0);
dropAvici('e47', '💋 무간지옥 연회실 영구 포로 엔딩', '미인계에 세 번 모두 넘어가 끝나지 않는 무간지옥 술시중을 들게 됐습니다.');
}
};
trapRow.append(loanBtn, seduceBtn);
spinBtn.onclick = () => {
if (spinning) return;
const cur = getNum(SHARDS, 300);
const stake = selectedStake === 'all' ? cur : (Number(selectedStake) || 30);
if (cur <= 0 || cur < stake) {
slotMsg.textContent = '⚠️ 혈석이 부족합니다. [💸 최효선 고리 대출 +50]을 눌러야 레버가 풀립니다.';
shakeElement(reelFrame, 6, 200);
return;
}
spinning = true;
reelFrame.style.borderColor = '#ef4444';
slotMsg.textContent = '심장 박동 상승… 1번 릴 감속 중…';
voiceBox.textContent = '최효선: "숨 참으세요. 이번엔 진짜 777 각인데요?"';
const timers = [0, 1, 2].map((i) =>
setInterval(() => {
reels[i].textContent = REEL_SYMBOLS[Math.floor(Math.random() * REEL_SYMBOLS.length)];
}, 55)
);
setTimeout(() => {
clearInterval(timers[0]);
reels[0].textContent = '7';
slotMsg.textContent = '첫 번째 [ 7 ] 정지!! 2번 릴 조준 중…';
shakeElement(reelFrame, 5, 160);
}, 950);
setTimeout(() => {
clearInterval(timers[1]);
reels[1].textContent = '7';
reelFrame.style.borderColor = '#fde047';
slotMsg.textContent = '🔥 [ 7 | 7 | ? ] 잭팟 직전!! 정적…';
voiceBox.textContent = '강세희: "축하드려요! 지금 환전 도장만 찍으시면 돼요."';
shakeElement(box, 8, 550);
}, 1750);
setTimeout(() => {
clearInterval(timers[2]);
reels[2].textContent = '7';
slotMsg.textContent = '⚡ [ 7 | 7 | 7 ] 멈췄다!! 5배 환급…';
}, 2450);
setTimeout(() => {
spinning = false;
reels[2].textContent = '🩸';
reelFrame.style.borderColor = '#7f1d1d';
shakeElement(box, 12, 360);
setNum(SHARDS, getNum(SHARDS, 300) - stake);
const losses = setNum(LOSS_CNT_KEY, getNum(LOSS_CNT_KEY) + 1);
const nextLv = Math.min(CHOI_ITEMS.length - 1, Math.floor(losses / 2));
setNum(ITEM_LV_KEY, nextLv);
const itemName = CHOI_ITEMS[nextLv];
rage = Math.min(100, rage + 11);
const nextFever = getNum(FEVER_KEY) + 1;
if (nextFever >= 3) {
setNum(FEVER_KEY, 0);
slotMsg.textContent = '📜 [약관 432조] 피버 3/3 환급 불가 판정! 0/3 리셋 (-' + stake + ' 혈석)';
voiceBox.textContent = '강세희: "깨알 글씨 432조를 놓치셨네요. 피버는 다시 0입니다."';
} else {
setNum(FEVER_KEY, nextFever);
slotMsg.textContent = '🩸 마지막 0.1초 틱 밀림! [ 7 | 7 | 🩸 ] (-' + stake + ' 혈석)';
voiceBox.textContent = '최효선: "손톱이 살짝 스쳤네~ [' + itemName + '] 강화 고마워요."';
}
syncStakeBtns();
syncHud();
if (rage >= 100 || losses >= 9) {
dropAvici(
'e46',
'🕳️ 무간지옥(아비지옥) 영구 귀속 엔딩',
'단두대 슬롯의 0.1초 니미스에 끝내 이성이 끊겨 무간지옥 장부에 영구 귀속됐습니다.'
);
}
}, 2700);
};
slotCard.append(slotHead, reelFrame, slotMsg, stakeRow, spinBtn, trapRow);
box.append(topBar, stage, voiceBox, quizCard, slotCard);
ov.appendChild(box);
document.body.appendChild(ov);
syncStakeBtns();
syncHud();
}
function mount() {
const dock = document.getElementById('action-dock') || document.body;
let btn = document.getElementById('btn-yama-room');
if (!btn) {
btn = document.createElement('button');
btn.id = 'btn-yama-room';
btn.type = 'button';
btn.className = 'btn-action btn-danger';
dock.appendChild(btn);
}
btn.textContent = '⚖️ 염라대왕 심판방';
btn.onclick = openGate;
}
window.openYamaGate = openGate;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
window.__pickArenaEnemy = window.__pickArenaEnemy || 'random';
window.__mountEnemyPicker = () => {
const enter = [...document.querySelectorAll('button')].find((b) =>
(b.textContent || '').replace(/\s+/g, '').includes('결투장입장')
);
if (!enter || !enter.parentNode || enter.parentNode.querySelector('[data-enemy-picker]')) return;
const wrap = document.createElement('div');
wrap.dataset.enemyPicker = '1';
wrap.style.cssText =
'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0;padding:8px;' +
'border-radius:8px;border:1px solid #f472b6;background:rgba(80,7,36,0.45);';
const lb = document.createElement('span');
lb.textContent = '1vs1 상대:';
lb.style.cssText = 'font-size:12px;font-weight:700;color:#fbcfe8;';
wrap.appendChild(lb);
const opts = [['random', '🎲 랜덤'], ['nurse', '최효선'], ['sehee', '강세희'], ['jinwoo', '서진우']];
const sync = () => {
wrap.querySelectorAll('button').forEach((b) => {
const on = b.dataset.eid === window.__pickArenaEnemy;
b.style.outline = on ? '2px solid #fde047' : 'none';
b.style.opacity = on ? '1' : '0.7';
});
};
opts.forEach(([id, tx]) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-hud';
b.dataset.eid = id;
b.textContent = tx;
b.onclick = (e) => {
e.preventDefault();
e.stopPropagation();
window.__pickArenaEnemy = id;
sync();
};
wrap.appendChild(b);
});
sync();
enter.parentNode.insertBefore(wrap, enter);
};
setInterval(window.__mountEnemyPicker, 250);
})();