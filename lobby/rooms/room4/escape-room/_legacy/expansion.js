var el = (tag, text, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; if (tag === "button") n.type = "button"; return n; };
(() => {
  'use strict';

  const STORE_ENDS = 'siren432_archive_40';
  const STORE_SHARDS = 'siren432_blood_shards';
  const STORE_PERKS = 'siren432_perks';

  const loadJson = (k, fb) => {
    try {
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fb;
    } catch {
      return fb;
    }
  };
  const saveJson = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  };
var ARCHIVE_40 = [
    ['e01', '⚖️ [진 엔딩] 거짓된 버튼을 거부한 자의 속죄', '단서 확보 후 비정한 생존을 택함'],
    ['e02', '🕳️ [히든 엔딩] 지하 심연의 제단과 피의 재림', '비밀 순서로 지하 계단을 개방함'],
    ['e03', '🩸 [혈투 제압 엔딩] 뒤바뀐 실험대, 괴물이 된 생존자', '정면 격투로 최효선을 제압함'],
    ['e04', '🦈 [1910 한일병합의 죠스 엔딩] 0815라는 달콤한 거짓', '함정 암호 0815를 입력함'],
    ['e05', '🕷️ [통수 배드 엔딩] 독거미의 입맞춤', '달콤한 유혹 직후 반격 타이밍을 놓침'],
    ['e06', '🔥 [이중 반전 지옥 엔딩] 발악 끝에 열어젖힌 지옥의 아가리', '배신 직후 발악에 성공했으나 지옥문과 마주함'],
    ['e07', '🗡️ [삼각 배신 엔딩] 공범의 칼날과 버려진 장기말', '서진우의 정체 폭로 후 항복함'],
    ['e08', '🔥 [진·삼각 지옥 엔딩] 탈출한 자들을 맞이하는 대지옥', '금고 단서로 서진우와 동반 탈출함'],
    ['e09', '♾️ [진·뫼비우스의 띠 엔딩] 영원한 나락의 굴레', '재공조와 희생 끝에 다시 07:00으로 회귀함'],
    ['e10', '🥀 [구걸자의 말로 엔딩] 망가진 꼭두각시의 착각', '거짓 힌트에 의존해 환각에 갇힘'],
    ['e11', '😭 [눈물의 신파 엔딩] 가장 착한 제물의 핏빛 속죄', '스스로 선량한 제물을 자처함'],
    ['e12', '👑 [하드 스릴러 진실 엔딩] 깨어난 최초의 설계자', '설계자 기억을 되찾고 실험대를 뒤집음'],
    ['e13', '🌙 [붉은 촛불의 덫 엔딩] 달콤한 디저트 뒤의 신경 독소', '취향 저격 간식 양보 후 마비됨'],
    ['e14', '💉 [진실 망각 엔딩] 스스로 택한 백지의 구원', '망각의 주사제를 본인에게 투여함'],
    ['e15', '🕊️ [거짓 구원 엔딩] 균형 잡힌 죄인들의 지하 2층', '세 사람의 선악을 50%로 맞춤'],
    ['e16', '⛓️ [영원한 유린 엔딩] 배신과 자기희생의 뫼비우스', '동료를 배신하고 자기희생을 바침'],
    ['e17', '🕷️ [함정 수집가의 나락 엔딩] 731호 영구 표본', '함정 번호 4444를 입력함'],
    ['e18', '💰 [역설의 군자금 엔딩] 저주받은 힌트가 살린 임시정부', '통신망 역류로 백합화 계좌에 송금함'],
    ['e19', '🎭 [8월 16일 위선자의 뫼비우스] 시궁창의 굴레', '8월 16일 독립투사 가면을 선택함'],
    ['e20', '🐍 [8월 14일 회개와 17일 재친일] 사흘 만의 본성', '8월 14일 알리바이 후 다시 변절함'],
    ['e21', '👻 [원혼의 환생 심판 엔딩] 15년 만에 깨어난 칼날', '1930년 사망진단서를 폭로함'],
    ['e22', '😭 [야누스의 단두대 엔딩] 눈물 뒤 독사의 송곳니', '강세희의 눈물 연기에 속아 넘어감'],
    ['e23', '🥀 [패륜의 역설 엔딩] 임시정부 자금줄이 어머니였다니', '백합화 비밀 장부의 주인을 폭로함'],
    ['e24', '📻 [무전기의 꼭두각시 엔딩] 가짜 구조 신호의 독가스실', '무전기 지령대로 비상 밸브를 엶'],
    ['e25', '📻 [거짓 교신의 제물 엔딩] 세뇌된 제3자의 광란', '무전기에 세뇌된 동료들을 방치함'],
    ['e26', '📡 [무전기 역해킹 엔딩] 되돌려 꽂은 역류 주파수', '1930 주파수로 통제실을 역해킹함'],
    ['e27', '📰 [가짜 영웅 연대 엔딩] 8월 16일의 거짓 영웅담', '4인 전원 생존 전문을 타전함'],
    ['e28', '🥀 [냉혹한 희생극 엔딩] 호구의 눈물과 악한 세상', '속죄 처형대에 스스로 목을 검'],
    ['e29', '🧬 [실험체 02호의 폭주] 가짜 아버지를 물어뜯은 인형', '김태준 호적 조작서를 폭로함'],
    ['e30', '👑 [자매 상잔의 붉은 왕좌] 언니를 봉인한 동생', '강세희 편에 서서 최효선을 봉인함'],
    ['e31', '⚔️ [피의 자매 동반 추락] 허상의 동생과 찢긴 혈육', '남동생이 허상임을 폭로함'],
    ['e32', '🔮 [서번트 흑막: 김태준] 학대가 낳은 천재의 장기판', '김태준 명찰로 제2인격을 깨움'],
    ['e33', '⚡ [부서진 튜닝포크 엔딩] 5초 신경 역전', '보랏빛 최면 파동을 통각으로 깸'],
    ['e34', '🪞 [침묵의 새벽 엔딩] 모두가 길을 비켜준 탈출', '정체를 모른 채 침묵 속에 걸어 나감'],
    ['e35', '🕊️ [무결한 자의 비극 엔딩] 괴물이 되지 않은 자의 현실', '잔혹성 0%로 비상 탈출구에 도달함'],
    ['e36', '👁️ [지하 통제실의 감시자] 다음 실험체를 맞는 새 간수', '지하 총괄 통제석에 앉음'],
    ['e37', '🧪 [포르말린 표본실 엔딩] 유리병 속 산 제물', '지하 표본 수조 레버를 당김'],
    ['e38', '🩸 [답정너의 단두대 엔딩] 혀를 놀린 자의 최후', '외모·점수 함정 질문에 대답함'],
    ['e39', '🍬 [급성 당뇨·갈증·배탈 나락] 디저트 3종+콜라+아이스크림', '폭식 벌칙 콤보를 들이부음'],
    ['e40', '🌫️ [미완의 원고 엔딩] 닿지 못한 마지막 문장', '작가 지망생 최효선의 습작 잔향을 스침']
  ].map(([id, title, cond]) => ({ id, title, cond }));
var GEAR = [
    { id: 'g_scalpel', grade: '레어', color: '#60a5fa', name: '🔪 혈흔의 외과용 메스', atk: 14, desc: '출혈 추가타 +6' },
    { id: 'g_pipe', grade: '레어', color: '#60a5fa', name: '🦯 파쇄의 강철 링거대', atk: 20, desc: '독침 사거리 제압' },
    { id: 'g_stun', grade: '유니크', color: '#f472b6', name: '⚡ 테슬라 고압 충격봉', atk: 26, desc: '신경 경직 & 감전' },
    { id: 'g_dagger', grade: '유니크', color: '#f472b6', name: '🗡️ 암살자의 은장도 : 백야', atk: 30, desc: '치명타 +12 폭발' },
    { id: 'g_flamer', grade: '에픽', color: '#fb923c', name: '🔥 연옥의 화염방사기', atk: 38, desc: '광역 화상 소각' },
    { id: 'g_mythic', grade: '신화', color: '#e879f9', name: '🌌 아포칼립스 432Hz 절단기', atk: 50, desc: '공명 파동 절단 & 흡혈' }
  ];
var RELICS = [
    { id: 'r_thermo', name: '🌡️ 금 간 수은 체온계', text: '거짓말 탐지: 강세희와 최효선의 혈연 일치율은 0.00%, 남동생 기억은 432Hz가 심은 허상입니다.' },
    { id: 'r_musicbox', name: '🎶 동생의 낡은 오르골 (역방향)', text: '태엽을 거꾸로 감자 1930년 수술실의 비명과 "서진우의 본명은 김태준"이라는 녹음이 흘러나옵니다.' },
    { id: 'r_photo', name: '📸 찢어진 가족사진 반쪽', text: '어머니(암호명: 백합화)와 두 여자만 찍혀 있을 뿐, 남동생의 모습은 어디에도 없습니다.' },
    { id: 'r_film', name: '🎞️ 8mm 영사기 필름 조각', text: '윤태식 원장(사토 겐지)이 PROJECT-SIREN-432 기억 덧씌우기 실험을 결재하는 영상입니다.' },
    { id: 'r_manuscript', name: '📄 반쯤 탄 원고지 #04', text: '1945년 경성에 있을 리 없는 만년필 잉크 냄새와 희미한 자명종 소리가 스쳐 지나갑니다.' }
  ];
var QUIZZES = [
    {
      cat: '고대 미술사 심문',
      q: '기원전 5세기 아테네에서 명암법(스키아그라피아)을 창시해 "그림자 화가"라 불린 화가는?',
      a: '제욱시스',
      b: '아폴로도로스',
      ok: 'b',
      winEnd: 'e21',
      loseEnd: 'e10'
    },
    {
      cat: '고대 미술사 심문',
      q: '알렉산드로스 대왕이 초상화를 오직 이 사람에게만 그리게 한 궁정 화가는?',
      a: '파라시오스',
      b: '아펠레스',
      ok: 'b',
      winEnd: 'e26',
      loseEnd: 'e17'
    },
    {
      cat: '황당 넌센스 심문',
      q: '콩쥐의 밑 빠진 독을 고쳐주러 나타난 존재는?',
      a: '독수리 오형제 (독 수리)',
      b: '울고 있는 두꺼비',
      ok: 'a',
      winEnd: 'e27',
      loseEnd: 'e24'
    },
    {
      cat: '황당 넌센스 심문',
      q: '전쟁이 터졌을 때 가장 먼저 놀라서 도망가는 나무는?',
      a: '소나무',
      b: '전나무 (전쟁 났어 나무야)',
      ok: 'b',
      winEnd: 'e18',
      loseEnd: 'e25'
    },
    {
      cat: '답정너 함정 (6초 침묵만 생존)',
      q: '최효선: "나랑 수간호사 강세희랑 둘 중에 누가 더 이뻐요?"',
      a: '😍 최효선 간호사님이 압도적이에요!',
      b: '😇 강세희 수간호사가 더 청순해요!',
      ok: 'silence',
      loseEnd: 'e38'
    },
    {
      cat: '답정너 함정 (6초 침묵만 생존)',
      q: '최효선: "이 병실 지배자인 나한테 점수를 매긴다면 30점? 100점?"',
      a: '📉 냉정하게 30점',
      b: '💯 아부하며 100점',
      ok: 'silence',
      loseEnd: 'e38'
    }
  ];
var SHOP_ITEMS = [
    ['p_time', '⏳ 뒤틀린 모래시계 각인', 200, '루프 시작 시 시간 여유 확보'],
    ['p_hp', '💉 특무대 강철 혈청', 250, '피격 저항 강화'],
    ['p_radar', '🧭 심연의 함정 감지기', 300, '0815 · 4444 함정 코드 식별']
  ];
var unlocked = new Set(loadJson(STORE_ENDS, []));
var perks = new Set(loadJson(STORE_PERKS, []));
  let shards = Number(localStorage.getItem(STORE_SHARDS) || '300');

  function setDialogue(speaker, text) {
    const spk = document.getElementById('vn-speaker');
    const txt = document.getElementById('vn-text');
    if (spk) spk.textContent = speaker;
    if (txt) txt.textContent = text;
  }

  function unlockEnd(id) {
    const item = ARCHIVE_40.find((x) => x.id === id);
    if (!item) return;
    if (!unlocked.has(id)) {
      unlocked.add(id);
      saveJson(STORE_ENDS, Array.from(unlocked));
      shards += 100;
      localStorage.setItem(STORE_SHARDS, String(shards));
    }
    const log = document.getElementById('compact-log');
    if (log) {
      const div = el('div', '• [도감 기록] ' + item.title + ' (+혈석 100)');
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
    }
    const cnt = document.getElementById('hud-ending-cnt');
    if (cnt) cnt.textContent = unlocked.size + '/40';
  }

  function openExtModal(titleText, nodes) {
    const backdrop = document.getElementById('modal-backdrop');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-content');
    if (!backdrop || !title || !body) return;
    title.textContent = titleText;
    body.replaceChildren(...nodes);
    backdrop.classList.remove('hidden');
    backdrop.classList.add('open');
  }
  function openVault(tab = 'gear') {
    const tabBar = el('div');
    tabBar.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';
    const tabSpecs = [
      ['gear', '⚔️ 무기 6종'],
      ['relic', '🧰 유품 · 스토리'],
      ['quiz', '⚠️ 돌발 심문'],
      ['dex', '📖 결말 40종 (' + unlocked.size + '/40)'],
      ['shop', '💎 혈석 (' + shards + ')']
    ];
    tabSpecs.forEach(([key, label]) => {
      const b = el('button', label, 'btn-hud');
      b.dataset.vtab = key;
      if (key === tab) {
        b.style.borderColor = '#fde047';
        b.style.color = '#fde047';
      }
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        openVault(key);
      });
      tabBar.appendChild(b);
    });

    const nodes = [tabBar];

    if (tab === 'gear') {
      GEAR.forEach((g) => {
        const card = el('div', null, 'panel-card');
        card.style.borderColor = g.color;
        const h4 = el('h4', '[' + g.grade + '] ' + g.name + ' (ATK +' + g.atk + ')');
        h4.style.color = g.color;
        const btn = el('button', '장착하기');
        btn.addEventListener('click', () => {
          const badge = document.getElementById('hud-weapon');
          if (badge) badge.textContent = '[' + g.grade + '] ' + g.name + ' (+' + g.atk + ')';
          const art = document.getElementById('center-artifact');
          if (art) art.textContent = '장착 병기 : ' + g.name + ' (공격력 +' + g.atk + ')';
          window.dispatchEvent(new CustomEvent('room4:equip', {
            detail: { id: g.id, name: g.name, atk: g.atk }
          }));
          unlockEnd('e03');
        });
        card.append(h4, el('p', g.desc), btn);
        nodes.push(card);
      });
    } else if (tab === 'relic') {
      RELICS.forEach((r) => {
        const card = el('div', null, 'panel-card');
        const btn = el('button', '기록 해독');
        btn.addEventListener('click', () => {
          setDialogue(r.name, r.text);
          unlockEnd(r.id === 'r_manuscript' ? 'e40' : 'e31');
        });
        card.append(el('h4', r.name), el('p', r.text), btn);
        nodes.push(card);
      });
    } else if (tab === 'quiz') {
      const qCard = el('div', null, 'panel-card');
      const qBtn = el('button', '지금 심문 시작');
      qBtn.addEventListener('click', runQuiz);
      qCard.append(
        el('h4', '최효선의 돌발 심문 (고대 화가 · 넌센스 · 답정너 침묵)'),
        el('p', '답정너 질문은 6초 동안 아무 버튼도 누르지 않아야 생존합니다.'),
        qBtn
      );

      const gCard = el('div', null, 'panel-card');
      const gBtn = el('button', '원샷 벌칙 실행');
      gBtn.addEventListener('click', () => {
        setDialogue(
          '🍬 혈당 999mg/dL · 사골국물 변이',
          '두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림을 들이붓자 바닥의 핏자국이 12시간 고아낸 뽀얀 사골육수로 변했습니다.'
        );
        unlockEnd('e39');
      });
      gCard.append(
        el('h4', '🥤🍦 디저트 3종 + 얼음 콜라 + 바닐라 아이스크림 원샷'),
        el('p', '혈당 999mg/dL 폭식 벌칙 및 사골국물 변이 이벤트를 실행합니다.'),
        gBtn
      );
      nodes.push(qCard, gCard);
    } else if (tab === 'dex') {
      ARCHIVE_40.forEach((e, i) => {
        const card = el('div', null, 'panel-card');
        const heading = unlocked.has(e.id)
          ? '✅ #' + (i + 1) + ' ' + e.title
          : '🔒 #' + (i + 1) + ' 미해금 결말';
        card.append(el('h4', heading), el('p', e.cond));
        nodes.push(card);
      });
    } else {
      SHOP_ITEMS.forEach(([id, name, cost, desc]) => {
        const owned = perks.has(id);
        const card = el('div', null, 'panel-card');
        const btn = el('button', owned ? '보유 중' : '구매');
        btn.disabled = owned;
        btn.addEventListener('click', () => {
          if (shards < cost) return;
          shards -= cost;
          localStorage.setItem(STORE_SHARDS, String(shards));
          perks.add(id);
          saveJson(STORE_PERKS, Array.from(perks));
          openVault('shop');
        });
        card.append(
          el('h4', name + ' (' + (owned ? '장착됨' : '💎 ' + cost) + ')'),
          el('p', desc),
          btn
        );
        nodes.push(card);
      });
    }

    openExtModal('🧰 통합 아카이브 · 결말 ' + unlocked.size + '/40', nodes);
  }
  let activeQuiz = null;

  function applyQuizStat(hpDelta, contamDelta) {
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

  function runQuiz() {
    const q = QUIZZES[Math.floor(Math.random() * QUIZZES.length)];
    let done = false;

    const finishQuiz = (speaker, line, endId, hpDelta, contamDelta) => {
      if (done) return;
      done = true;
      activeQuiz = null;
      clearTimeout(timer);
      document.getElementById('modal-backdrop')?.classList.remove('open');
      applyQuizStat(hpDelta, contamDelta);
      setDialogue(
        speaker,
        line + ' (HP ' + (hpDelta >= 0 ? '+' : '') + hpDelta + ' / 오염 ' + (contamDelta >= 0 ? '+' : '') + contamDelta + '%)'
      );
      unlockEnd(endId);
    };

    const timer = setTimeout(() => {
      if (q.ok === 'silence') {
        finishQuiz(
          '🤐 침묵 생존 성공',
          '최효선: "입 다물고 버티네요? 영리한 처세라 이번만 살려주죠."',
          'e34',
          10,
          -12
        );
      } else {
        finishQuiz(
          '⏳ 심문 시간 초과',
          '최효선: "6초 안에 답도 못 내놓다니, 역시 실망이네요."',
          'e10',
          -10,
          12
        );
      }
    }, 6000);

    const pick = (choice) => {
      const chosenText = choice === 'a' ? q.a : q.b;
      if (q.ok === 'silence') {
        finishQuiz(
          '최효선 (싸늘하게 웃으며)',
          '"' + chosenText + '"? 혀를 놀리신 대가입니다. 입 다물고 계셨어야죠.',
          q.loseEnd,
          -14,
          16
        );
      } else if (q.ok === choice) {
        finishQuiz(
          '최효선 (눈썹을 찌푸리며)',
          '"칫, 맞혀 버리네요? 이번 한 번만 넘어가 드리죠."',
          q.winEnd,
          8,
          -10
        );
      } else {
        finishQuiz(
          '최효선 (비웃으며)',
          '"' + chosenText + '"라니, 역시 헛다리네요. 후훗."',
          q.loseEnd,
          -12,
          14
        );
      }
    };

    activeQuiz = { q, finishQuiz };

    const card = el('div', null, 'panel-card');
    const btnA = el('button', q.a);
    const btnB = el('button', q.b);
    btnA.addEventListener('click', () => pick('a'));
    btnB.addEventListener('click', () => pick('b'));
    card.append(
      el('p', q.q),
      el('p', '💡 하단 자유 채팅창에 정답 키워드를 직접 입력해도 판정됩니다.'),
      btnA,
      btnB
    );

    openExtModal('⚠️ ' + q.cat + ' (제한시간 6초)', [card]);
  }

  function judgeChatQuiz() {
    if (!activeQuiz) return;
    const inp = document.getElementById('live-chat-input');
    const raw = (inp?.value || '').trim();
    if (!raw) return;

    const { q, finishQuiz } = activeQuiz;
    if (q.ok === 'silence') {
      const isSilentWord = raw.includes('침묵') || raw.includes('...') || raw.includes('노코멘트');
      if (isSilentWord) {
        finishQuiz('🤐 침묵 선언 성공', '최효선: "굳이 말로 침묵을 고르시다니, 봐드리죠."', 'e34', 10, -12);
      } else {
        finishQuiz('최효선 (싸늘하게 웃으며)', '"' + raw + '"라고 대답하셨죠? 답정너 함정입니다.', q.loseEnd, -14, 16);
      }
      return;
    }

    const answerText = q.ok === 'a' ? q.a : q.b;
    const keyword = answerText.split(' ')[0];
    if (raw.includes(keyword)) {
      finishQuiz(
        '최효선 (눈을 크게 뜨며)',
        '채팅으로 "' + keyword + '"를 바로 짚어내다니, 인정하죠.',
        q.winEnd,
        12,
        -15
      );
    } else {
      finishQuiz(
        '최효선 (비웃으며)',
        '"' + raw + '"는 틀렸습니다. 정답은 [' + keyword + ']였어요.',
        q.loseEnd,
        -12,
        14
      );
    }
  }

  document.getElementById('live-chat-send')?.addEventListener('click', judgeChatQuiz, true);
  document.getElementById('live-chat-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') judgeChatQuiz();
  }, true);

  function mount() {
    const dock = document.getElementById('action-dock');
    if (dock && !document.getElementById('btn-ext-vault')) {
      const btn = el('button', '🧰 무기·유품·40결말', 'btn-action');
      btn.id = 'btn-ext-vault';
      btn.addEventListener('click', () => openVault('gear'));
      dock.appendChild(btn);
    }
    const cnt = document.getElementById('hud-ending-cnt');
    if (cnt) cnt.textContent = unlocked.size + '/40';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
    if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  const EXTRA_GEAR = [
    {
      id: 'g_syringe_spear',
      grade: '에픽',
      color: '#34d399',
      name: '💉 백합 신경 창',
      atk: 42,
      desc: '432Hz 공명 간섭 & 관통 타격'
    }
  ];

  const EXTRA_RELICS = [
    {
      id: 'r_key_tag',
      name: '🗝️ 3번 병실 녹슨 열쇠표',
      text: '뒷면에 "1945.08.16 야간 당직 인계 완료 — 윤태식" 도장이 찍혀 있습니다.'
    }
  ];

  const EXTRA_QUIZZES = [
    {
      cat: '황당 넌센스 심문',
      q: '세상에서 가장 억울하고 분통이 터지는 도형은?',
      a: '직각삼각형',
      b: '원통 (원통하다)',
      ok: 'b',
      winEnd: 'e27',
      loseEnd: 'e10'
    }
  ];

  const EXTRA_ARCHIVE = [
    {
      id: 'e41',
      title: '🗝️ [히든 기록] 야간 당직 인계장',
      cond: '3번 병실 녹슨 열쇠표를 해독함'
    }
  ];

  GEAR.push(...EXTRA_GEAR);
  RELICS.push(...EXTRA_RELICS);
  QUIZZES.push(...EXTRA_QUIZZES);
  ARCHIVE_40.push(...EXTRA_ARCHIVE);

   document.getElementById('modal-content')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;

    const vtab = btn.dataset.vtab;
    if (vtab) {
      e.preventDefault();
      e.stopPropagation();
      openVault(vtab);
      return;
    }

    const label = (btn.textContent || '').trim();
    const card = btn.closest('.panel-card');
    const heading = (card?.querySelector('h4')?.textContent || '').trim();

    if (label === '장착하기') {
      const g = GEAR.find((x) => heading.includes(x.name));
      if (!g) return;
      e.preventDefault();
      e.stopPropagation();
      const badge = document.getElementById('hud-weapon');
      if (badge) badge.textContent = '[' + g.grade + '] ' + g.name + ' (+' + g.atk + ')';
      const art = document.getElementById('center-artifact');
      if (art) art.textContent = '장착 병기 : ' + g.name + ' (공격력 +' + g.atk + ')';
      window.dispatchEvent(new CustomEvent('room4:equip', {
        detail: { id: g.id, name: g.name, atk: g.atk }
      }));
      setDialogue('병기 장착 완료', '[' + g.grade + '] ' + g.name + ' (ATK +' + g.atk + ')를 손에 쥐었습니다.');
      btn.textContent = '장착됨';
      unlockEnd('e03');
    } else if (label === '기록 해독') {
      const r = RELICS.find((x) => heading.includes(x.name));
      if (!r) return;
      e.preventDefault();
      e.stopPropagation();
      setDialogue(r.name, r.text);
      btn.textContent = '해독 완료';
      unlockEnd(r.id === 'r_manuscript' ? 'e40' : 'e31');
    } else if (label === '지금 심문 시작') {
      e.preventDefault();
      e.stopPropagation();
      runQuiz();
    } else if (label === '원샷 벌칙 실행') {
      e.preventDefault();
      e.stopPropagation();
      setDialogue(
        '🍬 혈당 999mg/dL · 사골국물 변이',
        '두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림을 들이붓자 바닥의 핏자국이 12시간 고아낸 뽀얀 사골육수로 변했습니다.'
      );
      unlockEnd('e39');
    } else if (label === '구매') {
      const found = SHOP_ITEMS.find(([, name]) => heading.includes(name));
      if (!found) return;
      e.preventDefault();
      e.stopPropagation();
      const [id, , cost] = found;
      if (shards < cost) {
        setDialogue('혈석 부족', '필요한 혈석이 모자랍니다. (보유: ' + shards + ' / 필요: ' + cost + ')');
        return;
      }
      shards -= cost;
      localStorage.setItem(STORE_SHARDS, String(shards));
      perks.add(id);
      saveJson(STORE_PERKS, Array.from(perks));
      openVault('shop');
    }
  }, true);

