(()=> {
  'use strict';

  const AI_PROXY_URL = '';
  const STORAGE_KEY_ENDINGS = 'siren432_endings';
  const STORAGE_KEY_LOOP = 'room4_gyeongseong_loop_count';

  // 로비(iframe 부모)에 알림: 남은 시간·힌트·결말. 로비 밖에서 열면 아무 일도 안 함
  const inLobby = window.parent !== window;
  const toLobby = (msg) => { if (inLobby) window.parent.postMessage(msg, '*'); };
  window.__sirenTimerV2 = true;   // timer_fix.js 의 따로 세는 시계를 끔: 같은 자리에 다른 시간을 번갈아 써서 시계가 튀었음. 진짜 시계는 state.timeLeft

  let audioCtx = null;
  let isSoundOn = true;

  function initAudio() {
    if (!isSoundOn) return;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freqStart, freqEnd, duration, type = 'triangle', volume = 0.12) {
    if (!isSoundOn) return;
    initAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const playUnlock = () => playTone(680, 1020, 0.18, 'triangle', 0.12);
  const playShock = () => playTone(210, 32, 0.35, 'sawtooth', 0.18);
  const playPulse = () => playTone(76, 30, 0.22, 'sine', 0.22);

  const BED_QUESTIONS = [
    { ans: '12', q: '[앞 2자리] 36 이하 자연수 중 36과 서로소인 수의 개수 φ(36)은?' },
    { ans: '16', q: '[앞 2자리] 거미 3마리(다리 24개) 중 왕거미 다리 8개를 뺀 나머지 다리 수는?' },
    { ans: '00', q: '[앞 2자리 · 청개구리 룰] 1 + 1 = ? (정답 02 대신 "00" 입력 시 통과)' },
    { ans: '10', q: '[앞 2자리] 다리 4개 침대 2개 + 다리 2개 최효선 1명의 총 다리 수는?' }
  ];

  const CAB_QUESTIONS = [
    { ans: '42', q: '[뒷 2자리] 5쌍의 괄호 ( )를 올바르게 배열하는 제5 카탈랑 수 C₅는?' },
    { ans: '11', q: '[뒷 2자리] 오징어(10) + 거미(8)에서 떨어진 거미 다리 8개를 빼고 1을 더한 값은?' },
    { ans: '77', q: '[뒷 2자리 · 청개구리 룰] 100 - 1 = ? ("99" 대신 "77" 입력 시 통과)' },
    { ans: '25', q: '[뒷 2자리] 찐 만두 30개 중 서진우가 5개를 몰래 먹고 남은 개수는?' }
  ];

  const ENDINGS = {
    ENDING_HELLGATE_NO_SACRIFICE: {
      title: '배드 엔딩 : 대가 없는 탈출 (지옥행 게이트 직행)',
      desc: '아무도 자기희생을 치르지 않은 채 철문을 열었습니다. 깨지지 않은 432Hz 잔향이 출구를 지옥행 게이트로 바꿨습니다.'
    },
    ENDING_SILENT_RIVALRY: {
      title: '엔딩 Ⅰ : 침묵 속의 연적극 (플레이어 희생)',
      desc: '고막을 찔러 청각을 버린 정적 속에서 세희와 효선이 연적이었다는 진실을 마주한 채 심연으로 걸어갑니다.'
    },
    ENDING_BROKEN_FANG_TRUTH: {
      title: '엔딩 Ⅱ : 송곳니가 파헤친 조작 (서진우 희생)',
      desc: '김태준이 신경 과부하 시약을 스스로 투여해 세뇌 파동을 태워버린 뒤, 붉게 열린 철문을 온몸으로 붙듭니다.'
    },
    ENDING_HOLLOW_RIVAL: {
      title: '엔딩 Ⅲ : 기억을 잃은 연적의 미소 (강세희 희생)',
      desc: '회중시계 태엽과 함께 가짜 자매 기억마저 사라진 세희가 낯선 미소로 비상구를 열어젖힙니다.'
    },
    ENDING_SCARRED_HELLGATE: {
      title: '엔딩 Ⅳ : 상처뿐인 지옥문 (복합 희생)',
      desc: '돌이킬 수 없는 대가를 치른 끝에 조작된 핏줄의 사슬이 끊겼고, 반쯤 타버린 원고지 한 장만이 잿더미에 남았습니다.'
    }
  };

  const ARENA_WEAPONS = {
    scalpel: { name: '🔪 1930년 혈흔의 메스', atk: 24, speed: 1.35, range: 165, color: '#ef4444' },
    fan: { name: '🪡 백합 독침 부채', atk: 19, speed: 1.15, range: 225, color: '#e879f9' },
    chain: { name: '⛓️ 731 구속 쇠사슬', atk: 30, speed: 0.95, range: 205, color: '#38bdf8' },
    flamer: { name: '🔥 731 화염방사기', atk: 26, speed: 1.2, range: 245, color: '#f97316' },
    pistol: { name: '🔫 14년식 특무대 권총', atk: 34, speed: 1.05, range: 380, color: '#facc15' }
  };

  const ARENA_ITEMS = {
    grenade: { name: '💣 백린 소이 수류탄', uses: 3 },
    gas: { name: '🧪 신경 독가스 앰플', uses: 3 },
    ampoule: { name: '💉 백합화 재생 앰플', uses: 2 }
  };

  const IMAGES = {
    bg1930: 'images/bg_1930.jpg',
    bg1945: 'images/bg_1945.jpg',
    sehee: 'images/sehee.jpg',
    hyosun: 'images/nurse.jpg',
    jinwoo: 'images/jinwoo.jpg'
  };

  const qBed = BED_QUESTIONS[Math.floor(Math.random() * BED_QUESTIONS.length)];
  const qCab = CAB_QUESTIONS[Math.floor(Math.random() * CAB_QUESTIONS.length)];
  const trueDoorCode = qBed.ans + qCab.ans;

  const snackKinds = ['dubai', 'mochi', 'pizza'];
  const poisonSnack = snackKinds[Math.floor(Math.random() * snackKinds.length)];

  const state = {
    started: false,
    ended: false,
    timeLeft: 510,
    hp: 100,
    maxHp: 100,
    hyosunHp: 120,
    jinwooHp: 100,
    ap: 100,
    contamination: 10,
    gateStage: 1,
    spots: { bed: false, cabinet: false, mirror: false, vent: false },
    breakerSeq: [],
    powerOn: false,
    tankStep: 0,
    rebuttalRound: 0,
    sacrifices: { player: false, jinwoo: false, sehee: false },
    sacrificeOrder: [],
    equipped: { id: 'fist', name: '맨손', atk: 5 },
    snacks: { dubai: 1, mochi: 1, pizza: 1 },
    morphineUsed: false,
    inBioLab: false,
    unlockedEndings: readJson(STORAGE_KEY_ENDINGS, [])
  };

  let typeTimer = null;
  let fullDialogue = '';
  let mainLoopId = null;
  let tickCount = 0;
  let leaveEnding = null;   // 결말 창이 떠 있을 때만: 결말을 로비에 알리고 나감

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function formatTime(sec) {
    const neg = sec < 0;
    const abs = Math.abs(sec);
    const m = String(Math.floor(abs / 60)).padStart(2, '0');
    const s = String(abs % 60).padStart(2, '0');
    return `${neg ? '-' : ''}${m}:${s}`;
  }

  function addLog(msg) {
    const box = document.getElementById('compact-log');
    if (!box) return;
    const div = document.createElement('div');
    div.textContent = `• ${msg}`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function showDialogue(speaker, text, cardKey = null) {
    const spk = document.getElementById('vn-speaker');
    const txt = document.getElementById('vn-text');
    if (spk) spk.textContent = speaker;

    document.querySelectorAll('.cast-card').forEach((card) => {
      card.classList.remove('speaking');
    });
    if (cardKey) {
      const target = document.getElementById(`card-${cardKey}`);
      if (target) target.classList.add('speaking');
    }

    fullDialogue = text;
    if (!txt) return;
    if (typeTimer) clearInterval(typeTimer);
    txt.textContent = '';
    let i = 0;
    typeTimer = setInterval(() => {
      i += 3;
      txt.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typeTimer);
        typeTimer = null;
      }
    }, 12);
    addLog(`${speaker}: ${text}`);
  }

  function openModal(titleText, htmlContent) {
    const backdrop = document.getElementById('modal-backdrop');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-content');
    if (!backdrop || !title || !body) return;
    title.textContent = titleText;
    body.innerHTML = htmlContent;
    backdrop.classList.remove('hidden');
    backdrop.classList.add('open');
  }

  function closeModal() {
    if (leaveEnding) return leaveEnding();   // 결말 창은 어떻게 닫아도 로비로 (닫고 나면 할 수 있는 것이 없음)
    const backdrop = document.getElementById('modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    backdrop.classList.add('hidden');
  }

  function flashStage() {
    const stage = document.getElementById('visual-stage');
    if (!stage) return;
    stage.classList.remove('shake-hit');
    void stage.offsetWidth;
    stage.classList.add('shake-hit');
  }

  function syncUI() {
    const set = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    set('hud-hp-text', `${Math.max(0, state.hp)}/${state.maxHp}`);
    set('hud-weapon', `장착: ${state.equipped.name} (+${state.equipped.atk})`);
    set('hud-ending-cnt', String(state.unlockedEndings.length));
    set('hud-ap-badge', `⚡ 행동력: ${state.ap}/100`);
    set('hud-contam-badge', `🌀 432Hz 오염: ${state.contamination}%`);
    set('hud-timer', `⏳ ${formatTime(state.timeLeft)}`);
    set('center-artifact', `장착 병기 : ${state.equipped.name} (공격력 +${state.equipped.atk})`);

    const hpFill = document.getElementById('hud-hp-fill');
    if (hpFill) hpFill.style.width = `${Math.max(0, (state.hp / state.maxHp) * 100)}%`;

    const hsHp = document.getElementById('hp-hyosun');
    const jwHp = document.getElementById('hp-jinwoo');
    const shHp = document.getElementById('hp-sehee');
    if (hsHp) hsHp.style.width = `${Math.max(0, (state.hyosunHp / 120) * 100)}%`;
    if (jwHp) jwHp.style.width = `${Math.max(0, state.jinwooHp)}%`;
    if (shHp) shHp.style.width = state.sacrifices.sehee ? '35%' : '100%';

    const doneCnt = Object.values(state.spots).filter(Boolean).length;
    const revealed = state.tankStep >= 3 || state.sacrificeOrder.length > 0;
    const midPhase = !revealed && (state.inBioLab || doneCnt >= 2);

    if (revealed) {
      set('role-sehee', state.sacrifices.sehee ? '기억 소멸 · 연적' : '731 협력자 · 연적');
      set('role-hyosun', '이도 저도 아닌 망령');
      set('name-jinwoo', '서진우 (김태준)');
      set('role-jinwoo', '가짜 신분 · 김태준');
    } else if (midPhase) {
      set('role-sehee', '수간호사 · 이부 자매 (?)');
      set('role-hyosun', '이중간첩 · 언니 (?)');
      set('name-jinwoo', '서진우');
      set('role-jinwoo', '경무국장 아들 (?)');
    } else {
      set('role-sehee', '의문의 수간호사');
      set('role-hyosun', '병동 감시자');
      set('name-jinwoo', '서진우');
      set('role-jinwoo', '경무국장 아들');
    }

    const morBtn = document.getElementById('btn-morphine');
    if (morBtn) {
      morBtn.classList.toggle('hidden', state.morphineUsed || state.hp <= 0 || state.hp > 35);
    }

    const bioBtn = document.getElementById('btn-biolab-toggle');
    if (bioBtn) {
      bioBtn.classList.toggle('hidden', state.gateStage < 3 || state.inBioLab);
    }

    if (!state.ended) {
      if (state.gateStage === 1) {
        set('quest-text', `[1관문] 화면 위 4개 사물 핀(침대·약장·거울·환기구)을 모두 탐색하십시오. (${doneCnt}/4)`);
      } else if (state.gateStage === 2) {
        set('quest-text', '[2관문] 모든 단서를 모았습니다! [탈출구 열기]를 눌러 1차 자물쇠 암호를 푸십시오.');
      } else if (state.gateStage === 3) {
        set('quest-text', '[3관문] [제3 생체실험실 진입] 후 [전술 · 실험실]에서 배전반과 수조 3단계를 해독하십시오.');
      } else {
        set('quest-text', '[4관문] [탈출구 열기]를 눌러 3라운드 거짓 증언 반박전을 돌파하십시오.');
      }
    }
  }

  function setupPortraitsAndPins() {
    const bg = document.getElementById('stage-parallax-bg');
    if (bg) bg.style.backgroundImage = `url("${IMAGES.bg1930}")`;

    const castList = [
      {
        key: 'sehee',
        fallback: '<svg xmlns="http://w3.org" viewBox="0 0 64 64" width="38" height="38"><circle cx="32" cy="34" r="19" fill="none" stroke="#60a5fa" stroke-width="2.5"/><line x1="32" y1="34" x2="32" y2="21" stroke="#f8fafc" stroke-width="2.5"/><line x1="32" y1="34" x2="41" y2="34" stroke="#38bdf8" stroke-width="2"/></svg>'
      },
      {
        key: 'hyosun',
        fallback: '<svg xmlns="http://w3.org" viewBox="0 0 64 64" width="38" height="38"><path d="M22 10 L22 32 C22 38 42 38 42 32 L42 10" fill="none" stroke="#e879f9" stroke-width="3.5"/><line x1="32" y1="36" x2="32" y2="56" stroke="#c084fc" stroke-width="4"/></svg>'
      },
      {
        key: 'jinwoo',
        fallback: '<svg xmlns="http://w3.org" viewBox="0 0 64 64" width="38" height="38"><rect x="24" y="14" width="16" height="30" rx="4" fill="rgba(239,68,68,0.2)" stroke="#f87171" stroke-width="2.5"/><line x1="32" y1="4" x2="32" y2="14" stroke="#cbd5e1" stroke-width="2"/><line x1="32" y1="44" x2="32" y2="60" stroke="#fca5a5" stroke-width="2.5"/></svg>'
      }
    ];

    castList.forEach(({ key, fallback }) => {
      const box = document.getElementById(`portrait-${key}`);
      if (!box) return;
      box.innerHTML = fallback;
      const img = new Image();
      img.src = IMAGES[key];
      img.alt = key;
      img.onload = () => {
        box.innerHTML = '';
        box.appendChild(img);
      };

      const card = document.getElementById(`card-${key}`);
      if (card) {
        card.addEventListener('click', () => {
          const standing = document.getElementById('standing-char-img');
          if (standing) {
            standing.style.display = 'block';
            standing.src = IMAGES[key];
          }
          playPulse();
        });
      }
    });

    const pinLayer = document.getElementById('pin-layer');
    if (!pinLayer) return;
    pinLayer.innerHTML = '';

    const pins = [
      { id: 'pin-bed', x: 76, y: 45, label: '🛏️ 철제 침대' },
      { id: 'pin-cabinet', x: 24, y: 45, label: '💊 낡은 약장' },
      { id: 'pin-mirror', x: 14, y: 31, label: '🪞 깨진 거울' },
      { id: 'pin-vent', x: 50, y: 27, label: '🫁 낡은 환기구' },
      { id: 'pin-dice', x: 86, y: 31, label: '🎲 주사위 도박' }
    ];

    pins.forEach((p) => {
      const btn = document.createElement('button');
      btn.id = p.id;
      btn.type = 'button';
      btn.textContent = p.label;
      btn.style.cssText =
        `position:absolute; left:${p.x}%; top:${p.y}%; transform:translate(-50%,-50%); z-index:35; ` +
        'padding:5px 11px; border-radius:999px; font-size:11.5px; font-weight:700; ' +
        'background:rgba(15,23,42,0.92); border:1px solid #38bdf8; color:#bae6fd; cursor:pointer;';
      btn.addEventListener('click', () => handlePinClick(p.id, btn));
      pinLayer.appendChild(btn);
    });
  }
  function handlePinClick(id, btn) {
    if (id === 'pin-dice') {
      openDiceModal();
      return;
    }
    if (state.ap < 10) {
      showDialogue('집중력 한계', '행동력(AP)이 부족합니다. 상단 [😮‍💨 호흡 (+AP)] 또는 비상 간식으로 회복하십시오.');
      return;
    }
    state.ap -= 10;
    playUnlock();

    if (id === 'pin-bed') {
      state.spots.bed = true;
      btn.style.borderColor = '#4ade80';
      btn.textContent = '✅ 철제 침대';
      state.equipped = { id: 'scalpel', name: '외과용 메스', atk: 14 };
      showDialogue('철제 침대 조사', `앞 2자리 암호 쪽지와 외과용 메스를 발견했습니다.\n${qBed.q}`, 'sehee');
    } else if (id === 'pin-cabinet') {
      state.spots.cabinet = true;
      btn.style.borderColor = '#4ade80';
      btn.textContent = '✅ 낡은 약장';
      state.equipped = { id: 'pipe', name: '철제 링거대', atk: 20 };
      showDialogue('낡은 약장 조사', `뒷 2자리 암호 메모와 철제 링거대를 확보했습니다.\n${qCab.q}`, 'hyosun');
    } else if (id === 'pin-mirror') {
      state.spots.mirror = true;
      btn.style.borderColor = '#4ade80';
      btn.textContent = '✅ 깨진 거울';
      showDialogue('깨진 거울 조사', '거울 뒷면 혈서: "함정 숫자(0815, 4444)는 누르지 마라. 강세희와 최효선이 자매라는 기억은 조작되었다."', 'hyosun');
    } else if (id === 'pin-vent') {
      state.spots.vent = true;
      btn.style.borderColor = '#4ade80';
      btn.textContent = '✅ 낡은 환기구';
      state.equipped = { id: 'dagger', name: '총독부 은장도', atk: 28 };
      showDialogue('낡은 환기구 조사', '환기구 틈에서 총독부 은장도와 죄수복 명찰 [김태준] 기록을 확보했습니다.', 'jinwoo');
    }

    if (Object.values(state.spots).every(Boolean) && state.gateStage === 1) {
      state.gateStage = 2;
      addLog('1관문 수색 완료. [탈출구 열기]로 1차 자물쇠를 해제할 수 있습니다.');
    }
    syncUI();
  }

  function openDiceModal() {
    openModal(
      '🎲 심연의 모듈러 주사위 도박',
      `<div class="panel-card">
        <p>규칙: <b>(D1 × D2) mod 7</b> 값으로 겨룹니다. 승리 시 최효선 HP -25, 행동력 +25 회복. 패배 시 내 HP -12.</p>
        <div id="dice-status" style="font-size:14px; font-weight:700; color:#fde047;">주사위를 굴려 승부를 가리십시오.</div>
        <button type="button" id="btn-roll-dice" class="btn-primary">🎲 주사위 굴리기</button>
      </div>`
    );

    const rollBtn = document.getElementById('btn-roll-dice');
    if (rollBtn) {
      rollBtn.addEventListener('click', () => {
        const p1 = Math.floor(Math.random() * 6) + 1;
        const p2 = Math.floor(Math.random() * 6) + 1;
        const n1 = Math.floor(Math.random() * 6) + 1;
        const n2 = Math.floor(Math.random() * 6) + 1;
        const pScore = (p1 * p2) % 7;
        const nScore = (n1 * n2) % 7;
        const statusEl = document.getElementById('dice-status');

        if (pScore > nScore) {
          state.hyosunHp = Math.max(10, state.hyosunHp - 25);
          state.ap = Math.min(100, state.ap + 25);
          playUnlock();
          if (statusEl) statusEl.textContent = `승리! 나 [${p1}, ${p2}] (${pScore}점) vs 최효선 [${n1}, ${n2}] (${nScore}점)`;
        } else if (pScore < nScore) {
          state.hp = Math.max(1, state.hp - 12);
          playShock();
          if (statusEl) statusEl.textContent = `패배! 나 [${p1}, ${p2}] (${pScore}점) vs 최효선 [${n1}, ${n2}] (${nScore}점)`;
        } else {
          if (statusEl) statusEl.textContent = `무승부! 나 [${p1}, ${p2}] (${pScore}점) vs 최효선 [${n1}, ${n2}] (${nScore}점)`;
        }
        syncUI();
      });
    }
  }

  function openSnackModal() {
    openModal(
      '🍽️ 병실 비상 간식 & 배식 심리전',
      `<div class="panel-card">
        <h4>내가 직접 섭취 (HP +20 / 행동력 +35 / 오염도 -30%)</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" data-snack="dubai" data-target="self">🍪 두바이쿠키 (${state.snacks.dubai})</button>
          <button type="button" data-snack="mochi" data-target="self">🍓 과일찹쌀떡 (${state.snacks.mochi})</button>
          <button type="button" data-snack="pizza" data-target="self">🍕 피자설기 (${state.snacks.pizza})</button>
        </div>
      </div>
      <div class="panel-card">
        <h4>서진우에게 나눠주기 (3개 중 1개 독극물)</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" data-snack="dubai" data-target="jinwoo">🍪 두바이쿠키</button>
          <button type="button" data-snack="mochi" data-target="jinwoo">🍓 과일찹쌀떡</button>
          <button type="button" data-snack="pizza" data-target="jinwoo">🍕 피자설기</button>
        </div>
      </div>
      <div class="panel-card">
        <h4>최효선에게 양보하기 (경계심 완화)</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" data-snack="dubai" data-target="hyosun">🍪 두바이쿠키</button>
          <button type="button" data-snack="mochi" data-target="hyosun">🍓 과일찹쌀떡</button>
          <button type="button" data-snack="pizza" data-target="hyosun">🍕 피자설기</button>
        </div>
      </div>
      <div class="panel-card">
        <h4>🥤🍦 3종 세트 + 얼음 콜라 + 아이스크림 원샷</h4>
        <button type="button" id="btn-gluttony" class="btn-primary">한 번에 다 퍼먹기</button>
      </div>`
    );

    document.querySelectorAll('[data-snack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.snack;
        const target = btn.dataset.target;
        closeModal();
        if (state.snacks[kind] <= 0) {
          showDialogue('배식 불가', '남은 수량이 0개입니다.');
          return;
        }
        state.snacks[kind] -= 1;

        if (target === 'self') {
          state.hp = Math.min(state.maxHp, state.hp + 20);
          state.ap = Math.min(100, state.ap + 35);
          state.contamination = Math.max(0, state.contamination - 30);
          playUnlock();
          showDialogue('비상 간식 섭취', '기력과 집중력을 회복하고 432Hz 오염도를 낮췄습니다.');
        } else if (target === 'jinwoo') {
          if (kind === poisonSnack) {
            state.jinwooHp = Math.max(0, state.jinwooHp - 40);
            playShock();
            showDialogue('서진우', '"커헉... 이 간식에 독을 탄 거야?!" (서진우 HP -40)', 'jinwoo');
          } else {
            state.jinwooHp = Math.min(100, state.jinwooHp + 20);
            playUnlock();
            showDialogue('서진우', '"멀쩡하군. 빚을 하나 졌네." (서진우 HP +20)', 'jinwoo');
          }
        } else {
          state.hyosunHp = Math.max(10, state.hyosunHp - 20);
          playUnlock();
          showDialogue('최효선', '"어머, 꽤 맛있네요? 잠깐 봐줄게요, 후훗." (최효선 HP -20)', 'hyosun');
        }
        syncUI();
      });
    });

    const gBtn = document.getElementById('btn-gluttony');
    if (gBtn) {
      gBtn.addEventListener('click', () => {
        closeModal();
        state.hp = 1;
        syncUI();
        triggerEnding('ENDING_HELLGATE_NO_SACRIFICE');
      });
    }
  }

  function openTacticalModal() {
    openModal(
      '⚙️ 특수 전술 · 제3 생체실험실 · 자기희생',
      `<div class="panel-card">
        <h4>⚡ 1단계 : 지하 실험실 보조 배전반 (${state.powerOn ? '복구 완료' : '정전 상태'})</h4>
        <p>지침: <b>#2 냉각수 → #1 고압선 → #3 제어반</b> 순서대로 스위치를 올리십시오.</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" data-breaker="1">🔌 #1 고압선</button>
          <button type="button" data-breaker="2">❄️ #2 냉각수</button>
          <button type="button" data-breaker="3">🖥️ #3 제어반</button>
        </div>
      </div>
      <div class="panel-card">
        <h4>🧪 2단계 : 배양 수조 기밀 해독 (${state.tankStep}/3)</h4>
        <p>전력 복구 후 수조 3개를 차례대로 해독합니다.</p>
        <button type="button" id="btn-tank-step" ${!state.powerOn || state.tankStep >= 3 ? 'disabled' : ''}>🔍 다음 배양 수조 해독</button>
      </div>
      <div class="panel-card">
        <h4>🩸 3단계 : 432Hz 튜닝포크 파훼 (자기희생 결단)</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" data-sac="player" ${state.sacrifices.player ? 'disabled' : ''}>🩸 플레이어 고막 희생 (HP -20)</button>
          <button type="button" data-sac="jinwoo" ${state.sacrifices.jinwoo ? 'disabled' : ''}>🧪 서진우 신경독 희생</button>
          <button type="button" data-sac="sehee" ${state.sacrifices.sehee ? 'disabled' : ''}>📿 강세희 기억 희생</button>
        </div>
      </div>`
    );

    const expected = new Array(2, 1, 3);
    document.querySelectorAll('[data-breaker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.powerOn) return;
        const n = Number(btn.dataset.breaker);
        state.breakerSeq.push(n);
        for (let i = 0; i < state.breakerSeq.length; i += 1) {
          if (state.breakerSeq.at(i) !== expected.at(i)) {
            state.breakerSeq = new Array();
            state.hp = Math.max(1, state.hp - 8);
            playShock();
            addLog('배전반 순서 오류! 감전으로 HP -8');
            syncUI();
            return;
          }
        }
        if (state.breakerSeq.length === 3) {
          state.powerOn = true;
          playUnlock();
          openTacticalModal();
        }
      });
    });

    const tankBtn = document.getElementById('btn-tank-step');
    if (tankBtn) {
      tankBtn.addEventListener('click', () => {
        if (!state.powerOn || state.tankStep >= 3) return;
        state.tankStep += 1;
        const notes = new Array(
          '제1 수조: 강세희와 최효선의 혈연 일치율은 0.00%. 두 사람은 기억이 조작된 연적이었습니다.',
          '제2 수조: 강세희의 친어머니가 임시정부 자금줄이었고, 731부대를 속이려 자매라는 연막을 쳤습니다.',
          '제3 수조: 서진우의 본명은 [김태준]. 이제 [탈출구 열기]로 최종 3라운드 반박전에 진입합니다.'
        );
        showDialogue(`배양 수조 기밀 (${state.tankStep}/3)`, notes.at(state.tankStep - 1));
        if (state.tankStep === 3) {
          state.gateStage = 4;
          closeModal();
        } else {
          openTacticalModal();
        }
        syncUI();
      });
    }

    document.querySelectorAll('[data-sac]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const who = btn.dataset.sac;
        if (who === 'player' && state.hp <= 20) return;
        if (who === 'player') {
          state.sacrifices.player = true;
          state.hp -= 20;
        } else if (who === 'jinwoo') {
          state.sacrifices.jinwoo = true;
          state.jinwooHp = Math.max(1, state.jinwooHp - 30);
        } else if (who === 'sehee') {
          state.sacrifices.sehee = true;
        }
        state.sacrificeOrder.push(who);
        state.hyosunHp = Math.max(10, state.hyosunHp - 25);
        playUnlock();
        showDialogue('튜닝포크 무력화', '자기희생의 대가로 432Hz 공명이 약화되며 기억의 베일이 벗겨집니다.', 'hyosun');
        openTacticalModal();
        syncUI();
      });
    });
  }

  function openArchiveModal() {
    const html = Object.entries(ENDINGS).map(([flag, item]) => {
      const done = state.unlockedEndings.includes(flag);
      return `<div class="panel-card">
        <h4>${done ? `✅ ${item.title}` : '🔒 미해금 결말'}</h4>
        <p>${done ? item.desc : '병실의 선택과 희생 조건을 달성하면 기록이 열립니다.'}</p>
      </div>`;
    }).join('');
    openModal(`📖 엔딩 도감 (${state.unlockedEndings.length}/5)`, html);
  }

  function openGate1LockModal() {
    openModal(
      '🔒 1차 자물쇠 암호 입력',
      `<div class="panel-card">
        <p>${qBed.q}</p>
        <p>${qCab.q}</p>
        <input id="gate1-pw-input" type="text" maxlength="4" placeholder="4자리 숫자"
          style="width:100%; padding:10px; font-size:18px; text-align:center; letter-spacing:6px; background:#090b12; border:1px solid #38bdf8; border-radius:8px; color:#fff;">
        <button type="button" id="btn-gate1-submit" class="btn-primary">암호 해제</button>
      </div>`
    );

    const sub = document.getElementById('btn-gate1-submit');
    if (sub) {
      sub.addEventListener('click', () => {
        const val = (document.getElementById('gate1-pw-input')?.value || '').trim();
        closeModal();
        if (val === trueDoorCode) {
          state.gateStage = 3;
          playUnlock();
          showDialogue('1차 자물쇠 해제', '철창이 열렸습니다. 하단 [🧬 제3 생체실험실 진입] 버튼으로 이동하십시오.');
        } else {
          state.hp = Math.max(1, state.hp - 15);
          playShock();
          showDialogue('자물쇠 오류', `입력한 번호 [${val || '미입력'}]가 틀렸습니다. (감전 HP -15)`);
        }
        syncUI();
      });
    }
  }

  function openRebuttalModal() {
    const rounds = new Array(
      {
        spk: '강세희',
        claim: '"저와 최효선 언니는 같은 피를 나눈 이부 자매예요!"',
        ok: '📁 제1 수조 유전자 대조표 (일치율 0.00%) 제시',
        bad: '📿 회중시계 흔들기'
      },
      {
        spk: '서진우',
        claim: '"난 경무국장의 친아들이야! 아버지가 날 구하러 올 거라고!"',
        ok: '🏷️ 죄수복 명찰 [김태준] 기록 제시',
        bad: '🍪 간식 건네기'
      },
      {
        spk: '최효선',
        claim: '"난 죽은 남동생의 복수를 위해 싸운 비운의 누나야!"',
        ok: '📁 PROJECT-SIREN-432 허상 기억 문서 제시',
        bad: '🦯 링거대로 위협하기'
      }
    );

    if (state.rebuttalRound >= rounds.length) {
      triggerEnding();
      return;
    }

    const r = rounds.at(state.rebuttalRound);
    openModal(
      `⚖️ 최종 증거 반박전 (${state.rebuttalRound + 1}/3)`,
      `<div class="panel-card">
        <h4>${r.spk}의 증언</h4>
        <p>${r.claim}</p>
        <button type="button" id="btn-reb-ok" class="btn-primary">${r.ok}</button>
        <button type="button" id="btn-reb-bad">${r.bad}</button>
      </div>`
    );

    document.getElementById('btn-reb-ok')?.addEventListener('click', () => {
      state.rebuttalRound += 1;
      playUnlock();
      if (state.rebuttalRound >= rounds.length) {
        closeModal();
        triggerEnding();
      } else {
        openRebuttalModal();
      }
    });

    document.getElementById('btn-reb-bad')?.addEventListener('click', () => {
      state.hp = Math.max(1, state.hp - 15);
      playShock();
      addLog('증거 불일치로 역공 피해 (-15 HP)');
      syncUI();
    });
  }

  function openArenaSelectModal() {
    openModal(
      '🎭 등장인물 빙의 선택 (1 vs 2 실시간 결투)',
      `<div class="panel-card">
        <label for="arena-char-sel">빙의 인물</label>
        <select id="arena-char-sel" style="padding:8px; background:#090b12; color:#fff; border:1px solid #475569; border-radius:6px;">
          <option value="nurse">💉 최효선 (3초마다 원혼 역류 HP -3)</option>
          <option value="sehee">😭 강세희 (최대 HP 85 / 이동속도 상승)</option>
          <option value="jinwoo">⛓️ 서진우 (HP 40% 이하 공격력 1.8배)</option>
        </select>
        <label for="arena-wp-sel">주무기</label>
        <select id="arena-wp-sel" style="padding:8px; background:#090b12; color:#fff; border:1px solid #475569; border-radius:6px;">
          ${Object.entries(ARENA_WEAPONS).map(([k, w]) => `<option value="${k}">${w.name} (ATK ${w.atk})</option>`).join('')}
        </select>
        <label for="arena-item-sel">보조 아이템 ([Space])</label>
        <select id="arena-item-sel" style="padding:8px; background:#090b12; color:#fff; border:1px solid #475569; border-radius:6px;">
          ${Object.entries(ARENA_ITEMS).map(([k, it]) => `<option value="${k}">${it.name} (${it.uses}회)</option>`).join('')}
        </select>
        <button type="button" id="btn-launch-arena" class="btn-primary">🔥 결투장 입장</button>
      </div>`
    );

    document.getElementById('btn-launch-arena')?.addEventListener('click', () => {
      const who = document.getElementById('arena-char-sel')?.value || 'nurse';
      const wpKey = document.getElementById('arena-wp-sel')?.value || 'scalpel';
      const itemKey = document.getElementById('arena-item-sel')?.value || 'grenade';
      closeModal();
      launchArena(who, wpKey, itemKey);
    });
  }

 function launchArena(who, wpKey, itemKey) {
    document.getElementById('dnf-arena-overlay')?.remove();

    const weapon = Object.hasOwn(ARENA_WEAPONS, wpKey)
      ? ARENA_WEAPONS[wpKey]
      : ARENA_WEAPONS.scalpel;
    const item = Object.hasOwn(ARENA_ITEMS, itemKey)
      ? ARENA_ITEMS[itemKey]
      : ARENA_ITEMS.grenade;

    const sprites = {
      nurse: new Image(),
      sehee: new Image(),
      jinwoo: new Image(),
      bg: new Image()
    };
    sprites.nurse.src = IMAGES.hyosun;
    sprites.sehee.src = IMAGES.sehee;
    sprites.jinwoo.src = IMAGES.jinwoo;
    sprites.bg.src = IMAGES.bg1945;

    const overlay = document.createElement('div');
    overlay.id = 'dnf-arena-overlay';
    overlay.style.cssText =
      'position:fixed;inset:0;background:#040508;z-index:9999;display:flex;flex-direction:column;' +
      'justify-content:space-between;align-items:center;padding:12px;';
    overlay.innerHTML =
      `<div style="width:100%;max-width:960px;display:flex;justify-content:space-between;align-items:center;">
        <strong style="color:#fde047;">⚔️ 731 결투장 — ${weapon.name} + ${item.name}</strong>
        <button type="button" id="arena-exit" class="btn-hud">기권 및 나가기</button>
      </div>
      <canvas id="arena-canvas" width="960" height="460" style="width:100%;max-width:960px;background:#090b12;border:1px solid #334155;"></canvas>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" id="arena-z" class="btn-action btn-danger">⚔️ 기본기 (Z)</button>
        <button type="button" id="arena-x" class="btn-action btn-accent">💥 필살기 (X)</button>
        <button type="button" id="arena-c" class="btn-action">💨 백스텝 (C)</button>
        <button type="button" id="arena-sp" class="btn-action btn-heal">💣 아이템 (Space)</button>
      </div>`;
    document.body.appendChild(overlay);

    const ctx = document.getElementById('arena-canvas').getContext('2d');
    const maxHp = who === 'sehee' ? 85 : 120;
    const p = {
      id: who,
      name: who === 'nurse' ? '최효선' : (who === 'sehee' ? '강세희' : '서진우'),
      color: '#facc15',
      x: 200,
      y: 350,
      facing: 1,
      hp: maxHp,
      maxHp,
      atkCd: 0,
      skillCd: 0,
      dodge: 0,
      uses: item.uses,
      flash: 0
    };
    const enemies = [
      {
        id: who === 'sehee' ? 'nurse' : 'sehee',
        name: who === 'sehee' ? '최효선' : '강세희',
        color: who === 'sehee' ? '#ef4444' : '#f472b6',
        hp: 120,
        maxHp: 120,
        x: 720,
        y: 310,
        cd: 60,
        flash: 0
      },
      {
        id: who === 'jinwoo' ? 'nurse' : 'jinwoo',
        name: who === 'jinwoo' ? '최효선' : '서진우',
        color: who === 'jinwoo' ? '#ef4444' : '#60a5fa',
        hp: 130,
        maxHp: 130,
        x: 790,
        y: 405,
        cd: 75,
        flash: 0
      }
    ];
    const _pk=window.__pickArenaEnemy;const _pi=(_pk&&_pk!=="random")?enemies.findIndex(e=>e.id===_pk):-1;if(_pi>=0){const _t=enemies[_pi];enemies.length=0;enemies.push(_t);}else{enemies.splice(Math.random()<0.5?0:1,1);}
    const keys = {};
    const slashes = [];
    let running = true;
    let frame = 0;

    const finish = (won) => {
      running = false;
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      overlay.remove();
      showDialogue(
        won ? '결투장 승리' : '결투장 패배',
        won ? '두 상대를 모두 제압하고 병실 중앙으로 돌아왔습니다.' : '협공을 견디지 못하고 쓰러졌습니다.'
      );
      if (won) triggerEnding();
    };

    const attack = (dmg, range, isSkill) => {
      const hx = p.x + p.facing * (range * 0.6);
      slashes.push({ x: hx, y: p.y - 68, r: range * 0.55, facing: p.facing, color: weapon.color, life: isSkill ? 18 : 11 });
      enemies.forEach((en) => {
        if (en.hp > 0 && Math.abs(en.x - hx) <= range * 0.8 && Math.abs(en.y - p.y) <= 68) {
          en.hp = Math.max(0, en.hp - dmg);
          en.flash = 8;
          en.x = Math.max(65, Math.min(895, en.x + p.facing * 45));
        }
      });
    };

    const doZ = () => {
      if (p.atkCd <= 0) {
        p.atkCd = Math.floor(18 / weapon.speed);
        playShock();
        attack(weapon.atk, weapon.range, false);
      }
    };
    const doX = () => {
      if (p.skillCd <= 0) {
        p.skillCd = 180;
        playShock();
        attack(weapon.atk * 2, weapon.range + 60, true);
      }
    };
    const doC = () => {
      if (p.dodge <= 0) {
        p.dodge = 24;
        p.x = Math.max(65, Math.min(895, p.x - p.facing * 120));
      }
    };
    const doSp = () => {
      if (p.uses > 0) {
        p.uses -= 1;
        if (itemKey === 'ampoule') p.hp = Math.min(p.maxHp, p.hp + 35);
        else attack(45, 240, true);
      }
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
    document.getElementById('arena-z')?.addEventListener('click', doZ);
    document.getElementById('arena-x')?.addEventListener('click', doX);
    document.getElementById('arena-c')?.addEventListener('click', doC);
    document.getElementById('arena-sp')?.addEventListener('click', doSp);
    document.getElementById('arena-exit')?.addEventListener('click', () => finish(false));

    function drawFighter(unit, isPlayer) {
      const sc = 0.8 + ((unit.y - 260) / 180) * 0.35;
      const dir = isPlayer ? p.facing : (p.x >= unit.x ? 1 : -1);
      const bob = Math.sin(frame * 0.14 + unit.x * 0.05) * 3.5;
      const w = 96 * sc;
      const h = 138 * sc;

      ctx.save();
      ctx.translate(unit.x, unit.y);
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 42 * sc, 12 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = unit.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 34 * sc, 9 * sc, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(0, -bob);
      ctx.scale(dir, 1);
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h, w, h, 14 * sc);
      ctx.save();
      ctx.clip();
      const img = sprites[unit.id];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -w / 2, -h, w, h);
      } else {
        ctx.fillStyle = unit.color;
        ctx.fillRect(-w / 2, -h, w, h);
      }
      if (unit.flash > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(-w / 2, -h, w, h);
      }
      ctx.restore();
      ctx.strokeStyle = unit.color;
      ctx.lineWidth = isPlayer ? 3 : 2;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = isPlayer ? '#fde047' : '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isPlayer ? '★ ' + unit.name : unit.name, 0, -h - 14 - bob);
      if (!isPlayer) {
        ctx.fillStyle = '#09090b';
        ctx.fillRect(-34, -h - 8 - bob, 68, 5);
        ctx.fillStyle = unit.color;
        ctx.fillRect(-33, -h - 7 - bob, 66 * (unit.hp / unit.maxHp), 3);
      }
      ctx.restore();
    }

    function loop() {
      if (!running) return;
      frame += 1;
      const spd = who === 'sehee' ? 5.2 : 4.3;
      if (keys.arrowleft || keys.a) { p.x -= spd; p.facing = -1; }
      if (keys.arrowright || keys.d) { p.x += spd; p.facing = 1; }
      if (keys.arrowup || keys.w) p.y -= spd * 0.7;
      if (keys.arrowdown || keys.s) p.y += spd * 0.7;
      p.x = Math.max(60, Math.min(900, p.x));
      p.y = Math.max(265, Math.min(440, p.y));
      if (p.atkCd > 0) p.atkCd -= 1;
      if (p.skillCd > 0) p.skillCd -= 1;
      if (p.dodge > 0) p.dodge -= 1;
      if (p.flash > 0) p.flash -= 1;
      if (who === 'nurse' && frame % 180 === 0) p.hp = Math.max(1, p.hp - 3);

      enemies.forEach((en) => {
        if (en.hp <= 0) return;
        if (en.flash > 0) en.flash -= 1;
        const dx = p.x - en.x;
        const dy = p.y - en.y;
        if (Math.abs(dx) > 78) en.x += Math.sign(dx) * 2.4;
        if (Math.abs(dy) > 18) en.y += Math.sign(dy) * 1.8;
        en.cd -= 1;
        if (en.cd <= 0 && Math.abs(dx) <= 88 && Math.abs(dy) <= 38 && p.dodge === 0) {
          p.hp = Math.max(0, p.hp - 12);
          p.flash = 8;
          en.cd = 85;
        }
      });

      if (p.hp <= 0) { finish(false); return; }
      if (enemies.every((en) => en.hp <= 0)) { finish(true); return; }

      ctx.clearRect(0, 0, 960, 460);
      if (sprites.bg.complete && sprites.bg.naturalWidth > 0) {
        ctx.globalAlpha = 0.42;
        ctx.drawImage(sprites.bg, 0, 0, 960, 250);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = '#120d14';
        ctx.fillRect(0, 0, 960, 250);
      }

      const fg = ctx.createLinearGradient(0, 240, 0, 460);
      fg.addColorStop(0, '#141018');
      fg.addColorStop(1, '#261e23');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 240, 960, 220);

      const list = [
        { y: p.y, u: p, isP: true },
        ...enemies.filter((e) => e.hp > 0).map((e) => ({ y: e.y, u: e, isP: false }))
      ].sort((a, b) => a.y - b.y);
      list.forEach((it) => drawFighter(it.u, it.isP));

      for (let i = slashes.length - 1; i >= 0; i -= 1) {
        const sl = slashes[i];
        sl.life -= 1;
        ctx.strokeStyle = sl.color;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, sl.r, sl.facing > 0 ? -0.9 : 2.2, sl.facing > 0 ? 0.9 : 4.0);
        ctx.stroke();
        if (sl.life <= 0) slashes.splice(i, 1);
      }

      ctx.fillStyle = '#18181b';
      ctx.fillRect(20, 18, 240, 16);
      ctx.fillStyle = p.hp <= 30 ? '#ef4444' : '#22c55e';
      ctx.fillRect(20, 18, 240 * (p.hp / p.maxHp), 16);
      ctx.strokeStyle = '#fde047';
      ctx.strokeRect(20, 18, 240, 16);
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  function triggerEnding(forcedFlag = null) {
if (state.ended) return;
state.ended = true;
let flag = forcedFlag || 'ENDING_HELLGATE_NO_SACRIFICE';
const firstSac = state.sacrificeOrder.at(0);
if (!forcedFlag) {
if (state.sacrificeOrder.length >= 2) flag = 'ENDING_SCARRED_HELLGATE';
else if (firstSac === 'player') flag = 'ENDING_SILENT_RIVALRY';
else if (firstSac === 'jinwoo') flag = 'ENDING_BROKEN_FANG_TRUTH';
else if (firstSac === 'sehee') flag = 'ENDING_HOLLOW_RIVAL';
}
if (!state.unlockedEndings.includes(flag)) {
state.unlockedEndings.push(flag);
localStorage.setItem(STORAGE_KEY_ENDINGS, JSON.stringify(state.unlockedEndings));
}
const prevLoop = Number(localStorage.getItem(STORAGE_KEY_LOOP) || '1');
localStorage.setItem(STORAGE_KEY_LOOP, String(prevLoop + 1));
const gate = document.getElementById('hellgate-cutscene');
if (gate) gate.classList.add('opening');
setTimeout(() => {
if (gate) gate.classList.remove('opening');
const end = Object.hasOwn(ENDINGS, flag)
? ENDINGS[flag]
: ENDINGS.ENDING_HELLGATE_NO_SACRIFICE;
openModal(
end.title,
`<div class="panel-card">
<p>${end.desc}</p>
<p>해금된 엔딩: ${state.unlockedEndings.length}/5 · 누적 루프: #${prevLoop + 1}</p>
<button type="button" id="btn-end-reload" class="btn-primary">${inLobby ? '결말 확인' : '다시 루프 속으로 (처음부터)'}</button>
</div>`
);
      // 결말 id 는 room4/config.js info.endings 세 번째 값과 같아야 함. 배드 엔딩은 로비 실패, 나머지는 탈출
      toLobby({ type: 'room-ending', id: flag });
      leaveEnding = () => {
        if (!inLobby) return window.location.reload();
        toLobby(end === ENDINGS.ENDING_HELLGATE_NO_SACRIFICE ? { type: 'escape-fail', reason: flag } : { type: 'escape-clear', roomId: 4, ending: flag });
      };
      document.getElementById('btn-end-reload')?.addEventListener('click', leaveEnding);
      syncUI();
    }, 1500);
  }

  async function handleChatSend() {
    const inp = document.getElementById('live-chat-input');
    const msg = (inp?.value || '').trim();
    if (!msg) return;
    inp.value = '';
    addLog('나: "' + msg + '"');

    if (AI_PROXY_URL) {
      try {
        const res = await fetch(AI_PROXY_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: msg, gateStage: state.gateStage })
        });
        const data = await res.json();
        if (data.dialogue) {
          showDialogue(data.speaker || '최효선', data.dialogue, data.card || 'hyosun');
          return;
        }
      } catch {
// 프록시 오류 시 로컬 대사로 전환
      }
    }

    if (msg.includes('김태준') || msg.includes('명찰')) {
      showDialogue('서진우', '"...죄수복 명찰을 유심히 봤나 보군. 그 이름을 계속 부르면 신경 회로가 먼저 끊어질 걸?"', 'jinwoo');
    } else if (msg.includes('자매') || msg.includes('어머니') || msg.includes('엄마')) {
      showDialogue('강세희', '"어머니 이야기는 함부로 꺼내지 마세요. 살아남아 나가는 건 나 하나뿐이니까."', 'sehee');
    } else if (msg.includes('동생') || msg.includes('432') || msg.includes('이중간첩')) {
      showDialogue('최효선', '"증거도 없이 떠들어 봐야 이 병실에선 아무 힘도 없어요, 후훗."', 'hyosun');
    } else {
      showDialogue('최효선', '"' + msg + '"...? 시간이 줄어드는데 유언 치곤 시시하네요.', 'hyosun');
    }
  }
