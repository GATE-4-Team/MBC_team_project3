(() => {
  'use strict';

  const STORE_DOSE = 'siren432_love_potion_dose';
  const STORE_ENDS = 'siren432_archive_40';
  const STORE_SHARDS = 'siren432_blood_shards';
  const MAX_DOSE = 5;

  const EXTRA_ENDINGS = [
    {
      id: 'e42',
      title: '🕳️ [세뇌 나락 엔딩] 영원한 731호의 반려 표본',
      cond: '결투에서 5회 승리해 최효선의 사랑의 묘약 5/5에 완전히 세뇌됨'
    },
    {
      id: 'e43',
      title: '👻 [비극 생환 엔딩] 귀신 옆자리 기상 · 염라 병맛 통과',
      cond: '묘약 하룻밤 베네핏 후 귀신 옆에서 깨어나 염라대왕 병맛 질문을 맞힘'
    },
    {
      id: 'e44',
      title: '🔥 [지옥불 엔딩] 염라대왕 병맛 심문 탈락',
      cond: '귀신 옆자리에서 깨어난 뒤 염라대왕의 병맛 질문을 틀려 지옥불에 남음'
    }
  ];

  const YAMA_QUIZZES = [
    {
      q: '염라대왕: "저승 와이파이가 자꾸 끊기는 진짜 이유는 무엇이냐?"',
      options: [
        { label: '망자들이 구천을 떠돌며 공유기 선을 밟아서', ok: true },
        { label: '지옥불 온도가 너무 높아서 광케이블이 녹아서', ok: false }
      ]
    },
    {
      q: '염라대왕: "귀신들이 야식으로 팥죽을 절대 안 시키는 이유는?"',
      options: [
        { label: '배달 최소 주문 금액이 너무 비싸서', ok: false },
        { label: '문 앞에 팥 뿌리는 순간 리뷰도 못 쓰고 쫓겨나서', ok: true }
      ]
    },
    {
      q: '염라대왕: "1930년 귀신 옆자리에서 깬 네가 지금 당장 내밀어야 할 서류는?"',
      options: [
        { label: '체크아웃 영수증 (조식 불포함 · 1박만 숙박)', ok: true },
        { label: '신혼부부 전세자금 대출 신청서', ok: false }
      ]
    }
  ];

  const STAGES = [
    {
      dose: 1,
      badge: '💗 묘약 1/5 (20%)',
      speaker: '최효선 (입꼬리만 올리며)',
      line: '"잘 싸우시네요? 열받아서 한 대 놔드렸어요. 432Hz 사랑의 묘약 1호, 달콤하죠?"'
    },
    {
      dose: 2,
      badge: '💗 묘약 2/5 (40%)',
      speaker: '최효선 (주사기 공기를 빼며)',
      line: '"또 이기셨네요? 두 번째 주입입니다. 이제 강세희 목소리가 조금 거슬리기 시작할 거예요."'
    },
    {
      dose: 3,
      badge: '💞 묘약 3/5 (60% · 세뇌 시작)',
      speaker: '최효선 (귓가에 속삭이며)',
      line: '"세 번째. 심박수가 제 맥박이랑 맞춰졌네요. 오늘 밤은 그냥 제 옆에서 주무세요."'
    },
    {
      dose: 4,
      badge: '💜 묘약 4/5 (80% · 자아 붕괴)',
      speaker: '최효선 (턱을 들어 올리며)',
      line: '"네 번째 주입 완료. 이길수록 제 손바닥 안으로 기어 들어오는 기분, 나쁘지 않죠?"'
    },
    {
      dose: 5,
      badge: '🕳️ 묘약 5/5 (100% · 세뇌 완료)',
      speaker: '최효선 (조용히 미소 지으며)',
      line: '"다섯 방울 전부 흡수됐네요. 이제 사랑의 묘약에 취해 저랑 하룻밤 보내실 시간이에요."'
    }
  ];

  let dose = Math.max(0, Math.min(MAX_DOSE, Number(localStorage.getItem(STORE_DOSE) || '0')));
  let lastResultText = '';

  function recordEndingToArchive(endId) {
    try {
      const raw = localStorage.getItem(STORE_ENDS);
      const list = raw ? JSON.parse(raw) : [];
      if (!list.includes(endId)) {
        list.push(endId);
        localStorage.setItem(STORE_ENDS, JSON.stringify(list));
        const curShards = Number(localStorage.getItem(STORE_SHARDS) || '300');
        localStorage.setItem(STORE_SHARDS, String(curShards + 100));
      }
      const cnt = document.getElementById('hud-ending-cnt');
      if (cnt) cnt.textContent = list.length + '/43';
    } catch {
      // 저장소 접근 불가 환경 무시
    }
  }

  function registerInGlobalArchive() {
    if (!Array.isArray(window.ARCHIVE_40)) return;
    EXTRA_ENDINGS.forEach((item) => {
      if (!window.ARCHIVE_40.some((x) => x.id === item.id)) {
        window.ARCHIVE_40.push({ id: item.id, title: item.title, cond: item.cond });
      }
    });
  }

  function applyOneNightBenefit() {
    const hpText = document.getElementById('hud-hp-text');
    const hpFill = document.getElementById('hud-hp-fill');
    if (hpText) {
      const m = hpText.textContent.match(/\d+\s*\/\s*(\d+)/);
      const max = m ? Number(m[1]) || 100 : 100;
      hpText.textContent = max + '/' + max;
      if (hpFill) hpFill.style.width = '100%';
    }
    const contam = document.getElementById('hud-contam-badge');
    if (contam) {
      contam.textContent = '🌀 432Hz 오염: 0%';
    }
  }

  function resetDoseAndClose() {
    dose = 0;
    localStorage.setItem(STORE_DOSE, '0');
    syncVisuals();
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) {
      backdrop.classList.remove('open');
      backdrop.classList.add('hidden');
    }
  }

  function ensureVisuals() {
    if (!document.getElementById('potion-vignette')) {
      const vig = document.createElement('div');
      vig.id = 'potion-vignette';
      vig.style.cssText =
        'position:fixed;inset:0;pointer-events:none;z-index:45;transition:opacity 0.4s ease;' +
        'background:radial-gradient(circle, rgba(244,114,182,0) 46%, rgba(190,24,93,0.58) 100%);opacity:0;';
      document.body.appendChild(vig);
    }

    const hud = document.querySelector('.hud-top') || document.getElementById('hud-contam-badge')?.parentElement;
    if (hud && !document.getElementById('hud-potion-badge')) {
      const badge = document.createElement('span');
      badge.id = 'hud-potion-badge';
      badge.style.cssText =
        'padding:4px 8px;border-radius:6px;border:1px solid #f472b6;' +
        'background:rgba(131,24,67,0.55);color:#fbcfe8;font-size:12px;cursor:pointer;';
      badge.title = "클릭하면 사랑의 묘약 1회 주입 (5/5 도달 시 하룻밤 해금)";
      badge.addEventListener("click", () => { injectLovePotion(); });
      hud.appendChild(badge);
    }
  }

  function syncVisuals() {
    ensureVisuals();
    const badge = document.getElementById('hud-potion-badge');
    const vig = document.getElementById('potion-vignette');
    const stage = STAGES[dose - 1];
    if (badge) {
      badge.textContent = stage ? stage.badge : '💗 묘약 0/5 (0%)';
    }
    if (vig) {
      vig.style.opacity = String((dose / MAX_DOSE) * 0.9);
    }
  }

  function openModalCard(titleText, borderColor, paragraphs, buttons) {
    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-content');
    if (!backdrop || !titleEl || !bodyEl) return;

    const card = document.createElement('div');
    card.className = 'panel-card';
    card.style.borderColor = borderColor;

    paragraphs.forEach((txt) => {
      const p = document.createElement('p');
      p.textContent = txt;
      card.appendChild(p);
    });

    buttons.forEach(({ label, cls, onClick }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = cls || 'btn-primary';
      b.textContent = label;
      b.addEventListener('click', onClick);
      card.appendChild(b);
    });

    titleEl.textContent = titleText;
    bodyEl.replaceChildren(card);
    backdrop.classList.remove('hidden');
    backdrop.classList.add('open');
  }

  function judgeYamaAnswer(isCorrect) {
    const spk = document.getElementById('vn-speaker');
    const txt = document.getElementById('vn-text');

    if (isCorrect) {
      recordEndingToArchive('e43');
      if (spk) spk.textContent = '염라대왕 (어이없다는 듯 도장을 찍으며)';
      if (txt) {
        txt.textContent = '"크흠, 말발이 살아있구나. 귀신 옆자리에서 깬 건 비극이지만 이승행 문은 열어 주마."';
      }
      openModalCard(
        '👻 [비극 생환 엔딩] 귀신 옆자리 기상 · 탈출 성공',
        '#38bdf8',
        [
          '염라대왕이 붓을 던지며 투덜거립니다. 하룻밤 베네핏으로 몸은 멀쩡하지만, 1930년 귀신 옆에서 눈을 떴다는 사실만은 지워지지 않습니다.',
          '등 뒤에서 소복 입은 최효선이 손을 흔드는 사이, 당신은 지옥불 직전에서 이승 병실로 간신히 기어 나왔습니다.'
        ],
        [
          { label: '0/5로 돌아가 계속 플레이', cls: 'btn-primary', onClick: resetDoseAndClose }
        ]
      );
      return;
    }

    recordEndingToArchive('e44');
    if (spk) spk.textContent = '염라대왕 (불호령을 내리며)';
    if (txt) {
      txt.textContent = '"땡! 센스가 바닥이구나. 귀신 옆자리 특등석에서 지옥불 온돌이나 평생 데워라!"';
    }
    openModalCard(
      '🔥 [지옥불 엔딩] 염라대왕 병맛 심문 탈락',
      '#ef4444',
      [
        '답을 틀리는 순간 바닥의 솥뚜껑이 열리며 붉은 지옥불이 발목을 휘감았습니다.',
        '탈출에 실패한 당신은 염라대왕 옥좌 바로 옆, 소복 귀신 최효선의 옆자리에 영구 배정되었습니다.'
      ],
      [
        { label: '해독 후 0/5부터 다시 시작', cls: 'btn-primary', onClick: resetDoseAndClose }
      ]
    );
  }

  function wakeUpNextToGhost() {
    const quiz = YAMA_QUIZZES[Math.floor(Math.random() * YAMA_QUIZZES.length)];
    const spk = document.getElementById('vn-speaker');
    const txt = document.getElementById('vn-text');
    if (spk) spk.textContent = '염라대왕 & 소복 귀신(최효선)';
    if (txt) txt.textContent = quiz.q;

    openModalCard(
      '👻 비극 기상 : 귀신 옆자리 · 염라대왕 탈출 심문',
      '#f97316',
      [
        '하룻밤 베네핏으로 체력은 100% 회복됐지만, 눈을 떠 보니 바로 옆에 소복 차림의 귀신(최효선)이 나란히 누워 있었습니다.',
        '앞쪽 옥좌의 염라대왕이 낸 병맛 질문을 맞혀야만 지옥불을 피해 탈출할 수 있습니다.',
        quiz.q
      ],
      quiz.options.map((opt) => ({
        label: opt.label,
        cls: 'btn-primary',
        onClick: () => judgeYamaAnswer(opt.ok)
      }))
    );
  }

  function startDrunkenOneNight() {
    applyOneNightBenefit();
    const spk = document.getElementById('vn-speaker');
    const txt = document.getElementById('vn-text');
    if (spk) spk.textContent = '최효선 (사랑의 묘약 잔을 기울이며)';
    if (txt) {
      txt.textContent = '"하룻밤 베네핏으로 HP 100% · 오염 0% 맞춰드렸어요. 이제 눈 감고 푹 주무세요..."';
    }

    openModalCard(
      '🕯️ [베네핏] 사랑의 묘약에 취한 최효선과의 하룻밤',
      '#f472b6',
      [
        '달콤한 사랑의 묘약 기운 덕분에 상처가 모두 아물고 432Hz 오염도도 0%로 씻겨 내려갔습니다. (HP 최대 회복)',
        '하지만 기분 좋게 눈을 감았다 뜨는 순간, 어딘가 서늘한 불빛이 눈꺼풀 너머로 비칩니다.'
      ],
      [
        {
          label: '잠에서 깨어나 옆자리를 확인한다',
          cls: 'btn-primary',
          onClick: wakeUpNextToGhost
        }
      ]
    );
  }

  function showAbyssEnding() {
    recordEndingToArchive('e42');
    openModalCard(
      '🕳️ [세뇌 나락 엔딩] 영원한 731호의 반려 표본',
      '#f472b6',
      [
        '결투에서 5번 모두 승리했지만, 이길 때마다 최효선이 분풀이로 꽂아 넣은 사랑의 묘약 5회분이 뇌 신경을 완전히 덮어썼습니다.',
        '그래도 최효선이 건네는 하룻밤 자체는 체력과 오염도를 전부 씻어 주는 마지막 베네핏입니다.'
      ],
      [
        {
          label: '🕯️ 베네핏 수령 : 묘약에 취해 최효선과 하룻밤',
          cls: 'btn-primary',
          onClick: startDrunkenOneNight
        },
        {
          label: '해독 후 0/5부터 다시 시작',
          cls: 'btn-hud',
          onClick: resetDoseAndClose
        }
      ]
    );
  }

  function injectLovePotion() {
    if (dose < MAX_DOSE) {
      dose += 1;
      localStorage.setItem(STORE_DOSE, String(dose));
    }
    syncVisuals();

    const stage = STAGES[dose - 1];
    const spk = document.getElementById('vn-speaker');
    const txt = document.getElementById('vn-text');
if (stage && spk) spk.textContent = stage.speaker;
if (stage && txt) txt.textContent = stage.line;
if (dose >= MAX_DOSE) {
setTimeout(showAbyssEnding, 350);
}
}
function watchArchiveModal() {
const content = document.getElementById('modal-content');
const titleEl = document.getElementById('modal-title');
if (!content || !titleEl) return;
const mo = new MutationObserver(() => {
if (!(titleEl.textContent || '').includes('통합 아카이브')) return;
if (content.querySelector('[data-potion-dex="1"]')) return;
const isDexTab = Array.from(content.querySelectorAll('h4')).some((h) =>
(h.textContent || '').includes('#1 ')
);
if (!isDexTab) return;
let saved = [];
try {
saved = JSON.parse(localStorage.getItem(STORE_ENDS) || '[]');
} catch {
saved = [];
}
EXTRA_ENDINGS.forEach((item, idx) => {
const card = document.createElement('div');
card.className = 'panel-card';
card.dataset.potionDex = '1';
const unlocked = saved.includes(item.id);
const h4 = document.createElement('h4');
h4.textContent = unlocked
? '✅ #' + (41 + idx) + ' ' + item.title
: '🔒 #' + (41 + idx) + ' 미해금 결말';
const p = document.createElement('p');
p.textContent = item.cond;
card.append(h4, p);
content.appendChild(card);
});
});
mo.observe(content, { childList: true });
}
function watchArenaVictory() {
const vnText = document.getElementById('vn-text');
if (!vnText) return;
const observer = new MutationObserver(() => {
const cur = (vnText.textContent || '').trim();
if (!cur || cur === lastResultText) return;
const won = cur.includes('두 상대를 모두 제압') || cur.includes('제압');
if (!won) return;
lastResultText = cur;
setTimeout(injectLovePotion, 200);
});
observer.observe(vnText, { childList: true, subtree: true, characterData: true });
}
function init() {
registerInGlobalArchive();
syncVisuals();
watchArenaVictory();
watchArchiveModal();
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', init);
} else {
init();
}
})();