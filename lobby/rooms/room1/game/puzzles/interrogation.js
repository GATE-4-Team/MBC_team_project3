/* =========================================================
   🚓 경찰서 멀티 엔딩 심문 & S~C 랭크 리포트 모듈 (puzzles/interrogation.js)
   ========================================================= */
window.ZDInterrogation = (() => {
  function buildEndingReportHtml(ZD, endingKey = null) {
    const state = ZD.state;
    const pursuitSpent = state.pursuitActive
      ? Math.max(0, ZD.PURSUIT_DURATION_SEC - (state.timeLeft || 0))
      : 0;
    const totalSec = (state.elapsedSec || 0) + pursuitSpent;
    const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    const usedHints = state.hintsUsed ?? Math.max(0, 5 - (state.hintsLeft ?? 5));
    const paidHints = usedHints >= 5 ? (usedHints - 5) : 0;

    const r1 = window.Room1Score
      ? window.Room1Score.calculate(totalSec, paidHints, state, endingKey)
      : { score: Math.max(100, Math.min(1000, 1000 - Math.floor(Math.max(0, totalSec - 5400) / 60) * 10 - paidHints * 100)), title: '사건 추적자', subBonus: 0 };
    const score = r1.score;

    let rank = 'F', rankColor = '#ef4444', comment = '우여곡절 끝에 탈출했지만 많은 흔적과 시간이 지체되었습니다. 다음엔 더 신속하게 움직여 보세요.';
    if (score >= 950) { rank = 'S'; rankColor = '#fbbf24'; comment = '완벽한 단서 복원과 침착한 추리로 사건의 전말을 꿰뚫은 특급 프로파일러!'; }
    else if (score >= 850) { rank = 'A'; rankColor = '#38bdf8'; comment = '층간 교차 단서를 정확히 연결해 낸 노련한 현장 조사관입니다.'; }
    else if (score >= 700) { rank = 'B'; rankColor = '#4ade80'; comment = '위기 상황을 무사히 돌파하고 진실에 도달했습니다.'; }
    else if (score >= 500) { rank = 'C'; rankColor = '#94a3b8'; comment = '끝까지 포기하지 않고 오피스텔 탈출과 진술 소명에 성공했습니다.'; }
    else if (score >= 300) { rank = 'D'; rankColor = '#fb923c'; comment = '아슬아슬하게 단서를 맞추며 사건을 마무리했습니다.'; }

    const activeEndingKey = endingKey || (
      state.endingStance === 'defend' ? 'clear_defend' :
      state.endingStance === 'accuse' ? 'clear_accuse' : 'clear_neutral'
    );
    const endingBadge =
      activeEndingKey === 'clear_defend'
        ? { label: '역추적의 공범', tone: '#4ade80' }      
        : activeEndingKey === 'clear_accuse'
          ? { label: '디지털 단두대', tone: '#fbbf24' }    
          : activeEndingKey === 'clear_neutral'
            ? { label: '봉인된 파일', tone: '#38bdf8' }    
            : { label: '격리된 기록', tone: '#f87171' };
            
    const TITLE_SYMBOLS = {
      '제로-데이 마스터': '♛',
      '완벽한 기록자': '◈',
      '무결점 유령': '◌',
      '잔여 로그 수집가': '▤',
      '초고속 침투관': '»',
      '진실의 변호인': '◇',
      '냉철한 고발자': '▲',
      '사건 추적자': '◎',
    };

    const titlePalette = [
      '#c084fc', 
      '#f472b6', 
      '#2dd4bf', 
      '#fb923c', 
      '#38bdf8', 
      '#a3e635', 
      '#fbbf24', 
      '#f87171', 
      '#818cf8',
    ];

    const availableTones = titlePalette.filter((c) => c !== endingBadge.tone);

const titleList = Array.isArray(r1.titles) && r1.titles.length
      ? r1.titles
      : (r1.title ? [r1.title] : []);

    const badgesHtml = `
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;padding-top:8px;border-top:1px solid #1e293b">
        ${titleList.map((t, idx) => {
          const tone = availableTones[idx % availableTones.length];
          const sym = TITLE_SYMBOLS[t] || '·';
          return `
            <span style="
              padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:700;
              background:rgba(15,23,42,0.95);border:1px solid ${tone};color:${tone};
            ">${sym} ${t}</span>
          `;
        }).join('')}
      </div>
    `;

    return `
      <div style="background:#020617;border:1px solid #334155;border-radius:8px;padding:12px;margin-top:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:10px;margin-bottom:10px;min-height:60px">
          <div>
            <span style="
              display:inline-flex;align-items:center;padding:4px 12px;border-radius:999px;
              font-size:12.5px;font-weight:800;letter-spacing:0.3px;
              background:rgba(15,23,42,0.95);border:1.5px solid ${endingBadge.tone};color:${endingBadge.tone};
            ">✦ ${endingBadge.label}</span>
          </div>
          <div style="
            position:relative;
            width:58px;height:58px;
            display:inline-flex;flex-direction:column;align-items:center;justify-content:center;
            border:3px double ${rankColor};
            border-radius:50%;
            color:${rankColor};
            background:rgba(15,23,42,0.65);
            box-shadow:0 0 12px ${rankColor}33, inset 0 0 8px ${rankColor}22;
            transform:rotate(-10deg);
            user-select:none;
          ">
            <span class="mono" style="font-size:8px;font-weight:800;letter-spacing:1.5px;line-height:1;opacity:0.9">RANK</span>
            <span class="mono" style="font-size:22px;font-weight:900;line-height:1.05;text-shadow:0 0 8px ${rankColor}55">${rank}</span>
          </div>
        </div>
        <div class="mono" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;color:#e2e8f0">
          <div>⏱️ 총 소요 시간: <b>${mins}:${secs}</b></div>
          <div>💡 사용한 힌트: <b>${usedHints}회${paidHints > 0 ? ` (감점 ${paidHints}회)` : ''}</b></div>
          <div>⚠️ 보안 경계 레벨: <b>LV.${state.alertLevel} / ${ZD.MAX_ALERT_LEVEL}</b></div>
          <div>⚖️ 심문 실수: <b>${state.policeMistakes} / 3회</b></div>
        </div>
        <div style="margin-top:8px;font-size:12px;color:${rankColor}">💬 ${comment}</div>
        ${badgesHtml}
      </div>
    `;
  }

  function sendClearToLobby(endingId) {
    if (window.__zdLobbySent) return;
    window.__zdLobbySent = true;
    const ZD = window.ZD;
    const st = ZD?.state || {};

    const pursuitSpent = st.pursuitActive
      ? Math.max(0, (ZD.PURSUIT_DURATION_SEC || 0) - (st.timeLeft || 0))
      : 0;
    const totalSec = (st.elapsedSec || 0) + pursuitSpent;

    const usedHints = st.hintsUsed ?? Math.max(0, 5 - (st.hintsLeft ?? 5));
    const paidHints = usedHints >= 5 ? (usedHints - 5) : 0;

    let customScore = null;
    if (window.Room1Score) {
      const r1 = window.Room1Score.calculate(totalSec, paidHints, st, endingId);
      window.Room1Score.save(r1);
      customScore = r1.score;
    }

    localStorage.removeItem(ZD.SAVE_KEY);
    ZD.clearManualSave?.();
    if (window.parent !== window) {
      window.parent.postMessage(
        { type: 'escape-clear', roomId: 1, endingId: endingId || 'clear_defend', score: customScore },
        '*'
      );
    }
  }

  function playEpilogueCutscene(endingKey, lastReply, ZD, onComplete) {
    const FX = window.ZDAudio.FX;
    const { openModal } = window.ZDUI;
    const isDefend = endingKey === 'clear_defend';
    const isAccuse = endingKey === 'clear_accuse';

    const slides = isDefend
      ? [
          {
            badge: 'EPILOGUE A-01 // 진실의 증명',
            title: '사이버수사대 비밀 공조 확인',
            body: '당신이 확보한 05:25 강변북로 알리바이와 아날로그 백업 필름의 역침입 타임스탬프는 본청 특수수사팀의 비밀 작전 로그와 정확히 일치했다.',
          },
          {
            badge: 'EPILOGUE A-02 // 오피스텔의 진짜 목적',
            title: '미끼 서버와 화이트 해커 김재윤',
            body: '지하 비밀 서버실은 국가 기간망을 노리던 해외 해킹 조직을 유인하기 위해 설치된 함정(허니팟)이었다. 재윤은 홀로 추적망을 유지하다 누명을 쓸 뻔한 것이다.',
          },
          {
            badge: 'EPILOGUE A-03 // 사건 종결',
            title: '무혐의 석방과 새로운 공조',
            body: '경찰서 취조실 문이 열리고, 누명을 벗은 김재윤이 옅은 미소로 고개를 끄덕였다. 두 사람의 진짜 추적은 이제부터 시작이다.',
          },
        ]
      : (isAccuse
          ? [
              {
                badge: 'EPILOGUE B-01 // 결정적 물증',
                title: '완벽하게 위장된 이중생활',
                body: '당신이 제출한 자동화 패치 로그 시트와 비인가 코어 접근 지시서는 김재윤이 사전에 치밀하게 설계한 기간망 침투 시나리오를 입증했다.',
              },
              {
                badge: 'EPILOGUE B-02 // 긴급 체포 영장',
                title: '지하 서버실 봉쇄 및 주범 검거',
                body: '경찰은 즉시 오피스텔 지하 서버실을 전면 압수수색하고, 해외로 도피하려던 주범 김재윤을 현장에서 긴급 체포했다.',
              },
              {
                badge: 'EPILOGUE B-03 // 사건 종결',
                title: '참고인 무혐의 석방',
                body: '우연히 약속 장소에 들렀다가 사건의 전말을 밝혀낸 당신은 경찰의 공식 감사 인사와 함께 무혐의로 경찰서를 나섰다.',
              },
            ]
          : [
              {
                badge: 'EPILOGUE C-01 // 엇갈린 정황',
                title: '물증은 확보되었으나 남은 의문',
                body: ZD.state.policeMistakes > 0
                  ? `핵심 증거는 확보되었으나 심문 중 ${ZD.state.policeMistakes}차례의 정합성 혼선과 엇갈린 진술이 겹쳐, 수사팀은 재윤을 이중 스파이 또는 제3의 조력자로 판단했다.`
                  : '당신이 제출한 5가지 핵심 증거는 모두 진본으로 확인되었지만, 옹호와 의심이 교차한 진술로 인해 수사팀은 재윤을 이중 스파이 또는 제3의 조력자로 판단했다.',
              },
              {
                badge: 'EPILOGUE C-02 // 비공개 수사 전환',
                title: '봉인된 진실과 참고인 석방',
                body: '사건은 국가 안보 기밀 수사로 전환되었고, 당신은 비밀유지 서약서를 작성한 뒤 무혐의로 경찰서를 나섰다.',
              },
            ]);

    let idx = 0;
    const accent = isDefend ? '#4ade80' : (isAccuse ? '#fbbf24' : '#38bdf8');
    const renderSlide = (body) => {
      const s = slides[idx];
      body.innerHTML = `
        <div class="card-box" style="border-color:${accent};background:#050811;padding:18px">
          <div class="mono" style="font-size:11.5px;color:${accent};margin-bottom:6px">${s.badge}</div>
          <h3 style="color:#f8fafc;margin-bottom:10px">${s.title}</h3>
          <p style="font-size:14px;line-height:1.7;color:#e2e8f0;min-height:76px">${s.body}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px">
            <span class="mono muted" style="font-size:12px">SCENE ${idx + 1} / ${slides.length}</span>
            <button class="btn-primary" id="nextCutsceneBtn">${idx < slides.length - 1 ? '다음 장면 ▶' : '랭크 리포트 보기 ▶'}</button>
          </div>
        </div>
      `;
      body.querySelector('#nextCutsceneBtn').onclick = () => {
        FX.click();
        if (idx < slides.length - 1) {
          idx++;
          renderSlide(body);
        } else if (typeof onComplete === 'function') {
          onComplete(endingKey, lastReply, ZD);
        } else {
          showEndingReportModal(endingKey, lastReply, ZD);
        }
      };
    };

    openModal('🎬 EPILOGUE // 사건의 진실', '', renderSlide);
  }

  function startEndingFlow(endingKey, lastReply, ZD) {
    let epilogueStarted = false;
    let fallbackTimer = null;

    const hasActiveCutsceneDom = () => Boolean(
      window.__ZD_CUTSCENE_ACTIVE__ ||
      document.querySelector('.story-overlay, .cutscene-overlay, #storyOverlay, #cutsceneOverlay, [data-cutscene="1"]')
    );

    const openEpilogueOnce = () => {
      if (epilogueStarted) return;
      if (document.querySelector('[data-zd-cutscene="1"], .zd-cutscene-overlay, #zdCutsceneOverlay, .story-overlay, .cutscene-overlay, #storyOverlay, #cutsceneOverlay, [data-cutscene="1"]')) {
        return;
      }
      epilogueStarted = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      showEndingReportModal(endingKey, lastReply, ZD);
    };

    window.ZDAudio?.stopBgm?.(0);

    let played = false;
    if (typeof window.playRoom1EndingStory === 'function') {
      try {
        played = window.playRoom1EndingStory(endingKey, openEpilogueOnce);
      } catch (e) {
        played = false;
      }
    }

    // 컷신 함수가 없거나 명시적으로 false를 반환한 경우에만 즉시 에필로그 진입
    if (played === false) {
      window.stopRoom1CutBgm?.();
      openEpilogueOnce();
      return;
    }

    // 컷신 DOM이 뜰 시간을 준 뒤, 아예 뜨지 않았을 때만 폴백
    fallbackTimer = setInterval(() => {
      if (epilogueStarted) {
        clearInterval(fallbackTimer);
        return;
      }
      if (!hasActiveCutsceneDom()) {
        clearInterval(fallbackTimer);
        openEpilogueOnce();
      }
    }, 600);

    setTimeout(() => {
      clearInterval(fallbackTimer);
      if (!epilogueStarted && !hasActiveCutsceneDom()) {
        openEpilogueOnce();
      }
    }, 12000);
  }

  function showEndingReportModal(endingKey, lastReply, ZD) {
    const { openModal } = window.ZDUI;
    const isDefend = endingKey === 'clear_defend';
    const isAccuse = endingKey === 'clear_accuse';
    const reportHtml = buildEndingReportHtml(ZD, endingKey);

    let modalTitle = '⚖️ NORMAL ENDING — 회색지대의 진실 & 기밀 수사 전환';
    let borderCol = 'var(--cyan)';
    let headingCol = 'var(--cyan)';
    let headingText = '🕵️ 풀리지 않은 이중생활';
    let summaryText = '당신은 5가지 핵심 물증을 모두 제출해 자신의 결백을 입증했지만, 엇갈린 정황 속에서 김재윤이 화이트 해커인지 진범인지 단정 짓지 못한 채 사건은 기밀 수사로 넘어갔습니다.';

    if (isDefend) {
      modalTitle = '🛡️ HAPPY! ENDING — 화이트 해커의 비밀';
      borderCol = 'var(--ok)'; headingCol = 'var(--ok)';
      headingText = '🎉 비밀 수사 협조자 김재윤의 무죄 입증!';
      summaryText = '알고 보니 김재윤은 해외 해킹 조직을 역추적하기 위해 사이버수사대와 비공식 공조 중이던 <b>화이트 해커</b>였습니다. 당신이 찾아낸 알리바이와 역침입 백업 필름 덕분에 재윤이는 누명을 벗었습니다!';
    } else if (isAccuse) {
      modalTitle = '⛓️‍💥 HAPPY? ENDING — 가면 뒤의 진범 검거';
      borderCol = 'var(--amber)'; headingCol = 'var(--amber)';
      headingText = '🔍 해킹 주범 김재윤 검거 완료!';
      summaryText = '김재윤은 지하 비밀 서버실을 구축해 기간망 코어 데이터를 유출하려던 <b>사건의 진범</b>이었습니다. 당신이 확보한 결정적 물증 덕분에 경찰은 즉시 체포 영장을 집행했고, 당신은 참고인으로 무혐의 석방되었습니다.';
    }

    openModal(modalTitle, `
      <div class="card-box" style="border-color:${borderCol}">
        <h3 style="color:${headingCol}">${headingText}</h3>
        <p>${lastReply}</p>
        <p style="margin-top:8px">${summaryText}</p>
        ${reportHtml}
        <div style="display:flex;gap:8px;margin-top:12px">
          <button class="btn-ghost" id="replayCutsceneBtn" style="flex:1">🎬 다시 보기</button>
          <button class="btn-primary" id="sendLobbyBtn" style="flex:2">로비 전송 및 종료 ▶</button>
        </div>
      </div>
    `, (endBody) => {
      endBody.querySelector('#replayCutsceneBtn').onclick = () =>
        startEndingFlow(endingKey, lastReply, ZD);
      endBody.querySelector('#sendLobbyBtn').onclick = () => {
        const btn = endBody.querySelector('#sendLobbyBtn');
        if (btn) btn.disabled = true;

        window.__ZD_ENDING_BGM_HOLD__ = false;
        window.stopRoom1CutBgm?.();
        try { window.ZDAudio?.stopBgm?.(0); } catch (e) {}
        sendClearToLobby(endingKey);
        ZD.clearManualSave?.();

        if (window.parent === window) {
          window.location.href = '/';
        }
      };
    });
  }

  function openPoliceInterrogation() {
    const ZD = window.ZD;
    const state = ZD.state;
    const ITEMS = ZD.ITEMS;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (!Array.isArray(state.stanceHistory)) state.stanceHistory = [];
    if (!Array.isArray(state.submittedEvidences)) state.submittedEvidences = [];
    if (!state.submittedByRound || typeof state.submittedByRound !== 'object') {
      state.submittedByRound = {};
    }

    const rounds = [
      {
        id: 'r1',
        title: '1차 심문 — CCTV 공백',
        detective: '형사 K',
        q: '05:15 외출 이후 05:25 강변북로 이동 기록과 05:29:44 B1 역침입 경보가 겹치는 경위를 설명하십시오.',
        options: [
          { id: 'defend', label: '방어 진술', text: '김재윤은 05:15에 외출해 05:25 당시 강변북로를 이동 중이었으며, 택시 GPS 기록이 현장 부재를 입증합니다.', stance: 'defend', requiredEvidence: 'crumpled_alibi', reply: '현장 부재 기록과 역침입 시각이 맞물리지 않습니다. 알리바이 신빙성을 인정합니다.' },
          { id: 'accuse', label: '고발 진술', text: '사건 직전 의도적으로 외출해 완벽한 알리바이를 만든 뒤 원격으로 침입을 유발한 정황입니다.', stance: 'accuse', requiredEvidence: 'crumpled_alibi', reply: '사건 직전 동선이 지나치게 맞아떨어집니다. 계획적 알리바이 가능성을 기록합니다.' }
        ]
      },
      {
        id: 'r2',
        title: '2차 심문 — 패치 로그',
        detective: '형사 K',
        q: '원격 자동화 스크립트가 내부 권한으로 실행됐다는 점은 어떻게 봅니까?',
        options: [
          { id: 'defend', label: '방어 진술', text: '패치 시트의 물리 입력이 0건이라는 점은 외부에서 권한을 탈취해 원격 침투했다는 증거입니다.', stance: 'defend', requiredEvidence: 'patch_sheet', reply: '로컬 입력 부재는 외부 원격 해킹 가능성과 일치합니다. 외부 경유 흔적을 추가 대조합니다.' },
          { id: 'accuse', label: '고발 진술', text: '물리 입력이 0건인 것은 사전 예약된 자동화 스크립트로 내부 권한자가 조작했음을 뜻합니다.', stance: 'accuse', requiredEvidence: 'patch_sheet', reply: '사전 자동화 조작 가능성이 확인되었습니다. 내부 개입 정황으로 기록합니다.' }
        ]
      },
      {
        id: 'r3',
        title: '3차 심문 — 우회 경로',
        detective: '형사 K',
        q: '트래픽이 자택 서버를 스쳤다는 점은 치명적입니다.',
        options: [
          { id: 'defend', label: '방어 진술', text: '필름 릴의 역침입 타임코드로 외부 경유 위조 정황을 반박합니다.', stance: 'defend', requiredEvidence: 'film_reel', reply: '중계 기록의 타임코드가 어긋나 있습니다. 회선 스푸핑 가능성을 기록에 남깁니다.' },
          { id: 'accuse', label: '고발 진술', text: '필름 릴의 경로 기록으로 자택 노드가 관여했음을 지적합니다.', stance: 'accuse', requiredEvidence: 'film_reel', reply: '경유 노드 이력이 남아 있습니다. 추가 감식을 진행합니다.' }
        ]
      },
      {
        id: 'r4',
        title: '4차 심문 — 최종 결심',
        detective: '형사 K',
        q: '코어 권한 탈취의 최종 책임을 누구에게 물을 것인가?',
        options: [
          { id: 'defend', label: '방어 진술', text: '접근 지시서의 역추적 트랩 연동으로 누명 구조를 확정합니다.', stance: 'defend', requiredEvidence: 'zero_discard_order', reply: '역추적 연동 흔적이 확인되었습니다. 피의자 단독 범행 프레임을 재검토합니다.' },
          { id: 'accuse', label: '고발 진술', text: '접근 지시서의 서명과 명세를 근거로 배후 설계를 특정합니다.', stance: 'accuse', requiredEvidence: 'zero_discard_order', reply: '지시서 명세가 확인되었습니다. 책임 소재를 상부에 보고합니다.' }
        ]
      },
      {
        id: 'r5',
        title: '5차 심문 — 버전 충돌 검증',
        detective: '형사 K',
        q: '현장에서 회수된 구버전 커널 패치 노트가 실제 침투 시점의 규정과 어긋나는 이유는 무엇입니까?',
        options: [
          { id: 'defend', label: '방어 진술', text: '구버전(v1.0) 노트와 최신 로그의 불일치는 외부 조작이나 사후 개입 흔적을 보여줍니다.', stance: 'defend', requiredEvidence: 'kernel_patch_note', reply: '버전 불일치 기록을 확보했습니다. 방어 진술의 정합성을 반영합니다.' },
          { id: 'accuse', label: '고발 진술', text: '폐기되어야 할 구버전 노트가 남아 있다는 점은 내부 관리 체계의 의도적 은폐를 시사합니다.', stance: 'accuse', requiredEvidence: 'kernel_patch_note', reply: '구버전 문서 잔존 이력을 기록했습니다. 고발 진술의 근거로 남깁니다.' }
        ]
      }
    ];

    const availableItems = ZD.EVIDENCE_IDS.filter((id) => ZD.hasEverObtained(id));
    let chosenOptIdx = null, chosenItemId = null;

    const render = (body) => {
      const r = rounds[state.policeRound];
      const collectedEvNames = [
        { id: 'crumpled_alibi', label: '① 택시 호출 내역서' },
        { id: 'patch_sheet', label: '② 패치 로그 시트' },
        { id: 'film_reel', label: '③ 보안 필름 릴' },
        { id: 'zero_discard_order', label: '④ 코어 접근 지시서' },
        { id: 'kernel_patch_note', label: '⑤ 커널 패치 노트' },
      ].map((ev) => `<span style="color:${ZD.hasEverObtained(ev.id) ? '#4ade80' : '#64748b'}">${ZD.hasEverObtained(ev.id) ? '✅' : '⬜'} ${ev.label}</span>`).join(' · ');

      const defendCnt = state.stanceHistory.filter((x) => x === 'defend').length;
      const accuseCnt = state.stanceHistory.filter((x) => x === 'accuse').length;
      const stanceLabel = `<span style="color:#38bdf8">🛡️ 옹호 ${defendCnt}회</span> / <span style="color:#fbbf24">⚖️ 제보 ${accuseCnt}회</span> <span class="muted">(단서 1종당 1회 제출 가능)</span>`;

      body.innerHTML = `
        <div style="background:#020617;border:1px solid #1e293b;border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:11.5px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between">
          <span>${stanceLabel}</span><span>${collectedEvNames}</span>
        </div>
        <div class="card-box" style="border-color:var(--cyan)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <h3 style="margin:0;color:var(--cyan)">(${state.policeRound + 1} / ${rounds.length}단계) ${r.title}</h3>
            <span class="mono" style="font-size:12px;color:${state.policeMistakes >= 2 ? 'var(--danger)' : 'var(--amber)'}">오답 실수: ${state.policeMistakes} / 3회</span>
          </div>
          <p style="background:#020617;border-left:3px solid #ef4444;padding:9px 12px;border-radius:6px;font-size:13.5px;line-height:1.55;margin:8px 0">
            <b>${r.detective}:</b> ${r.q}
          </p>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
            ${r.options.map((opt, idx) => `
              <button class="btn-ghost" data-opt="${idx}" style="width:100%;text-align:left;padding:10px 12px;font-size:12.5px;line-height:1.5;white-space:normal;height:auto;border-color:${chosenOptIdx === idx ? '#38bdf8' : '#334155'};background:${chosenOptIdx === idx ? 'rgba(56,189,248,0.16)' : '#0f172a'}">
                ${opt.text}
              </button>
            `).join('')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:10px">
            ${availableItems.length
              ? availableItems.map((id) => {
                  const it = ITEMS[id];
                  const isSubmitted = state.submittedEvidences.includes(id);
                  return `<button class="btn-ghost" data-ev="${id}" ${isSubmitted ? 'disabled' : ''} style="text-align:left;padding:8px 10px;font-size:12px;line-height:1.4;white-space:normal;height:auto;opacity:${isSubmitted ? '0.6' : '1'};border-color:${chosenItemId === id ? '#22c55e' : (isSubmitted ? '#475569' : '#f59e0b')};background:${chosenItemId === id ? 'rgba(34,197,94,0.16)' : '#0f172a'}">
                    ${it.icon} ${it.name} ${isSubmitted ? '<span style="color:#94a3b8">[제출 완료]</span>' : '<span style="color:#fbbf24">[핵심단서]</span>'}
                  </button>`;
                }).join('')
              : '<div class="err-msg" style="grid-column:1/-1">제출 가능한 핵심 단서가 없습니다. 작업실로 돌아가 단서를 수집·복원하세요.</div>'}
          </div>
          <div id="selectedEvPreview" style="margin-top:8px;padding:8px 10px;border-radius:6px;background:#020617;border:1px dashed #334155;font-size:12px;color:#cbd5e1">
            ${chosenItemId ? `📌 <b>선택된 단서 요약:</b> ${ITEMS[chosenItemId].desc}` : '💡 위에서 진술을 뒷받침할 핵심 단서를 선택하면 상세 내용이 표시됩니다.'}
          </div>
          <button class="btn-primary" id="policeAnswerBtn" style="width:100%;margin-top:12px">⚖️ 진술 및 단서 제출</button>
          <div id="policeFeedback" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-opt]').forEach((b) => { b.onclick = () => { FX.click(); chosenOptIdx = Number(b.dataset.opt); render(body); }; });
      body.querySelectorAll('[data-ev]').forEach((b) => { b.onclick = () => { FX.click(); chosenItemId = b.dataset.ev; render(body); }; });

      body.querySelector('#policeAnswerBtn').onclick = () => {
        const fb = body.querySelector('#policeFeedback');
        if (chosenOptIdx === null || !chosenItemId) {
          fb.innerHTML = `<div class="err-msg">❌ 진술 내용과 제출할 물리 단서를 모두 선택하세요.</div>`;
          return;
        }
        const optObj = r.options[chosenOptIdx];

        const roundSubmitted = Array.isArray(state.submittedByRound[r.id]) ? state.submittedByRound[r.id] : [];
        if (state.submittedEvidences.includes(chosenItemId) || roundSubmitted.includes(chosenItemId)) {
          FX.error();
          fb.innerHTML = `<div class="err-msg">❌ 이미 제출한 단서입니다. 다른 핵심 단서를 선택하세요.</div>`;
          return;
        }

        if (!state.restoredEvidence?.[chosenItemId]) {
          FX.error();
          fb.innerHTML = `<div class="err-msg">🔒 형사: "이 자료는 아직 복원되지 않았습니다. 1F PC / 2F 라디오 / B1 콘솔·랙에서 복원 후 다시 제출하세요."</div>`;
          return;
        }

        if (chosenItemId !== optObj.requiredEvidence) {
          FX.alarm();
          state.policeMistakes++;
          chosenOptIdx = null;
          chosenItemId = null;
          if (state.policeMistakes >= 3) {
            ZD.triggerBadEnding('물증 제시 실패 (공범 의심 구속)', '진술을 뒷받침하는 핵심 물리 단서를 제시하지 못해 혐의를 벗지 못했습니다.');
            return;
          }
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div class="err-msg">🚨 형사: "방금 하신 주장을 뒷받침하려면 그 물건이 아니라 다른 단서가 필요할 텐데요?" (실수 ${state.policeMistakes}/3)</div>`;
          return;
        }

        FX.success();
        state.stanceHistory.push(optObj.stance);
        state.submittedEvidences.push(chosenItemId);
        state.submittedByRound[r.id] = [...roundSubmitted, chosenItemId];
        state.policeRound++;
        chosenOptIdx = null;
        chosenItemId = null;
        ZD.saveProgress();

        if (state.policeRound >= rounds.length) {
          state.cleared = true;
          closeModal();

          const dCount = state.stanceHistory.filter((x) => x === 'defend').length;
          const aCount = state.stanceHistory.filter((x) => x === 'accuse').length;

          let endingKey = 'clear_neutral';
          let finalReply = optObj.reply;

          if (Math.abs(dCount - aCount) <= 1) {
            endingKey = 'clear_neutral';
            state.endingStance = 'neutral';
            finalReply = '형사: "제출된 물증은 모두 진본이지만, 앞선 진술과 마지막 판단이 엇갈리는군요. 김재윤 씨가 공조자인지 이중 스파이인지는 본청 기밀 수사팀에서 직접 조사하겠습니다. 협조 감사합니다."';
          } else if (dCount > aCount) {
            endingKey = 'clear_defend';
            state.endingStance = 'defend';
            finalReply = `형사: "${optObj.reply} 최종 방어 진술과 물증이 모두 정합성을 갖췄습니다."`;
          } else {
            endingKey = 'clear_accuse';
            state.endingStance = 'accuse';
            finalReply = `형사: "${optObj.reply} 제출된 물증과 진술이 범행 구조를 가리킵니다."`;
          }

          say(endingKey === 'clear_defend'
            ? '재윤이가 사실 거대 해킹 조직을 쫓던 화이트 해커 공조원이었다니… 끝까지 믿어주길 잘했어!'
            : (endingKey === 'clear_accuse'
                ? '설마 가장 친한 친구가 대형 해킹 사건의 진범이었을 줄이야… 씁쓸하지만 옳은 선택을 했어.'
                : '확보한 물증을 모두 제출했지만 재윤의 진짜 의도는 아직 안개 속에 남아 있다…'));

          startEndingFlow(endingKey, finalReply, ZD);
        } else {
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div style="color:var(--ok);font-size:12.5px">✅ ${optObj.reply}</div>`;
        }
      };
    };

    openModal('🚓 서울지방경찰청 사이버수사대 — 심문실', '', render, '각 질문에 맞는 진술과 이를 뒷받침하는 핵심 단서 1개를 선택해 제출하세요. 최종 엔딩은 5단계 동안 선택한 진술 성향에 따라 결정됩니다.');
  }

  return { openPoliceInterrogation, playEpilogueCutscene, showEndingReportModal };
})();