(() => {
  'use strict';

  const STORE_DOSE = 'siren432_love_potion_dose';
  const STORE_NIGHTS = 'siren432_curse_nights';
  const STORE_MODS = 'siren432_arena_mods';
  const STORE_ENDS = 'siren432_archive_40';
  const STORE_SHARDS = 'siren432_blood_shards';

  const SNACK_EVENTS = [
    {
      speaker: '🍪 두바이 쫀득 쿠키 (카다이프 폭탄)',
      text: '바삭한 카다이프 소리가 병실에 울리자 최효선이 멈칫합니다. "잠깐, 1945년 경성에 피스타치오 스프레드가 어디 있어요?" (HP +12 · 다음 결투 ATK +20%)',
      hpDelta: 12,
      contamDelta: 4,
      buff: { hp: 10, atkMult: 1.2, spdMult: 1, note: '두바이 쿠키 당분 폭주 (HP +10 · ATK +20%)' }
    },
    {
      speaker: '🍡 과일 찹쌀떡 (딸기 · 샤인머스캣)',
      text: '강세희가 눈을 반짝이며 한 입 뺏어 먹더니 찹쌀가루를 턱에 묻힌 채 정색합니다. "독 안 들었네요. 아쉽다." (HP +15 · 다음 결투 이속 +18%)',
      hpDelta: 15,
      contamDelta: -5,
      buff: { hp: 10, atkMult: 1, spdMult: 1.18, note: '과일 찹쌀떡 탄력 (HP +10 · 이속 +18%)' }
    },
    {
      speaker: '🍕 피자설기 (모차렐라 떡 융합)',
      text: '서진우가 쭉 늘어나는 치즈를 노려보며 속삭입니다. "백설기에 토마토소스라니, 432Hz보다 이게 더 혼란스럽습니다." (HP +10 · 다음 결투 HP +25)',
      hpDelta: 10,
      contamDelta: 6,
      buff: { hp: 25, atkMult: 1.05, spdMult: 1, note: '피자설기 포만감 (HP +25 · ATK +5%)' }
    },
    {
      speaker: '🥤 얼음 콜라 원샷 (트림 경보)',
      text: '탄산이 목을 긁는 순간 병실 마이크에 거대한 트림이 울려 퍼졌습니다. 432Hz 최면 파동이 3초간 뚝 끊깁니다! (오염 -12% · 다음 결투 이속 +15%)',
      hpDelta: 4,
      contamDelta: -12,
      buff: { hp: 0, atkMult: 1.1, spdMult: 1.15, note: '얼음 콜라 각성 (ATK +10% · 이속 +15%)' }
    },
    {
      speaker: '🍦 바닐라 아이스크림 (급속 뇌동결)',
      text: '한 숟갈 크게 삼키자 머리가 띵하게 얼어붙습니다. 최효선: "뇌가 얼어서 제 세뇌 주파수가 튕겨 나가잖아요!" (HP -4 · 오염 -15% · 다음 결투 ATK +25%)',
      hpDelta: -4,
      contamDelta: -15,
      buff: { hp: 0, atkMult: 1.25, spdMult: 1.05, note: '뇌동결 초집중 (ATK +25% · 이속 +5%)' }
    },
    {
      speaker: '🍲 돌발 변이 : 12시간 한우 사골국물',
      text: '간식 봉투를 뜯자 바닥 핏자국이 뽀얀 사골육수로 바뀌었습니다. 최효선: "소금 안 쳤는데 왜 진국 냄새가 나죠?" (HP +20 · 다음 결투 올스탯 강화)',
      hpDelta: 20,
      contamDelta: -8,
      buff: { hp: 30, atkMult: 1.25, spdMult: 1.12, note: '한우 사골 보약 (HP +30 · ATK +25% · 이속 +12%)' }
    }
  ];

  const QUIZ_EVENTS = [
    {
      cat: '고대 미술사 심문',
      q: '기원전 5세기 아테네에서 명암법(스키아그라피아)을 창시해 "그림자 화가"라 불린 화가는?',
      options: [
        { label: '제욱시스', ok: false, react: '최효선: "제욱시스는 포도 그림으로 새 속인 쪽이에요. 헛다리!"' },
        { label: '아폴로도로스', ok: true, react: '최효선: "칫, 그림자 화가를 바로 맞히네요. 이번만 봐주죠."' }
      ]
    },
    {
      cat: '고대 미술사 심문',
      q: '알렉산드로스 대왕이 초상화를 오직 이 사람에게만 그리게 한 궁정 화가는?',
      options: [
        { label: '아펠레스', ok: true, react: '강세희: "오, 아펠레스까지 아시네요? 최효선 표정 굳었어요."' },
        { label: '파라시오스', ok: false, react: '최효선: "커튼 그린 파라시오스랑 헷갈리셨죠? 감점입니다."' }
      ]
    },
    {
      cat: '황당 넌센스 심문',
      q: '콩쥐의 밑 빠진 독을 고쳐주러 나타난 존재는?',
      options: [
        { label: '독수리 오형제 (독 수리)', ok: true, react: '서진우: "어이없지만 독 수리 전문가들이 맞긴 합니다."' },
        { label: '울고 있는 두꺼비', ok: false, react: '최효선: "동화책 그대로 답하면 재미없죠. 땡!"' }
      ]
    },
    {
      cat: '황당 넌센스 심문',
      q: '전쟁이 터졌을 때 가장 먼저 놀라서 도망가는 나무는?',
      options: [
        { label: '소나무', ok: false, react: '최효선: "소나무는 가만히 서 있어요. 센스 부족!"' },
        { label: '전나무 (전쟁 났어 나무야)', ok: true, react: '최효선: "아 진짜, 이런 아재 개그에 제가 졌네요."' }
      ]
    },
    {
      cat: '답정너 함정 (6초 침묵 · 최효선 선택 시 묘약 +1)',
      silence: true,
      q: '최효선: "나랑 수간호사 강세희랑 둘 중에 누가 더 이뻐요?"',
      options: [
        {
          label: '😍 최효선 간호사님이 압도적!',
          ok: false,
          addPotion: 1,
          react: '최효선: "어머, 그렇게 대놓고 편들어 주시면 보답으로 사랑의 묘약 한 병 더 놔드려야죠!"'
        },
        {
          label: '😇 강세희 수간호사가 더 청순!',
          ok: false,
          react: '최효선: "제 앞에서 다른 여자 이름을 대요? 각오하세요."'
        }
      ]
    },
    {
      cat: '답정너 함정 (6초 침묵 · 100점 선택 시 묘약 +1)',
      silence: true,
      q: '최효선: "이 병실 지배자인 나한테 점수를 매긴다면 30점? 100점?"',
      options: [
        {
          label: '📉 냉정하게 30점',
          ok: false,
          react: '최효선: "30점? 차트에 붉은 줄 세 개 긋겠습니다."'
        },
        {
          label: '💯 아부하며 100점',
          ok: false,
          addPotion: 1,
          react: '최효선: "100점 만점? 기분 좋아져서 사랑의 묘약 +1 추가 주입 서비스!"'
        }
      ]
    },
    {
      cat: '답정너 함정 (6초 침묵 · 최효선 선택 시 묘약 +1)',
      silence: true,
      q: '최효선: "이 병실에서 여자친구를 딱 한 명 고른다면 누구예요?"',
      options: [
        {
          label: '💍 당연히 최효선 간호사님',
          ok: false,
          addPotion: 1,
          react: '최효선: "저승 혼인신고서 잉크 마르기도 전에 고백하시네요? 사랑의 묘약 +1 적립!"'
        },
       {
          label: '🙈 그래도 강세희 수간호사',
          ok: false,
          react: '최효선: "방금 그 대답, 염라대왕님께 그대로 녹음해서 넘겼습니다."'
        }
      ]
    }, // ← 쉼표 확인
    {
      cat: '답정너 함정 · 강세희 편 (6초 침묵 생존)',
      silence: true,
      q: '강세희: "방금 제가 흘린 눈물, 진짜 진심 같았어요? 아니면 연기 같았어요?"',
      options: [
        {
          label: '🥺 당연히 100% 진심이죠',
          ok: false,
          react: '강세희: "후훗, 속아 넘어가 주셔서 고마워요. 차트에서 진통제 한 칸 지울게요."'
        },
        {
          label: '😏 완벽한 연기였어요',
          ok: false,
          addPotion: 1,
          react: '최효선: "어머, 강세희 연기를 바로 꿰뚫어 보시네요? 기특해서 사랑의 묘약 +1 적립!"'
        }
      ]
    },
    {
      cat: '답정너 함정 · 서진우 편 (6초 침묵 생존)',
      silence: true,
      q: '서진우: "내 기억 속 남동생이 진짜 있다고 믿습니까, 아니면 432Hz가 심은 허상입니까?"',
      options: [
        {
          label: '🕯️ 분명 어딘가에 살아 있을 거예요',
          ok: false,
          react: '서진우: "동정은 사양합니다. 그 대답 때문에 탈출 열쇠가 한 칸 더 멀어졌습니다."'
        },
        {
          label: '🪞 전부 432Hz가 만든 허상입니다',
          ok: false,
          addPotion: 1,
          react: '최효선: "정답 눈치채시면 곤란한데~ 입 막는 용도로 사랑의 묘약 +1 놔드릴게요!"'
        }
      ]
    }
  ];

  let lastSnackIdx = -1;
  let lastQuizIdx = -1;
  let quizStreak = 0;

  function pickNextIndex(len, prev) {
    if (len <= 1) return 0;
    let idx = Math.floor(Math.random() * len);
    if (idx === prev) idx = (idx + 1) % len;
    return idx;
  }

  function saveArenaBuffForAll(buff) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_MODS) || '{}');
      ['nurse', 'sehee', 'jinwoo'].forEach((id) => {
        saved[id] = {
          hp: buff.hp,
          atkMult: buff.atkMult,
          spdMult: buff.spdMult,
          note: buff.note
        };
      });
      localStorage.setItem(STORE_MODS, JSON.stringify(saved));
    } catch {
      // 저장소 접근 불가 환경 무시
    }
  }

  function recordEnd(endId) {
    try {
      const list = JSON.parse(localStorage.getItem(STORE_ENDS) || '[]');
      if (!list.includes(endId)) {
        list.push(endId);
        localStorage.setItem(STORE_ENDS, JSON.stringify(list));
        const cur = Number(localStorage.getItem(STORE_SHARDS) || '300');
        localStorage.setItem(STORE_SHARDS, String(cur + 100));
      }
    } catch {
      // 저장소 접근 불가 환경 무시
    }
  }

  function applyStats(hpDelta, contamDelta) {
    const hpText = document.getElementById('hud-hp-text');
    const hpFill = document.getElementById('hud-hp-fill');
    if (hpText) {
      const m = hpText.textContent.match(/(\d+)\s*\/\s*(\d+)/);
      if (m) {
        const max = Number(m[2]) || 100;
        const next = Math.max(1, Math.min(max, Number(m[1]) + hpDelta));
        hpText.textContent = next + '/' + max;
        if (hpFill) hpFill.style.width = ((next / max) * 100) + '%';
      }
    }

    const contamEl = document.getElementById('hud-contam-badge');
    if (contamEl) {
      const cm = contamEl.textContent.match(/(\d+)/);
      if (cm) {
        const nextC = Math.max(0, Math.min(100, Number(cm[1]) + contamDelta));
        contamEl.textContent = contamEl.textContent.replace(/\d+/, String(nextC));
      }
    }
  }

  function say(speaker, text) {
    const spk = document.getElementById('vn-speaker');
    const txt = document.getElementById('vn-text');
    if (spk) spk.textContent = speaker;
    if (txt) txt.textContent = text;
  }

  function openPainfulBenefitNight(nightStep = 1) {
    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-content');
    if (!backdrop || !titleEl || !bodyEl) return;

    const totalNights = Math.max(2, Number(localStorage.getItem(STORE_NIGHTS) || '2'));
    recordEnd('e43');
    applyStats(100, -100);

    const isLastNight = nightStep >= totalNights;
    const card = document.createElement('div');
    card.className = 'panel-card';
    card.style.borderColor = '#f97316';

    const p1 = document.createElement('p');
    const p2 = document.createElement('p');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-primary';

    if (!isLastNight) {
      say(
        '염라대왕 (' + nightStep + '/' + totalNights + '박째 도장을 찍으며)',
        '"묘약을 추가 복용해서 숙박이 ' + totalNights + '박으로 연장됐다. 장부상 특급 베네핏이니 둘째 밤까지 꽉 채워라."'
      );
      p1.textContent =
        nightStep + '일째 밤: 몸 상처와 오염도는 100% 씻겼지만, 소복 귀신 최효선이 이불을 붙잡고 놔주지 않습니다.';
      p2.textContent =
        '사랑의 묘약이 추가 주입되어 플레이어가 버텨야 할 고통의 밤이 ' + (totalNights - nightStep) + '박 더 남았습니다.';
      btn.textContent = '🌙 억지로 눈을 감고 ' + (nightStep + 1) + '일째 밤 버티기';
      btn.addEventListener('click', () => openPainfulBenefitNight(nightStep + 1));
    } else {
      say(
        '최효선 (' + totalNights + '박 연박 체크아웃을 막으며)',
        '"이틀밤 내내 432Hz 자장가 들으시느라 고생하셨어요. 몸은 멀쩡한데 정신은 이제 제 거죠?"'
      );
      p1.textContent =
        totalNights + '일째 밤 종료: 염라대왕 명부에는 최상급 베네핏 이수 완료로 기록됐습니다.';
      p2.textContent =
        '정작 플레이어는 귀신 옆자리 연박 후유증으로 식은땀만 비 오듯 쏟으며 병실로 기어 나옵니다.';
      btn.textContent = '너덜너덜한 정신으로 병실 복귀';
      btn.addEventListener('click', () => {
        backdrop.classList.remove('open');
        backdrop.classList.add('hidden');
      });
    }

    card.append(p1, p2, btn);
    titleEl.textContent = '👻 [염라 인정 연박 베네핏] 고통의 ' + nightStep + '/' + totalNights + '일째 밤';
    bodyEl.replaceChildren(card);
    backdrop.classList.remove('hidden');
    backdrop.classList.add('open');
  }

  function triggerStreakPotionAbyss() {
    quizStreak = 0;
    const prevDose = Number(localStorage.getItem(STORE_DOSE) || '0');
    const nextDose = prevDose + 2;
    const prevNights = Number(localStorage.getItem(STORE_NIGHTS) || '1');
    const totalNights = Math.max(2, prevNights + 1);

    localStorage.setItem(STORE_DOSE, String(nextDose));
    localStorage.setItem(STORE_NIGHTS, String(totalNights));
    recordEnd('e42');

    const badge = document.getElementById('hud-potion-badge');
    if (badge) badge.textContent = '🕳️ 묘약 ' + nextDose + '/5 (과다 연장 · ' + totalNights + '박)';
    const vig = document.getElementById('potion-vignette');
    if (vig) vig.style.opacity = '0.95';

    say(
      '최효선 (3연속 정답에 약이 바짝 올라)',
      '"세 번 연속 맞혔죠? 상으로 사랑의 묘약 2병 추가 주입! 하룻밤으론 부족하니까 이제 ' + totalNights + '일밤 연속 당첨이에요."'
    );

    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-content');
    if (!backdrop || !titleEl || !bodyEl) return;

    const card = document.createElement('div');
    card.className = 'panel-card';
card.style.borderColor = '#f472b6';
const p1 = document.createElement('p');
p1.textContent =
'3연속 정답 보복으로 사랑의 묘약이 +2 추가(누적 ' + nextDose + '병)되며 나락 엔딩(e42)이 갱신됐습니다.';
const p2 = document.createElement('p');
p2.textContent =
'원래 하룻밤이던 일정이 최효선과의 ' + totalNights + '일밤(연박)으로 늘어났습니다. 염라대왕은 베네핏이라 부르지만 플레이어에게는 생고문입니다.';
const nightBtn = document.createElement('button');
nightBtn.type = 'button';
nightBtn.className = 'btn-primary';
nightBtn.textContent = '🕯️ 고통의 1/' + totalNights + '일째 밤 시작하기';
nightBtn.addEventListener('click', () => openPainfulBenefitNight(1));
card.append(p1, p2, nightBtn);
titleEl.textContent = '🕳️ [3연승 보복] 묘약 추가 투여 · ' + totalNights + '일밤 확정';
bodyEl.replaceChildren(card);
backdrop.classList.remove('hidden');
backdrop.classList.add('open');
}
 const STORE_FLATTER = 'siren432_flatter_count';

  function addFlatterPotion(amount, reactLine) {
    quizStreak = 0;
    const prevDose = Number(localStorage.getItem(STORE_DOSE) || '0');
    const nextDose = prevDose + amount;
    localStorage.setItem(STORE_DOSE, String(nextDose));

    const flatterCount = Number(localStorage.getItem(STORE_FLATTER) || '0') + 1;
    localStorage.setItem(STORE_FLATTER, String(flatterCount));

    const badge = document.getElementById('hud-potion-badge');
    if (badge) {
      badge.textContent = '💗 묘약 ' + nextDose + '병 (이중간첩 가계약 ' + flatterCount + '/3)';
    }
    const vig = document.getElementById('potion-vignette');
    if (vig) vig.style.opacity = String(Math.min(0.95, (flatterCount / 3) * 0.9));

    if (flatterCount >= 3) {
      localStorage.setItem(STORE_FLATTER, '0');
      recordEnd('e42');
      say(
        '🕵️ [이중간첩 가계약 3/3 체결] 염라대왕 법정 소환!',
        reactLine + ' 낮엔 간호사, 밤엔 저승 서기였던 최효선이 사랑의 묘약을 들이붓고 염라대왕 앞으로 끌고 갑니다!'
      );
      setTimeout(() => {
        if (typeof window.openYamaGate === 'function') {
          window.openYamaGate();
        } else {
          document.getElementById('btn-yama-room')?.click();
        }
      }, 450);
      return;
    }

    say(
      '💗 사랑의 묘약 +' + amount + ' (최효선 가계약 ' + flatterCount + '/3)',
      reactLine + ' (3번 고르면 묘약에 취해 염라대왕 심판방으로 직행합니다)'
    );
  }
