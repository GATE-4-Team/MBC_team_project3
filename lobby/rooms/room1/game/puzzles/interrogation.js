/* =========================================================
   🚓 경찰서 멀티 엔딩 심문 & S~C 랭크 리포트 모듈 (puzzles/interrogation.js)
   ========================================================= */
window.ZDInterrogation = (() => {
  function buildEndingReportHtml(ZD) {
    const state = ZD.state;
    const pursuitSpent = state.pursuitActive ? (ZD.PURSUIT_DURATION_SEC - state.timeLeft) : 0;
    const totalSec = state.elapsedSec + pursuitSpent;
    const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    const usedHints = Math.max(0, 5 - state.hintsLeft);

    let score = 100 - usedHints * 5 - state.alertLevel * 7 - state.policeMistakes * 8 - (totalSec > 2700 ? 6 : 0);
    let rank = 'C', rankColor = '#94a3b8', comment = '끝까지 포기하지 않고 오피스텔 탈출과 진술 소명에 성공했습니다.';
    if (score >= 82) { rank = 'S'; rankColor = '#fbbf24'; comment = '완벽한 단서 복원과 침착한 추리로 사건의 전말을 꿰뚫은 특급 프로파일러!'; }
    else if (score >= 65) { rank = 'A'; rankColor = '#38bdf8'; comment = '층간 교차 단서를 정확히 연결해 낸 노련한 현장 조사관입니다.'; }
    else if (score >= 45) { rank = 'B'; rankColor = '#4ade80'; comment = '위기 상황을 무사히 돌파하고 진실에 도달했습니다.'; }

    return `
      <div style="background:#020617;border:1px solid #334155;border-radius:8px;padding:12px;margin-top:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:8px;margin-bottom:8px">
          <span class="mono" style="font-size:11.5px;color:#94a3b8">INVESTIGATION REPORT // SCORE ${Math.max(0, score)}PT</span>
          <span class="mono" style="font-size:20px;font-weight:900;color:${rankColor}">RANK ${rank}</span>
        </div>
        <div class="mono" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;color:#e2e8f0">
          <div>⏱️ 총 소요 시간: <b>${mins}:${secs}</b></div>
          <div>💡 사용한 힌트: <b>${usedHints} / 5회</b></div>
          <div>⚠️ 보안 경계 레벨: <b>LV.${state.alertLevel} / ${ZD.MAX_ALERT_LEVEL}</b></div>
          <div>⚖️ 심문 실수: <b>${state.policeMistakes} / 3회</b></div>
        </div>
        <div style="margin-top:8px;font-size:12px;color:${rankColor}">💬 ${comment}</div>
      </div>
    `;
  }

  function sendClearToLobby(endingId) {
  localStorage.removeItem(window.ZD.SAVE_KEY);
  window.parent.postMessage({ type: 'escape-clear', roomId: 1, endingId: endingId || 'clear_defend' }, '*');
}

  function playEpilogueCutscene(endingKey, lastReply, ZD) {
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
                body: '당신이 제출한 4가지 핵심 증거는 모두 진본으로 확인되었지만, 옹호와 의심이 교차한 진술로 인해 수사팀은 재윤을 이중 스파이 또는 제3의 조력자로 판단했다.',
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
            <button class="btn-primary" id="nextCutsceneBtn">${idx < slides.length - 1 ? '다음 장면 ▶' : '최종 수사 리포트 보기 ▶'}</button>
          </div>
        </div>
      `;
      body.querySelector('#nextCutsceneBtn').onclick = () => {
        FX.click();
        if (idx < slides.length - 1) {
          idx++;
          renderSlide(body);
        } else {
          showEndingReportModal(endingKey, lastReply, ZD);
        }
      };
    };

    openModal('🎬 EPILOGUE // 사건의 진실', '', renderSlide);
  }

  function showEndingReportModal(endingKey, lastReply, ZD) {
    const { openModal } = window.ZDUI;
    const isDefend = endingKey === 'clear_defend';
    const isAccuse = endingKey === 'clear_accuse';
    const reportHtml = buildEndingReportHtml(ZD);

    let modalTitle = '⚖️ ENDING C — 회색지대의 진실 & 기밀 수사 전환';
    let borderCol = 'var(--cyan)';
    let headingCol = 'var(--cyan)';
    let headingText = '🕵️ 엔딩 C: 풀리지 않은 이중생활과 참고인 석방';
    let summaryText = '당신은 모든 핵심 물증을 제출해 자신의 결백을 입증했지만, 엇갈린 정황 속에서 김재윤이 화이트 해커인지 진범인지 단정 짓지 못한 채 사건은 기밀 수사로 넘어갔습니다.';

    if (isDefend) {
      modalTitle = '🛡️ ENDING A — 화이트 해커의 비밀 & 누명 벗기기 성공';
      borderCol = 'var(--ok)'; headingCol = 'var(--ok)';
      headingText = '🎉 엔딩 A: 비밀 수사 협조자 김재윤의 무죄 입증!';
      summaryText = '알고 보니 김재윤은 해외 해킹 조직을 역추적하기 위해 사이버수사대와 비공식 공조 중이던 <b>화이트 해커</b>였습니다. 당신이 찾아낸 알리바이와 역침입 백업 필름 덕분에 재윤이는 누명을 벗었습니다!';
    } else if (isAccuse) {
      modalTitle = '⚖️ ENDING B — 가면 뒤의 진범 검거 & 참고인 석방';
      borderCol = 'var(--amber)'; headingCol = 'var(--amber)';
      headingText = '🔍 엔딩 B: 해킹 주범 김재윤 검거 완료!';
      summaryText = '김재윤은 지하 비밀 서버실을 구축해 기간망 코어 데이터를 유출하려던 <b>사건의 진범</b>이었습니다. 당신이 확보한 결정적 물증 덕분에 경찰은 즉시 체포 영장을 집행했고, 당신은 참고인으로 무혐의 석방되었습니다.';
    }

    openModal(modalTitle, `
      <div class="card-box" style="border-color:${borderCol}">
        <h3 style="color:${headingCol}">${headingText}</h3>
        <p>${lastReply}</p>
        <p style="margin-top:8px">${summaryText}</p>
        ${reportHtml}
        <div style="display:flex;gap:8px;margin-top:12px">
          <button class="btn-ghost" id="replayCutsceneBtn" style="flex:1">🎬 컷신 다시 보기</button>
          <button class="btn-primary" id="trueEndLobbyBtn" style="flex:2">로비 결과 및 랭킹 보기 ▶</button>
        </div>
      </div>
    `, (endBody) => {
      endBody.querySelector('#replayCutsceneBtn').onclick = () => playEpilogueCutscene(endingKey, lastReply, ZD);
      endBody.querySelector('#trueEndLobbyBtn').onclick = () => sendClearToLobby(endingKey);
    });
  }

  function openPoliceInterrogation() {
    const ZD = window.ZD;
    const state = ZD.state;
    const ITEMS = ZD.ITEMS;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    const rounds = [
      {
        title: '1단계 심문 — 시간대 모순 추궁',
        detective: '형사: "김재윤 씨 오피스텔에서 나오시다 마주쳤군요. 놀라셨겠지만 사실 김재윤 씨는 오늘 새벽 발생한 국가 기간망 해킹 사건의 유력 용의자입니다. 어젯밤 행적을 아십니까?"',
        options: [
          { stance: 'defend', text: '"재윤이는 그 시각 오피스텔에 없었습니다. 05:25에 강변북로를 이동 중이던 택시 호출 내역서가 있습니다."', requiredEvidence: 'crumpled_alibi', reply: '형사: "…단말기 타임존 오차에 GPS 호출 로그까지 일치하는군. 05:25에 오피스텔에서 12km 떨어진 곳에 있었다는 알리바이는 확인됐습니다."' },
          { stance: 'accuse', text: '"솔직히 집 안이 너무 수상했습니다. 05:25까지 밖에 있다가 사건 직전 급히 복귀하려던 것 같은 이동 기록이 있었습니다."', requiredEvidence: 'crumpled_alibi', reply: '형사: "05:25 강변북로 GPS 기록이라… 범행 직전까지 외부에서 동선을 숨기려 했던 정황으로 기록하겠습니다."' },
        ],
      },
      {
        title: '2단계 심문 — 지하 비밀 서버실의 정체',
        detective: '형사: "압수수색 결과 오피스텔 지하에 외부 인터넷이 차단된 비밀 서버실이 발견됐습니다. 집주인인 김재윤 씨가 직접 콘솔을 조작해 해킹한 것 아닙니까?"',
        options: [
          { stance: 'defend', text: '"재윤이가 직접 만진 게 아닙니다. 사건 시각(05:29) 지하 서버실 물리 콘솔 입력 기록이 0건이라는 로그 시트가 있습니다."', requiredEvidence: 'patch_sheet', reply: '형사: "하드웨어 패치 로그 시트상 05:29 물리 콘솔 직접 입력이 0건이라니… 그렇다면 현장에서 직접 조작한 건 아니겠군요."' },
          { stance: 'accuse', text: '"일반 오피스텔 지하에 그런 비밀 서버실을 숨겨둔 것 자체가 비정상입니다. 원격 자동화 패치 로그 시트까지 직접 구축해 뒀더군요."', requiredEvidence: 'patch_sheet', reply: '형사: "사전에 물리 입력 없이 자동 실행되도록 패치 시트까지 설계해 뒀다는 말씀이군요. 계획범죄의 중요한 정황입니다."' },
        ],
      },
      {
        title: '3단계 심문 — 외부 원격 접속 흔적 해석',
        detective: '형사: "그렇다면 새벽 05:29:44에 이 집 서버를 거쳐 기간망 코어에 침투한 원격 접속 흔적은 어떻게 설명하시겠습니까?"',
        options: [
          { stance: 'defend', text: '"오히려 외부 노드(EXT-NODE-04)가 재윤이 집 서버로 침입해 온 백업 필름이 있습니다. 재윤이도 공격을 추적하던 중이었습니다!"', requiredEvidence: 'film_reel', reply: '형사: "아날로그 백업 필름에 외부 발신 노드의 역침입 타임스탬프가 찍혀 있군요… 단순 침입이 아니라 역추적 흔적일 가능성도 배제할 수 없겠습니다. 본청에 대조를 요청하겠습니다."' },
          { stance: 'accuse', text: '"재윤이가 외부 경유 노드(EXT-NODE-04)를 거쳐 자택 서버로 우회 접속한 아날로그 보안 필름 백업 기록을 찾았습니다."', requiredEvidence: 'film_reel', reply: '형사: "추적을 피하려고 외부 우회 노드를 거쳐 자기 집 서버를 경유했단 말입니까… 결정적인 물증입니다."' },
        ],
      },
      {
        title: '4단계 심문 — 코어 접근 지시서의 최종 판단',
        detective: '형사: "마지막으로 확인하겠습니다. 2층 다락방 철제 보관함에서 나온 [비인가 코어 접근 지시서]는 무엇입니까? 친구분인 김재윤 씨를 어떻게 보십니까?"',
        options: [
          {
            stance: 'defend',
            text: '"문서 하단 로그를 자세히 보십시오! 공격 시나리오 뒤에 역추적 트랩과 본청 특수수사팀 수신 코드가 걸려 있습니다. 재윤이는 범인을 유인하려던 겁니다!"',
            requiredEvidence: 'zero_discard_order',
            reply: '형사: "…잠깐, 이 식별 해시는 본청 특수수사팀 비밀 작전 코드잖아?! 방금 수사팀에서도 회신이 왔습니다. 김재윤 씨는 해킹 조직을 쫓던 비공식 화이트 해커 공조원이 맞았습니다!"'
          },
          {
            stance: 'accuse',
            text: '"저도 처음엔 평범한 친구인 줄 알았지만, 코어 관리자 권한 탈취와 데이터 유출 절차가 적힌 서명 문서를 보고 확신했습니다. 수사에 협조하겠습니다."',
            requiredEvidence: 'zero_discard_order',
            reply: '형사: "김재윤 씨의 개인 인증 키(K.J.Y)로 서명된 침투 명세서라니… 앞서 확인된 외출 알리바이와 외부 우회 접속 역시 수사를 피하기 위한 치밀한 위장 트릭이었군요! 즉시 체포 영장을 발부하겠습니다!"'
          },
        ],
      },
    ];

    const availableItems = ZD.EVIDENCE_IDS.filter((id) => ZD.hasEverObtained(id));
    let chosenOptIdx = null, chosenItemId = null;
    if (!Array.isArray(state.stanceHistory)) state.stanceHistory = [];
    if (!Array.isArray(state.submittedEvidences)) state.submittedEvidences = [];

    const render = (body) => {
      const r = rounds[state.policeRound];
      const collectedEvNames = [
        { id: 'crumpled_alibi', label: '① 택시 호출 내역서' },
        { id: 'patch_sheet', label: '② 패치 로그 시트' },
        { id: 'film_reel', label: '③ 보안 필름 릴' },
        { id: 'zero_discard_order', label: '④ 코어 접근 지시서' },
      ].map((ev) => `<span style="color:${ZD.hasEverObtained(ev.id) ? '#4ade80' : '#64748b'}">${ZD.hasEverObtained(ev.id) ? '✅' : '⬜'} ${ev.label}</span>`).join(' · ');

      const defendCnt = state.stanceHistory.filter((x) => x === 'defend').length;
      const accuseCnt = state.stanceHistory.filter((x) => x === 'accuse').length;
      const stanceLabel = `<span style="color:#38bdf8">🛡️ 옹호 ${defendCnt}회</span> / <span style="color:#fbbf24">⚖️ 제보 ${accuseCnt}회</span> <span class="muted">(증거만 맞으면 입장 변경 가능)</span>`;

      body.innerHTML = `
        <div style="background:#020617;border:1px solid #1e293b;border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:11.5px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between">
          <span>${stanceLabel}</span><span>${collectedEvNames}</span>
        </div>
        <div class="card-box" style="border-color:var(--cyan)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <h3 style="margin:0;color:var(--cyan)">(${state.policeRound + 1} / 4단계) ${r.title}</h3>
            <span class="mono" style="font-size:12px;color:${state.policeMistakes >= 2 ? 'var(--danger)' : 'var(--amber)'}">오답 실수: ${state.policeMistakes} / 3회</span>
          </div>
          <p style="background:#020617;border-left:3px solid #ef4444;padding:9px 12px;border-radius:6px;font-size:13.5px;line-height:1.55;margin:8px 0">${r.detective}</p>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
            ${r.options.map((opt, idx) => `
              <button class="btn-ghost" data-opt="${idx}" style="width:100%;text-align:left;padding:10px 12px;font-size:12.5px;line-height:1.5;white-space:normal;height:auto;border-color:${chosenOptIdx === idx ? '#38bdf8' : '#334155'};background:${chosenOptIdx === idx ? 'rgba(56,189,248,0.16)' : '#0f172a'}">
                ${opt.text}
              </button>
            `).join('')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:10px">
            ${availableItems.map((id) => {
              const it = ITEMS[id];
              const isSubmitted = state.submittedEvidences.includes(id);
              return `<button class="btn-ghost" data-ev="${id}" ${isSubmitted ? 'disabled' : ''} style="text-align:left;padding:8px 10px;font-size:12px;line-height:1.4;white-space:normal;height:auto;opacity:${isSubmitted ? '0.6' : '1'};border-color:${chosenItemId === id ? '#22c55e' : (isSubmitted ? '#475569' : '#f59e0b')};background:${chosenItemId === id ? 'rgba(34,197,94,0.16)' : '#0f172a'}">
                ${it.icon} ${it.name} ${isSubmitted ? '<span style="color:#94a3b8">[제출 완료]</span>' : '<span style="color:#fbbf24">[핵심단서]</span>'}
              </button>`;
            }).join('')}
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
        if (chosenOptIdx === null || !chosenItemId) { fb.innerHTML = `<div class="err-msg">❌ 진술 내용과 제출할 물리 단서를 모두 선택하세요.</div>`; return; }
        const optObj = r.options[chosenOptIdx];

        if (chosenItemId !== optObj.requiredEvidence) {
          FX.alarm(); state.policeMistakes++;
          if (state.policeMistakes >= 3) { ZD.triggerBadEnding('물증 제시 실패 (공범 의심 구속)', '진술을 뒷받침하는 핵심 물리 단서를 제시하지 못해 혐의를 벗지 못했습니다.'); return; }
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div class="err-msg">🚨 형사: "방금 하신 주장을 뒷받침하려면 그 물건이 아니라 다른 단서가 필요할 텐데요?" (실수 ${state.policeMistakes}/3)</div>`;
          return;
        }
        if (!state.restoredEvidence?.[chosenItemId]) {
  FX.error();
  body.querySelector('#policeFeedback').innerHTML = `<div class="err-msg">🔒 형사: "이 자료는 손상되거나 암호화되어 판독할 수 없습니다. 작업실 단말기에서 먼저 복원해 오셨어야죠."</div>`;
  return;
}

        FX.success();
        state.stanceHistory.push(optObj.stance);
        if (!state.submittedEvidences.includes(chosenItemId)) {
          state.submittedEvidences.push(chosenItemId);
        }
        state.policeRound++; chosenOptIdx = null; chosenItemId = null;
ZD.saveProgress();

        if (state.policeRound >= rounds.length) {
          state.cleared = true;
          closeModal();

          const dCount = state.stanceHistory.filter((x) => x === 'defend').length;
          const aCount = state.stanceHistory.filter((x) => x === 'accuse').length;
          const finalChoice = state.stanceHistory[state.stanceHistory.length - 1];

          let endingKey = 'clear_neutral';
          let finalReply = optObj.reply;

          if (dCount >= 3 && finalChoice === 'defend') {
            state.endingStance = 'defend';
            endingKey = 'clear_defend';
          } else if (aCount >= 3 && finalChoice === 'accuse') {
            state.endingStance = 'accuse';
            endingKey = 'clear_accuse';
          } else {
            state.endingStance = 'neutral';
            endingKey = 'clear_neutral';
            finalReply = '형사: "제출된 물증은 모두 진본이지만, 앞선 진술과 마지막 판단이 엇갈리는군요. 김재윤 씨가 공조자인지 이중 스파이인지는 본청 기밀 수사팀에서 직접 조사하겠습니다. 협조 감사합니다."';
          }

          say(endingKey === 'clear_defend'
            ? '재윤이가 사실 거대 해킹 조직을 쫓던 화이트 해커 공조원이었다니… 끝까지 믿어주길 잘했어!'
            : (endingKey === 'clear_accuse'
                ? '설마 가장 친한 친구가 대형 해킹 사건의 진범이었을 줄이야… 씁쓸하지만 옳은 선택을 했어.'
                : '확보한 물증을 모두 제출했지만 재윤의 진짜 의도는 아직 안개 속에 남아 있다…'));

          playEpilogueCutscene(endingKey, finalReply, ZD);
        } else {
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div style="color:var(--ok);font-size:12.5px">✅ ${optObj.reply}</div>`;
        }
      };
    };

    openModal('🚓 서울지방경찰청 사이버수사대 — 심문실', '', render, '각 질문에 맞는 진술과 이를 뒷받침하는 핵심 단서 1개를 선택해 제출하세요. 최종 엔딩은 4단계 동안 선택한 진술 성향에 따라 결정됩니다.');
  }

  return { openPoliceInterrogation };
})();