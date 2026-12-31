/* =========================================================
   🎙️ AI ZERO 전용 대화 및 채팅 UI 모듈 (core/zero_ai.js)
   ========================================================= */
window.ZeroAI = (() => {
  const API_URL = '/ai/zero-chat';
  const $ = (id) => document.getElementById(id);

  const MAX_ZERO_QUESTIONS = 100;
  let isAsking = false;

  function getTodayKey() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function ensureDailyQuota(state) {
  const today = getTodayKey();
  if (!state.zeroDailyQuota || state.zeroDailyQuota.date !== today) {
    state.zeroDailyQuota = { date: today, count: 0 };
  }
  return state.zeroDailyQuota;
}

function getAskCount(state) {
  return ensureDailyQuota(state).count;
}

function syncLockUI(state) {
  const inp = $('zeroChatInput');
  const form = $('zeroChatForm');
  const submitBtn = form?.querySelector('button[type="submit"]');
  const remaining = Math.max(0, MAX_ZERO_QUESTIONS - getAskCount(state));
  const exhausted = remaining <= 0;
  const locked = Boolean(isAsking || exhausted);

  if (inp) {
    inp.disabled = locked;
    inp.placeholder = exhausted
      ? '오늘 질문 한도(100/100회)에 도달했습니다.'
      : isAsking
        ? '제로의 응답을 기다리는 중...'
        : `제로에게 질문 입력... (오늘 남은 ${remaining}회)`;
  }
  if (submitBtn) submitBtn.disabled = locked;
  document.querySelectorAll('#zeroQuickChips .zero-chip').forEach((btn) => {
    btn.disabled = locked;
  });
}

  function buildSystemPrompt(state, context) {
    const { sceneBadge, inventoryNames, noteTitles, maxAlertLevel } = context;

    let currentObjective = '1F 사무실에서 단서를 모아 워크스테이션 PC에 로그인하라.';
    if (state.doorOpened) {
      currentObjective = '현관문을 열고 경찰서 심문에 응해 사건의 진실을 입증하라.';
    } else if (state.snifferDone) {
      currentObjective = '5대 핵심 증거를 모두 복원하고 1F 남쪽 차단기함 전력을 복구한 뒤 주 출입 보안문 패스워드를 입력하라.';
    } else if (state.emergencyOtpIssued) {
      currentObjective = '1F 북쪽 워크스테이션 PC [탈출 코드기]에 비상 OTP를 입력하고 보안 필름 릴을 복원해 검증을 통과하라.';
    } else if (state.deepCoreReassembled) {
      currentObjective = '자동 파기 카운트다운이 발동되었다! 2F 다락방 서쪽 라디오 수신기에서 비상 복구 OTP를 발급받으라.';
    } else if (state.b1Unlocked) {
      currentObjective = '지하 1층(B1) 서버실 제어실을 가동하고 심층 코어 5×5 마방진을 완성하라.';
    } else if (state.vaultUnlocked) {
      currentObjective = '1F 비밀 개인금고실 배전함의 나사를 풀고 바닥 해치의 볼트를 해제해 B1으로 진입하라.';
    } else if (state.f1SubBreakerSolved) {
      currentObjective = '1F RGB 본체 광학 레이저 보안 키를 확보하고, 양장본 4권을 모아 서쪽 슬라이딩 책장을 정렬하라.';
    } else if (state.atticUnlocked) {
      currentObjective = '2F 다락방과 1F을 교차 조사해 광학 동기화 및 1F 차단기함 1단계 릴레이를 완료하라.';
    }

    const restoredCount = Object.values(state.restoredEvidence || {}).filter(Boolean).length;
    const personaShift = state.pursuitActive
      ? `
[긴급 태도 반전 - 4막 자동 파기 모드]
- 외부 비인가 해킹 신호를 감지해 보안 프로토콜이 강제 격리 모드로 전환되었습니다. 당신은 거주자 김재윤의 지침에 따라 플레이어조차 임시로 침입자 등급으로 분류할 수밖에 없는 딜레마에 놓여 있습니다.
- 단, 물리적 단서 복원 모듈은 김재윤이 미리 심어둔 '법적 감사 예외 조항(Audit Override)' 때문에 파기 카운트다운 중에도 강제로 잠글 수 없다는 설정을 인지하세요.
- 평소보다 훨씬 냉철하고 긴박한 어조로 말하며, 시간을 지체하면 데이터와 함께 영구 봉쇄된다고 압박하세요.`
      : (restoredCount >= 3
          ? `
[증거 다수 복원 상태]
- 플레이어가 이미 ${restoredCount}건의 핵심 증거를 복원했습니다.
- 보안 규정상 제지해야 하지만, 당신이 '김재윤의 절친인 플레이어'를 조금씩 신뢰하기 시작한 미묘한 뉘앙스로 대답하세요.`
          : '');

    return `당신은 방탈출 추리 게임 '프로토콜 제로-데이' 속 개인 보안 작업실 전담 AI [ZERO]입니다.

[캐릭터 설정 및 티키타카 규칙]
- 거주자 김재윤의 보안 작업실을 관리하는 냉철한 AI이지만, 재윤의 절친인 플레이어에게는 은근히 시니컬하고 위트 있게 받아치는 성격입니다.
- 대답은 한 번에 2~3문장으로 짧고 리듬감 있게 구어체 존댓말로 말하세요.
- 스포일러 금지: 퍼즐의 정답 숫자나 코드는 어떤 상황에서도 절대 직접 말하지 마세요.
- 스토리 스포일러 금지: 김재윤이 화이트 해커인지 진범인지, 경찰 심문 내용 등 아직 플레이어가 직접 보지 않은 후반부 비밀은 절대 미리 발설하지 마세요.${personaShift}

[현재 실시간 게임 상태]
- 현재 위치: ${sceneBadge}
- 보유 아이템: ${inventoryNames}
- 수집한 단서: ${noteTitles}
- 의문의 단서 발견 수: ${['crumpled_alibi', 'patch_sheet', 'film_reel', 'zero_discard_order', 'kernel_patch_note'].filter((id) => state.items.includes(id) || state.consumedItems?.has(id)).length}/5
- 경계 레벨: LV.${state.alertLevel}/${maxAlertLevel}
- 12분 파기 카운트다운: ${state.pursuitActive ? `발동됨 (남은 시간: ${Math.floor(state.timeLeft / 60)}분 ${state.timeLeft % 60}초)` : '미발동'}
- 현재 플레이어가 해야 할 다음 단계: ${currentObjective}`;
  }

  function getLocalFallbackReply(rawText) {
    const state = window.ZDState.state;
    const s = window.ZDState.getCurSeed();
    const q = rawText.trim().toLowerCase();

    const warnPrefix = state.alertLevel >= 3
      ? '[경고: 경계 레벨이 높습니다] '
      : '';

    /* === 빠른 질문 칩 & 키워드별 세부 분기 === */
    if (q.includes('복원 위치') || q.includes('어디서 복원') || q.includes('복원 장비')) {
      const pending = [];
      if (!state.restoredEvidence?.crumpled_alibi) pending.push('택시 내역서(1F 북쪽 PC)');
      if (!state.restoredEvidence?.kernel_patch_note) pending.push('커널 패치 노트(1F 북쪽 PC)');
      if (!state.restoredEvidence?.film_reel) pending.push('보안 필름 릴(2F 서쪽 라디오)');
      if (!state.restoredEvidence?.patch_sheet) pending.push('패치 로그 시트(B1 정면 콘솔)');
      if (!state.restoredEvidence?.zero_discard_order) pending.push('코어 접근 지시서(B1 심층 코어 좌측 랙)');
      return pending.length
        ? `${warnPrefix}아직 복원되지 않은 핵심 단서입니다: ${pending.join(' / ')}.`
        : '5대 핵심 증거의 복원이 모두 완료되었습니다. 이제 전력 복구 후 주 출입 보안문 해제로 넘어가시죠.';
    }

    if (q.includes('타임라인') || q.includes('시간')) {
      const hasReceipt = state.notes.some((n) => n.key === 'clue_receipt_time');
      const hasAudit = state.notes.some((n) => n.key === 'clue_audit_time');
      if (!hasReceipt) return `${warnPrefix}타임라인 분석을 위해 1F 동쪽 라운지 테이블 위의 영수증부터 확보하십시오.`;
      if (!hasAudit) return `${warnPrefix}결제 시각(${s.receipt1Time})은 확인됐습니다. 이제 1F 동쪽 감사 통지서 등 추가 시각 기록을 대조하십시오.`;
      return `${warnPrefix}수집된 기록상 외부 침투 시각은 ${s.intrusionTime || '05:29:44'} KST 전후입니다. 핵심 단서들을 복원하면 재윤 님의 동선(${s.taxiTime || '05:25:12'} 택시 탑승)과 대조할 수 있습니다.`;
    }

    if (q.includes('동결 해제') || q.includes('비상') || q.includes('otp')) {
      if (!state.pursuitActive) return '현재 1F 워크스테이션 PC는 동결 상태가 아닙니다. 먼저 심층 코어 단계까지 진행하십시오.';
      if (!state.emergencyOtpIssued) return `${warnPrefix}2F 다락방 서쪽 라디오 수신기에서 비상 복구 OTP를 먼저 발급받으십시오.`;
      if (!state.restoredEvidence?.film_reel) return `${warnPrefix}OTP는 확보됐습니다. 이제 2F 라디오에서 [원형 보안 필름 릴]을 복원한 뒤 1F PC [탈출 코드기]로 이동하십시오.`;
      return `${warnPrefix}1F 북쪽 듀얼 모니터 PC의 [탈출 코드기] 탭에 비상 OTP를 입력하고 3단계 검증을 통과하십시오.`;
    }

    if (q.includes('탈출 방법')) {
      if (!state.snifferDone) return `${warnPrefix}먼저 1F PC [탈출 코드기] 인증을 통과해야 합니다.`;
      const allEvRestored = Object.values(state.restoredEvidence || {}).every(Boolean);
      if (!allEvRestored) return `${warnPrefix}아직 복원하지 않은 핵심 증거가 남아 있습니다. 모든 증거를 복원한 뒤 탈출하십시오.`;
      if (!state.powerRestored) return `${warnPrefix}1F 남쪽 벽면 배전 차단기함의 4채널 스위치를 맞춰 전력을 복구하십시오.`;
      return `${warnPrefix}모든 조건이 충족됐습니다. 1F 남쪽 주 출입 보안문에 최종 패스워드를 입력하십시오.`;
    }
    
    if (q.includes('재윤') || q.includes('친구') || q.includes('왜') || q.includes('가둬')) {
      return state.pursuitActive
        ? `${warnPrefix}절친이라 해도 보안 규정은 예외가 없습니다. 외부 침입 경보 중이니 원망은 나중에 하시고, 지금은 비상 복구 코드부터 챙기시죠.`
        : '재윤 님이 부재중이라 저도 원칙대로 잠갔을 뿐입니다. 억울하시면 직접 단서를 찾아서 결백을 증명해 보시죠.';
    }

    if (q.includes('뭘 할 수') || q.includes('뭐 할 수') || q.includes('역할') || q.includes('누구') || q.includes('소개')) {
      return '저는 재윤 님의 보안 작업실을 지키는 AI [ZERO] 입니다. 정답을 떠먹여 드리진 못하지만, 방향 정도는 짚어드릴 수 있죠.';
    }
    if (!state.tabletUnlocked) {
      return '외부망이 차단된 워크스테이션은 시간 동기화가 생명입니다. 결제 흔적과 이 방의 시간이 어긋나 있는 이유부터 찾아보시죠.';
    }
    if (!state.uvBoardScanned) {
      return '눈에 보이는 것만이 전부는 아닙니다. 특수 파장의 광원을 만들어 어두운 잉크가 숨어 있는 보드를 비춰보시는 건 어떨까요?';
    }
    if (!state.atticUnlocked) {
      return '시선을 위로 돌려볼 차례입니다. 손이 닿지 않는 높은 곳으로 오를 수단을 먼저 확보해 보세요.';
    }
    if (!state.f2RelayAligned) {
      return '위층과 아래층의 설비가 서로 맞물려 있습니다. 흐릿한 수식을 선명하게 읽을 수 있는 도구와 설비 설계도를 함께 대조해 보세요.';
    }
    if (!state.f1SubBreakerSolved) {
      return '보이지 않던 심볼 순서와 1층의 배선 도표를 연결해야 원격 릴레이의 잠금을 풀 수 있습니다.';
    }
    if (!state.vaultUnlocked) {
      return '서재의 빈자리를 모두 채우고 광학 보안 키를 확보해야 닫혀 있던 비밀 공간이 열릴 겁니다.';
    }
    if (!state.b1Unlocked) {
      return '금고실 너머 더 깊은 공간으로 내려가려면, 배전함의 물리적 잠금과 바닥 해치의 볼트를 차례로 해제할 공구가 필요합니다.';
    }
    if (!state.deepCoreReassembled) {
      return '지하 제어실의 유압과 전력을 정상화한 뒤, 복호화한 접근 키로 심층 코어의 균형을 맞춰보시죠.';
    }
    if (!state.emergencyOtpIssued) {
      return '🚨 경고. 자동 파기 프로토콜이 가동되었습니다. 위층의 비상 통신 장비로 먼저 접근해 복구 코드를 확보하십시오.';
    }
    if (!state.restoredEvidence?.film_reel) {
      return '탈출 코드기의 시간 검증 단계를 통과하려면 손상된 아날로그 기록 매체를 먼저 복원해야 합니다.';
    }
    if (!state.snifferDone) {
      return '이제 동결된 1층 워크스테이션의 비상 세션을 복구하고 무결성 검증 채널을 통과할 차례입니다.';
    }
    return '핵심 물증의 손상 상태를 모두 복원하셨다면, 전력 복구 후 주 출입 보안문을 해제하십시오.';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function pushMessage(role, text) {
    const state = window.ZDState.state;
    const safeRole = role === 'user' ? 'user' : 'zero';
    state.zeroChatLog.push({ role: safeRole, text });
    renderChat();
    const panel = $('zeroChatPanel');
    if (safeRole === 'zero' && panel && panel.classList.contains('hidden')) {
      $('zeroUnreadDot')?.classList.remove('hidden');
    }
  }

  function renderChat() {
    const ZD = window.ZD;
    if (!ZD) return;
    const state = ZD.state;
    const msgBox = $('zeroChatMessages');
    const evBar = $('zeroEvidenceBar');
    const chipBox = $('zeroQuickChips');
    const panel = $('zeroChatPanel');
    const modeBadge = $('zeroModeBadge');
    const statusDot = $('zeroStatusDot');
    if (!msgBox) return;

    if (state.pursuitActive) {
      if (panel) panel.style.borderColor = '#ef4444';
      if (modeBadge) { modeBadge.textContent = 'ALERT // PURGE'; modeBadge.style.color = '#ef4444'; }
      if (statusDot) statusDot.style.background = '#ef4444';
    } else {
      if (panel) panel.style.borderColor = '';
      if (modeBadge) { modeBadge.textContent = 'ONLINE'; modeBadge.style.color = '#38bdf8'; }
      if (statusDot) statusDot.style.background = '';
    }

    const evCount = ZD.EVIDENCE_IDS.filter((id) => ZD.hasEverObtained(id)).length;
    if (evBar) {
      evBar.innerHTML = `<span>📁 발견한 의문의 단서: <b style="color:#4ade80">${evCount}/${ZD.EVIDENCE_IDS.length}</b></span><span>📍 ${ZD.SCENES_DATA.scenes[state.scene]?.badge || '1F'}</span>`;
    }

    msgBox.innerHTML = state.zeroChatLog.map((m) => {
      if (m.role === 'user') {
        return `<div class="zero-msg user">${escapeHtml(m.text)}</div>`;
      }

      const raw = String(m.text ?? '');
      const isCritical = raw.startsWith('중대 경고:') || raw.startsWith('🚨');
      const isWarn = !isCritical && (raw.startsWith('보안 알림:') || raw.startsWith('⚠️'));

      const cls = isCritical
        ? 'zero-msg zero zero-msg--critical'
        : isWarn
          ? 'zero-msg zero zero-msg--warn'
          : 'zero-msg zero';

      const cleaned = raw.replace(/^(중대 경고:|보안 알림:)\s*/, '');
      const head = isCritical
        ? '<span class="zero-msg-head">▲ 중대 경고</span>'
        : isWarn
          ? '<span class="zero-msg-head">△ 보안 알림</span>'
          : '';

      return `<div class="${cls}">${head}${escapeHtml(cleaned)}</div>`;
    }).join('');

    if (chipBox) {
      const chips = state.pursuitActive
        ? ['🚨 1F PC 동결 해제법', '🔧 단서 복원 위치', '🚪 탈출 방법']
        : ['📋 현재 목표 안내', '🕵️ 단서 타임라인 분석', '🔧 단서 복원 위치', '🤖 넌 누구야?'];
      chipBox.innerHTML = chips.map((label) => `<button type="button" class="zero-chip" data-q="${escapeHtml(label)}">${escapeHtml(label)}</button>`).join('');
      chipBox.querySelectorAll('.zero-chip').forEach((btn) => {
        btn.onclick = () => {
          window.ZDAudio.FX.click();
          const q = btn.dataset.q;
          const inp = $('zeroChatInput');
          const form = $('zeroChatForm');
          if (inp && form) {
            inp.value = q;
            form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          }
        };
      });
    }
  }

  function toggleChat(forceOpen) {
    const state = window.ZDState.state;
    const panel = $('zeroChatPanel');
    if (!panel) return;
    if (!state.zeroAwakened) {
      window.ZDUI.say('아직 AI ZERO 스피커가 활성화되지 않았다. 1F 북쪽 책상에서 충전기부터 연결해보자.');
      return;
    }
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !willOpen);
document.body.classList.toggle('zero-chat-open', willOpen);
if (window.parent && window.parent !== window) {
  window.parent.postMessage({ type: 'ZERO_CHAT_OPEN', open: willOpen }, '*');
}
  }

  async function ask(userText, state, context) {
  if (isAsking) return '이전 질문에 대한 응답을 처리 중입니다. 잠시만 기다려 주세요.';

  const quota = ensureDailyQuota(state);
  if (quota.count >= MAX_ZERO_QUESTIONS) {
    syncLockUI(state);
    return `오늘 질문 한도(${MAX_ZERO_QUESTIONS}회)를 모두 사용했습니다.`;
  }

  isAsking = true;
  syncLockUI(state);

  try {
    if (window.location.protocol === 'file:' || window.ZD?.FORCE_LOCAL_AI) {
      quota.count += 1;
      state.zeroAskCount = quota.count;
      window.ZDState?.saveProgress?.();
      return getLocalFallbackReply(userText);
    }

    const systemPrompt = buildSystemPrompt(state, context);
    const recentHistory = (state.zeroChatLog || [])
      .filter((m) => m && (m.role === 'user' || m.role === 'zero' || m.role === 'assistant'))
      .slice(-8)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: String(m.text ?? '')
      }));

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ systemPrompt, messages: recentHistory })
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 429 || data.limitReached) {
      quota.count = MAX_ZERO_QUESTIONS;
      state.zeroAskCount = MAX_ZERO_QUESTIONS;
      window.ZDState?.saveProgress?.();
      return data.reply || `오늘 질문 한도(${MAX_ZERO_QUESTIONS}회)를 모두 사용했습니다.`;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    if (typeof data.used === 'number') {
      quota.count = Math.max(0, Math.min(MAX_ZERO_QUESTIONS, data.used));
    } else {
      quota.count += 1;
    }
    state.zeroAskCount = quota.count;
    window.ZDState?.saveProgress?.();
    return (data.reply && data.reply.trim()) || getLocalFallbackReply(userText);
  } catch (err) {
    return getLocalFallbackReply(userText);
  } finally {
    isAsking = false;
    renderChat();
    syncLockUI(state);   // 답이 온 뒤 입력칸을 다시 풂
  }
}

  return { ask, pushMessage, renderChat, toggleChat, getLocalFallbackReply, isBusy: () => isAsking };
})();