const SECTOR_TAPES = [
    { req: 1, code: 'TAPE #01 [제1격리실]', text: '"치직... 자물쇠 함정 숫자 0815와 4444는 절대 누르지 마라."' },
    { req: 3, code: 'TAPE #02 [제2격리실]', text: '"치직... 낡은 오르골 태엽은 정방향이 아니라 역방향으로 감아야 녹음이 열린다."' },
    { req: 5, code: 'TAPE #03 [제3격리실]', text: '"치직... 강세희와 최효선의 혈연 대조표 원본은 제1 배양 수조에 봉인돼 있다."' },
    { req: 8, code: 'TAPE #04 [지하 통제실]', text: '"치직... 1930년 11월 수술실에 남동생은 없었다. 기록 자체가 432Hz로 덮어씌워졌다."' },
    { req: 12, code: 'TAPE #05 [0번 기록실]', text: '"치직... 탈고까지 남은 원고 4매. 이 병실의 밤은 아직 끝나지 않았다."' }
  ];

  const EXTRA_SAGOL_LOGS = [
    '바닥에 튄 붉은 핏방울이 보글보글 끓더니 12시간 고아낸 뽀얀 한우 사골육수로 변했습니다.',
    '최효선이 소맷자락을 내려다보며 멈칫합니다. "잠깐... 왜 소금 간 안 된 진국 육수가 흐르죠?"',
    '서진우가 심각한 표정으로 코를 킁킁거립니다. "생체실험 부작용으로 병실에 곰탕집 냄새가 진동합니다."'
  ];

  function openTapeAndResetBox() {
    const cards = SECTOR_TAPES.map((tape) => {
      const open = unlocked.size >= tape.req;
      const card = el('div', null, 'panel-card');
      const heading = open
        ? '▶ ' + tape.code
        : '🔒 ' + tape.code + ' (결말 ' + tape.req + '종 필요)';
      const bodyText = open
        ? tape.text
        : '치직... 잡음만 들립니다. 결말 도감을 더 채우면 해독됩니다.';
      card.append(el('h4', heading), el('p', bodyText));
      return card;
    });

    const resetCard = el('div', null, 'panel-card');
    const resetBtn = el('button', '4번 방 확장 기록만 초기화');
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORE_ENDS);
      localStorage.removeItem(STORE_SHARDS);
      localStorage.removeItem(STORE_PERKS);
      window.location.reload();
    });
    resetCard.append(
      el('h4', '🧹 4번 방 도감 · 혈석 · 특전 초기화'),
      el('p', '다른 방(1~3번 방) 저장 데이터는 유지하고 이 방의 확장 기록만 비웁니다.'),
      resetBtn
    );
    cards.push(resetCard);

    openExtModal('📼 타 구역 감청 테이프 (' + unlocked.size + '/40)', cards);
  }

  document.getElementById('btn-attack')?.addEventListener('click', () => {
    if (Math.random() >= 0.45) return;
    const line = EXTRA_SAGOL_LOGS[Math.floor(Math.random() * EXTRA_SAGOL_LOGS.length)];
    setDialogue('🍲 돌발 변이 : 사골육수 치환', line);
    unlockEnd('e39');
  });

  const dock = document.getElementById('action-dock');
  if (dock && !document.getElementById('btn-ext-tapes')) {
    const tapeBtn = el('button', '📼 감청 기록', 'btn-action');
    tapeBtn.id = 'btn-ext-tapes';
    tapeBtn.addEventListener('click', openTapeAndResetBox);
    dock.appendChild(tapeBtn);
  }