function startMainLoop() {
if (mainLoopId) clearInterval(mainLoopId);
mainLoopId = setInterval(() => {
if (!state.started || state.ended) return;
tickCount += 1;
state.timeLeft -= 1;
if (tickCount % 14 === 0) {
state.contamination = Math.min(100, state.contamination + 7);
if (state.contamination >= 100) {
state.contamination = 55;
state.hp = Math.max(1, state.hp - 15);
playShock();
addLog('432Hz 오염 폭주! HP -15');
}
}
if (state.timeLeft <= -60) {
triggerEnding('ENDING_HELLGATE_NO_SACRIFICE');
}
syncUI();
}, 1000);
}
function bindControls() {
    document.getElementById('btn-open-door')?.addEventListener('click', () => {
      initAudio();
      playUnlock();
      const sel = document.getElementById('intro-time-select');
      state.timeLeft = sel ? Number(sel.value) : 510;
      document.getElementById('intro-title-view')?.classList.add('hidden');
      document.getElementById('intro-prologue-view')?.classList.remove('hidden');

      const lines = [
        '지독한 포르말린 냄새와 귓가를 맴도는 낮은 공명음 속에서 눈을 떴다.',
        '경무국장 아들이라는 사내, 그리고 어딘가 낯익은 두 여인.',
        '이곳에서 빠져나가려면 무언가를 버려야만 한다.'
      ];
      const box = document.getElementById('prologue-lines');
      if (box) {
        box.innerHTML = '';
        lines.forEach((line, idx) => {
          setTimeout(() => {
            const p = document.createElement('p');
            p.textContent = line;
            box.appendChild(p);
          }, idx * 550);
        });
      }
    });

    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      state.started = true;
      document.getElementById('intro-overlay')?.classList.remove('active');
      addLog('병실의 무거운 철문이 닫히며 조사가 시작됩니다.');
      startMainLoop();
      syncUI();
    });

    document.getElementById('btn-sound')?.addEventListener('click', (e) => {
      isSoundOn = !isSoundOn;
      e.currentTarget.textContent = isSoundOn ? '🔊 사운드 ON' : '🔇 사운드 OFF';
    });

    document.getElementById('btn-reset-game')?.addEventListener('click', () => window.location.reload());
    document.getElementById('btn-death-reset')?.addEventListener('click', () => window.location.reload());

    document.getElementById('btn-revive')?.addEventListener('click', () => {
      state.hp = 60;
      document.getElementById('death-overlay')?.classList.remove('active');
      showDialogue('의식 복귀', '거친 숨을 몰아쉬며 바닥에서 다시 몸을 일으켰습니다. (HP 60 회복)');
      syncUI();
    });

    document.getElementById('btn-rest-ap')?.addEventListener('click', () => {
      state.ap = Math.min(100, state.ap + 30);
      state.contamination = Math.min(100, state.contamination + 8);
      playPulse();
      syncUI();
    });

    document.getElementById('btn-investigate')?.addEventListener('click', () => {
      const missing = new Array();
      if (!state.spots.bed) missing.push('🛏️ 철제 침대');
      if (!state.spots.cabinet) missing.push('💊 낡은 약장');
      if (!state.spots.mirror) missing.push('🪞 깨진 거울');
      if (!state.spots.vent) missing.push('🫁 낡은 환기구');
      const guideText = missing.length
        ? '남은 구역 핀을 클릭하십시오: ' + missing.join(' · ')
        : '4개 구역 탐색 완료. [탈출구 열기]를 누르십시오.';
      showDialogue('수색 가이드', guideText);
    });

    document.getElementById('btn-attack')?.addEventListener('click', () => {
      if (state.ap < 15) {
        showDialogue('집중력 한계', '행동력(AP)이 부족합니다.');
        return;
      }
      state.ap -= 15;
      playShock();
      flashStage();
      const dmg = state.equipped.atk + Math.floor(Math.random() * 10);
      state.hyosunHp = Math.max(0, state.hyosunHp - dmg);
      const counter = state.sacrificeOrder.length > 0 ? 0 : Math.floor(Math.random() * 8) + 6;
      state.hp = Math.max(0, state.hp - counter);
      const reply = '"꽤 아프네요? 하지만 이 정도로는 튜닝포크를 멈출 수 없어요." (효선 -' + dmg + ' / 내 HP -' + counter + ')';
      showDialogue('최효선', reply, 'hyosun');
      if (state.hp <= 0) document.getElementById('death-overlay')?.classList.add('active');
      else if (state.hyosunHp <= 0) triggerEnding();
      syncUI();
    });