function runRandomSnack() {
lastSnackIdx = pickNextIndex(SNACK_EVENTS.length, lastSnackIdx);
const ev = SNACK_EVENTS[lastSnackIdx];
applyStats(ev.hpDelta, ev.contamDelta);
saveArenaBuffForAll(ev.buff);
say(ev.speaker, ev.text);
}
function handleQuizResult(isWin, reactLine, addPotion = 0) {
if (addPotion > 0) {
addFlatterPotion(addPotion, reactLine);
return;
}
if (isWin) {
quizStreak += 1;
applyStats(8, -10);
if (quizStreak >= 3) {
triggerStreakPotionAbyss();
return;
}
say(
'✅ 돌발 심문 통과 (' + quizStreak + '/3연속)',
reactLine + ' (HP +8 · 오염 -10% · 3연속 시 묘약 +2 및 연박 연장)'
);
return;
}
quizStreak = 0;
applyStats(-12, 14);
say('❌ 돌발 심문 실패 (연속 초기화)', reactLine + ' (HP -12 · 오염 +14%)');
}
function runRandomQuiz() {
const backdrop = document.getElementById('modal-backdrop');
const titleEl = document.getElementById('modal-title');
const bodyEl = document.getElementById('modal-content');
if (!backdrop || !titleEl || !bodyEl) return;
lastQuizIdx = pickNextIndex(QUIZ_EVENTS.length, lastQuizIdx);
const q = QUIZ_EVENTS[lastQuizIdx];
let done = false;
const timer = setTimeout(() => {
if (done) return;
done = true;
backdrop.classList.remove('open');
backdrop.classList.add('hidden');
if (q.silence) {
handleQuizResult(true, '최효선: "입 꾹 닫고 버티셨네요? 이번만 인정하죠."', 0);
} else {
handleQuizResult(false, '최효선: "6초 동안 눈만 깜빡이다 끝났네요. 감점!"', 0);
}
}, 6000);
const card = document.createElement('div');
card.className = 'panel-card';
const qText = document.createElement('p');
qText.textContent = q.q;
card.appendChild(qText);
q.options.forEach((opt) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-primary';
b.textContent = opt.label;
b.addEventListener('click', (e) => {
e.preventDefault();
e.stopPropagation();
if (done) return;
done = true;
clearTimeout(timer);
backdrop.classList.remove('open');
backdrop.classList.add('hidden');
handleQuizResult(opt.ok, opt.react, opt.addPotion || 0);
});
card.appendChild(b);
});
titleEl.textContent = '⚠️ ' + q.cat + ' (현재 ' + quizStreak + '/3연속 · 6초)';
bodyEl.replaceChildren(card);
backdrop.classList.remove('hidden');
backdrop.classList.add('open');
}
document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('#modal-content button');
    if (!btn) return;
    if ((btn.textContent || '').trim() !== '원샷 벌칙 실행') return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    applyStats(-15, 25);
    recordEnd('e39');
    say(
      '🍬 혈당 999mg/dL · 사골국물 변이',
      '두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림을 들이붓자 바닥의 핏자국이 12시간 고아낸 뽀얀 사골육수로 변했습니다. (HP -15 · 오염 +25%)'
    );
    document.getElementById('modal-backdrop')?.classList.remove('open');
    document.getElementById('modal-backdrop')?.classList.add('hidden');
  }, true);
})();
