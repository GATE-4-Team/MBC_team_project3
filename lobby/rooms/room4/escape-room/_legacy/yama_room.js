(() => {
  'use strict';

  const ENDS = 'siren432_archive_40';
  const SHARDS = 'siren432_blood_shards';
  const DEBT_KEY = 'siren432_choi_debt';
  const DEBT_CNT_KEY = 'siren432_choi_debt_cnt';
  const STAGE_KEY = 'siren432_escape_stage';
  const LOSS_CNT_KEY = 'siren432_rigged_losses';

  const ESCAPE_STAGES = [
    {
      step: 1,
      room: '1단계 · 731호 병실 문턱',
      goal: '잠긴 병실 문에서 붉은 덧칠을 남긴 인물을 찾아 첫 번째 열쇠를 얻으세요.',
      hint: '힌트: 1930년에 사망했지만 1945년 당직표에 서명한 간호사입니다.',
      q: '731호 문 손잡이에 붉은 볼펜으로 안내문을 덧칠해 탈출을 막은 인물은?',
      ok: '이중간첩 간호사 최효선',
      no: '복도 끝 야간 수위',
      reward: '🔑 열쇠 1/4 획득: 302호 소각로 배관 열쇠',
      okMsg: '철컥! 731호 문턱 자물쇠가 풀렸습니다. 다음 구역으로 이동합니다.',
      noMsg: '최효선: "틀리셨어요. 힌트 버튼을 눌러 차트를 다시 보세요."'
    },
    {
      step: 2,
      room: '2단계 · 302호 소각로 배관',
      goal: '배관 속에 숨겨진 항소 포기 각서 뭉치에서 공범을 가려내세요.',
      hint: '힌트: 법정에서 다정한 변호인인 척 항소 포기를 권하던 인물입니다.',
      q: '피해자들의 항소 포기 각서를 몰래 모아 최효선과 실적을 나눈 공범은?',
      ok: '귀신 변호인 강세희',
      no: '옥좌 뒤 향로 지킴이',
      reward: '🔑 열쇠 2/4 획득: 1945년 군자금 금고 열쇠',
      okMsg: '철컥! 배관 안쪽 비밀 문이 열리며 금고가 드러났습니다.',
      noMsg: '강세희: "저를 믿으시다니 고맙지만, 문은 안 열리네요."'
    },
    {
      step: 3,
      room: '3단계 · 1945년 군자금 금고',
      goal: '금고 안 삯바느질 장부의 진짜 용도를 맞혀 법정 통행증을 꺼내세요.',
      hint: '힌트: 강세희 어머니가 광복 전날까지 만주로 보내던 자금입니다.',
      q: '피 묻은 삯바느질 장부에 기록된 자금의 원래 정체는?',
      ok: '만주 독립군 군자금',
      no: '731호 야식 외상 장부',
      reward: '🔑 열쇠 3/4 획득: 염라대왕 법정 대질 통행증',
      okMsg: '철컥! 금고에서 붉은 인장이 찍힌 원본 장부를 꺼냈습니다.',
      noMsg: '최효선: "피 묻은 장부를 외상값으로 보시면 금고가 다시 잠겨요."'
    },
    {
      step: 4,
      room: '4단계 · 염라대왕 최종 대질',
      goal: '마지막 추리를 통과하면 이중 장부가 불타고 이승 탈출 문이 열립니다.',
      hint: '힌트: 이승 간호사와 저승 기록 담당을 동시에 맡은 직책입니다.',
      q: '1930년 사망자인 최효선이 1945년 연쇄 실종 차트에 서명할 수 있었던 직책은?',
      ok: '저승 명부 파견 서기 겸직',
      no: '병원 인력난 야간 대타',
      reward: '🔑 열쇠 4/4 획득: 이승 귀환 문 개방',
      okMsg: '염라대왕: "네 단계 추리를 모두 풀었구나! 이중 장부를 소각하고 문을 열어 주마."',
      noMsg: '최효선: "마지막 문턱이에요. 힌트를 보고 다시 찍어 보세요."'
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

  function openGate() {
    const bd = document.getElementById('modal-backdrop');
    const ti = document.getElementById('modal-title');
    const bo = document.getElementById('modal-content');
    if (!bd || !ti || !bo) return;

    const doneCount = Math.min(ESCAPE_STAGES.length, getNum(STAGE_KEY, 0));
    const card = document.createElement('div');
    card.className = 'panel-card';
    card.style.cssText = 'display:flex;flex-direction:column;gap:8px;border-color:#f59e0b;';

    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent =
      '현재 진행도: ' + doneCount + '/4 단계 완료. 한 방씩 추리 문제를 풀며 열쇠 4개를 모으면 탈출합니다.';

    const enterBtn = document.createElement('button');
    enterBtn.type = 'button';
    enterBtn.className = 'btn-primary';
    enterBtn.textContent =
      doneCount >= ESCAPE_STAGES.length
        ? '🚪 1단계부터 다시 도전하기'
        : '🚪 ' + (doneCount + 1) + '단계 방탈출 이어하기';
    enterBtn.onclick = () => {
      if (doneCount >= ESCAPE_STAGES.length) setNum(STAGE_KEY, 0);
      bd.classList.remove('open');
      bd.classList.add('hidden');
      openEscapeBoard();
    };

    card.append(p, enterBtn);
    ti.textContent = '⚖️ 염라대왕의 4단계 방탈출';
    bo.replaceChildren(card);
    bd.classList.remove('hidden');
    bd.classList.add('open');
  }

  function openEscapeBoard() {
    document.getElementById('yama-ov')?.remove();

    let stageIdx = Math.min(ESCAPE_STAGES.length - 1, getNum(STAGE_KEY, 0));
    let spinning = false;

    const ov = document.createElement('div');
    ov.id = 'yama-ov';
    ov.style.cssText =
      'position:fixed;inset:0;z-index:20000;display:flex;justify-content:center;align-items:flex-start;' +
      'padding:18px 12px;overflow-y:auto;background:radial-gradient(circle at top,#3b0a0a,#090203 72%);';

    const box = document.createElement('div');
    box.style.cssText =
      'width:100%;max-width:740px;display:flex;flex-direction:column;gap:12px;padding:16px;' +
      'border-radius:14px;border:1px solid #f59e0b;background:#140607;color:#fef2f2;font-size:13px;line-height:1.5;';

    const topBar = document.createElement('div');
    topBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';
    const titleEl = document.createElement('strong');
    titleEl.style.color = '#fde047';
    titleEl.textContent = '⚖️ 염라대왕의 4단계 방탈출';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-hud';
    closeBtn.textContent = '닫기';
    closeBtn.onclick = () => ov.remove();
    topBar.append(titleEl, closeBtn);

    const progressRow = document.createElement('div');
    progressRow.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;';

    const stage = document.createElement('div');
    stage.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:10px;';
    const mkPortrait = (src, cap, border) => {
      const card = document.createElement('div');
      card.style.cssText =
        'display:flex;flex-direction:column;gap:4px;padding:5px;border-radius:8px;' +
        'background:#070202;border:1px solid ' + border + ';';
      const img = document.createElement('img');
      img.src = src;
      img.alt = cap;
      img.style.cssText =
        'display:block;width:100%;aspect-ratio:3/4;max-height:135px;' +
        'object-fit:cover;object-position:center top;border-radius:6px;';
      const lb = document.createElement('span');
      lb.textContent = cap;
      lb.style.cssText = 'font-size:11px;font-weight:700;color:#fecaca;text-align:center;';
      card.append(img, lb);
      return card;
    };
    stage.append(
      mkPortrait('images/king.png', '⚖️ 염라대왕', '#dc2626'),
      mkPortrait('images/ghost_choihyosun.png', '👻 최효선', '#ec4899'),
      mkPortrait('images/ghost_sehee.png', '🕯️ 강세희', '#38bdf8')
    );

    const puzzleCard = document.createElement('div');
    puzzleCard.style.cssText =
      'display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:10px;' +
      'border:1px solid #dc2626;background:rgba(28,8,10,0.94);';

    const feedback = document.createElement('div');
    feedback.style.cssText =
      'padding:8px 10px;border-radius:8px;background:rgba(69,10,10,0.45);' +
      'border-left:3px solid #f59e0b;color:#fde68a;min-height:22px;';
    feedback.textContent = '현재 단계의 문제를 풀면 다음 방이 열립니다.';

    // 선택형 함정: 단두대 슬롯 (기본 접힘)
    const trapToggle = document.createElement('button');
    trapToggle.type = 'button';
    trapToggle.className = 'btn-hud';
    trapToggle.textContent = '🎰 단두대 슬롯 열기 (선택 함정 · 혈석 30)';

    const trapBox = document.createElement('div');
    trapBox.style.cssText =
      'display:none;flex-direction:column;gap:8px;padding:10px;border-radius:10px;' +
      'border:1px solid #f43f5e;background:#100306;';
    const reelRow = document.createElement('div');
    reelRow.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;';
    const reels = [0, 1, 2].map(() => {
      const c = document.createElement('div');
      c.style.cssText =
        'height:60px;display:flex;align-items:center;justify-content:center;font-size:30px;' +
        'border-radius:8px;background:#050102;border:1px solid #ef4444;color:#fde047;';
      c.textContent = '7';
      reelRow.appendChild(c);
      return c;
    });
    const spinBtn = document.createElement('button');
    spinBtn.type = 'button';
    spinBtn.className = 'btn-action btn-danger';
    spinBtn.textContent = '⚡ 레버 당기기 (혈석 30)';
    spinBtn.onclick = () => {
      if (spinning) return;
      const cur = getNum(SHARDS, 300);
      if (cur < 30) {
        feedback.textContent = '혈석이 30개 미만입니다. 본편 추리 단계를 풀면 혈석을 얻습니다.';
        return;
      }
      spinning = true;
      const timers = [0, 1, 2].map((i) =>
        setInterval(() => {
          reels[i].textContent = REEL_SYMBOLS[Math.floor(Math.random() * REEL_SYMBOLS.length)];
        }, 60)
      );
      setTimeout(() => {
        clearInterval(timers[0]);
        reels[0].textContent = '7';
      }, 650);
      setTimeout(() => {
        clearInterval(timers[1]);
        reels[1].textContent = '7';
      }, 1250);
      setTimeout(() => {
        clearInterval(timers[2]);
        reels[2].textContent = '🩸';
        spinning = false;
        setNum(SHARDS, getNum(SHARDS, 300) - 30);
        const losses = setNum(LOSS_CNT_KEY, getNum(LOSS_CNT_KEY) + 1);
        feedback.textContent =
          '마지막 0.1초에 최효선 손톱이 스쳐 🩸로 밀렸습니다! (-30 혈석 · 함정 패배 ' + losses + '/9)';
        if (losses >= 9) {
          recordEnd('e46');
          ov.remove();
          say('🕳️ 무간지옥(아비지옥) 엔딩', '선택 함정 슬롯에 9번이나 말려 무간지옥 장부에 묶였습니다.');
        }
      }, 1900);
    };
    trapBox.append(reelRow, spinBtn);
    trapToggle.onclick = () => {
      const open = trapBox.style.display === 'flex';
      trapBox.style.display = open ? 'none' : 'flex';
      trapToggle.textContent = open
        ? '🎰 단두대 슬롯 열기 (선택 함정 · 혈석 30)'
        : '🎰 단두대 슬롯 접기';
    };

    const renderProgress = (clearedCount) => {
      progressRow.replaceChildren();
      ESCAPE_STAGES.forEach((st, idx) => {
        const pill = document.createElement('div');
        const cleared = idx < clearedCount;
        const active = idx === stageIdx && clearedCount < ESCAPE_STAGES.length;
pill.style.cssText =
'padding:6px;border-radius:7px;text-align:center;font-size:11.5px;font-weight:700;' +
'border:1px solid ' + (cleared ? '#22c55e' : (active ? '#fde047' : '#57534e')) + ';' +
'background:' + (cleared ? 'rgba(20,83,45,0.55)' : (active ? 'rgba(113,63,18,0.55)' : '#0c0505')) + ';';
pill.textContent = (cleared ? '✅ ' : (active ? '🔓 ' : '🔒 ')) + st.step + '단계';
progressRow.appendChild(pill);
});
};
const renderStage = () => {
const clearedCount = getNum(STAGE_KEY, 0);
renderProgress(clearedCount);
puzzleCard.replaceChildren();
if (clearedCount >= ESCAPE_STAGES.length) {
const h = document.createElement('div');
h.style.cssText = 'font-size:15px;font-weight:800;color:#86efac;';
h.textContent = '🎉 4단계 방탈출 전원 클리어! 이승 귀환 문이 열렸습니다.';
const sub = document.createElement('p');
sub.style.margin = '0';
sub.textContent = '히든 엔딩 #48 해금 · 혈석 +250 지급 · 최효선 고리 빚이 0으로 소각됐습니다.';
const replay = document.createElement('button');
replay.type = 'button';
replay.className = 'btn-primary';
replay.textContent = '🔄 1단계부터 다시 풀기';
replay.onclick = () => {
setNum(STAGE_KEY, 0);
stageIdx = 0;
feedback.textContent = '1단계부터 다시 시작합니다.';
renderStage();
};
puzzleCard.append(h, sub, replay);
return;
}
const cur = ESCAPE_STAGES[stageIdx];
const head = document.createElement('div');
head.style.cssText = 'font-size:15px;font-weight:800;color:#fde047;';
head.textContent = cur.room;
const goal = document.createElement('div');
goal.style.cssText = 'font-size:12px;color:#fecaca;';
goal.textContent = '목표: ' + cur.goal;
const q = document.createElement('p');
q.style.cssText = 'margin:2px 0;font-weight:700;color:#fff7ed;';
q.textContent = cur.q;
const hintBox = document.createElement('div');
hintBox.style.cssText = 'display:none;font-size:12px;color:#93c5fd;';
hintBox.textContent = cur.hint;
const hintBtn = document.createElement('button');
hintBtn.type = 'button';
hintBtn.className = 'btn-hud';
hintBtn.style.alignSelf = 'flex-start';
hintBtn.textContent = '💡 힌트 보기';
hintBtn.onclick = () => {
hintBox.style.display = hintBox.style.display === 'none' ? 'block' : 'none';
};
const ansRow = document.createElement('div');
ansRow.style.cssText = 'display:grid;grid-template-columns:1fr;gap:7px;';
const choices = Math.random() < 0.5
? [[cur.ok, true], [cur.no, false]]
: [[cur.no, false], [cur.ok, true]];
choices.forEach(([label, isOk]) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-action';
b.style.textAlign = 'left';
b.textContent = label;
b.onclick = () => {
if (!isOk) {
feedback.textContent = '❌ ' + cur.noMsg;
return;
}
const nextDone = cur.step;
setNum(STAGE_KEY, nextDone);
setNum(SHARDS, getNum(SHARDS, 300) + 40);
feedback.textContent = cur.reward + ' — ' + cur.okMsg;
if (nextDone >= ESCAPE_STAGES.length) {
recordEnd('e48');
setNum(SHARDS, getNum(SHARDS, 300) + 250);
setNum(DEBT_KEY, 0);
setNum(DEBT_CNT_KEY, 0);
say(
'⚖️ [히든 엔딩 #48] 4단계 방탈출 완전 클리어',
'최효선·강세희의 이중 장부를 모두 밝혀내고 혈석 +250과 함께 이승으로 빠져나왔습니다.'
);
} else {
stageIdx = nextDone;
}
renderStage();
};
ansRow.appendChild(b);
});
puzzleCard.append(head, goal, q, hintBtn, hintBox, ansRow);
};
box.append(topBar, progressRow, stage, puzzleCard, feedback, trapToggle, trapBox);
ov.appendChild(box);
document.body.appendChild(ov);
renderStage();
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
btn.textContent = '⚖️ 4단계 방탈출 심판방';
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
(() => {
  'use strict';

  const STAGE_KEY = 'siren432_escape_stage';
  const ROOM_META = [
    {
      label: '1단계 · 731호 병실 문턱',
      mission: '목표: 붉은 볼펜 덧칠의 주인 찾기',
      bg: 'radial-gradient(circle at top, #271014 0%, #090304 75%)',
      btnText: '🚪 [1단계] 731호 문턱 입장'
    },
    {
      label: '2단계 · 302호 소각로 배관',
      mission: '목표: 항소 포기 각서 공범 색출',
      bg: 'radial-gradient(circle at top, #2e1509 0%, #0a0402 75%)',
      btnText: '🚪 [2단계] 소각로 배관 입장'
    },
    {
      label: '3단계 · 1945년 군자금 금고',
      mission: '목표: 피 묻은 삯바느질 장부 해독',
      bg: 'radial-gradient(circle at top, #1f1b0a 0%, #080702 75%)',
      btnText: '🚪 [3단계] 군자금 금고 입장'
    },
    {
      label: '4단계 · 염라대왕 최종 대질',
      mission: '목표: 이중간첩 직책 폭로 후 탈출',
      bg: 'radial-gradient(circle at top, #3b0a0a 0%, #070102 75%)',
      btnText: '🚪 [4단계] 염라대왕 법정 입장'
    },
    {
      label: '탈출 완료 · 이승 귀환 문 개방',
      mission: '열쇠 4/4 수집 완료 (자유 탐색 가능)',
      bg: 'radial-gradient(circle at top, #0c2618 0%, #040b07 75%)',
      btnText: '✅ [클리어] 4단계 방탈출 다시 보기'
    }
  ];

  function readStage() {
    const n = Number(localStorage.getItem(STAGE_KEY) || '0');
    return Math.max(0, Math.min(4, Number.isFinite(n) ? Math.floor(n) : 0));
  }

  let lastRendered = -1;

  function syncEscapeHud() {
    const cur = readStage();
    const meta = ROOM_META[cur];

    const hud = document.getElementById('escape-stage-hud');
    if (hud && lastRendered !== cur) {
      lastRendered = cur;
      hud.replaceChildren();

      const left = document.createElement('div');
      left.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;';

      const badge = document.createElement('strong');
      badge.style.color = cur >= 4 ? '#86efac' : '#fde047';
      badge.textContent = meta.label;

      const keys = document.createElement('span');
      keys.style.color = '#fed7aa';
      keys.textContent = '열쇠 ' + cur + '/4';

      const mission = document.createElement('span');
      mission.style.color = '#d6d3d1';
      mission.textContent = '· ' + meta.mission;

      left.append(badge, keys, mission);

      const right = document.createElement('div');
      right.style.cssText = 'display:flex;align-items:center;gap:6px;';

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'btn-hud';
      goBtn.style.cursor = 'pointer';
      goBtn.textContent = cur >= 4 ? '다시 보기' : '현재 방 열기';
      goBtn.onclick = () => {
        if (typeof window.openYamaGate === 'function') window.openYamaGate();
      };

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn-hud';
      resetBtn.style.cursor = 'pointer';
      resetBtn.textContent = '처음부터';
      resetBtn.onclick = () => {
        localStorage.setItem(STAGE_KEY, '0');
        lastRendered = -1;
        syncEscapeHud();
      };

      right.append(goBtn, resetBtn);
      hud.append(left, right);
      document.body.style.background = meta.bg;
    }

    const yamaBtn = document.getElementById('btn-yama-room');
    if (yamaBtn && yamaBtn.textContent !== meta.btnText) {
      yamaBtn.textContent = meta.btnText;
      yamaBtn.style.outline = cur < 4 ? '2px solid #fde047' : '1px solid #22c55e';
    }
  }

  setInterval(syncEscapeHud, 250);
  syncEscapeHud();
})();
(() => {
  (() => {
  'use strict';

  const STAGE_KEY = 'siren432_escape_stage';
  const ENDS_KEY = 'siren432_archive_40';
  const ABYSS_ENDS = ['e44', 'e45', 'e46', 'e47'];

  const MOVE_SCENES = {
    1: {
      from: '731호 병실 문턱',
      to: '302호 소각로 배관',
      portrait: 'images/ghost_sehee.png',
      line: '철문이 삐걱거리며 열렸다. 젖은 구두 자국을 따라 지하 배관 통로로 내려간다.'
    },
    2: {
      from: '302호 소각로 배관',
      to: '1945년 군자금 금고',
      portrait: 'images/ghost_choihyosun.png',
      line: '재가 날리는 철제 사다리를 기어오르자 붉은 봉인이 붙은 금고 문이 드러난다.'
    },
    3: {
      from: '1945년 군자금 금고',
      to: '염라대왕 최종 법정',
      portrait: 'images/king.png',
      line: '피 묻은 삯바느질 장부를 품에 안고 붉은 등불이 늘어선 계단을 오른다.'
    },
    4: {
      from: '염라대왕 최종 법정',
      to: '이승 귀환 출구',
      portrait: 'images/king.png',
      line: '이중 장부가 재로 흩어졌다. 새벽 안개가 스미는 출구 문 너머로 발을 내딛는다.'
    }
  };

  function playDoorCreakSfx() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const lockOsc = ctx.createOscillator();
      const lockGain = ctx.createGain();
      lockOsc.type = 'triangle';
      lockOsc.frequency.setValueAtTime(220, now);
      lockOsc.frequency.exponentialRampToValueAtTime(92, now + 0.14);
      lockGain.gain.setValueAtTime(0.14, now);
      lockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      lockOsc.connect(lockGain).connect(ctx.destination);
      lockOsc.start(now);
      lockOsc.stop(now + 0.17);

      const creakOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const creakGain = ctx.createGain();
      creakOsc.type = 'sawtooth';
      creakOsc.frequency.setValueAtTime(145, now + 0.16);
      creakOsc.frequency.linearRampToValueAtTime(198, now + 0.55);
      creakOsc.frequency.linearRampToValueAtTime(118, now + 0.98);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(432, now + 0.16);
      filter.Q.setValueAtTime(5.5, now + 0.16);
      creakGain.gain.setValueAtTime(0.001, now + 0.16);
      creakGain.gain.linearRampToValueAtTime(0.06, now + 0.34);
      creakGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      creakOsc.connect(filter).connect(creakGain).connect(ctx.destination);
      creakOsc.start(now + 0.16);
      creakOsc.stop(now + 1.02);

      setTimeout(() => ctx.close().catch(() => {}), 1250);
    } catch {}
  }

  function showRoomTransition(nextStage) {
    const scene = MOVE_SCENES[nextStage];
    if (!scene) return;
    document.getElementById('room-move-ov')?.remove();
    playDoorCreakSfx();

    const ov = document.createElement('div');
    ov.id = 'room-move-ov';
    ov.style.cssText =
      'position:fixed;inset:0;z-index:25000;display:flex;flex-direction:column;' +
      'align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;' +
      'background:#050102;color:#fef2f2;opacity:0;transition:opacity 0.35s ease;pointer-events:none;';

    const portrait = document.createElement('img');
    portrait.src = scene.portrait;
    portrait.alt = scene.to;
    portrait.style.cssText =
      'width:126px;aspect-ratio:3/4;object-fit:cover;object-position:center top;' +
      'border-radius:10px;border:1px solid #f59e0b;box-shadow:0 0 28px rgba(220,38,38,0.45);' +
      'filter:contrast(1.12) brightness(0.88);';

    const route = document.createElement('div');
    route.style.cssText = 'font-size:13px;font-weight:700;letter-spacing:0.08em;color:#fde047;';
    route.textContent = scene.from + '  ━━▶  ' + scene.to;

    const barWrap = document.createElement('div');
    barWrap.style.cssText =
      'width:min(360px,82vw);height:4px;border-radius:4px;overflow:hidden;background:#292524;';
    const barFill = document.createElement('div');
    barFill.style.cssText =
      'width:0%;height:100%;background:linear-gradient(90deg,#dc2626,#fde047);transition:width 1.15s linear;';
    barWrap.appendChild(barFill);

    const desc = document.createElement('div');
    desc.style.cssText = 'max-width:460px;font-size:13.5px;color:#fecaca;line-height:1.5;';
    desc.textContent = scene.line;

    ov.append(portrait, route, barWrap, desc);
    document.body.appendChild(ov);

    requestAnimationFrame(() => {
      ov.style.opacity = '1';
      barFill.style.width = '100%';
    });

    setTimeout(() => {
      ov.style.opacity = '0';
      setTimeout(() => ov.remove(), 350);
    }, 1350);
  }

  function showChoiDreamHook() {
    if (document.getElementById('choi-dream-ov')) return;

    const ov = document.createElement('div');
    ov.id = 'choi-dream-ov';
    ov.style.cssText =
      'position:fixed;inset:0;z-index:26000;display:flex;align-items:center;justify-content:center;' +
      'padding:20px;overflow:hidden;background:rgba(4,1,2,0.96);color:#fef2f2;';

    const silhouette = document.createElement('img');
    silhouette.src = 'images/ghost_choihyosun.png';
    silhouette.alt = '최효선 실루엣';
    silhouette.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center;' +
      'opacity:0.16;filter:grayscale(1) contrast(1.45) blur(1.2px);pointer-events:none;';

    const card = document.createElement('div');
    card.style.cssText =
      'position:relative;z-index:2;width:100%;max-width:460px;display:flex;flex-direction:column;' +
      'gap:12px;padding:22px;border-radius:12px;border:1px solid #f472b6;' +
      'background:rgba(18,5,8,0.86);backdrop-filter:blur(3px);text-align:center;';

    const tag = document.createElement('div');
    tag.style.cssText = 'font-size:11.5px;font-weight:700;letter-spacing:0.12em;color:#f472b6;';
    tag.textContent = '04:32 · 731호 당직실';

    const line = document.createElement('p');
    line.style.cssText = 'margin:0;font-size:14px;line-height:1.65;color:#fde2e4;';
    line.textContent =
      '식은땀에 젖어 눈을 뜬 최효선이 텅 빈 손바닥을 내려다본다. ' +
      '베개 밑에는 붉은 볼펜 자국만 선명한 4단계 명부가 접혀 있었다. ' +
      '"…방금 그 재판, 내가 꾼 꿈이었나?"';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-hud';
    closeBtn.style.alignSelf = 'center';
    closeBtn.textContent = '눈을 감는다';
    closeBtn.onclick = () => ov.remove();

    card.append(tag, line, closeBtn);
    ov.append(silhouette, card);
    document.body.appendChild(ov);
  }

  const readStage = () => Math.max(0, Math.min(4, Number(localStorage.getItem(STAGE_KEY) || '0')));
  const readEnds = () => {
    try {
      const a = JSON.parse(localStorage.getItem(ENDS_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch {
      return [];
    }
  };

  let prevStage = readStage();
  let prevAbyssCount = readEnds().filter((id) => ABYSS_ENDS.includes(id)).length;
  let lastSpeakerText = '';

  setInterval(() => {
    const curStage = readStage();
    if (curStage > prevStage) {
      prevStage = curStage;
      showRoomTransition(curStage);
    } else if (curStage < prevStage) {
      prevStage = curStage;
    }

    const curAbyssCount = readEnds().filter((id) => ABYSS_ENDS.includes(id)).length;
    const spText = (document.getElementById('vn-speaker')?.textContent || '').trim();
    const hitNewAbyss = curAbyssCount > prevAbyssCount;
    const hitAbyssBanner =
      spText !== lastSpeakerText && /무간지옥|지옥불 추락|배신 엔딩/.test(spText);

    prevAbyssCount = curAbyssCount;
    lastSpeakerText = spText;

    if (hitNewAbyss || hitAbyssBanner) {
      setTimeout(showChoiDreamHook, 1100);
    }
  }, 180);
})();
})();