var LIE_TRUTH_ITEMS = [
    {
      fake: '🌌 [신화] 아포칼립스 432Hz 절단기 (ATK +50)',
      real: '🖊️ 몽당 붉은 볼펜 — 꿈에서 깬 최효선이 마음에 안 드는 장면을 긋는 교정 도구'
    },
    {
      fake: '💉 백합화 재생 앰플 (HP +35 회복)',
      real: '🩹 화이트(수정액) — 앞뒤가 안 맞는 꿈의 설정 구멍을 하얗게 덮는 액체'
    },
    {
      fake: '🌡️ 금 간 수은 체온계 (거짓말 탐지)',
      real: '📏 플라스틱 15cm 자 — 원고지 칸 수만 재는 평범한 문구류'
    },
    {
      fake: '🎶 동생의 낡은 오르골 (1930년 녹음)',
      real: '⏰ 고시원 탁상 자명종 — 오전 7시 알람이 울리기 직전까지 꿈을 늘이는 태엽'
    },
    {
      fake: '💎 혈석 (심연의 암시장 화폐)',
      real: '🗑️ 구겨진 파지 뭉치 — 밤새 뒤척이며 버린 실패한 초고 장수'
    }
  ];
var FAKE_BUTTON_LABELS = [
    ['btn-investigate', '🔍 수색 현황 확인', '🔎 복선 메모 훑어보기'],
    ['btn-attack', '⚔️ 급소 타격', '🖊️ 문장 줄 긋기'],
    ['btn-snack-menu', '🍪 비상 간식 · 배식', '☕ 식은 믹스커피 한 모금'],
    ['btn-arena-menu', '🕹️ 빙의 결투장 (1vs2)', '🌀 가위눌린 악몽 장면'],
    ['btn-morphine', '💉 응급 모르핀 (+45 HP)', '🩹 수정액 덧칠'],
    ['btn-biolab-toggle', '🧬 제3 생체실험실 진입', '📓 찢어 둔 뒷장 펼치기'],
    ['btn-escape', '🚪 탈출구 열기', '⏰ 오전 7시 알람 끄기'],
    ['btn-ext-vault', '🧰 무기·유품·40결말', '🗂️ 폐기된 초고 1~40번'],
    ['btn-ext-tapes', '📼 감청 기록', '🎙️ 잠꼬대 음성 메모']
  ];