document.getElementById('btn-snack-menu')?.addEventListener('click', openSnackModal);
document.getElementById('btn-arena-menu')?.addEventListener('click', openArenaSelectModal);
document.getElementById('btn-morphine')?.addEventListener('click', () => {
if (state.morphineUsed || state.hp > 35) return;
state.morphineUsed = true;
state.hp = Math.min(state.maxHp, state.hp + 45);
state.contamination = Math.max(0, state.contamination - 40);
playUnlock();
showDialogue('응급 처치', '모르핀 앰플을 주사해 체력 +45를 회복하고 오염도를 낮췄습니다.');
syncUI();
});
document.getElementById('btn-biolab-toggle')?.addEventListener('click', () => {
state.inBioLab = true;
const bg = document.getElementById('stage-parallax-bg');
if (bg) bg.style.backgroundImage = `url("${IMAGES.bg1945}")`;
const loc = document.getElementById('hud-location');
if (loc) loc.textContent = '제2구역 : 지하 제3 생체실험실';
playUnlock();
showDialogue('1945 · 지하 제3 생체실험실', '상단 [전술 · 실험실]을 열어 배전반(#2 → #1 → #3)과 배양 수조 3단계를 해독하십시오.');
syncUI();
});
document.getElementById('btn-escape')?.addEventListener('click', () => {
if (state.gateStage === 1) {
showDialogue('1관문 잠금', '병실 위쪽 4개 구역(침대·약장·거울·환기구)을 먼저 모두 탐색하십시오.');
} else if (state.gateStage === 2) {
openGate1LockModal();
} else if (state.gateStage === 3) {
showDialogue('3관문 잠금', '[제3 생체실험실 진입] 후 [전술 · 실험실]에서 배전반과 배양 수조 3단계를 해독하십시오.');
} else {
openRebuttalModal();
}
});
document.querySelector('[data-modal="tactical"]')?.addEventListener('click', openTacticalModal);
document.querySelector('[data-modal="archive"]')?.addEventListener('click', openArchiveModal);
document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
if (e.target.id === 'modal-backdrop') closeModal();
});
document.getElementById('vn-box')?.addEventListener('click', () => {
if (typeTimer) {
clearInterval(typeTimer);
typeTimer = null;
const txt = document.getElementById('vn-text');
if (txt) txt.textContent = fullDialogue;
}
});
document.getElementById('live-chat-send')?.addEventListener('click', handleChatSend);
document.getElementById('live-chat-input')?.addEventListener('keydown', (e) => {
if (e.key === 'Enter') handleChatSend();
});
document.addEventListener('keydown', (e) => {
if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
 const k = e.key.toLowerCase();
      if (k === 'escape') closeModal();
      else if (k === 't') openTacticalModal();
      else if (k === 'e') openArchiveModal();
    });
}

   function init() {
    setupPortraitsAndPins();
    bindControls();
    syncUI();

    const tellTime = () => toLobby({ type: 'room-time', left: Math.max(0, state.timeLeft) });   // 00:00 뒤 60초 유예는 0으로 알림
    tellTime();
    setInterval(tellTime, 1000);
    window.addEventListener('message', (e) => {   // 로비 상단 [힌트] 단추
      if (e.source !== window.parent || e.data?.type !== 'room-ask-hint' || !state.started || state.ended) return;
      if (state.gateStage <= 2) document.getElementById('btn-investigate')?.click();
      else showDialogue('수색 가이드', document.getElementById('quest-text')?.textContent || '');
      toLobby({ type: 'room-hint', free: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
}
})();
