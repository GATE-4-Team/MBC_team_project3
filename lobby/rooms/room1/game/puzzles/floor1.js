/* =========================================================
   🏢 1F (북 · 동 · 서 · 남 · 비밀금고실) 퍼즐 및 상호작용 (puzzles/floor1.js)
   ========================================================= */
window.ZDFloor1 = (() => {
  const $ = (id) => document.getElementById(id);

  function openChargerAndZero() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, say } = window.ZDUI;

    if (!state.zeroAwakened) {
      if (!ZD.checkLoggedIn()) {
        ZD.showLoginRequiredModal();
        say('로그인 후 진행 가능합니다. 로비에서 로그인한 뒤 다시 시도해 주세요.');
        return;
      }
      FX.success();
      state.zeroAwakened = true;
      const northSc = ZD.SCENES_DATA.scenes.f1_north;
      if (northSc && northSc.chargedImage) {
        ZD.loadBg($('sceneBg'), northSc.chargedImage, northSc.fallback);
      }
      ZD.updateStage();
      ZD.renderTopHUD();
      ZD.renderHotspots();
      ZD.saveProgress();
      openModal('🔌 책상 위 충전 케이블 & 스마트 홈 허브', `
        <div class="card-box" style="border-color:var(--cyan)">
          <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">SMART-HOME CORE // AI ZERO ACTIVATED</div>
          <h3>키보드 옆 충전기에 휴대폰을 꽂자 책상 위 AI 스피커가 켜졌다!</h3>
          <p style="background:#020617;border-left:3px solid #38bdf8;padding:10px 12px;border-radius:6px;margin:10px 0;color:#e0f2fe">
            <b>🎙️ AI ZERO:</b> "충전 단말기 연결을 감지했습니다. 오피스텔 전담 AI <b>ZERO</b>입니다.<br>
            현재 거주자 김재윤 님의 부재중 보안 프로토콜에 따라 <b>주 출입 보안문이 락다운 상태</b>입니다. 외부로 나가시려면 집 내부의 보안 시스템을 해제하셔야 합니다."
          </p>
          <p class="muted" style="font-size:12.5px;margin-bottom:10px">
            집 안 곳곳에 숨겨진 보안 장치와 단서를 찾아 락다운 해제 절차를 진행해 주세요.
          </p>
        </div>
      `, null, '이제 우측 하단 AI ZERO 버튼이 활성화되었습니다. 집 내부를 탐색해 보안 시스템을 해제하세요.');
      window.ZeroAI.toggleChat(true);
      say('충전기를 찾으려다 AI ZERO가 켜졌다… 문이 잠겨 갇혔다니, 이제 집 안을 뒤져서 보안 시스템을 풀 방법을 찾아보자!');
      return;
    }

    openModal('🔌 책상 위 충전 케이블 & AI ZERO 허브', `
      <div class="card-box">
        <h3>휴대폰 충전 및 허브 동기화 유지 중</h3>
        <p class="muted" style="margin:0">통신망 차단 구역이라 외부 전화는 걸리지 않는다. 우측 하단 <b>[🎙️ AI ZERO]</b> 창을 통해 보안 해제 가이드를 받을 수 있다.</p>
      </div>
    `);
  }

  function openWorkstationPC() {
    const ZD = window.ZD;
    const state = ZD.state;
    const SCENES_DATA = ZD.SCENES_DATA;
    const FX = window.ZDAudio.FX;
    const { openModal, say, showMissingClue } = window.ZDUI;

    const renderUnlockedPC = (body) => {
      const needsAlibiRestore = ZD.hasEverObtained('crumpled_alibi') && !state.restoredEvidence?.crumpled_alibi;
      const needsKernelRestore = ZD.hasEverObtained('kernel_patch_note') && !state.restoredEvidence?.kernel_patch_note;
      if (!state.pcTab || !['tracker', 'restore', 'sniffer'].includes(state.pcTab)) {
        state.pcTab = (state.pursuitActive && state.deepCoreReassembled && !state.snifferDone)
          ? 'sniffer'
          : ((needsAlibiRestore || needsKernelRestore) ? 'restore' : 'tracker');
      }

      const render = () => {
        const pcTab = state.pcTab;
        const alibiDone = Boolean(state.restoredEvidence?.crumpled_alibi);
        const kernelDone = Boolean(state.restoredEvidence?.kernel_patch_note);
        const restorePendingCount = Number(ZD.hasEverObtained('crumpled_alibi') && !alibiDone) + Number(ZD.hasEverObtained('kernel_patch_note') && !kernelDone);
        body.innerHTML = `
          <div style="background:#020617;border:3px solid #334155;border-radius:10px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,0.8)">
            <div class="mono" style="background:#0f172a;border-bottom:1px solid #1e293b;padding:6px 12px;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8">
              <span style="color:#38bdf8;font-weight:700">● ZERO-DAY OS v4.2 [ROOT@KIM-WS]</span>
              <span>IP: 10.24.0.19 · ${state.pursuitActive ? '<b style="color:#ef4444">⚠️ AUTO-PURGE ACTIVE</b>' : '<span style="color:#22c55e">SECURE LINK</span>'}</span>
            </div>

            <div style="display:grid;grid-template-columns:160px 1fr;min-height:245px">
              <div style="background:#070d19;border-right:1px solid #1e293b;padding:10px 8px;display:flex;flex-direction:column;gap:7px">
                <button id="pcTabTracker" style="text-align:left;padding:9px;border-radius:7px;border:1px solid ${pcTab === 'tracker' ? '#38bdf8' : '#1e293b'};background:${pcTab === 'tracker' ? 'rgba(56,189,248,0.16)' : '#0f172a'};color:#f1f5f9;font-size:12px;font-weight:700;cursor:pointer">
                  🌐 노드 추적기<br><span class="mono" style="font-size:10px;color:${state.financeTraced ? '#4ade80' : '#94a3b8'}">${state.financeTraced ? '[추적 완료]' : '[대기 중]'}</span>
                </button>
                <button id="pcTabRestore" style="text-align:left;padding:9px;border-radius:7px;border:1px solid ${pcTab === 'restore' ? '#38bdf8' : '#1e293b'};background:${pcTab === 'restore' ? 'rgba(56,189,248,0.16)' : '#0f172a'};color:#f1f5f9;font-size:12px;font-weight:700;cursor:pointer">
                  🧪 단서 복원기<br><span class="mono" style="font-size:10px;color:${restorePendingCount === 0 && (alibiDone || kernelDone) ? '#4ade80' : (restorePendingCount > 0 ? '#fbbf24' : '#94a3b8')}">${restorePendingCount > 0 ? `[미복원 ${restorePendingCount}건]` : ((alibiDone || kernelDone) ? '[복원 완료]' : '[대기 중]')}</span>
                </button>
                <button id="pcTabSniffer" style="text-align:left;padding:9px;border-radius:7px;border:1px solid ${pcTab === 'sniffer' ? '#38bdf8' : '#1e293b'};background:${pcTab === 'sniffer' ? 'rgba(56,189,248,0.16)' : '#0f172a'};color:#f1f5f9;font-size:12px;font-weight:700;cursor:pointer">
                  📡 탈출 코드기<br><span class="mono" style="font-size:10px;color:${state.snifferDone ? '#4ade80' : '#94a3b8'}">${state.snifferDone ? '[발급 완료]' : '[코어 로그 필요]'}</span>
                </button>
                <div class="mono" style="margin-top:auto;padding:8px;background:#020617;border:1px solid #1e293b;border-radius:6px;font-size:10px;color:#64748b;line-height:1.45">
                  CPU: 42%<br>MEM: 12.8/32GB<br>NET: ENCRYPTED
                </div>
              </div>
              <div id="pcContent" style="padding:14px;background:radial-gradient(circle at top right, rgba(56,189,248,0.06), transparent 65%)"></div>
            </div>
          </div>
        `;

        const content = body.querySelector('#pcContent');

        if (pcTab === 'tracker') {
          const canTrace =
            state.memoSolved &&
            state.notes.some((n) => n.key === 'clue_node_region') &&
            state.notes.some((n) => n.key === 'clue_node_sig');
          if (state.financeTraced) {
            content.innerHTML = `
              <div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:14px">
                <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:4px">TRACE_COMPLETE // 4-HOP VERIFIED</div>
                <h3 style="color:var(--ok);margin-bottom:8px">✅ 정상 승인 노드 4단계 추적 완료</h3>
                <p class="mono" style="font-size:17px;color:var(--cyan);margin:0">금고 2차 보안 PIN: <b>${ZD.getCurSeed().vaultPinText}</b></p>
              </div>
            `;
          } else {
            const rawStep = state.financeHopChoices.findIndex((x) => x === null);
            const curStep = rawStep === -1 ? 0 : rawStep;
            const hop = SCENES_DATA.financeHops[curStep];
            content.innerHTML = `
              <div>
                <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:4px">HOP_SCANNER // STEP ${curStep + 1} OF 4</div>
                <h3 style="margin-bottom:8px">${hop.inAmount}</h3>
                <div style="display:flex;flex-direction:column;gap:7px">
                  ${hop.options.map((opt) => `
                    <button class="btn-ghost" data-acc="${opt.acc}" style="text-align:left;padding:9px 10px;font-size:12px">
                      <b class="mono" style="color:var(--cyan)">[${opt.acc}]</b><br><span class="mono" style="font-size:11px;color:#cbd5e1">${opt.amount}</span>
                    </button>
                  `).join('')}
                </div>
                <div id="hopMsg" style="margin-top:8px"></div>
              </div>
            `;
            content.querySelectorAll('[data-acc]').forEach((btn) => {
              btn.onclick = () => {
                const msg = content.querySelector('#hopMsg');
                if (!canTrace) { showMissingClue(msg); return; }
                if (btn.dataset.acc === hop.answerAcc) {
                  FX.success();
                  state.financeHopChoices[curStep] = ZD.getCurSeed().hopDigits[curStep];
                  if (curStep === 3) {
                    state.financeTraced = true;
                    ZD.addNote('clue_vault_pin', '1F 개인금고실 디지털 금고 2차 PIN', `네트워크 노드 4단계 추적 완료 → 금고 2차 보안 PIN: [ ${ZD.getCurSeed().vaultPinText} ]`);
                    ZD.cleanupUsedItems();
                    ZD.renderHotspots();
                    ZD.renderInventory();
                    say(`4단계 정상 노드 추적을 완료해 금고 PIN [${ZD.getCurSeed().vaultPinText}] 를 추출했다!`);
                  }
                  ZD.saveProgress();
                  render();
                } else {
                  FX.error();
                  ZD.registerMistake();
                  msg.innerHTML = `<div class="err-msg">❌ 위조 또는 만료된 노드입니다! 단서 노트의 3가지 판별 조건을 대조하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
                }
              };
            });
          }
        } else if (pcTab === 'sniffer') {
          if (state.snifferDone) {
            content.innerHTML = `
              <div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:14px">
                <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:4px">OVERRIDE_TOKEN_GENERATED</div>
                <h3 style="color:var(--ok);margin-bottom:8px">✅ 보안 락다운 해제 코드 발급 완료</h3>
                <p class="mono" style="font-size:17px;color:var(--amber);margin:0">주 출입 보안문 패스워드: <b>${ZD.getCurSeed().passcodeText}</b></p>
              </div>
            `;
          } else if (!state.deepCoreReassembled) {
            content.innerHTML = `
              <div>
                <h3 style="margin-bottom:6px">📡 락다운 해제 코드 발급기</h3>
                <p class="err-msg">🔒 B1 심층 코어 격리실에서 코어 주파수 균형을 맞춰 추출한 <b>[원본 서버 해시 로그]</b>가 필요합니다.</p>
              </div>
            `;
          } else if (!state.pcLockdownBypassed) {
            content.innerHTML = `
              <div style="border:1px solid var(--danger);background:rgba(239,68,68,0.08);border-radius:8px;padding:12px">
                <h3 style="color:var(--danger);margin-bottom:6px">🚨 보안 방어 시스템 원격 세션 동결!</h3>
                <p style="font-size:12.5px;margin-bottom:8px"><b>2F 다락방 서쪽 라디오 수신기</b>에서 발급한 비상 복구 OTP 6자리를 입력하세요.</p>
                <div style="display:flex;gap:8px">
                  <input class="inp mono" id="otpInp" maxlength="6" placeholder="OTP 6자리" inputmode="numeric" style="flex:1" />
                  <button class="btn-primary" id="otpUnlockBtn">복구</button>
                </div>
                <div id="otpMsg" style="margin-top:8px"></div>
              </div>
            `;
            content.querySelector('#otpUnlockBtn').onclick = () => {
              const msg = content.querySelector('#otpMsg');
              if (!state.emergencyOtpIssued) { showMissingClue(msg); return; }
              if (SCENES_DATA.verify(state.seedId, 'otp', content.querySelector('#otpInp').value)) {
                FX.success();
                state.pcLockdownBypassed = true;
                ZD.saveProgress();
                render();
                say('비상 복구 OTP 인증 성공! 이제 3단계 보안 검증 채널을 통과해 출입문 패스워드를 추출하자!');
              } else {
                FX.error();
                ZD.registerMistake();
                msg.innerHTML = `<div class="err-msg">❌ OTP 6자리가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
              }
            };
          } else {
            const st = SCENES_DATA.packetDefenseStages[state.packetStage];
            const stageHints = [
              '🚨 위조 해시 패킷입니다! 확보한 원본 서버 해시 로그의 암호화 규격과 일치하는 채널을 선택하세요.',
              '🚨 시각 불일치 패킷입니다! 원형 보안 필름 릴에 기록된 실제 외부 접속 시각(KST) 기준 체인을 선택하세요.',
              '🚨 함정 회선입니다! 주 출입 보안문 락다운을 직접 해제하는 직통 회선을 선택하세요.'
            ];
            const needFilmRestore = state.packetStage === 1 && !state.restoredEvidence?.film_reel;
            content.innerHTML = `
              <div>
                <h3 style="color:var(--cyan);margin-bottom:4px">🛡️ ${st.title} (${state.packetStage + 1}/3)</h3>
                <p class="muted" style="font-size:12px;margin-bottom:8px">💡 ${st.cluePrompt}</p>
                ${needFilmRestore ? `<div class="err-msg" style="margin-bottom:8px">🔒 실제 외부 접속 시각(KST)을 검증하려면 1F 금고실의 <b>[원형 보안 필름 릴]</b>을 2F 라디오 수신기에서 먼저 복원해야 합니다.</div>` : ''}
                <div style="display:flex;flex-direction:column;gap:6px">
                  ${st.options.map((opt) => `
                    <button class="btn-ghost" data-pkt="${opt.id}" ${needFilmRestore ? 'disabled' : ''} style="text-align:left;padding:8px 10px;font-size:12px;opacity:${needFilmRestore ? '0.55' : '1'}">
                      ${opt.label}
                    </button>
                  `).join('')}
                </div>
                <div id="pktMsg" style="margin-top:8px"></div>
              </div>
            `;
            content.querySelectorAll('[data-pkt]').forEach((btn) => {
              btn.onclick = () => {
                const msg = content.querySelector('#pktMsg');
                if (state.packetStage === 1 && !state.restoredEvidence?.film_reel) {
                  FX.error();
                  msg.innerHTML = `<div class="err-msg">🔒 실제 외부 접속 시각(KST)을 검증하려면 1F 금고실에서 확보한 <b>[원형 보안 필름 릴]</b>을 2F 라디오 복조기에서 먼저 복원해야 합니다.</div>`;
                  return;
                }
                const picked = st.options.find((o) => o.id === btn.dataset.pkt);
                if (picked && picked.safe) {
                  FX.success();
                  state.packetStage++;
                  if (state.packetStage >= SCENES_DATA.packetDefenseStages.length) {
                    state.snifferDone = true;
                    ZD.addNote('clue_final_passcode', '주 출입 보안문 최종 탈출 패스워드', `보안 채널 무결성 인증 완료 → 주 출입 보안문 키패드 코드: [ ${ZD.getCurSeed().passcodeText} ]`);
                    ZD.cleanupUsedItems();
                    ZD.renderHotspots();
                    ZD.renderInventory();
                    say(`보안 락다운 해제 패스워드 [${ZD.getCurSeed().passcodeText}] 를 확보했다! 이제 1F 남쪽 출입구로 가서 이 집에서 나가자!`);
                  }
                  ZD.saveProgress();
                  render();
                } else {
                  const failReason = stageHints[state.packetStage] || '🚨 함정 패킷입니다!';
                  FX.error();
                  ZD.registerMistake();
                  msg.innerHTML = `<div class="err-msg">${failReason} (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
                }
              };
            });
          }
        } else if (pcTab === 'restore') {
          const hasAlibi = ZD.hasEverObtained('crumpled_alibi');
          const hasKernel = ZD.hasEverObtained('kernel_patch_note');
          const curSeed = ZD.getCurSeed();
          const sections = [];

          if (!hasAlibi && !hasKernel) {
            content.innerHTML = `<div><h3 style="margin-bottom:6px">🧪 OCR·무결성 단서 복원 스캐너</h3><p class="muted" style="font-size:12.5px">1F 동쪽 소파 틈새의 <b>[구겨진 택시 호출 내역서]</b>와 2F 침대 아래의 <b>[커널 패치 노트 (v1.0)]</b>를 회수하면 이곳에서 복원할 수 있습니다.</p></div>`;
          } else {
            if (hasAlibi) {
              sections.push(alibiDone
                ? `<div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:12px;margin-bottom:10px"><h3 style="color:var(--ok);margin-bottom:4px">✅ 택시 호출 내역서 OCR 복원 완료</h3><p class="mono" style="font-size:12px;color:#e2e8f0;margin:0">05:25:12 KST · 강변북로 성수대교 북단 GPS 무결성 검증 완료.</p></div>`
                : `
                  <div style="border:1px solid #334155;border-radius:8px;padding:12px;margin-bottom:10px">
                    <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:4px">OCR_RESTORE // THERMAL RECEIPT FILTER</div>
                    <h3 style="margin-bottom:6px">🗞️ 구겨진 택시 호출 내역서 명암·보정 복원</h3>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
                      <div>
                        <label class="muted" style="font-size:11px">명암 대비 필터</label>
                        <select class="inp mono" id="ocrContrastSel"><option value="30">30% (저대비)</option><option value="75">75% (고대비 OCR)</option><option value="100">100% (과포화)</option></select>
                      </div>
                      <div>
                        <label class="muted" style="font-size:11px">타임존 보정</label>
                        <select class="inp mono" id="ocrTzSel">
                          <option value="0">UTC+9 (미보정)</option>
                          <option value="2">UTC+7 → KST (+2h)</option>
                          <option value="3">UTC+6 → KST (+3h)</option>
                          <option value="4">UTC+5 → KST (+4h)</option>
                          <option value="9">UTC+0 (중복가산)</option>
                        </select>
                      </div>
                    </div>
                    <button class="btn-primary" id="runOcrRestoreBtn" style="width:100%">🧪 스캔 및 원본 데이터 복원</button>
                    <div id="ocrRestoreMsg" style="margin-top:8px"></div>
                  </div>
                `
              );
            }

            if (hasKernel) {
              sections.push(kernelDone
                ? `<div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:12px"><h3 style="color:var(--ok);margin-bottom:4px">✅ 커널 패치 노트 (v1.0) 무결성 복원 완료</h3><p class="mono" style="font-size:12px;color:#e2e8f0;margin:0">v1.0 구버전 잔존 및 05:29:44 해시 불일치 검증 완료.</p></div>`
                : `
                  <div style="border:1px solid #38bdf8;border-radius:8px;padding:12px">
                    <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:4px">KERNEL_DIFF // PATCH NOTE VERIFIER</div>
                    <h3 style="margin-bottom:6px">📜 커널 패치 노트 (v1.0) 버전·해시 대조</h3>
                    <p class="muted" style="font-size:12px;margin-bottom:8px">B1 심층 코어 우측 랙의 <b>표준 해시 규격</b>과 1F 동쪽 감사 통지서의 <b>역침입 시각</b>을 대조해 구버전 노트의 위·변조 여부를 확정하세요.</p>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
                      <select class="inp mono" id="kernelAlgoSel">
                        <option value="MD5">MD5</option>
                        <option value="SHA-256">SHA-256</option>
                        <option value="CRC32">CRC32</option>
                      </select>
                      <select class="inp mono" id="kernelStatusSel">
                        <option value="MATCH">정합 일치</option>
                        <option value="MISMATCH">버전 불일치(v1.0 잔존)</option>
                      </select>
                    </div>
                    <button class="btn-primary" id="runKernelRestoreBtn" style="width:100%">📜 패치 노트 무결성 복원</button>
                    <div id="kernelRestoreMsg" style="margin-top:8px"></div>
                  </div>
                `
              );
            }

            content.innerHTML = sections.join('');

            content.querySelector('#runOcrRestoreBtn')?.addEventListener('click', () => {
              const cVal = content.querySelector('#ocrContrastSel').value;
              const tVal = content.querySelector('#ocrTzSel').value;
              const ocrMsg = content.querySelector('#ocrRestoreMsg');
              if (!state.notes.some((n) => n.key === 'clue_ocr_contrast')) {
                FX.error();
                ocrMsg.innerHTML = `<div class="err-msg">🔒 명암 대비 필터 기준값을 확인하려면 1F 북쪽 책상 위의 <b>[OCR 복원 실험 노트]</b>를 먼저 조사하세요.</div>`;
                return;
              }
              if (cVal === '75' && tVal === String(curSeed.tzOffset)) {
                FX.success();
                state.restoredEvidence.crumpled_alibi = true;
                ZD.renderInventory();
                ZD.saveProgress();
                render();
                say('✅ [구겨진 택시 호출 내역서] 의 번진 글씨와 GPS 타임스탬프를 완벽하게 복원했다!');
              } else {
                FX.error();
                ZD.registerMistake();
                ocrMsg.innerHTML = `<div class="err-msg">❌ 판독 실패! 흐린 글씨가 선명해지는 대비값과 1F 머그컵의 타임존 오프셋을 확인하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
              }
            });

            content.querySelector('#runKernelRestoreBtn')?.addEventListener('click', () => {
              const algo = content.querySelector('#kernelAlgoSel').value;
              const status = content.querySelector('#kernelStatusSel').value;
              const kMsg = content.querySelector('#kernelRestoreMsg');
              const hasHashClue = state.notes.some((n) => n.key === 'clue_core_hash_algo');
              const hasAuditClue = state.notes.some((n) => n.key === 'clue_audit_time');
              if (!hasHashClue || !hasAuditClue) {
                FX.error();
                kMsg.innerHTML = `<div class="err-msg">🔒 B1 심층 코어 우측 랙의 <b>[해시 규격]</b>과 1F 동쪽 <b>[감사 통지서]</b>를 먼저 확인하세요.</div>`;
                return;
              }
              if (algo === 'SHA-256' && status === 'MISMATCH') {
                FX.success();
                state.restoredEvidence.kernel_patch_note = true;
                ZD.addNote('clue_kernel_diff', '커널 패치 노트 (v1.0) 검증 완료', 'SHA-256 기준 05:29:44 침투 시점과 v1.0 구버전 잔존 불일치 확정.');
                ZD.renderInventory();
                ZD.saveProgress();
                render();
                say('✅ [커널 패치 노트 (v1.0)] 의 버전 충돌과 무결성 검증을 완료했다!');
              } else {
                FX.error();
                ZD.registerMistake();
                kMsg.innerHTML = `<div class="err-msg">❌ 검증 실패! 코어 표준 해시(SHA-256)와 구버전 잔존 여부를 다시 대조하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
              }
            });
          }
        }

        body.querySelector('#pcTabTracker').onclick = () => { FX.click(); state.pcTab = 'tracker'; render(); };
        body.querySelector('#pcTabRestore').onclick = () => { FX.click(); state.pcTab = 'restore'; render(); };
        body.querySelector('#pcTabSniffer').onclick = () => { FX.click(); state.pcTab = 'sniffer'; render(); };
      };

      render();
    };

    if (!state.tabletUnlocked) {
      const hasReceiptNote = state.notes.some((n) => n.key === 'clue_receipt_time');
      const hasMugNote = state.notes.some((n) => n.key === 'clue_mug_timezone');
      const canSolve = hasReceiptNote && hasMugNote && state.northBooksRead && state.northClockChecked;

      openModal('🖥️ 듀얼 모니터 — 워크스테이션 PC 잠금', `
        <div style="background:#020617;border:2px solid #334155;border-radius:10px;padding:20px;box-shadow:inset 0 0 30px rgba(56,189,248,0.12)">
          <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">ZERO-DAY WORKSTATION OS // AUTHENTICATION REQUIRED</div>
          <h3 style="margin-bottom:12px">워크스테이션 터미널 로그인</h3>
          <div style="display:flex;gap:8px">
            <input class="inp mono" id="tabPinInp" maxlength="4" placeholder="4자리 시각 (HHMM)" inputmode="numeric" style="flex:1;letter-spacing:4px;text-align:center;font-size:18px" />
            <button class="btn-primary" id="tabPinBtn">로그인</button>
          </div>
          <div id="tabPinMsg"></div>
        </div>
      `, (body) => {
        const submit = () => {
          const msg = body.querySelector('#tabPinMsg');
          if (!canSolve) {
            msg.innerHTML = `<div class="err-msg">🔒 아직 로그인 시각을 계산할 단서가 부족합니다. 집 안을 더 조사해 보세요.</div>`;
            return;
          }
          if (SCENES_DATA.verify(state.seedId, 'tablet', body.querySelector('#tabPinInp').value)) {
            FX.success();
            state.tabletUnlocked = true;
            ZD.cleanupUsedItems();
            ZD.renderHotspots();
            ZD.renderInventory();
            ZD.saveProgress();
            renderUnlockedPC(body);
            say('워크스테이션 PC에 로그인했다! 이제 PC 내부의 네트워크 노드 추적기와 탈출 코드기를 사용할 수 있어.');
          } else {
            FX.error();
            ZD.registerMistake();
            msg.innerHTML = `<div class="err-msg">❌ 로그인 코드가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
          }
        };
        body.querySelector('#tabPinBtn').onclick = submit;
        body.querySelector('#tabPinInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      }, '기준 결제 시각에 단말기 타임존 오차와 로컬 시스템 시계 오차를 모두 보정한 4자리 시각(HHMM)을 계산해 입력하세요.', ['clue_receipt_time', 'clue_mug_timezone', 'clue_login_rule', 'clue_clock_offset']);
      return;
    }

    const activePcClues = [];
    if (!state.financeTraced) {
      activePcClues.push('clue_node_ping', 'clue_node_region', 'clue_node_sig');
    }
    if (!state.restoredEvidence?.crumpled_alibi) {
      activePcClues.push('clue_mug_timezone', 'clue_ocr_contrast');
    }
    if (!state.restoredEvidence?.kernel_patch_note && ZD.hasEverObtained('kernel_patch_note')) {
      activePcClues.push('clue_core_hash_algo', 'clue_audit_time');
    }
    if (state.deepCoreReassembled && !state.pcLockdownBypassed) {
      activePcClues.push('clue_emergency_otp');
    }

    openModal(
      '🖥️ 1F 워크스테이션 PC — 시스템 터미널',
      '',
      renderUnlockedPC,
      '네트워크 노드 추적기: 수집한 3가지 라우팅·리전·서명 조건을 모두 만족하는 노드를 고르세요. / 탈출 코드기: 비상 OTP 인증 후 무결성 검증 채널 3단계를 통과하세요.',
      activePcClues
    );
  }

  function openTrashPuzzle() {
    const ZD = window.ZD;
    const state = ZD.state;
    const SCENES_DATA = ZD.SCENES_DATA;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;
    const requiredParts = ['memo_part_1', 'memo_part_2', 'memo_part_3', 'memo_part_4'];
    let justFound = false;
    if (!ZD.hasEverObtained('memo_part_1')) {
      ZD.addItem('memo_part_1');
      ZD.addItem('memo_part_4');
      ZD.renderInventory();
      ZD.saveProgress();
      justFound = true;
      say('철망 쓰레기통 안에 뭉쳐져 있던 [파쇄 메모 조각 #1, #4] 를 찾았다! 나머지 2조각도 1F 동쪽·서쪽에서 찾아오자.');
    }
    const missing = requiredParts.filter((id) => !ZD.hasEverObtained(id));
    if (missing.length > 0) {
      openModal('🗑️ 철망 쓰레기통 — 파쇄 메모 조각 부족', `
        <div class="card-box" style="border-color:var(--amber);text-align:center">
          ${justFound ? `<p style="color:#4ade80;font-size:13px;font-weight:700;margin:0 0 8px">✅ 방금 [파쇄 메모 조각 #1, #4] 를 회수했습니다!</p>` : ''}
          <h3 style="color:var(--amber);margin-bottom:8px">📄 파쇄 메모 조각이 부족합니다 (${4 - missing.length} / 4)</h3>
          <p class="muted" style="font-size:13px;margin:0">
            문서를 복원하려면 <b>1F 동쪽 테이블 아래</b>와 <b>1F 서쪽 책장 상단</b>에서 나머지 조각을 모두 찾아오세요.
          </p>
        </div>
      `);
      return;
    }
    

    if (state.memoSolved) {
      say('철망 쓰레기통은 비어 있다. 이미 파쇄 메모를 복원해 챙겼다.');
      return;
    }
    let sel = null;
    const tearShapes = [
      { clip: 'polygon(0% 2%, 97% 0%, 100% 94%, 93% 100%, 4% 96%, 0% 88%)', rot: '-1.2deg' },
      { clip: 'polygon(3% 0%, 100% 3%, 96% 97%, 2% 100%, 0% 52%)', rot: '1.1deg' },
      { clip: 'polygon(0% 4%, 96% 0%, 100% 96%, 5% 98%, 0% 91%)', rot: '0.8deg' },
      { clip: 'polygon(2% 0%, 100% 2%, 98% 95%, 88% 100%, 0% 97%)', rot: '-1.0deg' }
    ];

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box" style="background:#090d16;border-color:#334155;padding:16px">
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;background:radial-gradient(circle,#1e293b 0%,#0b1120 100%);padding:16px;border-radius:10px;border:1px solid #1e293b">
            ${state.memoOrder.map((pid, idx) => {
              const p = SCENES_DATA.memoPieces[pid];
              const shape = tearShapes[pid];
              const isSel = sel === idx;
              return `
                <button class="memo-piece" draggable="true" data-idx="${idx}" style="
                  position:relative;min-height:86px;padding:14px 16px;
                  background:linear-gradient(135deg, #f8f5ec 0%, #e7dec8 100%);
                  color:#1e293b;border:none;clip-path:${shape.clip};
                  transform:${isSel ? 'scale(1.04) rotate(0deg)' : `rotate(${shape.rot})`};
                  box-shadow:${isSel ? '0 0 0 3px #38bdf8, 0 10px 20px rgba(0,0,0,0.6)' : '0 6px 14px rgba(0,0,0,0.55)'};
                  font-family:'IBM Plex Mono', 'Noto Sans KR', monospace;font-size:13px;font-weight:700;line-height:1.5;text-align:left;cursor:pointer;
                ">
                  <div style="font-size:10px;color:#64748b;letter-spacing:1px;margin-bottom:4px;border-bottom:1px dashed #94a3b8;padding-bottom:2px">
                    SHREDDED DOC #0${idx + 1}
                  </div>
                  <div style="color:#0f172a">${p.text}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const swap = (a, b) => {
        [state.memoOrder[a], state.memoOrder[b]] = [state.memoOrder[b], state.memoOrder[a]];
        sel = null;
        if (state.memoOrder.every((v, i) => v === i)) {
          FX.success();
          state.memoSolved = true;
          ZD.addNote('clue_node_ping', '노드 판별 조건 ① (응답 지연 Ping)', '복원된 파쇄 메모: 응답 지연(Ping) 수치가 50ms 미만인 고속 중계 노드만 통과시킬 것.');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('파쇄 메모를 복원했다! Ping 이 50ms 미만인 고속 노드만 통과시키라는 힌트가 단서 노트에 기록됐어.');
          return;
        }
        ZD.saveProgress();
        render(body);
      };
      let dragIdx = null;
      body.querySelectorAll('.memo-piece').forEach((el) => {
        const idx = Number(el.dataset.idx);
        el.onclick = () => {
          FX.click();
          if (sel === null) { sel = idx; render(body); }
          else if (sel === idx) { sel = null; render(body); }
          else swap(sel, idx);
        };
        el.ondragstart = () => { dragIdx = idx; };
        el.ondragover = (e) => e.preventDefault();
        el.ondrop = (e) => {
  e.preventDefault();
  if (dragIdx !== null && dragIdx !== idx) swap(dragIdx, idx);
  dragIdx = null;
};
      });
    };
    openModal('🗑️ 철망 쓰레기통 — 파쇄 메모 복원', '', render, '찢어진 문서 조각 4개를 좌상단→우상단→좌하단→우하단 순서로 문장이 자연스럽게 이어지게 배열하세요.');
  }

  function takeMemoPart(id) {
    const ZD = window.ZD;
    if (ZD.hasEverObtained(id)) { window.ZDUI.say('이미 회수한 메모 조각이다.'); return; }
    window.ZDAudio.FX.success();
    ZD.addItem(id);
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say(`[${ZD.ITEMS[id].name}] 을(를) 발견했다! 4조각을 모두 모으면 1F 북쪽 쓰레기통에서 복원할 수 있어.`);
  }

  function takeCoreChip(id) {
    const ZD = window.ZD;
    if (ZD.hasEverObtained(id)) { window.ZDUI.say('이미 회수한 코어 연산 칩이다.'); return; }
    window.ZDAudio.FX.success();
    ZD.addItem(id);
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say(`[${ZD.ITEMS[id].name}] 을(를) 획득했다!`);
  }

  function openDeskDrawer() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('battery')) {
      window.ZDUI.say('서랍 안은 비어 있다. 이미 [🔋 건전지] 를 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('battery');
    ZD.renderHotspots();
    ZD.renderInventory();
    ZD.saveProgress();
    window.ZDUI.say('책상 상단 서랍에서 [🔋 건전지] 를 찾았다!');
  }

  function takeResearchNote() {
    const ZD = window.ZD;
    if (!ZD.state.notes.some((n) => n.key === 'clue_ocr_contrast')) {
      window.ZDAudio.FX.success();
      ZD.addNote(
        'clue_ocr_contrast',
        'OCR 단서 복원기 명암 대비 필터 기준값',
        '워크스테이션 실험 노트: 열화된 감열지 영수증의 번진 텍스트를 판독할 때 표준 OCR 명암 대비 필터 권장치 = [ 75% ]'
      );
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('📖 책상 위 실험 노트 — OCR 복원 매뉴얼', `
      <div style="background:linear-gradient(180deg,#fefce8 0%,#fef9c3 100%);color:#1e293b;padding:18px 20px;border-radius:6px;border-left:10px solid #b45309;box-shadow:0 10px 24px rgba(0,0,0,0.7)">
        <div class="mono" style="font-size:11px;color:#92400e;border-bottom:1.5px dashed #d97706;padding-bottom:5px;margin-bottom:10px;display:flex;justify-content:space-between">
          <span>LAB NOTEBOOK // OCR-RESTORE SPEC</span>
          <span>THERMAL FILTER</span>
        </div>
        <h3 style="color:#78350f;margin-bottom:8px;font-size:15px">🧪 감열지 영수증 OCR 명암 대비 복원 기준</h3>
        <div style="background:#0f172a;color:#38bdf8;padding:10px 12px;border-radius:6px;margin-bottom:10px;font-family:'IBM Plex Mono',monospace;font-size:12px;text-align:center">
          [열화 감열지 스캔] ──▶ 명암 대비 필터: <b style="color:#4ade80">75%</b> ──▶ [원본 텍스트 추출]
        </div>
        <ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.65;color:#1e293b;font-weight:600">
          <li>30% 이하의 저대비 설정은 흐려진 감열지 잉크가 검출되지 않으며, 100% 과포화 설정은 배경 노이즈가 뭉개집니다.</li>
          <li>표준 영수증 데이터 복원 시에는 반드시 <b>명암 대비 75%</b> 필터와 단말기 타임존 보정값을 함께 적용하세요.</li>
        </ul>
      </div>
    `);
    window.ZDUI.say('책상 위 노트를 조사해 감열지 OCR 복원 기준(명암 대비 75%)을 확인했다!');
  }

  function openRgbPc() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.rgbBiosUnlocked) {
      say('RGB 수랭식 본체의 광학 보안 잠금은 이미 해제했다.');
      return;
    }

    if (!state.f2RelayAligned) {
      FX.error();
      openModal('🖲️ 우측 RGB 본체 — 광학 보안 인터록 잠금', `
        <div class="card-box" style="background:#060a14;border-color:#ef4444;padding:16px">
          <div class="mono" style="font-size:11px;color:#f87171;margin-bottom:6px">HARDWARE INTERLOCK // SYNC REQUIRED</div>
          <h3 style="color:#fca5a5;margin-bottom:8px">🔒 외부 광학 주파수 오프셋 미동기화</h3>
          <p style="font-size:13px;color:#e2e8f0;line-height:1.6;margin:0">
            본체의 하드웨어 보안 키 트레이가 원격 인터록으로 잠겨 있습니다.<br>
            먼저 <b>2F 다락방 동쪽 [우측 벽면 1F 광학 동기화 모듈]</b>에서 주파수 보정값 동기화를 완료한 뒤 다시 시도하세요.
          </p>
        </div>
      `);
      say('2F 다락방 동쪽에서 광학 주파수 오프셋 동기화를 먼저 완료해야 RGB 본체 잠금을 조작할 수 있어!');
      return;
    }

    const ROWS = 5, COLS = 7;
    const grid = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => ({ r, c, type: 'empty', dir: '/' }))
    );

    grid[0][3] = { r: 0, c: 3, type: 'node' };
    grid[1][6] = { r: 1, c: 6, type: 'node' };
    grid[2][4] = { r: 2, c: 4, type: 'node' };
    grid[3][1] = { r: 3, c: 1, type: 'node' };
    grid[4][3] = { r: 4, c: 3, type: 'node' };
    grid[3][4] = { r: 3, c: 4, type: 'node' };

    grid[0][6] = { r: 0, c: 6, type: 'mirror', dir: '/' };
    grid[2][6] = { r: 2, c: 6, type: 'mirror', dir: '\\' };
    grid[2][1] = { r: 2, c: 1, type: 'mirror', dir: '\\' };
    grid[4][1] = { r: 4, c: 1, type: 'mirror', dir: '/' };
    grid[4][4] = { r: 4, c: 4, type: 'mirror', dir: '\\' };
    grid[1][4] = { r: 1, c: 4, type: 'mirror', dir: '\\' };
    grid[1][5] = { r: 1, c: 5, type: 'mirror', dir: '/' };
    grid[4][5] = { r: 4, c: 5, type: 'mirror', dir: '/' };
    grid[1][0] = { r: 1, c: 0, type: 'mirror', dir: '\\' };
    grid[1][1] = { r: 1, c: 1, type: 'mirror', dir: '/' };
    grid[3][6] = { r: 3, c: 6, type: 'mirror', dir: '/' };

    const totalNodes = grid.flat().filter((cell) => cell.type === 'node').length;
    
    if (Array.isArray(state.rgbMirrorGrid) && state.rgbMirrorGrid.length === ROWS) {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c].type === 'mirror' && state.rgbMirrorGrid[r][c]) {
            grid[r][c].dir = state.rgbMirrorGrid[r][c];
          }
        }
      }
    }

    const traceLaser = () => {
      let r = 0, c = 0, dr = 0, dc = 1;
      const visited = new Set();
      const hitNodes = new Set();
      const points = [[0.5, 0.5]];
      let reachedGoal = false;

      for (let step = 0; step < 80; step++) {
        visited.add(`${r},${c}`);
        const cell = grid[r][c];
        if (cell.type === 'node') hitNodes.add(`${r},${c}`);
        if (cell.type === 'mirror') {
          if (cell.dir === '/') [dr, dc] = [-dc, -dr];
          else [dr, dc] = [dc, dr];
        }
        if (r === ROWS - 1 && c === COLS - 1) {
          reachedGoal = true;
          break;
        }
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
          points.push([c + 0.5 + dc * 0.48, r + 0.5 + dr * 0.48]);
          break;
        }
        r = nr;
        c = nc;
        points.push([c + 0.5, r + 0.5]);
      }
      return { visited, hitNodes, reachedGoal, points };
    };

    const render = (body) => {
      const { visited, hitNodes, reachedGoal, points } = traceLaser();
      const solved = reachedGoal && hitNodes.size === totalNodes;
      const svgPts = points.map(([x, y]) => `${(x / COLS) * 700},${(y / ROWS) * 500}`).join(' ');

      body.innerHTML = `
        <div class="card-box" style="background:#080c14;border:1px solid #1e293b;padding:18px;border-radius:14px">
          <div style="
            position:relative;max-width:460px;margin:0 auto 14px;padding:10px;border-radius:10px;
            background:#04070d;
            border:1px solid #1e293b;
          ">
            <div style="position:absolute;inset:10px;background-image:radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px);background-size:22px 22px;pointer-events:none;z-index:0"></div>

            <svg viewBox="0 0 700 500" preserveAspectRatio="none" style="position:absolute;inset:10px;width:calc(100% - 20px);height:calc(100% - 20px);pointer-events:none;z-index:1">
              <polyline points="${svgPts}" fill="none" stroke="${solved ? 'rgba(52,211,153,0.22)' : 'rgba(56,189,248,0.20)'}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
              <polyline points="${svgPts}" fill="none" stroke="${solved ? '#34d399' : '#38bdf8'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            </svg>

            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:0;position:relative;z-index:2">
              ${grid.flat().map((cell) => {
                const key = `${cell.r},${cell.c}`;
                const isLit = visited.has(key);
                const isStart = cell.r === 0 && cell.c === 0;
                const isEnd = cell.r === ROWS - 1 && cell.c === COLS - 1;
                const isHit = hitNodes.has(key);

                let inner = '';
                if (cell.type === 'mirror') {
                  const deg = cell.dir === '/' ? -45 : 45;
                  inner = `
                    <div style="width:30px;height:4px;border-radius:999px;background:${isLit ? '#e2e8f0' : '#475569'};box-shadow:${isLit ? '0 0 8px rgba(56,189,248,0.75)' : 'none'};transform:rotate(${deg}deg);transition:transform 0.12s ease, background 0.12s ease"></div>
                  `;
                } else if (cell.type === 'node') {
                  inner = `
                    <div style="width:18px;height:18px;transform:rotate(45deg);border-radius:3px;border:2px solid ${isHit ? '#34d399' : '#475569'};background:${isHit ? '#34d399' : '#080c14'};box-shadow:${isHit ? '0 0 12px rgba(52,211,153,0.65)' : 'none'};transition:all 0.14s ease"></div>
                  `;
                } else if (isStart) {
                  inner = `
                    <div style="width:18px;height:18px;border-radius:50%;border:2px solid #7dd3fc;background:#38bdf8;box-shadow:0 0 14px rgba(56,189,248,0.9);display:flex;align-items:center;justify-content:center">
                      <div style="width:6px;height:6px;border-radius:50%;background:#ffffff"></div>
                    </div>
                  `;
                } else if (isEnd) {
                  inner = `
                    <div style="width:22px;height:22px;border-radius:50%;border:2px solid ${reachedGoal ? '#34d399' : '#94a3b8'};background:${reachedGoal ? 'rgba(52,211,153,0.22)' : 'rgba(15,23,42,0.9)'};box-shadow:${reachedGoal ? '0 0 14px rgba(52,211,153,0.85)' : 'none'};display:flex;align-items:center;justify-content:center;transition:all 0.15s ease">
                      <div style="width:10px;height:10px;border-radius:50%;border:1.5px solid ${reachedGoal ? '#a7f3d0' : '#475569'};background:${reachedGoal ? '#34d399' : 'transparent'}"></div>
                    </div>
                  `;
                }

                return `
                  <button data-rc="${key}" style="
                    height:52px;width:100%;border:none;background:transparent;padding:0;
                    display:flex;align-items:center;justify-content:center;
                    cursor:${cell.type === 'mirror' ? 'pointer' : 'default'};
                  ">
                    ${inner}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <button class="btn-primary" id="laserUnlockBtn" style="width:100%;height:42px;font-weight:700">
            🔑 광학 잠금 해제 및 보안 키 추출
          </button>
          <div id="biosMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-rc]').forEach((btn) => {
        btn.onclick = () => {
          const [rr, cc] = btn.dataset.rc.split(',').map(Number);
          if (grid[rr][cc].type !== 'mirror') return;
          grid[rr][cc].dir = grid[rr][cc].dir === '/' ? '\\' : '/';
          state.rgbMirrorGrid = grid.map((row) => row.map((cell) => (cell.type === 'mirror' ? cell.dir : null)));
          ZD.saveProgress();
          render(body);
        };
      });

      body.querySelector('#laserUnlockBtn').onclick = () => {
        const msg = body.querySelector('#biosMsg');
        if (solved) {
          FX.success();
          state.rgbBiosUnlocked = true;
          ZD.addItem('bios_dongle');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say(`레이저가 ${totalNodes}개의 코어를 모두 관통하며 본체 트레이가 열렸다! [🔑 RGB 본체 하드웨어 보안 키] 를 획득했어.`);
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 레이저가 ${totalNodes}개의 코어를 모두 지나 수신기에 닿아야 합니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal(
      `🖲️ 우측 RGB 본체 — 7×5 광학 레이저 반사 (코어 ${totalNodes}개)`,
      '',
      render,
      `거울 반사판을 클릭해 각도를 회전시켜 좌상단 발사기의 레이저가 다이아몬드 코어 ${totalNodes}개를 모두 관통해 우하단 수신기에 도달하게 만드세요.`
    );
  }

  function openBoardClock() {
    const ZD = window.ZD;
    const { openModal, say } = window.ZDUI;
    const hasUv = ZD.hasItem('uv_light') || Boolean(ZD.isEquipped?.('uv_light'));

    openModal('📋 붉은 실 코르크 보드', `
      <div style="padding:16px;background:#3f2718;border-radius:8px;border:2px solid #5c3a21;color:#e2e8f0;">
        <div style="padding:14px;background:#fefce8;color:#475569;border-radius:4px;font-size:13.5px;line-height:1.65;box-shadow:0 2px 6px rgba(0,0,0,0.3);">
          📌 보드 한구석에 노란색 메모지가 핀으로 꽂혀 있지만, 육안으로는 <strong>아무것도 적혀 있지 않은 빈 종이</strong>처럼 보인다.
        </div>
        <div style="margin-top:12px;padding:12px;background:#0f172a;border:1px dashed #334155;border-radius:6px;font-size:13px;color:${hasUv ? '#d8b4fe' : '#94a3b8'}">
          🔍 ${hasUv
            ? '인벤토리에서 <b>[🟣 UV 자외선 손전등]</b>을 클릭해 켠 상태로 이 코르크 보드 위를 마우스로 비춰보자! (인식이 어렵다면 아래 스캔 버튼 사용)'
            : '특수 자외선(UV) 손전등이 있다면 숨겨진 형광 잉크를 비춰볼 수 있을 것 같다.'}
        </div>
        ${hasUv && !ZD.state.uvBoardScanned ? `
          <button type="button" class="btn-primary" id="manualUvBoardScanBtn" style="width:100%;margin-top:10px">
            🟣 UV 손전등으로 보드 집중 스캔
          </button>
        ` : ''}
      </div>
    `, (body) => {
      body.querySelector('#manualUvBoardScanBtn')?.addEventListener('click', () => {
        const s = ZD.getCurSeed();
        window.ZDAudio.FX.success();
        ZD.state.uvBoardScanned = true;
        ZD.addNote('clue_uv_attic', `2F 다락방 천장 해치 비밀번호 (${s.atticPinText})`, `1F 북쪽 보드 UV 형광 잉크: 2F 다락방 천장 해치 4자리 자물쇠 번호 = [ ${s.atticPinText} ]`);
        ZD.addNote('clue_uv_bookshelf',
  '1F 서쪽 슬라이딩 책장 배열 조건',
  '1F 북쪽 보드 UV 형광 잉크: ① [기초 이론]은 가장 왼쪽, [물리 신호]는 가장 오른쪽 ② [통신망]은 시스템 코어보다 뒤, 방어 기법보다 앞에 둘 것.'
);
        ZD.renderHotspots();
        ZD.renderUV?.();
        ZD.saveProgress();
        window.ZDUI.closeModal();
        say(`🟣 UV 형광 잉크 반응! 2F 다락방 비밀번호 [${s.atticPinText}] 와 서쪽 책장 분류 규약이 단서 노트에 기록됐다!`);
      });
    });
    say(hasUv ? 'UV 손전등을 켜고 코르크 보드 위를 비춰보자!' : '빈 메모지가 꽂혀 있다… UV 손전등이 있으면 뭔가 보일지도 몰라.');
  }

  function openNorthBooks() {
    const ZD = window.ZD;
    const { openModal, say } = window.ZDUI;
    const { state } = ZD;
    const s = ZD.getCurSeed();

    const body = document.createElement('div');
    body.innerHTML = `
      <div style="font-size:13px;color:#cbd5e1;margin-bottom:10px;">
        선반 위 두꺼운 서버 아키텍처 서적 사이에 접힌 노란색 포스트잇이 책갈피처럼 끼워져 있다.
      </div>
      <div style="padding:16px 18px;background:#fde047;color:#1e293b;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,0.35);line-height:1.75;font-size:14px;">
        <div style="font-family:monospace;font-weight:700;color:#854d0e;font-size:12px;margin-bottom:6px;">
          📌 POST-IT NOTE // WORKSTATION LOGIN RULE
        </div>
        <div>• 비밀번호 기준 시각: <strong style="background:#fef08a;color:#0369a1;padding:2px 6px;border-radius:4px;">GHT 법인카드 결제 영수증</strong> 시각 (KST 타임존 보정 포함)</div>
        <div style="margin-top:4px;">• 벽면 시계를 확인해 오차를 보정할 것</div>
      </div>
    `;

    if (!state.northBooksRead) {
      state.northBooksRead = true;
      ZD.addNote(
        'clue_login_rule',
        '워크스테이션 로그인 규칙 메모',
        `GHT 법인카드 결제 영수증 시각에 단말기 타임존 보정 및 시계 오차 적용`
      );
      ZD.saveProgress();
      say('책 사이에 끼워진 포스트잇에서 워크스테이션 로그인 규칙을 발견해 단서 노트에 기록했다.');
    }

    openModal('📚 선반 위 서적과 바인더', '', (b) => b.appendChild(body));
  }

  function openDeskSafe() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.deskSafeOpened) {
      say('우측 하단 파형 자물쇠 칸은 이미 열려 있다. 안에서 [🔦 방전된 UV 손전등] 을 챙겼다.');
      return;
    }

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <canvas id="waveCanvas" width="420" height="120" style="width:100%;background:#020617;border:1px solid #1e293b;border-radius:6px;margin:4px 0 10px"></canvas>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div>
              <label class="muted" style="font-size:12px">주파수 대역: <b id="freqVal" class="mono">5</b> Hz</label>
              <input type="range" id="waveFreq" min="1" max="10" value="5" style="width:100%" />
            </div>
            <div>
              <label class="muted" style="font-size:12px">위상 시프트: <b id="phaseVal" class="mono">1</b></label>
              <input type="range" id="wavePhase" min="0" max="6" value="1" style="width:100%" />
            </div>
          </div>
          <div id="syncMeter" class="mono" style="text-align:center;margin-top:8px;color:var(--amber)">신호 일치율: 계산 중...</div>
          <button class="btn-primary" id="s1Btn" style="width:100%;margin-top:10px">🔓 파형 동기화 및 서랍 개방</button>
          <div id="s1Msg"></div>
        </div>
      `;

      const cvs = body.querySelector('#waveCanvas');
      const ctx = cvs.getContext('2d');
      const fInp = body.querySelector('#waveFreq');
      const pInp = body.querySelector('#wavePhase');
      const TARGET_F = 7, TARGET_P = 4;

      const draw = () => {
        const uf = Number(fInp.value);
        const up = Number(pInp.value);
        body.querySelector('#freqVal').textContent = uf;
        body.querySelector('#phaseVal').textContent = up;

        ctx.clearRect(0, 0, cvs.width, cvs.height);
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.lineWidth = 2.5;
        for (let x = 0; x < cvs.width; x++) {
          const y = 60 + Math.sin((x / cvs.width) * Math.PI * 2 * TARGET_F + TARGET_P) * 40;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        for (let x = 0; x < cvs.width; x++) {
          const y = 60 + Math.sin((x / cvs.width) * Math.PI * 2 * uf + up) * 40;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();

        const diff = Math.abs(TARGET_F - uf) + Math.abs(TARGET_P - up);
        const pct = Math.max(0, 100 - diff * 14);
        const meter = body.querySelector('#syncMeter');
        meter.textContent = pct === 100 ? '✨ 신호 일치율: 100% (동기화 완료!)' : `신호 일치율: ${pct}%`;
        meter.style.color = pct === 100 ? 'var(--ok)' : 'var(--amber)';
      };

      fInp.oninput = () => { FX.click(); draw(); };
      pInp.oninput = () => { FX.click(); draw(); };
      draw();

      body.querySelector('#s1Btn').onclick = () => {
        const msg = body.querySelector('#s1Msg');
        if (Number(fInp.value) === TARGET_F && Number(pInp.value) === TARGET_P) {
          FX.success();
          state.deskSafeOpened = true;
          ZD.addItem('uv_dead');
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('파형 동기화 성공! 하단 서랍이 열리며 [🔦 방전된 UV 손전등] 을 획득했다. 건전지와 조합해 보자!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 두 파형이 겹치도록 주파수와 위상을 100% 일치시키세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🔒 책상 우측 하단 파형 자물쇠 칸', '', render, '오실로스코프 화면의 붉은색 기준 파형과 시안색 변조 파형이 완전히 하나로 겹치도록 슬라이더를 조절하세요.');
  }

  function openReceipts() {
    const ZD = window.ZD;
    if (!ZD.state.notes.some((n) => n.key === 'clue_receipt_time')) {
      window.ZDAudio.FX.success();
      ZD.addNote(
        'clue_receipt_time',
        '영수증 단말기 결제 시각',
        `영수증 #01 [GHT 법인카드]: [${ZD.getCurSeed().receipt1Time}] / 영수증 #02 [개인 체크카드]: [${ZD.getCurSeed().receipt2Time}] (단말기 기준 시각)`
      );
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('🧾 원형 테이블 메모 & 구겨진 영수증 2장', `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:16px 14px;border-radius:4px;border-top:4px solid #0284c7;font-family:'IBM Plex Mono',monospace;font-size:12px">
          <div style="text-align:center;font-weight:800;font-size:13px;border-bottom:1.5px dashed #64748b;padding-bottom:6px;margin-bottom:8px">[POS RECEIPT #01]<br>GHT 연구소 보안 라운지</div>
          <div>결제수단: <b style="color:#0369a1">GHT 법인카드</b></div>
          <div>결제시각: <b style="color:#dc2626;font-size:14px">${ZD.getCurSeed().receipt1Time}:09</b></div>
          <div>단말기기준: LOCAL-POS</div>
        </div>
        <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:16px 14px;border-radius:4px;border-top:4px solid #94a3b8;font-family:'IBM Plex Mono',monospace;font-size:12px">
          <div style="text-align:center;font-weight:800;font-size:13px;border-bottom:1.5px dashed #64748b;padding-bottom:6px;margin-bottom:8px">[POS RECEIPT #02]<br>홍대입구역 9번출구 편의점</div>
          <div>결제수단: <b>개인 체크카드</b></div>
          <div>결제시각: <b style="color:#475569;font-size:14px">${ZD.getCurSeed().receipt2Time}:42</b></div>
          <div>단말기기준: LOCAL-POS</div>
        </div>
      </div>
    `);
    window.ZDUI.say('단말기 시각이 KST 기준이 아니라 보정이 필요해! [🧾 구겨진 영수증 2장] 을 챙겼다.');
  }

  function takeFloorPapers() {
    const ZD = window.ZD;
    if (!ZD.hasEverObtained('crumpled_alibi')) {
      window.ZDAudio.FX.success();
      ZD.addItem('crumpled_alibi');
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    ZD.openEvidenceDetailModal('crumpled_alibi');
    const isRestored = Boolean(ZD.state.restoredEvidence?.crumpled_alibi);
    window.ZDUI.say(isRestored
      ? '복원된 택시 호출 내역서다. 새벽 05:25 강변북로 이동 기록이 찍혀 있어!'
      : '소파 틈새에서 [🗞️ 구겨진 택시 호출 내역서] 를 찾았다! 잉크가 번져서 PC 스캐너로 복원해야 내용을 읽을 수 있겠어.');
  }

  function openMug() {
    const ZD = window.ZD;
    const s = ZD.getCurSeed();
    if (!ZD.state.notes.some((n) => n.key === 'clue_mug_timezone')) {
      window.ZDAudio.FX.success();
      ZD.addNote(
        'clue_mug_timezone',
        `단말기 타임존 보정 (+${s.tzOffset}시간)`,
        `GHT 머그컵 바닥 각인: [단말기 타임존: ${s.tzMugText}] → 한국 표준시 복원 시 +${s.tzOffset}시간 보정 필요.`
      );
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('☕ GHT 머그컵 — 바닥 각인 조사', `
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:8px 0">
        <div style="width:170px;height:170px;border-radius:50%;background:radial-gradient(circle at 35% 35%, #334155 0%, #1e293b 58%, #0f172a 100%);border:6px solid #64748b;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px">
          <div class="mono" style="font-size:18px;font-weight:800;color:#f8fafc">GHT · K.J.Y</div>
          <div class="mono" style="font-size:12px;font-weight:800;color:#38bdf8;margin-top:6px">${s.tzMugText}</div>
          <div style="font-size:11px;color:#fbbf24;font-weight:700">해외 클라우드 POS 보정 (+${s.tzOffset}시간)</div>
        </div>
      </div>
    `);
    window.ZDUI.say(`머그컵 바닥에 [단말기 타임존: ${s.tzMugText} (+${s.tzOffset}시간 보정)] 이라고 적혀 있어!`);
  }

  function takeGlasses() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('glasses')) {
      window.ZDUI.say('테이블 위 도수 안경은 이미 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('glasses');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('원형 테이블 위에 놓여 있던 [👓 도수 안경] 을 챙겼다!');
  }

  function openWorldMap() {
    const ZD = window.ZD;
    if (!ZD.state.notes.some((n) => n.key === 'clue_audit_time')) {
      window.ZDAudio.FX.success();
      ZD.addNote(
        'clue_audit_time',
        '보안감사팀 통지서 — 의심 접속 시각 (05:29)',
        '중앙 보안감사팀 긴급 통지서: B1 코어 망에 외부 비인가 역침입이 감지된 시각 = 05:29:44 KST'
      );
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('✉️ 보안감사팀 긴급 출석 요구서', `
      <div style="background:linear-gradient(180deg,#fefce8 0%,#fef3c7 100%);color:#1e293b;padding:20px;border-radius:6px;border:1px solid #d97706">
        <div style="font-weight:800;font-size:15px;border-bottom:2px solid #1e293b;padding-bottom:8px;margin-bottom:12px">📋 정보보안감사팀 긴급 소명 출석 통지</div>
        <div class="mono" style="font-size:13px;line-height:1.8">
          <div>• 피감사 대상자: <b>김재윤</b></div>
          <div>• 외부 비인가 역침입 감지 시각: <b style="color:#dc2626">05:29:44 KST</b></div>
        </div>
      </div>
    `);
    window.ZDUI.say('우측 벽면 액자에서 [✉️ 보안감사팀 출석 요구서] 를 발견했다!');
  }

  function openPoster() {
    const ZD = window.ZD;
    ZD.state.posterInspected = true;
    ZD.addNote(
      'clue_poster_note',
      '설계도 액자 뒷면 Memo',
      '액자 모서리 메모: "1F 비밀 개인금고실 상단 보안 배전함은 4점 특수 나사로 고정되어 있다. 정밀 일자 드라이버로 2F 다락방 정비 쪽지에 적힌 순서대로 풀 것."'
    );
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.openModal('📐 우측 벽면 설계도 액자', `
      <div style="background:#f8fafc;color:#0f172a;padding:16px 18px;border-radius:4px">
        <p style="font-size:14px;font-weight:700;line-height:1.6;margin:0">
          "1F 비밀 개인금고실 상단 보안 배전함은 <span style="color:#dc2626">4점 특수 나사</span>로 고정되어 있다.<br>
          <span style="color:#0284c7">정밀 일자 드라이버</span>로 <span style="color:#b45309">2F 다락방 중앙 창문 틈새 정비 쪽지에 적힌 순서대로</span> 풀 것."
        </p>
      </div>
    `);
  }

  function takeScrewdriver() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('screwdriver')) {
      window.ZDUI.say('책장 틈새는 비어 있다. 이미 [🪛 일자 드라이버] 를 회수했다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('screwdriver');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('책장 틈새에 끼어 있던 [🪛 일자 드라이버] 를 꺼냈다!');
  }

  function openBookshelf() {
    const ZD = window.ZD;
    const state = ZD.state;
    const SCENES_DATA = ZD.SCENES_DATA;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;
    let selBookIdx = null;

    if (state.vaultUnlocked) {
      ZD.goScene('f1_vault');
      return;
    }

    if (!Array.isArray(state.booksInstalled)) state.booksInstalled = [1];

    const ANSWER_TITLES = ['양자 암호학 개론', '커널 아키텍처', '네트워크 프로토콜', '제로-데이 방어론', '광통신 신호처리'];

    // 최초 1회, 책이 정답 순서로 되어 있으면 자동으로 섞어둠
    if (!state.booksShuffled && Array.isArray(state.booksOrder) && state.booksOrder.length === 5) {
      const isAlreadySolved = state.booksOrder.every((b, i) => b.title === ANSWER_TITLES[i]);
      if (isAlreadySolved) {
        const arr = [...state.booksOrder];
        do {
          for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
          }
        } while (arr.every((b, i) => b.title === ANSWER_TITLES[i]));
        state.booksOrder = arr;
      }
      state.booksShuffled = true;
      ZD.saveProgress();
    }

    const render = (body) => {
      const hasAllBooks = state.booksInstalled.length >= 5;
      const missingDefs = [
        { num: 2, itemId: 'book_part_2', btnId: 'insBook2Btn', label: '📗 네트워크 프로토콜 꽂기' },
        { num: 3, itemId: 'book_part_3', btnId: 'insBook3Btn', label: '📕 제로-데이 방어론 꽂기' },
        { num: 4, itemId: 'book_part_alpha', btnId: 'insBook4Btn', label: '📘 커널 아키텍처 꽂기' },
        { num: 5, itemId: 'book_part_beta', btnId: 'insBook5Btn', label: '📙 광통신 신호처리 꽂기' },
      ];

      const visibleBooks = state.booksOrder.filter((b) => state.booksInstalled.includes(b.idx));
      if (!hasAllBooks) {
        const slotDefs = [
          { num: 1, title: '기준 도서', short: '기준', itemId: null, btnId: null },
          { num: 2, title: '네트워크 프로토콜', short: '네트워크', itemId: 'book_part_2', btnId: 'insBook2Btn' },
          { num: 3, title: '제로-데이 방어론', short: '제로-데이', itemId: 'book_part_3', btnId: 'insBook3Btn' },
          { num: 4, title: '커널 아키텍처', short: '커널', itemId: 'book_part_alpha', btnId: 'insBook4Btn' },
          { num: 5, title: '광통신 신호처리', short: '광통신', itemId: 'book_part_beta', btnId: 'insBook5Btn' },
        ];

        const availableSlot = slotDefs.find((d) => d.itemId && !state.booksInstalled.includes(d.num) && ZD.hasItem(d.itemId));
        const missingSlots = slotDefs.filter((d) => d.itemId && !state.booksInstalled.includes(d.num));

        body.innerHTML = `
          <div class="card-box" style="text-align:center;word-break:keep-all">
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:340px;margin:0 auto 12px;align-items:end">
              ${slotDefs.map((slot) => {
                const done = state.booksInstalled.includes(slot.num);
                const ready = !done && ZD.hasItem(slot.itemId);
                return `
                  <div title="${slot.title}" style="
                    height:112px;border-radius:4px;padding:8px 4px;
                    display:flex;align-items:center;justify-content:center;
                    writing-mode:vertical-rl;font-size:12px;font-weight:700;
                    background:${done ? '#1e293b' : 'transparent'};
                    border:${done ? '1px solid #475569' : (ready ? '1.5px solid #38bdf8' : '1.5px dashed #334155')};
                    color:${done ? '#f8fafc' : (ready ? '#7dd3fc' : '#64748b')};
                  ">${done ? slot.short : '빈칸'}</div>
                `;
              }).join('')}
            </div>

            <div class="mono" style="font-size:12px;color:#cbd5e1;margin-bottom:10px">
              ${state.booksInstalled.length} / 5 꽂힘${availableSlot ? ` · <b>${availableSlot.title}</b> 보유 중` : ' · 인벤토리에서 양장본 확보 필요'}
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">
              ${missingSlots.map((slot) => {
                const canIns = ZD.hasItem(slot.itemId);
                return `
                  <button
                    type="button"
                    id="${slot.btnId}"
                    class="${canIns ? 'btn-primary' : 'btn-ghost'}"
                    ${canIns ? '' : 'disabled'}
                    style="padding:8px 14px;font-size:12.5px;opacity:${canIns ? '1' : '0.55'}"
                  >${canIns ? `${slot.short} 꽂기` : `${slot.short} 없음`}</button>
                `;
              }).join('')}
            </div>
          </div>
        `;

        missingSlots.forEach((slot) => {
          body.querySelector(`#${slot.btnId}`)?.addEventListener('click', () => {
            FX.success();
            state.booksInstalled.push(slot.num);
            ZD.removeItem(slot.itemId);
            ZD.renderInventory();
            ZD.saveProgress();
            say(`[${slot.title}] 를 책장 빈칸에 꽂았다!`);
            render(body);
          });
        });
        return;
      }

      const bookCropX = { 1: '2.5%', 2: '26.25%', 3: '50%', 4: '73.75%', 5: '97.5%' };
      const hasBiosKey = ZD.hasEverObtained('bios_dongle');
      const isAligned = state.booksOrder.every((b, i) => b.title === ANSWER_TITLES[i]);

      body.innerHTML = `
        <div class="card-box" style="background:#0a0e1a;border-color:#2a3e5c;padding:16px;border-radius:12px">
          <div style="background:linear-gradient(180deg,#1e130c 0%,#0f0905 100%);border:3px solid #5c3a21;border-radius:10px;padding:18px 14px 10px">
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:460px;margin:0 auto;align-items:end">
              ${state.booksOrder.map((bk, idx) => {
                const isSel = selBookIdx === idx;
                return `<button draggable="true" data-bidx="${idx}" title="${bk.title}" style="position:relative;height:310px;width:100%;padding:0;background-image:url('images/books_puzzle.jpg');background-size:520% 118%;background-position:${bookCropX[bk.idx] || '50%'} 54%;background-repeat:no-repeat;border:${isSel ? '2.5px solid #38bdf8' : '1.5px solid #5c3a21'};border-radius:4px;transform:${isSel ? 'translateY(-12px)' : 'none'};cursor:pointer;overflow:hidden"></button>`;
              }).join('')}
            </div>
          </div>
          <button class="btn-primary" id="checkBooksBtn" style="width:100%;margin-top:14px;height:44px;font-weight:bold">🔓 슬라이딩 레일 잠금 해제</button>
          <div id="booksMsg" style="margin-top:8px;text-align:center"></div>
        </div>
      `;

      let dragBookIdx = null;
      const swapBooks = (a, b) => {
        if (a === null || b === null || a === b) return;
        [state.booksOrder[a], state.booksOrder[b]] = [state.booksOrder[b], state.booksOrder[a]];
        selBookIdx = null;
        ZD.saveProgress();
        render(body);
      };
      body.querySelectorAll('[data-bidx]').forEach((el) => {
        const idx = Number(el.dataset.bidx);
        el.onclick = () => {
          FX.click();
          if (selBookIdx === null) { selBookIdx = idx; render(body); }
          else if (selBookIdx === idx) { selBookIdx = null; render(body); }
          else swapBooks(selBookIdx, idx);
        };
        el.ondragstart = () => { dragBookIdx = idx; };
        el.ondragover = (e) => e.preventDefault();
        el.ondrop = (e) => { e.preventDefault(); if (dragBookIdx !== null && dragBookIdx !== idx) { FX.click(); swapBooks(dragBookIdx, idx); } dragBookIdx = null; };
      });
      body.querySelector('#checkBooksBtn').onclick = () => {
        const msg = body.querySelector('#booksMsg');
        if (!hasBiosKey) { msg.innerHTML = `<div class="err-msg">🔒 슬라이딩 레일을 해제하려면 <b>[RGB 본체 하드웨어 보안 키]</b>가 필요합니다.</div>`; return; }
        if (isAligned) {
          FX.success();
          state.vaultUnlocked = true;
          ZD.loadBg($('sceneBg'), 'images/f1_west_open.png', SCENES_DATA.scenes.f1_west.fallback);
          ZD.cleanupUsedItems();
          ZD.updateStage();
          ZD.renderNavigation();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('철커덕— 양장본 5권을 올바른 순서로 배열하자 책장이 옆으로 밀리며 비밀 개인금고실이 나타났다!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 레일 센서가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };

    openModal('📚 서쪽 — 슬라이딩 책장 서가 퍼즐', '', render, '두 책을 클릭하거나 드래그해 자리를 바꿀 수 있습니다.', ['clue_uv_bookshelf']);
  }

  function takeSouthLadder() {
    const ZD = window.ZD;
    const FX = window.ZDAudio.FX;
    const { say } = window.ZDUI;

    if (ZD.hasEverObtained('folding_ladder')) {
      say('이미 [🪜 접이식 나무 사다리] 를 챙겼다.');
      return;
    }
    FX.success();
    ZD.addItem('folding_ladder');
    ZD.renderHotspots();
    ZD.saveProgress();
    say('[🪜 접이식 나무 사다리] 를 챙겼다! 인벤토리에서 클릭해 장착한 뒤 천장 해치에 설치하자.');
  }

  function openSouthBinder() {
    const ZD = window.ZD;
    const { openModal, say } = window.ZDUI;
    const { state } = ZD;
    const body = document.createElement('div');
    body.innerHTML = `
      <div class="doc-sheet" style="line-height:1.7;">
        <p>• 핵심 서버 백업 자료는 <strong style="color:#0284c7;">1F 서쪽 슬라이딩 책장 뒤 [비밀 개인금고실]</strong>로 이관됨.</p>
        <p>• 1F 개인금고실 배전함 원격 릴레이 제어 모듈은 <strong style="color:#b45309;">우측 투명 차단기함</strong> 내부 1차 단자함으로 통합됨.</p>
      </div>
    `;
    if (!state.f1VaultHintRead) {
      state.f1VaultHintRead = true;
      ZD.addNote('clue_vault_loc', '비밀 개인금고실 위치', '1F 서쪽 슬라이딩 책장 뒤에 비밀 개인금고실이 숨겨져 있다.');
      ZD.saveProgress();
      say('바인더에서 비밀 개인금고실의 위치를 확인했다.');
    }
    openModal('📁 우측 책장 위 서버 백업 바인더', '', (b) => b.appendChild(body));
  }

  function openSouthAtticHatch() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.atticUnlocked) {
      ZD.goScene('f2_south', '사다리를 타고 2층 다락방으로 올라왔다.');
      return;
    }

    if (!state.ladderPlaced) {
      if (ZD.isEquipped('folding_ladder')) {
        FX.success();
        state.ladderPlaced = true;
        ZD.cleanupUsedItems();
        ZD.renderHotspots();
        ZD.renderInventory();
        ZD.saveProgress();
        say('철컥— 손에 들고 있던 [🪜 접이식 나무 사다리] 를 천장 해치 아래에 단단히 설치했다!');
        openSouthAtticHatch();
        return;
      }
      const hasLadder = ZD.hasItem('folding_ladder');
      openModal('🔒 1F 남쪽 천장 — 2F 다락방 해치', `<div class="card-box"><h3>손이 닿지 않는 천장 다락방 해치</h3><p class="muted">${hasLadder ? '인벤토리에서 <b>[🪜 접이식 나무 사다리]</b> 를 클릭해 손에 든 상태로 해치를 클릭하세요.' : '올라갈 사다리가 없어 손이 닿지 않습니다.'}</p></div>`);
      say(hasLadder ? '인벤토리에서 [🪜 접이식 나무 사다리] 를 먼저 선택해서 손에 들어야 설치할 수 있어!' : '천장 다락방 해치가 너무 높아서 손이 닿지 않아… 1층에서 사다리를 먼저 찾아보자.');
      return;
    }

    const canSolve = state.uvBoardScanned;
    openModal('🪜 2F 다락방 천장 해치 — 4자리 숫자 자물쇠', `
      <div class="card-box">
        <div style="display:flex;gap:8px;margin-top:4px">
          <input class="inp mono" id="atticPinInp" maxlength="4" placeholder="4자리 숫자" inputmode="numeric" />
          <button class="btn-primary" id="atticPinBtn">자물쇠 해제</button>
        </div>
        <div id="atticPinMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      const submit = () => {
        const msg = body.querySelector('#atticPinMsg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 먼저 1F 북쪽 코르크 보드에 <b>[🟣 UV 자외선 손전등]</b>을 비춰 비밀번호 단서를 확보하세요.</div>`;
          return;
        }
        if (ZD.SCENES_DATA.verify(state.seedId, 'attic', body.querySelector('#atticPinInp').value)) {
          FX.success();
          state.atticUnlocked = true;
          ZD.updateStage();
          ZD.renderNavigation();
          ZD.renderHotspots();
          ZD.saveProgress();
          closeModal();
          say('찰칵— 4자리 자물쇠가 풀리며 2층 다락방 해치가 열렸다! 사다리를 클릭해 올라가자.');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 자물쇠 번호가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
      body.querySelector('#atticPinBtn').onclick = submit;
      body.querySelector('#atticPinInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }, '1F 북쪽 코르크 보드에 특수 자외선(UV) 조명을 비춰 드러난 4자리 자물쇠 번호를 입력하세요.', ['clue_uv_attic']);
  }

  function openSouthShoeNote() {
    const ZD = window.ZD;
    const { openModal, say } = window.ZDUI;
    if (!ZD.state.notes.some((n) => n.key === 'clue_shoe_manual')) {
      ZD.addNote('clue_shoe_manual', '신발장 위 탈출 절차 메모', '1) 우측 투명 차단기함 전력 복구 → 2) 중앙 보안문에 최종 오버라이드 코드 입력');
      ZD.saveProgress();
      say('탈출 절차 메모의 핵심 내용을 단서 노트에 자동으로 기록했다.');
    }
    openModal('📋 신발장 위 탈출 절차 메모', `
      <div class="note-sheet" style="padding:16px 18px;background:#fdf8e8;color:#1e293b;border-left:5px solid #d97706;border-radius:6px;line-height:1.75;font-size:14px;">
        <div style="font-weight:700;color:#92400e;margin-bottom:8px;font-size:15px;">📌 보안문 비상 개방 핵심 절차</div>
        <div>1) 먼저 <strong style="color:#dc2626;background:#fee2e2;padding:1px 5px;border-radius:3px;">우측 벽면 투명 차단기함</strong>의 <strong style="color:#dc2626;">전력을 복구</strong>할 것.</div>
        <div style="margin-top:4px;">2) 전력 복구 후 <strong style="color:#1d4ed8;background:#dbeafe;padding:1px 5px;border-radius:3px;">중앙 주 출입 보안문</strong>에 <strong style="color:#1d4ed8;">최종 오버라이드 코드</strong>를 입력할 것.</div>
      </div>
    `);
  }

  function openSouthBlueprint() {
    const ZD = window.ZD;
    if (!ZD.state.blueprintInspected) {
      ZD.state.blueprintInspected = true;
      ZD.addNote(
        'clue_blueprint_channels',
        '배선 설계도 — 릴레이 심볼 채널 (CH-1~5)',
        'CH-1:💎 / CH-2:⚙️ / CH-3:🔑 / CH-4:🛡️ / CH-5:📡 (2F 서쪽 보드 UV 심볼 순서와 대조해 차단기함 1단계에 입력)'
      );
      ZD.saveProgress();
    }
    window.ZDUI.openModal('📄 문 좌측 벽면 배선 설계도', `
      <div style="background:#0f172a;border:2px solid #0284c7;border-radius:8px;padding:18px">
        <p style="color:#bae6fd;font-size:13.5px;line-height:1.7;margin:0 0 12px 0">
          • 주 출입 보안문 우측의 <b style="color:#fbbf24">투명 차단기함</b>은 B1 서버실의 <b style="color:#38bdf8">[물리적 패치 로그 시트]</b>에 기록된 ON/OFF 배열과 일치해야 전력이 인가됩니다.<br>
          • 1F 금고실 보안 배전함의 원격 자기 잠금 제어기는 <b>우측 투명 차단기함</b> 내부 1차 단자함으로 통합되어 있습니다. (상세 이관 기록: 우측 대형 책장 위 바인더)
        </p>
        <div style="background:#020617;border:1.5px dashed #38bdf8;border-radius:8px;padding:12px;font-family:'IBM Plex Mono',monospace;font-size:12.5px;color:#e0f2fe">
          <div style="color:#38bdf8;font-weight:700;margin-bottom:4px">[VAULT RELAY FIRMWARE STATUS ICON MAPPING]</div>
          <div style="font-size:11px;color:#94a3b8;margin-bottom:6px">※ 금고실 배전함 원격 릴레이 각 채널의 상태 표시등 심볼 규격</div>
          <div>• CH-1 : 💎 (QUANTUM CIPHER)</div>
          <div>• CH-2 : ⚙️ (RING-0 KERNEL)</div>
          <div>• CH-3 : 🔑 (PACKET PROTOCOL)</div>
          <div>• CH-4 : 🛡️ (THREAT SHIELD)</div>
          <div>• CH-5 : 📡 (OPTIC SIGNALING)</div>
        </div>
      </div>
    `);
    window.ZDUI.say('벽면 배선 설계도에서 차단기함 규칙과 금고실 릴레이 모듈 채널 인덱스를 확인하고 단서 노트에 기록했다.');
  }

  function openSouthBreaker() {
    const ZD = window.ZD;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;
    const { state } = ZD;
    const s = ZD.getCurSeed();

    const renderStep2 = (body) => {
      if (state.powerRestored) {
        body.innerHTML = `
          <div style="background:#090d16;border:1px solid #22c55e;border-radius:12px;padding:18px;text-align:center">
            <div class="mono" style="font-size:12px;color:#4ade80;font-weight:700">● POWER ONLINE</div>
            <p style="color:#e2e8f0;margin:8px 0 0;font-size:13.5px">릴레이 연동 및 주 출입 보안문 전원(SW-1~4) 공급이 정상 작동 중입니다.</p>
          </div>
        `;
        return;
      }

      if (!Array.isArray(state.breakers) || state.breakers.length !== 4) {
        state.breakers = [false, false, false, false];
      }

      const drawStep2 = () => {
        body.innerHTML = `
          <div style="background:#090d16;border:1px solid #334155;border-radius:12px;padding:16px">
            <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">
              [STAGE 2] MAIN POWER ROUTING
            </div>
            <p style="font-size:12.5px;color:#cbd5e1;line-height:1.55;margin:0 0 14px">
              릴레이 연동 완료. B1에서 복원한 <b>[물리적 패치 로그 시트]</b>의 배열에 따라 차단기 스위치를 설정하세요.
            </p>

            <!-- 물리 토글 차단기 스위치 4개 -->
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px">
              ${state.breakers.map((on, idx) => `
                <button data-sw="${idx}" style="
                  background:${on ? 'linear-gradient(180deg,#062118 0%,#03120d 100%)' : 'linear-gradient(180deg,#111827 0%,#070b14 100%)'};
                  border:1.5px solid ${on ? '#10b981' : '#334155'};
                  border-radius:10px;
                  padding:12px 8px;
                  display:flex;flex-direction:column;align-items:center;gap:10px;
                  cursor:pointer;
                  box-shadow:${on ? '0 0 14px rgba(16,185,129,0.22)' : 'none'};
                  transition:all 0.14s ease;
                ">
                  <!-- 상단 LED 상태등 -->
                  <div style="width:100%;display:flex;justify-content:space-between;align-items:center;padding:0 2px">
                    <span class="mono" style="font-size:11px;font-weight:700;color:#e2e8f0">SW-${idx + 1}</span>
                    <span style="
                      width:8px;height:8px;border-radius:50%;
                      background:${on ? '#34d399' : '#334155'};
                      box-shadow:${on ? '0 0 8px #34d399' : 'none'};
                    "></span>
                  </div>

                  <!-- 토글 레버 홈 -->
                  <div style="
                    position:relative;width:30px;height:52px;border-radius:6px;
                    background:#020617;border:1px solid #1e293b;
                    padding:4px;box-sizing:border-box;
                  ">
                    <div style="
                      width:100%;height:20px;border-radius:4px;
                      background:${on ? 'linear-gradient(180deg,#34d399,#059669)' : 'linear-gradient(180deg,#475569,#1e293b)'};
                      transform:translateY(${on ? '0px' : '22px'});
                      transition:transform 0.14s ease, background 0.14s ease;
                      box-shadow:0 2px 4px rgba(0,0,0,0.5);
                    "></div>
                  </div>

                  <!-- 하단 상태 텍스트 -->
                  <span class="mono" style="
                    font-size:11.5px;font-weight:800;letter-spacing:0.6px;
                    color:${on ? '#34d399' : '#64748b'};
                  ">${on ? 'ON' : 'OFF'}</span>
                </button>
              `).join('')}
            </div>

            <button class="btn-primary" id="breakerSubmitBtn" style="width:100%;height:42px;font-weight:700">
              ⚡ 차단기 전원 인가
            </button>
            <div id="breakerMsg" style="margin-top:8px"></div>
          </div>
        `;

        body.querySelectorAll('[data-sw]').forEach((btn) => {
          btn.onclick = () => {
            FX.click();
            const idx = Number(btn.dataset.sw);
            state.breakers[idx] = !state.breakers[idx];
            ZD.saveProgress();
            drawStep2();
          };
        });

        body.querySelector('#breakerSubmitBtn').onclick = () => {
          const msg = body.querySelector('#breakerMsg');
          if (!state.restoredEvidence?.patch_sheet) {
            FX.error();
            msg.innerHTML = `<div class="err-msg">🔒 스위치 배열 규격을 확인하려면 B1 서버실에서 확보한 <b>[물리적 패치 로그 시트]</b>를 B1 정면 메인 콘솔에서 먼저 복원해야 합니다.</div>`;
            say('B1 서버실에서 확보한 [물리적 패치 로그 시트]를 B1 정면 메인 콘솔에서 먼저 복원해야 해.');
            return;
          }
          const target = s.breakerPattern;
          const ok = state.breakers.every((v, i) => v === target[i]);
          if (ok) {
            FX.success();
            state.powerRestored = true;
            ZD.renderHotspots();
            ZD.saveProgress();
            closeModal();
            say('투명 차단기함의 주 전력이 복구되었다! 이제 중앙 보안문 키패드에 최종 오버라이드 코드를 입력할 수 있다.');
          } else {
            FX.error();
            ZD.registerMistake();
            state.breakers = [false, false, false, false];
            ZD.saveProgress();
            drawStep2();
            body.querySelector('#breakerMsg').innerHTML = `<div class="err-msg">❌ 스위치 배열이 <b>[물리적 패치 로그 시트]</b>의 기록과 맞지 않아 차단기가 다시 떨어졌다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
            say('스위치 배열이 [물리적 패치 로그 시트]의 기록과 맞지 않아 차단기가 다시 떨어졌다.');
          }
        };
      };

      drawStep2();
    };

    if (!state.f1SubBreakerSolved) {
      openModal(
        '⚡ 1F 남쪽 — 보안문 우측 투명 차단기함 (1/2단계)',
        '',
        (body) => {
          let seq = [];
          const channels = [
            { id: '1', label: 'CH-1' },
            { id: '2', label: 'CH-2' },
            { id: '3', label: 'CH-3' },
            { id: '4', label: 'CH-4' },
            { id: '5', label: 'CH-5' },
          ];

          const renderRelay = () => {
            body.innerHTML = `
              <div style="background:#090d16;border:1px solid #334155;border-radius:12px;padding:16px">
                <!-- 4자리 릴레이 LED 슬롯 -->
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px">
                  ${[0, 1, 2, 3].map((i) => {
                    const val = seq[i];
                    return `
                      <div class="mono" style="
                        height:46px;border-radius:8px;
                        background:${val ? 'rgba(56,189,248,0.14)' : '#020617'};
                        border:1.5px solid ${val ? '#38bdf8' : '#1e293b'};
                        display:flex;align-items:center;justify-content:center;
                        font-size:16px;font-weight:800;color:${val ? '#e0f2fe' : '#475569'};
                      ">
                        ${val ? `CH-${val}` : '--'}
                      </div>
                    `;
                  }).join('')}
                </div>

                <!-- 채널 스위치 버튼 5개 -->
                <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:12px">
                  ${channels.map((ch) => {
                    const used = seq.includes(ch.id);
                    return `
                      <button data-ch="${ch.id}" ${used ? 'disabled' : ''} style="
                        height:44px;border-radius:8px;font-weight:700;font-size:12.5px;
                        border:1px solid ${used ? '#1e293b' : '#475569'};
                        background:${used ? '#0f172a' : 'linear-gradient(180deg,#1e293b 0%,#0f172a 100%)'};
                        color:${used ? '#475569' : '#f1f5f9'};
                        cursor:${used ? 'default' : 'pointer'};
                      ">${ch.label}</button>
                    `;
                  }).join('')}
                </div>

                <div style="display:flex;gap:8px">
                  <button class="btn-ghost" id="relayResetBtn" style="flex:1">초기화</button>
                  <button class="btn-primary" id="relaySubmitBtn" style="flex:2" ${seq.length < 4 ? 'disabled' : ''}>릴레이 연동</button>
                </div>
                <div id="relayMsg" style="margin-top:8px"></div>
              </div>
            `;

            body.querySelectorAll('[data-ch]').forEach((btn) => {
              btn.onclick = () => {
                if (seq.length >= 4) return;
                FX.click();
                seq.push(btn.dataset.ch);
                renderRelay();
              };
            });

            body.querySelector('#relayResetBtn').onclick = () => {
              FX.click();
              seq = [];
              renderRelay();
            };

            body.querySelector('#relaySubmitBtn').onclick = () => {
              const msg = body.querySelector('#relayMsg');
              if (!state.blueprintInspected || !state.uvChalkScanned) {
                FX.error();
                msg.innerHTML = `<div class="err-msg">🔒 먼저 <b>1F 남쪽 배선 설계도</b>와 <b>2F 다락방 서쪽 코르크 보드(UV 스캔)</b>를 모두 조사하세요.</div>`;
                return;
              }
              const val = seq.join('-');
              const expected = s.f1SubCircuitText;
              if (val === expected) {
                FX.success();
                state.f1SubBreakerSolved = true;
                ZD.saveProgress();
                say('원격 릴레이 연동 성공! 차단기 내부의 주 전원 스위치 패널(SW-1~4)이 개방되었다.');
                renderStep2(body);
              } else {
                FX.error();
                ZD.registerMistake();
                seq = [];
                renderRelay();
                body.querySelector('#relayMsg').innerHTML = `<div class="err-msg">❌ 릴레이 채널 순서가 일치하지 않아 초기화되었습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
              }
            };
          };

          renderRelay();
        },
        '2F 다락방 서쪽 코르크 보드(UV 스캔)의 심볼 순서와 1F 남쪽 배선 설계도의 CH-1~5 채널을 대조해 순서대로 인가하세요.',
        ['clue_blueprint_channels', 'clue_uv_circuit']
      );
      return;
    }

    openModal(
      '⚡ 1F 남쪽 — 보안문 우측 투명 차단기함 (2/2단계)',
      '',
      renderStep2,
      'B1 정면 메인 콘솔에서 복원한 [물리적 패치 로그 시트]의 배열에 따라 SW-1 ~ SW-4 스위치를 ON/OFF로 맞춘 뒤 전원을 인가하세요.',
      ['clue_patch_breaker']
    );
  }

  function openSouthExit() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    const evGuide = [
      { id: 'crumpled_alibi', loc: '1F 동쪽 소파 틈새 → 1F 북쪽 PC [단서 복원기]' },
      { id: 'patch_sheet', loc: 'B1 후면 3상 패널 → B1 정면 메인 콘솔' },
      { id: 'film_reel', loc: '1F 비밀금고실 선반 3단 좌측 → 2F 서쪽 라디오 수신기 (기본 복조 후 동기화)' },
      { id: 'zero_discard_order', loc: '2F 동쪽 좌측 철제 보관함 → B1 심층 코어 좌측 랙' },
      { id: 'kernel_patch_note', loc: '2F 서쪽 침대 아래 (남쪽 책상 스탠드 소등 후) → 1F 북쪽 PC [단서 복원기]' },
    ];

    const unrestoredEv = ZD.EVIDENCE_IDS.filter((id) => !state.restoredEvidence?.[id]);

    if (unrestoredEv.length > 0) {
      FX.alarm();
      openModal('🚪 주 출입 보안문 — 핵심 물증 검증 미완료', `
        <div class="card-box" style="border-color:var(--amber)">
          <h3 style="color:var(--amber);margin-bottom:8px">⚠️ 탈출 전 5대 핵심 증거 수집 및 복원 필요</h3>
          <p class="muted" style="font-size:12.5px;margin-bottom:10px">사건의 진실을 입증할 5가지 핵심 단서를 모두 확보하고 손상 데이터를 복원해야 보안문을 열 수 있습니다. (경찰서 심문에서는 5개 단서 중 라운드별 핵심 물증을 1종당 1회씩 제출하게 됩니다.)</p>
          <div style="display:flex;flex-direction:column;gap:7px">
            ${evGuide.map((ev) => {
              const has = ZD.hasEverObtained(ev.id);
              const done = Boolean(state.restoredEvidence?.[ev.id]);
              const badge = done
                ? '<span style="color:#4ade80;font-weight:700">[✅ 복원 완료]</span>'
                : (has ? '<span style="color:#fbbf24;font-weight:700">[🧪 복원 필요]</span>' : '<span style="color:#f87171;font-weight:700">[❌ 미수집]</span>');
              return `
                <div style="background:#020617;border:1px solid ${done ? '#22c55e' : '#334155'};border-radius:6px;padding:8px 10px;font-size:12px">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <b>${ZD.ITEMS?.[ev.id]?.icon || '📄'} ${ZD.ITEMS?.[ev.id]?.name || ev.id}</b>
                    ${badge}
                  </div>
                  ${done ? '' : `<div class="muted" style="font-size:11px;margin-top:4px">📍 ${ev.loc}</div>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `);
      say('아직 수집하거나 복원하지 않은 핵심 단서가 남아 있어! 체크리스트에서 위치를 확인하자.');
      return;
    }

    const canSolve = state.powerRestored && state.snifferDone;
    openModal('🚪 주 출입 보안문 — 최종 탈출 인증', `
      <div class="card-box">
        <div style="display:flex;gap:8px;margin-top:4px">
          <input class="inp mono" id="exitPassInp" placeholder="최종 탈출 패스워드" style="text-transform:uppercase;flex:1" />
          <button class="btn-primary" id="exitPassBtn">비상 탈출구 개방</button>
        </div>
        <div id="exitPassMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      const submit = () => {
        const msg = body.querySelector('#exitPassMsg');
        if (!state.powerRestored) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 먼저 우측 <b>[투명 차단기함]</b>의 전력을 복구해야 합니다.</div>`;
          say('투명 차단기함 전력이 아직 복구되지 않았어.');
          return;
        }
        if (!state.snifferDone) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 먼저 1F 북쪽 워크스테이션 PC <b>[탈출 코드기]</b>에서 최종 패스워드를 발급받으세요.</div>`;
          say('워크스테이션 PC에서 최종 탈출 패스워드를 먼저 뽑아야 해.');
          return;
        }
        const v = body.querySelector('#exitPassInp').value.trim().toUpperCase();
        if (ZD.SCENES_DATA.verify(state.seedId, 'passcode', v)) {
          FX.success();
          state.doorOpened = true;
          ZD.saveProgress();
          closeModal();
          say('철커덕— 보안문이 열렸다! 그런데 문 밖 복도에 경찰들이 압수수색 영장을 들고 서 있다…?!');
          setTimeout(() => window.ZDInterrogation.openPoliceInterrogation(), 650);
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 패스워드가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
      body.querySelector('#exitPassBtn').onclick = submit;
      body.querySelector('#exitPassInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }, '투명 차단기함 전력을 복구한 뒤, 워크스테이션 PC [탈출 코드기] 에서 얻은 최종 오버라이드 패스워드를 입력하세요.', ['clue_final_passcode']);
  }

  function openVaultVent() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.ventOpened) {
      say('금고실 벽면 보안 배전함은 이미 열려 있다. 안쪽에서 [💳 B1 비밀 서버실 마스터 키카드] 를 챙겼다.');
      return;
    }

    const corners = [
      { id: 'TL', label: '좌상 (TL)', rot: '18deg' },
      { id: 'TR', label: '우상 (TR)', rot: '-32deg' },
      { id: 'BL', label: '좌하 (BL)', rot: '48deg' },
      { id: 'BR', label: '우하 (BR)', rot: '-14deg' },
    ];

    const render = (body) => {
      const equippedDriver = ZD.isEquipped('screwdriver');
      const hasDriver = ZD.hasItem('screwdriver');
      const hasOrderClue = Boolean(ZD.state.windowNoteInspected);

      body.innerHTML = `
        <div class="card-box" style="background:#090d16;border-color:#334155;padding:16px">
          <div style="background:linear-gradient(135deg, #273142 0%, #161d29 50%, #0f1520 100%);border:3px solid #475569;border-radius:10px;padding:22px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px 60px;align-items:center">
              ${corners.map((c) => {
                const done = state.ventScrewsUnscrewed.includes(c.id);
                return `
                  <button data-screw="${c.id}" ${done ? 'disabled' : ''} style="
                    display:flex;flex-direction:column;align-items:center;gap:8px;
                    background:rgba(2,6,23,0.45);border:1px solid ${done ? '#22c55e' : '#334155'};
                    border-radius:8px;padding:14px 10px;cursor:${done ? 'default' : 'pointer'};
                  ">
                    <div style="
                      width:44px;height:44px;border-radius:50%;
                      background:${done ? 'radial-gradient(circle, #020617 55%, #1e293b 100%)' : 'radial-gradient(circle at 35% 35%, #cbd5e1 0%, #64748b 55%, #334155 100%)'};
                      border:2px solid ${done ? '#1e293b' : '#94a3b8'};
                      display:flex;align-items:center;justify-content:center;
                      transform:${done ? 'rotate(180deg) scale(0.92)' : `rotate(${c.rot})`};
                    ">
                      ${done ? '<span style="font-size:11px;color:#22c55e;font-weight:bold">OPEN</span>' : '<div style="width:28px;height:5px;background:#0f172a;border-radius:2px"></div>'}
                    </div>
                    <span class="mono" style="font-size:12px;font-weight:700;color:${done ? '#4ade80' : '#e2e8f0'}">${c.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="mono" style="margin-top:16px;padding:6px;background:rgba(245,158,11,0.12);border:1px dashed rgba(245,158,11,0.45);border-radius:6px;text-align:center;font-size:11px;color:#fbbf24">
              ⚠️ MAGNETIC INTERLOCK PANEL · 해제 진행: ${state.ventScrewsUnscrewed.length} / 4
            </div>
          </div>
          <div id="ventMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-screw]').forEach((btn) => {
        btn.onclick = () => {
          const msg = body.querySelector('#ventMsg');
          if (!equippedDriver) {
            window.ZDAudio.playTone(220, 'sine', 0.14, 0.08);
            msg.innerHTML = `<div class="err-msg">🔒 ${hasDriver ? '인벤토리에서 <b>[🪛 일자 드라이버]</b> 를 클릭해 손에 든 상태로 나사를 클릭하세요!' : '나사를 풀려면 <b>[🪛 일자 드라이버]</b> 가 필요합니다.'}</div>`;
            return;
          }
          if (!hasOrderClue) {
            msg.innerHTML = `<div class="err-msg">🔒 나사 해제 순서를 알 수 있는 단서를 2F 다락방 중앙 창문 틈새에서 먼저 찾으세요.</div>`;
            return;
          }
          if (!state.f1SubBreakerSolved) {
            window.ZDAudio.playTone(220, 'sine', 0.14, 0.08);
            msg.innerHTML = `<div class="err-msg">🔒 [교차 잠금] 1F 남쪽 <b>[좌측 벽면 배선 설계도]</b>와 2F 서쪽 코르크보드 <b>[UV 스캔]</b>을 먼저 확인한 뒤, 1F 남쪽 <b>[우측 벽면 투명 차단기함]</b>에서 원격 릴레이를 활성화하세요!</div>`;
            return;
          }
          const picked = btn.dataset.screw;
          const ventOrder = ZD.getCurSeed()?.ventOrder || ['TL','TR','BL','BR'];
          const expected = ventOrder[Math.min(state.ventScrewsUnscrewed.length, ventOrder.length - 1)];
          if (picked === expected) {
            FX.success();
            state.ventScrewsUnscrewed.push(picked);
            if (state.ventScrewsUnscrewed.length === 4) {
              state.ventOpened = true;
              ZD.addItem('b1_keycard');
              ZD.cleanupUsedItems();
              ZD.renderHotspots();
              ZD.renderInventory();
              ZD.saveProgress();
              closeModal();
              say('4개 모서리 나사를 순서대로 풀어 덮개를 열었다! 내부에서 [💳 B1 비밀 서버실 마스터 키카드] 를 회수했어.');
              return;
            }
            ZD.saveProgress();
            render(body);
          } else {
            FX.error();
            ZD.registerMistake();
            state.ventScrewsUnscrewed = [];
            ZD.saveProgress();
            render(body);
            body.querySelector('#ventMsg').innerHTML = `<div class="err-msg">❌ 나사 해제 순서가 틀려 잠금이 초기화되었습니다! (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
          }
        };
      });
    };
    openModal('🌬️ 1F 금고실 — 좌측 상단 보안 배전함 (4점 나사 패널)', '', render, '2F 다락방 중앙 창문 틈새의 정비 쪽지에 적힌 순서대로 일자 나사 4개를 클릭하세요.', ['clue_badge_screw']);
  }

  function openVaultLocker() {
  const ZD = window.ZD;
  if (ZD.hasEverObtained('encrypted_usb')) {
    window.ZDUI.say('선반 보관함은 비어 있다. 이미 [💾 암호화 USB 드라이브] 를 챙겼다.');
    return;
  }
  window.ZDAudio.FX.success();
  ZD.addItem('encrypted_usb');
  ZD.addNote(
    'clue_node_region',
    '노드 판별 조건 ② (계약된 리전 대역)',
    '기밀 계약서 사본: 정식 계약된 리전은 KR-SEOUL 및 JP-TOKYO 뿐이며, PROXY-ANON 은 위조 우회 패킷이다.'
  );
  ZD.renderHotspots();
  ZD.saveProgress();
  window.ZDUI.say('나무 선반 3단 우측의 기밀 바인더 구역에서 [💾 암호화 USB 드라이브] 를 획득하고 리전 규약을 기록했다!');
}

  function takeFilmReel() {
    const ZD = window.ZD;
    if (!ZD.hasEverObtained('film_reel')) {
      window.ZDAudio.FX.success();
      ZD.addItem('film_reel');
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    ZD.openEvidenceDetailModal('film_reel');
    window.ZDUI.say('선반 3단 좌측 은색 케이스 옆에서 [🎞️ 원형 보안 필름 릴] 을 회수했다!');
  }

  function openVaultBioSafe() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say, showMissingClue } = window.ZDUI;

    if (state.vaultBioOpened) {
      say('좌측 하단 이중 보안 금고는 이미 열려 있다. 안에서 [🗝️ 복호화 동글] 을 챙겼다.');
      return;
    }

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <p>1단계 물리 오버라이드 키: ${state.vaultKeyUsed
            ? '<b style="color:var(--ok)">✅ 인증 완료</b>'
            : (ZD.isEquipped('override_key')
                ? '<button class="btn-ghost" id="insertOverKeyBtn">🔐 손에 든 오버라이드 키 꽂기</button>'
                : (ZD.hasItem('override_key')
                    ? '<span style="color:#fbbf24">인벤토리에서 [🔐 금고 오버라이드 키] 를 클릭해 손에 든 뒤 다시 열어주세요.</span>'
                    : '<span class="muted">미인증 (오버라이드 키 필요)</span>'))}</p>
          <div style="display:flex;gap:8px;margin-top:10px">
            <input class="inp mono" id="vaultPinInp" maxlength="4" placeholder="4자리 PIN" inputmode="numeric" />
            <button class="btn-primary" id="vaultPinBtn">금고 개방</button>
          </div>
          <div id="vaultPinMsg" style="margin-top:8px"></div>
        </div>
      `;

      const kBtn = body.querySelector('#insertOverKeyBtn');
      if (kBtn) {
        kBtn.onclick = () => {
          FX.success();
          state.vaultKeyUsed = true;
          ZD.cleanupUsedItems();
          ZD.renderInventory();
          ZD.saveProgress();
          render(body);
          say('1차 물리 오버라이드 키가 인식되었다! 이제 2차 4자리 보안 PIN을 입력하자.');
        };
      }

      body.querySelector('#vaultPinBtn').onclick = () => {
        const msg = body.querySelector('#vaultPinMsg');
        if (!state.vaultKeyUsed) { msg.innerHTML = `<div class="err-msg">🔒 먼저 1단계 물리 오버라이드 키를 꽂아야 합니다.</div>`; return; }
        if (!state.financeTraced && !state.notes.some((n) => n.key === 'clue_vault_pin')) { showMissingClue(msg); return; }
        if (ZD.SCENES_DATA.verify(state.seedId, 'vault', body.querySelector('#vaultPinInp').value)) {
          FX.success();
          state.vaultBioOpened = true;
          ZD.addItem('decrypt_dongle');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('이중 보안 디지털 금고가 열리며 [🗝️ 복호화 동글] 을 획득했다! 인벤토리에서 암호화 USB와 조합하자!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 2차 보안 PIN이 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🔐 좌측 하단 이중 보안 금고', '', render, '2F 회로 금고에서 얻은 오버라이드 키를 먼저 꽂은 뒤, 1F PC [네트워크 노드 추적기] 완료 후 추출된 4자리 PIN을 입력하세요.', ['clue_vault_pin']);
  }

  function openVaultHatch() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { say } = window.ZDUI;

    if (state.b1Unlocked) {
      ZD.goScene('b1_back', '사다리를 타고 B1 지하 비밀 서버실 제어실로 내려왔다.');
      return;
    }
    if (!state.hatchBoltLoosened) {
      if (ZD.isEquipped('spanner')) {
        FX.success();
        state.hatchBoltLoosened = true;
        ZD.cleanupUsedItems();
        ZD.renderInventory();
        ZD.saveProgress();
        say('끼이익— 손에 든 [🔧 철제 스패너] 로 해치 쇠고리의 육각 볼트를 풀었다! 이제 마스터 키카드를 손에 들고 태그하자.');
        return;
      }
      say(ZD.hasItem('spanner')
        ? '인벤토리에서 [🔧 철제 스패너] 를 클릭해 손에 든 상태로 해치를 클릭해야 볼트를 풀 수 있어!'
        : '지하 해치 쇠고리가 녹슨 육각 볼트로 단단히 고정되어 있다. 먼저 [🔧 철제 스패너] 로 볼트를 풀어야 해.');
      return;
    }
    if (ZD.isEquipped('b1_keycard')) {
      FX.success();
      state.b1Unlocked = true;
      ZD.cleanupUsedItems();
      ZD.updateStage();
      ZD.renderNavigation();
      ZD.renderHotspots();
      ZD.renderInventory();
      ZD.saveProgress();
      say('삐빅— 손에 든 마스터 키카드가 인식되며 B1 지하 비밀 서버실 해치가 열렸다! 다시 클릭해 내려가자.');
      return;
    }
    say(ZD.hasItem('b1_keycard')
      ? '볼트는 풀렸어! 인벤토리에서 [💳 B1 비밀 서버실 마스터 키카드] 를 선택해 손에 든 상태로 태그하자.'
      : '볼트는 풀렸지만 전자 잠금장치에 전용 [💳 B1 비밀 서버실 마스터 키카드] 를 태그해야 한다.');
  }

  function openEastScrewPanel() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, say } = window.ZDUI;

    if (state.driverUsedEastPanel) {
      say('좌측 벽면 점검 패널은 이미 열려 있다. 안에서 [🟩 회로 브릿지 칩 A] 를 회수했다.');
      return;
    }
    if (!ZD.isEquipped('screwdriver')) {
      FX.error();
      say(ZD.hasItem('screwdriver')
        ? '인벤토리에서 [🪛 일자 드라이버] 를 클릭해 손에 든 상태로 나사를 풀어야 해!'
        : '일자 나사 4개로 단단히 고정된 패널이다. [🪛 일자 드라이버] 가 필요해.');
      return;
    }
    FX.success();
    state.driverUsedEastPanel = true;
    ZD.addItem('fuse_chip_a');
    ZD.cleanupUsedItems();
    ZD.renderHotspots();
    ZD.renderInventory();
    ZD.saveProgress();
    say('드라이버로 점검 패널을 열었다! 안쪽 회로에서 [🟩 회로 브릿지 칩 A] 를 회수했어!');
    openModal('🔩 1F 동쪽 — 벽면 점검 패널 개방', `
      <div class="card-box" style="border-color:var(--ok)">
        <h3 style="color:var(--ok);margin-bottom:6px">✅ 점검 패널 분리 완료</h3>
        <p style="margin:0;font-size:13px">패널 안쪽에서 2F 다락방 7×5 회로 금고에 쓰이는 <b>[🟩 회로 브릿지 칩 A]</b> 를 획득했습니다.</p>
      </div>
    `);
  }

  function takeMissingBookAlpha() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('book_part_alpha')) {
      window.ZDUI.say('이미 [📘 양장본: 커널 아키텍처] 를 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('book_part_alpha');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('선반 우측에서 1F 서쪽 책장에 빠져 있던 [📘 양장본: 커널 아키텍처] 를 찾았다!');
  }

  function takeMissingBook2() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('book_part_2')) {
      window.ZDUI.say('이미 [📗 양장본: 네트워크 프로토콜] 을 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('book_part_2');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('1F 동쪽 소파 뒤 선반에서 [📗 양장본: 네트워크 프로토콜] 을 찾았다!');
  }

  function takeMissingBook3() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('book_part_3')) {
      window.ZDUI.say('이미 [📕 양장본: 제로-데이 방어론] 을 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('book_part_3');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('1F 남쪽 신발장 하단 틈새에서 [📕 양장본: 제로-데이 방어론] 을 찾았다!');
  }

  function openWestPlant() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, say } = window.ZDUI;

    if (!state.westPlantInspected) {
      FX.success();
      state.westPlantInspected = true;
      ZD.addNote(
        'clue_west_plant',
        '화분 받침대 밑 젖은 쪽지',
        '화분 아래 숨겨진 메모: "슬라이딩 책장에 빠진 양장본 4권 — 1F 북쪽 선반 우측(커널 아키텍처), 1F 동쪽 소파 뒤 선반(네트워크 프로토콜), 1F 남쪽 신발장 하단 틈새(제로-데이 방어론), 2F 다락방 북쪽 좌측 하단 종이 상자 안(광통신 신호처리)."'
      );
      ZD.saveProgress();
      say('화분 받침대 밑에서 흙이 묻은 쪽지를 발견해 단서 노트에 기록했다!');
    }

    openModal('🪴 1F 서쪽 — 바닥 화분 받침대', `
      <div style="background:#fefce8;color:#1e293b;padding:16px 18px;border-radius:6px;border-left:6px solid #15803d;font-size:13.5px;line-height:1.7">
        <div class="mono" style="font-size:11px;color:#166534;margin-bottom:6px">HIDDEN MEMO // UNDER THE POT</div>
        흙이 살짝 묻은 접힌 메모지가 받침대 밑에 숨겨져 있다.<br>
        <b>"슬라이딩 책장에 빠진 양장본 4권의 위치:<br>
        • 1F 북쪽 선반 우측 (커널 아키텍처)<br>
        • 1F 동쪽 소파 뒤 선반 (네트워크 프로토콜)<br>
        • 1F 남쪽 신발장 하단 틈새 (제로-데이 방어론)<br>
        • 2F 다락방 북쪽 좌측 하단 종이 상자 안 (광통신 신호처리)"</b>
      </div>
    `);
  }

  function openSouthMat() {
    const { state, saveProgress } = window.ZD;
    const { openModal, say } = window.ZDUI;

    state.southMatInspected = true;
    if (!state.flags) state.flags = {};
    state.flags.matSolved = true;
    if (window.ZD && typeof window.ZD.saveProgress === 'function') window.ZD.saveProgress();

    if (state.pursuitActive) {
      if (state.alertLevel > 0 && !state.flags.matAlertReduced) {
        state.alertLevel -= 1;
        state.flags.matAlertReduced = true;
        window.ZD.renderTimer?.();
      }
      openModal('현관 매트 (비상 메모 발견)', `
        <div class="card-box" style="border-color:var(--amber)">
          <p style="margin:0;line-height:1.65">
            매트 아래 깊숙한 곳에서 락다운 시에만 떨어지도록 테이프로 붙여둔 작은 쪽지를 찾았다!<br>
            <b style="color:#fde047">"만약 ZERO가 파기 모드로 전환됐다면, 2F 라디오 수신기에서 OTP를 먼저 뽑아라. 경계도를 낮추는 비상 디버깅 코드가 함께 기록돼 있다."</b>
          </p>
        </div>
      `);
      say('추격전 도중 현관 매트 아래에서 재윤의 비상 메모를 발견했다! (경계 레벨 -1)');
      return;
    }

    openModal('현관 매트', `
      <div class="card-box">
        <p style="margin:0">현관 매트 아래를 들춰보니 먼지 쌓인 바닥만 보인다. 특별한 단서는 없다.</p>
      </div>
    `);
  }

  function openNorthWallClock() {
    const ZD = window.ZD;
    const { state, getCurSeed, hasItem } = ZD;
    const { openModal, say } = window.ZDUI;
    const seed = getCurSeed();

    state.northClockChecked = true;

    const isUvActive = hasItem('uv_light') && state.uvOn;
    if (isUvActive && !state.notes.some((n) => n.key === 'clue_clock_offset')) {
      ZD.addNote(
        'clue_clock_offset',
        '북쪽 벽시계 오차',
        `실제 서버 기준 시각 대비: ${seed.clockOffsetText}`
      );
      ZD.renderHotspots();
    }

    if (typeof ZD.saveProgress === 'function') ZD.saveProgress();

    // 시침·분침·초침 각도 (2번째 사진 느낌의 클래식 각도: 10시 9분 35초 기준)
    const sec = 33;
    const min = 8;
    const hr = 10;
    const secDeg = sec * 6;
    const minDeg = min * 6 + sec * 0.1;
    const hrDeg = hr * 30 + min * 0.5;

    // 60개 눈금 SVG 생성
    const ticks = Array.from({ length: 60 }, (_, i) => {
      const isHour = i % 5 === 0;
      const angle = i * 6;
      return `<line x1="100" y1="${isHour ? 11 : 12}" x2="100" y2="${isHour ? 18 : 15}" stroke="#1f2937" stroke-width="${isHour ? 2.4 : 1}" stroke-linecap="round" transform="rotate(${angle} 100 100)" />`;
    }).join('');

    // 1~12 숫자 SVG 생성
    const nums = Array.from({ length: 12 }, (_, idx) => {
      const n = idx === 0 ? 12 : idx;
      const rad = ((idx * 30 - 90) * Math.PI) / 180;
      const x = 100 + Math.cos(rad) * 69;
      const y = 100 + Math.sin(rad) * 69;
      return `<text x="${x.toFixed(1)}" y="${(y + 5.5).toFixed(1)}" text-anchor="middle" font-family="'IBM Plex Mono', Arial, sans-serif" font-size="16" font-weight="700" fill="#1f2937">${n}</text>`;
    }).join('');

    openModal('🕒 북쪽 벽시계', `
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:10px 0">
        <!-- 벽시계 본체 (아이보리 다이얼 + 검은 금속 베젤) -->
        <div style="
          position:relative;width:210px;height:210px;border-radius:50%;
          box-shadow:0 16px 34px rgba(0,0,0,0.75), 0 4px 10px rgba(0,0,0,0.6);
        ">
          <svg viewBox="0 0 200 200" width="210" height="210" style="display:block">
            <defs>
              <radialGradient id="clockBezel" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stop-color="#4b5563" />
                <stop offset="45%" stop-color="#1f2937" />
                <stop offset="100%" stop-color="#030712" />
              </radialGradient>
              <radialGradient id="clockFace" cx="38%" cy="30%" r="72%">
                <stop offset="0%" stop-color="#f5f1e6" />
                <stop offset="68%" stop-color="#e7e0cf" />
                <stop offset="100%" stop-color="#d1c7b2" />
              </radialGradient>
              <linearGradient id="clockGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="rgba(255,255,255,0.28)" />
                <stop offset="45%" stop-color="rgba(255,255,255,0.03)" />
                <stop offset="100%" stop-color="rgba(255,255,255,0)" />
              </linearGradient>
              <filter id="handShadow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="1.5" dy="2" stdDeviation="1.4" flood-color="#000" flood-opacity="0.35" />
              </filter>
            </defs>

            <!-- 외곽 금속 베젤 -->
            <circle cx="100" cy="100" r="99" fill="url(#clockBezel)" stroke="#030712" stroke-width="1.5" />
            <!-- 내부 그림자 링 -->
            <circle cx="100" cy="100" r="91" fill="#111827" />
            <!-- 아이보리 시계판 -->
            <circle cx="100" cy="100" r="89" fill="url(#clockFace)" />
            <circle cx="100" cy="100" r="89" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="3" />

            <!-- 눈금 & 숫자 -->
            ${ticks}
            ${nums}

            <!-- 바늘들 -->
            <g filter="url(#handShadow)">
              <!-- 시침 -->
              <line x1="100" y1="112" x2="100" y2="54" stroke="#18181b" stroke-width="5.2" stroke-linecap="round" transform="rotate(${hrDeg} 100 100)" />
              <!-- 분침 -->
              <line x1="100" y1="116" x2="100" y2="30" stroke="#18181b" stroke-width="3.6" stroke-linecap="round" transform="rotate(${minDeg} 100 100)" />
              <!-- 초침 -->
              <line x1="100" y1="120" x2="100" y2="24" stroke="#7f1d1d" stroke-width="1.5" stroke-linecap="round" transform="rotate(${secDeg} 100 100)" />
              <!-- 중심 핀 -->
              <circle cx="100" cy="100" r="5" fill="#18181b" />
              <circle cx="100" cy="100" r="2" fill="#9ca3af" />
            </g>

            <!-- 유리 반사광 -->
            <circle cx="100" cy="100" r="89" fill="url(#clockGlass)" pointer-events="none" />
          </svg>
        </div>

        <!-- 하단 상태 / UV 메모 -->
        <div style="width:100%;text-align:center">
          ${isUvActive ? `
            <div style="
              padding:10px 14px;border-radius:8px;
              background:rgba(168,85,247,0.14);border:1px solid rgba(192,132,252,0.55);
              color:#f3e8ff;font-size:13px;font-weight:700;
              text-shadow:0 0 8px rgba(192,132,252,0.6);
            ">
              🟣 [UV 형광 메모] 실제 서버 기준 시각 대비: <span class="mono" style="color:#d8b4fe">${seed.clockOffsetText}</span>
            </div>
          ` : `
            <div class="muted" style="font-size:12.5px">
              시계 아래쪽에 흐릿한 얼룩이 있다. UV 손전등을 켜면 숨겨진 오차 메모가 보일 것 같다.
            </div>
          `}
        </div>
      </div>
    `);
    say(isUvActive ? 'UV 조명 아래로 벽시계 안쪽의 형광 오차 메모가 드러났다!' : '벽시계 아래쪽에 흐릿한 얼룩이 있다… UV 손전등을 켜고 다시 보자.');
  }

  function openEastWindow() {
    const { state } = window.ZD;
    const { openModal, say } = window.ZDUI;
    if (!state.flags) state.flags = {};
    state.flags.eastWindowChecked = true;
    window.ZD.saveProgress();
    if (state.pursuitActive) {
      openModal('동쪽 창문 (긴급 상황)', `
        <p style="color:#fca5a5"><b>창밖 골목에 붉은 경광등이 깜빡이고 있다!</b></p>
        <p class="muted" style="font-size:12.5px;margin-top:8px;">아까 대기하던 승합차 주변으로 경찰 순찰차까지 도착한 것 같다. 증거를 모두 복원하고 서둘러 나가야 한다!</p>
      `);
      say('밖이 소란스럽다… 경찰과 외부 세력 모두 코앞까지 온 것 같아!');
      return;
    }
    openModal('동쪽 창문', `
      <p>동쪽 창문 밖으로 비가 들이친다. 유리에는 바깥에서 강제로 연 흔적이 없다.</p>
      <p class="muted" style="font-size:12.5px;margin-top:8px;">저 멀리 골목 어귀에 <b>경광등이 꺼진 승합차 한 대</b>가 비상등만 켠 채 대기하고 있는 것이 보인다… 불길하다.</p>
    `);
    say('밖에서 누군가 지켜보는 기분이다. 서둘러 단서를 모아 나가자.');
  }

  function openVaultDummy(type) {
  const isTape = type === 'tape';
  const label = isTape ? '백업 테이프' : '구버전 장부';
    const ZD = window.ZD;
    const { state } = ZD;
    const { openModal, say } = window.ZDUI;
    if (!state.flags) state.flags = {};
    if (!state.flags.dummyTokenUsed) {
      state.flags.dummyTokenUsed = true;
      if (state.alertLevel > 0) {
        state.alertLevel -= 1;
        ZD.renderTimer?.();
      }
      ZD.saveProgress();
      openModal('백업 박스 — 비상 디버깅 토큰 발견', `
        <div class="card-box" style="border-color:var(--ok)">
          <p style="margin:0;line-height:1.65">내부 배선은 차단되어 있지만, 구석에 꽂혀 있던 <b>비상 디버깅 토큰</b>을 작동시켜 시스템 경계 레벨을 1 낮췄습니다! (현재 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</p>
        </div>
      `);
      say('비어 있는 줄 알았던 백업 박스에서 비상 디버깅 토큰을 찾아 경계 레벨을 1 낮췄다!');
      return;
    }
    openModal('백업 박스', `
      <p style="margin:0">이미 비상 디버깅 토큰을 사용해 비어 있는 백업 박스다.</p>
    `);
    say('비어 있는 백업 박스다.');
  }

  function openWestPipeValve() {
  const ZD = window.ZD;
  const state = ZD.state;
  const FX = window.ZDAudio.FX;
  const { say } = window.ZDUI;

  if (state.westPipeChecked) {
    say('벽면 배관은 이미 점검을 마쳤다.');
    return;
  }
  if (!ZD.isEquipped('spanner')) {
    FX.error();
    say(ZD.hasItem('spanner')
      ? '인벤토리에서 [🔧 철제 스패너] 를 손에 든 상태로 배관을 점검하자.'
      : '배관 밸브가 빡빡하게 잠겨 있다. [🔧 철제 스패너] 가 필요해.');
    return;
  }
  FX.success();
  state.westPipeChecked = true;
  ZD.cleanupUsedItems();
  ZD.renderHotspots();
  ZD.renderInventory();
  ZD.saveProgress();
  say('스패너로 벽면 배관 밸브의 유압 상태를 점검했다.');
}

  return {
    openChargerAndZero,
    openTrashPuzzle,
    openDeskDrawer,
    takeResearchNote,
    openRgbPc,
    openBoardClock,
    openNorthBooks,
    openDeskSafe,
    openWorkstationPC,
    openReceipts,
    takeFloorPapers,
    openMug,
    takeGlasses,
    openWorldMap,
    openPoster,
    takeScrewdriver,
    openBookshelf,
    openSouthAtticHatch,
    openSouthBlueprint,
    openSouthShoeNote,
    takeSouthLadder,
    openSouthBinder,
    openSouthBreaker,
    openSouthExit,
    openVaultVent,
    openVaultLocker,
    takeFilmReel,
    openVaultBioSafe,
    openEastScrewPanel,
    takeMissingBookAlpha,
    takeMissingBook2, 
    takeMissingBook3,
    takeMemoPart,
    takeCoreChip,
    openWestPlant,
    openSouthMat,
    openNorthWallClock,
    openEastWindow,
    openVaultDummyBox: openVaultDummy,
    openVaultHatch,
    openWestPipeValve
  };
})();