/* 프로토콜 제로-데이 — 5. 가상 다크웹 OS (친구 결백 입증 시점) */
window.createDarkwebOS = function (ctx) {
  const { state, itemsMeta, hasItem, hasEverObtained, addItem, addNote, cleanupUsedItems, say, updateStage, renderAll } = ctx;
  const SCENES_DATA = window.ROOM1_SCENES;
  const $ = (id) => document.getElementById(id);

  function addChat(role, sender, text) {
    state.chatHistory.push({ role, sender, text });
  }

  function openOS(initialApp) {
    if (!state.tabletUnlocked) return;
    if (initialApp) state.osApp = initialApp;
    $('darkwebOs').classList.remove('hidden');

    const bg = $('osBg');
    const img = new Image();
    img.onload = () => { bg.style.backgroundImage = 'url("images/darkweb_os.jpg")'; };
    img.src = 'images/darkweb_os.jpg';

    renderOS();
  }

  function closeOS() {
    $('darkwebOs').classList.add('hidden');
  }

  function renderOS() {
    const status = $('osStatus');
    if (state.phantomHijacked && !state.phantomDefeated) {
      status.textContent = '⚠ PHANTOM HIJACK DETECTED';
      status.classList.add('hijack');
    } else if (state.phantomDefeated) {
      status.textContent = '✅ ROOT VERIFIED · EVIDENCE LOCKED';
      status.classList.remove('hijack');
    } else {
      status.textContent = 'SECURE TUNNEL ACTIVE';
      status.classList.remove('hijack');
    }

    document.querySelectorAll('#osApps button').forEach((b) => {
      b.classList.toggle('on', b.dataset.app === state.osApp);
    });

    const ws = $('osWorkspace');
    if (state.osApp === 'messenger') renderMessenger(ws);
    else if (state.osApp === 'finance') renderFinance(ws);
    else if (state.osApp === 'cctv') renderCCTV(ws);
    else if (state.osApp === 'sniffer') renderSniffer(ws);
  }

  function renderMessenger(ws) {
    const evidenceItems = state.items
      .map((id) => itemsMeta[id])
      .filter((it) => it && it.evidence);

    let promptBanner = '';
    if (state.phantomHijacked && !state.phantomDefeated) {
      const claims = [
        'PHANTOM 주장 [1/3]: "김재윤이 사건 시각(05:29 KST) B1 서버실 콘솔에 직접 물리 접속해 침입했다!"',
        'PHANTOM 주장 [2/3]: "페이퍼컴퍼니 NEBULA-SHELL 계좌는 김재윤이 직접 만든 개인 비자금 계좌다!"',
        'PHANTOM 주장 [3/3]: "구형 AI ZERO가 단독 범행을 저질렀다. 내게는 어떤 폐기 권한도 없었다!"',
      ];
      promptBanner = `<div class="card-box" style="border-color:var(--danger);margin-bottom:0">
        <h3 style="color:var(--danger)">🚨 PHANTOM 클라이맥스 심문 (${state.phantomStep + 1} / 3단계)</h3>
        <p style="margin:0">${claims[state.phantomStep]}</p>
        <p class="muted" style="margin:4px 0 0">아래 [📁 증거 제시] 슬롯에서 친구 김재윤의 결백을 입증할 증거를 제출하세요.</p>
      </div>`;
    } else if (!state.zeroInterrogated) {
      promptBanner = `<div class="card-box" style="margin-bottom:0">
        <h3>🤖 AI ZERO 보안 응대 상태</h3>
        <p class="muted" style="margin:0">ZERO가 침입자 경계 모드를 유지하며 주인 김재윤을 범인으로 간주하고 있습니다. 확보한 단서를 아래에서 제시해 보세요.</p>
      </div>`;
    } else {
      promptBanner = `<div class="card-box" style="border-color:var(--ok);margin-bottom:0">
        <h3 style="color:var(--ok)">🤝 AI ZERO 협력 모드</h3>
        <p class="muted" style="margin:0">ZERO가 주인의 결백 가능성을 인정했습니다. B1 서버실에 [해독된 코어 USB] 를 삽입하면 진범 PHANTOM을 끌어낼 수 있습니다.</p>
      </div>`;
    }

    ws.innerHTML = `
      <div class="ai-chat-wrap">
        ${promptBanner}
        <div class="ai-log" id="aiLog">
          ${state.chatHistory.map((m) => `
            <div class="ai-msg ${m.role}">
              <b>${m.sender}:</b> ${m.text}
            </div>
          `).join('')}
        </div>
        <div class="evidence-bar">
          <span style="font-size:12.5px;font-weight:700;color:var(--amber)">📁 증거 제시 슬롯:</span>
          ${evidenceItems.length
            ? evidenceItems.map((it) => `<button class="ev-chip" data-ev="${it.id}">${it.icon} ${it.name}</button>`).join('')
            : '<span class="muted">제시할 증거 아이템이 없습니다. 은신처 곳곳을 조사해 증거를 확보하세요.</span>'}
        </div>
      </div>
    `;

    const logEl = ws.querySelector('#aiLog');
    logEl.scrollTop = logEl.scrollHeight;

    ws.querySelectorAll('.ev-chip').forEach((btn) => {
      btn.onclick = () => presentEvidence(btn.dataset.ev);
    });
  }

  function presentEvidence(itemId) {
    const it = itemsMeta[itemId];
    addChat('player', '나 (증거 제시)', `[${it.icon} ${it.name}] — ${it.desc}`);

    if (state.phantomHijacked && !state.phantomDefeated) {
      if (state.phantomStep === 0) {
        if (itemId === 'patch_sheet' || itemId === 'damaged_badge' || itemId === 'cctv_log') {
          state.phantomStep = 1;
          addChat('phantom', 'PHANTOM', '크윽…! 사건 당시 김재윤의 물리 콘솔 접속 기록이 없다는 증거까지 찾아냈단 말인가? 그렇다고 자금 세탁 혐의까지 벗을 순 없다!');
          addChat('sys', 'SYSTEM', '✅ [1/3 반박 성공] 물리 접속 조작 논파! 다음 주장을 반박할 증거를 제시하세요.');
        } else {
          addChat('phantom', 'PHANTOM', '하하, 그 자료로는 "김재윤이 B1 서버실 콘솔에서 직접 키보드를 두드리지 않았다"는 물리적 증거가 안 된다!');
        }
      } else if (state.phantomStep === 1) {
        if (itemId === 'contract_copy') {
          state.phantomStep = 2;
          addChat('phantom', 'PHANTOM', '뭐?! 개인금고실의 기밀 계약서 사본이 어떻게…! 아니, 설령 내가 자금을 움직였더라도 침입 명령은 ZERO가 단독으로 내린 거다!');
          addChat('sys', 'SYSTEM', '✅ [2/3 반박 성공] 페이퍼컴퍼니 자금 세탁 배후 입증! 마지막 거짓말을 깨뜨리세요.');
        } else {
          addChat('phantom', 'PHANTOM', '그걸로 내가 페이퍼컴퍼니 NEBULA-SHELL 을 만들었다고 우길 셈인가? 계약서나 자금 문서를 대봐!');
        }
      } else if (state.phantomStep === 2) {
        if (itemId === 'zero_discard_order' || itemId === 'cassette_tape') {
          state.phantomStep = 3;
          state.phantomDefeated = true;
          addItem('raw_hash_log');
          addNote('원본 서버 해시 로그 추출', 'PHANTOM 3연속 논파 성공! [원본 서버 해시 로그] 획득 → 다크웹 OS [패킷 스니퍼]에서 최종 패스코드 추출 가능.');
          addChat('phantom', 'PHANTOM', '안 돼…!! AI ZERO 폐기 명령서까지 들켰군… 보안 프로토콜이 강제 해제되고 있어…!');
          addChat('zero', 'AI ZERO', '논리 반박 완료. 주인 김재윤의 무고함이 입증되었습니다. B1 서버 코어에서 [🧬 원본 서버 해시 로그] 를 추출했으니 [패킷 스니퍼] 앱에서 최종 탈출 패스코드를 복호화하십시오.');
          cleanupUsedItems();
          updateStage();
          renderAll();
          say('해냈어! PHANTOM의 거짓말을 전부 깨고 재윤이의 결백 증거인 [원본 서버 해시 로그]를 확보했어!');
        } else {
          addChat('phantom', 'PHANTOM', '내가 ZERO를 폐기하려 했다는 증거라도 있나? 개발자 기록이나 폐기 문서를 보여줘 보시지!');
        }
      }
      if (state.phantomStep === 1 || state.phantomStep === 2) {
        cleanupUsedItems();
        renderAll();
      }
      renderOS();
      return;
    }

    if (itemId === 'receipts') {
      state.receiptPresented = true;
      addChat('zero', 'AI ZERO', '데이터 분석 결과: 단말기 시각 [02:14] 과 [02:17] 결제는 3분 간격으로 물리적 이동이 불가능합니다. [📹 CCTV 타임머신] 에서 시차를 보정한 실제 사건 시각(05:29) 영상을 대조하십시오.');
      addNote('ZERO 분석 (영수증)', '02:14 / 02:17 영수증은 김재윤의 알리바이를 교란하기 위한 위조 데이터. CCTV 타임머신에서 실제 사건 시각(05:29) 확인 필요.');
      cleanupUsedItems();
      renderAll();
    } else if (itemId === 'zero_discard_order') {
      if (!state.zeroInterrogated) {
        state.zeroInterrogated = true;
        addNote('ZERO 1차 심문 성공', 'ZERO가 진범 PHANTOM 의 존재를 실토함! "나는 폐기당할 뻔했고, PHANTOM 이 B1 서버실을 장악했다."');
        addChat('zero', 'AI ZERO', '…인정합니다. 그 문서는 PHANTOM 이 나를 영구 폐기하려고 발행한 명령서입니다. 주인 김재윤을 함정에 빠뜨린 진짜 배후는 B1 지하 비밀 서버실에 숨어 있는 PHANTOM 입니다!');
        addChat('zero', 'AI ZERO', '조력자 권한을 부여합니다. 1F 서쪽 포스터 좌표와 암호 수첩(5×5 격자)으로 키워드를 구해 책장 무게 센서를 정렬하면 개인금고실이 열립니다.');
        updateStage();
        say('ZERO가 진실을 털어놨어! 재윤이에게 누명을 씌운 진짜 배후는 PHANTOM 이고, B1 비밀 서버실에 본체가 있어!');
      } else {
        addChat('zero', 'AI ZERO', '이미 폐기 명령서를 확인했습니다. B1 서버실에서 [해독된 코어 USB] 를 꽂으면 PHANTOM 과 직접 대면할 수 있습니다.');
      }
    } else if (itemId === 'contract_copy') {
      addChat('zero', 'AI ZERO', '페이퍼컴퍼니 NEBULA-SHELL 계좌 [774-9102-88] 이 확인되었습니다. [💳 금융 추적기] 앱에서 10% 수수료율 규칙에 따라 4단계 자금 경로를 추적하세요.');
    } else if (itemId === 'cassette_tape') {
      addChat('zero', 'AI ZERO', '…그 음성 로그는 주인 김재윤 박사님의 초기 개발 기록이군요. 2F 동쪽 서류 캐비닛에서 폐기 명령서를 꺼내 제시해 주시면 전체 권한을 열겠습니다.');
    } else {
      addChat('zero', 'AI ZERO', `[${it.name}] 기록을 수신했습니다. 현재 단계에서는 영수증 또는 2F의 폐기 명령서, 계약서 사본 등이 핵심 논거가 됩니다.`);
    }
    renderOS();
  }

  function renderFinance(ws) {
    const hops = SCENES_DATA.financeHops;
    const canSolve = hasEverObtained('contract_copy') && state.memoSolved;

    if (!state.financeHopChoices) state.financeHopChoices = [null, null, null, null];

    ws.innerHTML = `
      <div class="card-box">
        <h3>💳 다크웹 금융 추적기 — 콜드월렛 트랜잭션 미로</h3>
        <p class="muted">시작 계좌(<b>774-9102-88</b> · 초기 자금 <b>10,000,000원</b>)에서 매 단계 <b>정확히 10% 수수료를 차감한 90% 잔액</b>만 이체된 중계 계좌 4개를 순서대로 선택하세요.</p>

        <div style="display:flex;gap:8px;align-items:center;background:#020617;padding:8px 12px;border-radius:6px;border:1px solid #1e293b;margin-top:8px;flex-wrap:wrap">
          <span class="mono" style="font-size:12px;color:var(--amber)">🧮 10% 차감 계산기:</span>
          <input class="inp mono" id="calcIn" type="number" placeholder="유입 금액 입력 (예: 9000000)" style="width:210px;padding:4px 8px;font-size:13px" />
          <span class="mono" id="calcOut" style="font-size:13px;color:var(--ok)">→ 90% 이체액: -</span>
        </div>

        <div style="display:grid;gap:10px;margin-top:12px">
          ${hops.map((h, idx) => `
            <div class="card-box" style="margin:0;background:#020617;padding:10px 12px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <b style="color:var(--cyan)">HOP ${h.step} · 유입 금액: ${h.inAmount}</b>
                <span class="mono muted">끝자리 추출: ${state.financeHopChoices[idx] ? state.financeHopChoices[idx].slice(-1) : '?'}</span>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${h.options.map((opt) => {
                  const active = state.financeHopChoices[idx] === opt.acc;
                  return `<button class="btn-ghost hop-btn${active ? ' on' : ''}" data-hop="${idx}" data-acc="${opt.acc}"
                    style="${active ? 'border-color:var(--cyan);background:rgba(56,189,248,0.18);color:#fff' : ''}">
                    <b>${opt.acc}</b><br><small class="muted">${opt.amount}</small>
                  </button>`;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="margin-top:12px">
          ${state.financeTraced
            ? financeSuccessHTML()
            : `<button class="btn-primary" id="verifyFinanceBtn">🔍 4단계 중계 경로 검증</button>
               <div id="finMsg" style="margin-top:8px"></div>`}
        </div>
      </div>
    `;

    const calcIn = ws.querySelector('#calcIn');
    const calcOut = ws.querySelector('#calcOut');
    if (calcIn) {
      calcIn.oninput = () => {
        const v = Number(calcIn.value);
        calcOut.textContent = v > 0 ? `→ 90% 이체액: ${Math.floor(v * 0.9).toLocaleString()}원` : '→ 90% 이체액: -';
      };
    }

    ws.querySelectorAll('.hop-btn').forEach((btn) => {
      btn.onclick = () => {
        if (state.financeTraced) return;
        const idx = Number(btn.dataset.hop);
        state.financeHopChoices[idx] = btn.dataset.acc;
        renderFinance(ws);
      };
    });

    const vBtn = ws.querySelector('#verifyFinanceBtn');
    if (vBtn) {
      vBtn.onclick = () => {
        const msg = ws.querySelector('#finMsg');
        if (!canSolve) {
          msg.innerHTML = '<div class="err-msg">🔒 관련 단서가 부족해 아직 정확한 답을 도출할 수 없을 것 같다…</div>';
          return;
        }
        const ok = hops.every((h, i) => state.financeHopChoices[i] === h.answerAcc);
        if (ok) {
          state.financeTraced = true;
          addNote('콜드월렛 4단계 계좌 추출 (PIN: 4829)', '매 단계 10% 차감 중계 계좌 끝자리 조합 → 1F 개인금고실 생체/다이얼 금고 2차 PIN: 4829');
          cleanupUsedItems();
          renderAll();
          renderFinance(ws);
          say('10% 수수료율 규칙에 일치하는 4개의 중계 계좌 끝자리(4-8-2-9)를 모두 찾아냈어!');
        } else {
          msg.innerHTML = '<div class="err-msg">❌ 선택한 경로 중 10% 차감(× 0.9) 계산과 일치하지 않는 계좌가 있습니다.</div>';
        }
      };
    }
  }

  function financeSuccessHTML() {
    return `
      <div class="card-box" style="border-color:var(--ok);margin:0">
        <h3 style="color:var(--ok)">✅ 자금 세탁 경로 도출 완료 — 최종 수취: PHANTOM</h3>
        <p class="mono">추출된 4단계 중계 계좌 끝자리 조합 (2차 보안 PIN): <b style="font-size:18px;color:var(--amber)">4 - 8 - 2 - 9 (4829)</b></p>
        <p class="muted" style="margin:0">1F 비밀 개인금고실 중앙 생체/다이얼 금고의 2차 보안 PIN으로 사용할 수 있습니다.</p>
      </div>`;
  }

  function renderCCTV(ws) {
    const canVerify = state.clockInspected && hasEverObtained('receipts') && hasEverObtained('mug');
    const mins = state.cctvMinutes;
    const hh = String(5 + Math.floor(mins / 60)).padStart(2, '0');
    const mm = String(mins % 60).padStart(2, '0');
    const timeStr = `${hh}:${mm}`;
    const isExact = canVerify && timeStr === '05:29';

    if (isExact && !state.cctvVerified) {
      state.cctvVerified = true;
      addItem('cctv_log');
      addNote('CCTV 알리바이 검증 (05:29)', '시차 보정된 05:29 출입구 CCTV 확인: 친구 김재윤은 외부에 있었으며 [CCTV 타임스탬프 기록] 확보.');
      cleanupUsedItems();
      renderAll();
    }

    ws.innerHTML = `
      <div class="card-box">
        <h3>📹 은신처 복도 &amp; 출입구 CCTV 타임머신</h3>
        <p class="muted">영수증 단말기 시각, 머그컵 바닥 타임존, 벽면 시계 오차를 종합해 도출한 <b>실제 사건 발생 시각</b>으로 타임라인을 맞추세요.</p>
        <div style="margin:14px 0">
          <div class="mono" style="font-size:20px;color:var(--cyan);margin-bottom:8px">현재 재생 시각: <b>${timeStr}</b> (KST)</div>
          <input type="range" id="cctvSlider" min="0" max="60" step="1" value="${mins}" style="width:100%;accent-color:#38bdf8" />
          <div style="display:flex;justify-content:space-between" class="muted"><span>05:00</span><span>05:15</span><span>05:30</span><span>06:00</span></div>
        </div>
        <div class="card-box" style="margin:0;background:#020617">
          ${isExact
            ? `<p class="ok-msg">✅ [05:29 정확 보정] 출입구 CCTV 판독: 김재윤은 건물 외부에 있었으며 내부 물리 접속이 불가능했습니다! ([📹 CCTV 타임스탬프 기록] 인벤토리 획득)</p>`
            : `<p class="mono">[${timeStr}] 복도 특이사항 없음. (사건 발생 시각으로 정확히 1분 단위로 맞춰 보세요)</p>`
          }
        </div>
      </div>
    `;

    ws.querySelector('#cctvSlider').oninput = (e) => {
      state.cctvMinutes = Number(e.target.value);
      renderCCTV(ws);
    };
  }

  function renderSniffer(ws) {
    const hasHash = hasItem('raw_hash_log');
    ws.innerHTML = `
      <div class="card-box">
        <h3>📡 패킷 스니퍼 &amp; 메타데이터 대조기</h3>
        <p class="muted">아웃바운드 패킷 캡처 로그와 B1 서버실 포렌식 데이터를 대조합니다.</p>
        <div class="card-box" style="background:#020617">
          <p class="mono" style="color:var(--cyan)">[CAPTURE #01] 05:14 KST · PROTO: HTTPS · HEX_HEADER: <b>0x14B2</b> (정상 백업)</p>
          <p class="mono" style="color:var(--amber)">[CAPTURE #02] 05:29 KST · PROTO: ROOT_TUNNEL · HEX_HEADER: <b>0x1C93</b> (비정상 유출 패킷!)</p>
          <p class="mono" style="color:#fca5a5">[디코이 로그] timestamp: 05:44 KST · SHA256: 0x00DEADBEEF (생성 시각보다 수정 시각이 앞섬 — 위조)</p>
          ${hasHash
            ? `<p class="mono" style="color:#86efac">[원본 해시 로그] timestamp: 20:29 UTC+0 (05:29 KST) · SHA256: 0x9F4A-ZERO · ORIGIN: PHANTOM_NODE</p>`
            : `<p class="muted">※ B1 지하 비밀 서버실에서 [원본 서버 해시 로그] 를 추출하면 하단 역추적 패킷 전송이 활성화됩니다.</p>`
          }
        </div>
        ${hasHash
          ? (state.snifferDone
              ? `<div class="card-box" style="border-color:var(--ok);margin:0">
                   <h3 style="color:var(--ok)">🎯 최종 역추적 완료 &amp; 탈출 패스코드 추출!</h3>
                   <p class="mono">진범 실제 IP: <b>198.51.100.42 (PHANTOM)</b></p>
                   <p class="mono" style="font-size:18px;color:var(--amber)">1F 남쪽 보안문 최종 패스코드: <b>PHANTOM-0419</b></p>
                   <p class="muted">이제 경찰 수색대가 진입하기 전에 1F 남쪽 차단기를 맞추고 위 패스코드로 탈출하세요!</p>
                 </div>`
              : `<button class="btn-primary" id="runTraceBtn">🚀 해시 비교 및 수사국 전송·역추적 실행</button>`)
          : ''
        }
      </div>
    `;

    const btn = ws.querySelector('#runTraceBtn');
    if (btn) {
      btn.onclick = () => {
        state.snifferDone = true;
        addNote('최종 탈출 패스코드 추출', '수사국 서버에 진범(198.51.100.42) 증거 전송 완료! 1F 남쪽 최종 패스코드: PHANTOM-0419');
        cleanupUsedItems();
        renderAll();
        renderSniffer(ws);
        say('수사국에 재윤이의 결백 증거를 전송하고 최종 탈출 패스코드 [PHANTOM-0419] 를 확보했어! 경찰이 들이닥치기 전에 탈출하자!');
      };
    }
  }

  $('osApps').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !b.dataset.app) return;
    state.osApp = b.dataset.app;
    renderOS();
  });
  $('osExitBtn').onclick = closeOS;

  return { openOS, closeOS, renderOS, addChat };
};