var ORIGINAL_ARCHIVE_TITLES = ARCHIVE_40.map((item) => item.title);
 var ARCHIVE_40 = window.ARCHIVE_40 || [];
var LIE_TRUTH_ITEMS = window.LIE_TRUTH_ITEMS || [{fake:"🌌 [신화] 아포칼립스 432Hz 절단기 (ATK +50)",real:"🖊️ 몽당 붉은 볼펜 — 최효선이 마음에 안 드는 장면을 긋는 교정 도구"},{fake:"💉 백합화 재생 앰플 (HP +35 회복)",real:"🩹 화이트(수정액) — 꿈의 설정 구멍을 하얗게 덮는 액체"}];
var FAKE_BUTTON_LABELS = window.FAKE_BUTTON_LABELS || [["btn-attack","⚔️ 급소 타격","🖊️ 문장 줄 긋기"],["btn-escape","🚪 탈출구 열기","⏰ 오전 7시 알람 끄기"]];
var ORIGINAL_ARCHIVE_TITLES = ARCHIVE_40.map(function(x){return x.title;});
var ARCHIVE_40 = window.ARCHIVE_40 || [];
var LIE_TRUTH_ITEMS = window.LIE_TRUTH_ITEMS || [{fake:"🌌 [신화] 아포칼립스 432Hz 절단기 (ATK +50)",real:"🖊️ 몽당 붉은 볼펜 — 최효선이 마음에 안 드는 장면을 긋는 교정 도구"},{fake:"💉 백합화 재생 앰플 (HP +35 회복)",real:"🩹 화이트(수정액) — 꿈의 설정 구멍을 하얗게 덮는 액체"}];
var FAKE_BUTTON_LABELS = window.FAKE_BUTTON_LABELS || [["btn-attack","⚔️ 급소 타격","🖊️ 문장 줄 긋기"],["btn-escape","🚪 탈출구 열기","⏰ 오전 7시 알람 끄기"]];
var ORIGINAL_ARCHIVE_TITLES = ARCHIVE_40.map(function(x){return x.title;});
let illusionBroken = false;

  function playAlarmTransition() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const melody = [
        [523.25, 0.00, 0.11],
        [659.25, 0.11, 0.11],
        [783.99, 0.22, 0.11],
        [659.25, 0.33, 0.11],
        [1046.5, 0.45, 0.18],
        [330.00, 0.65, 0.28]
      ];

      melody.forEach(([freq, offset, dur], idx) => {
        const start = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === melody.length - 1 ? 'sawtooth' : 'square';
        osc.frequency.setValueAtTime(freq, start);
        if (idx === melody.length - 1) {
          osc.frequency.exponentialRampToValueAtTime(92, start + dur);
        } else if (idx === 4) {
          osc.frequency.linearRampToValueAtTime(1180, start + dur * 0.5);
          osc.frequency.linearRampToValueAtTime(980, start + dur);
        }
        gain.gain.setValueAtTime(0.06, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      });

      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 1150);
    }

    const stage = document.getElementById('visual-stage');
    if (stage) {
      stage.classList.remove('shake-hit');
      void stage.offsetWidth;
      stage.classList.add('shake-hit');
    }
  }

  function applyDreamRealityLayer() {
    const loc = document.getElementById('hud-location');
    const hpLabel = document.querySelector('.hp-label');
    const wp = document.getElementById('hud-weapon');
    const contam = document.getElementById('hud-contam-badge');
    const quest = document.getElementById('quest-text');
    const toggleBtn = document.getElementById('btn-ext-reality');

    FAKE_BUTTON_LABELS.forEach(([id, fakeText, realText]) => {
      const btn = document.getElementById(id);
      if (btn) btn.textContent = illusionBroken ? realText : fakeText;
    });

    ARCHIVE_40.forEach((item, idx) => {
      if (illusionBroken) {
        const draftNo = String(idx + 1).padStart(2, '0');
        item.title = '📄 폐기된 초고 #' + draftNo + ' — 최효선의 새벽 꿈 메모';
      } else {
        item.title = ORIGINAL_ARCHIVE_TITLES[idx];
      }
    });

    if (illusionBroken) {
      if (loc) loc.textContent = '실제 좌표 : 신림동 2.5평 책상 (최효선의 꿈)';
      if (hpLabel) hpLabel.textContent = '잉크';
      if (wp) wp.textContent = '장착: 몽당 붉은 볼펜 (삭제력 +50)';
      if (contam) contam.textContent = '⏰ 기상 임박: 84%';
      if (quest) quest.textContent = '[진실] 1930년 병실도, 432Hz도, 40개 결말도 모두 최효선이 꾼 꿈의 폐기 초고였습니다.';
      if (toggleBtn) toggleBtn.textContent = '🎭 거짓 병실로 복귀';
      setDialogue(
        '최효선 (책상에 엎드린 채 눈을 깜빡이며)',
        '"...아, 오전 7시 알람이네. 방금 꾼 1930년 병실 꿈이랑 40개 결말, 전부 폐기된 초고로 넘겨야겠다."'
      );
    } else {
      if (loc) loc.textContent = '제1구역 : 경성 비밀 병실';
      if (hpLabel) hpLabel.textContent = 'HP';
      if (wp) wp.textContent = '장착: 맨손 (+5)';
      if (contam) contam.textContent = '🌀 432Hz 오염: 10%';
      if (quest) quest.textContent = '[1관문] 화면 위 4개 사물 핀을 모두 탐색하십시오.';
      if (toggleBtn) toggleBtn.textContent = '🪞 진실 대조';
      playAlarmTransition();
    }
  }

  function openLieAuditModal() {
    illusionBroken = !illusionBroken;
    applyDreamRealityLayer();

    const cards = LIE_TRUTH_ITEMS.map((entry) => {
      const card = el('div', null, 'panel-card');
      card.append(
        el('h4', illusionBroken ? entry.real : entry.fake),
        el('p', illusionBroken ? '꿈속 위장 표기: ' + entry.fake : '겉보기 설명대로 작동하는 정상 장비입니다.')
      );
      return card;
    });

    if (illusionBroken) {
      const dreamCard = el('div', null, 'panel-card');
      const viewDraftsBtn = el('button', '폐기된 초고 1~40번 목록 열기');
      viewDraftsBtn.addEventListener('click', () => openVault('dex'));
      dreamCard.append(
        el('h4', '🌙 꿈의 출처 : 작가 지망생 최효선의 습작 노트 #04'),
        el('p', '강세희도, 서진우도, 432Hz 튜닝포크도 모두 엎드려 잠든 최효선이 꿈속에서 엮어 낸 인물들이었습니다.'),
        viewDraftsBtn
      );
      cards.unshift(dreamCard);
      unlockEnd('e40');
    }

    const title = illusionBroken
      ? '🪞 꿈의 위장 해제 — 폐기된 초고와 실제 정체'
      : '🎭 병실 장비 목록 (정상 위장 상태)';
    openExtModal(title, cards);
  }

  const actionDock = document.getElementById('action-dock');
  if (actionDock && !document.getElementById('btn-ext-reality')) {
    const rBtn = el('button', '🪞 진실 대조', 'btn-action');
    rBtn.id = 'btn-ext-reality';
    rBtn.addEventListener('click', openLieAuditModal);
    actionDock.appendChild(rBtn);
  }
  }
  document.addEventListener("click", (e) => {
    const btn = e.target.closest && e.target.closest("#modal-content button");
    if (!btn) return;
    const t = (btn.textContent || "").trim();
    if (t !== "장착하기" && t !== "기록 해독" && t !== "장착됨" && t !== "해독 완료") return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    const card = btn.closest(".panel-card");
    const h = (card && card.querySelector("h4") ? card.querySelector("h4").textContent : "").trim();
    const body = (card && card.querySelector("p") ? card.querySelector("p").textContent : "").trim();
    const spk = document.getElementById("vn-speaker");
    const txt = document.getElementById("vn-text");
    if (t === "장착하기" || t === "장착됨") {
      const badge = document.getElementById("hud-weapon");
      if (badge) badge.textContent = h;
      const art = document.getElementById("center-artifact");
      if (art) art.textContent = "장착 병기 : " + h;
      const m = h.match(/\+(\d+)/);
      window.dispatchEvent(new CustomEvent("room4:equip", { detail: { id: "ext", name: h, atk: m ? Number(m[1]) : 20 } }));
      if (spk) spk.textContent = "병기 장착 완료";
      if (txt) txt.textContent = h + " — " + body;
      btn.textContent = "장착됨";
    } else {
      if (spk) spk.textContent = h;
      if (txt) txt.textContent = body;
      btn.textContent = "해독 완료";
    }
  }, true);
})();
