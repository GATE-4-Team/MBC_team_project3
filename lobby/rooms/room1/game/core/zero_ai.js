/* =========================================================
   🎙️ AI ZERO 전용 대화 및 채팅 UI 모듈 (core/zero_ai.js)
   ========================================================= */
window.ZeroAI = (() => {
  const API_URL = '/ai/zero-chat';
  const $ = (id) => document.getElementById(id);

  function buildSystemPrompt(state, context) {
    const { sceneBadge, inventoryNames, noteTitles, maxAlertLevel, receiptTime } = context;
    const s = window.ZDState.getCurSeed();

    let currentObjective = '1F 사무실에서 단서를 모아 워크스테이션 PC에 로그인하라.';
    if (state.escapeReady) {
  currentObjective = '모든 핵심 증거와 탈출 준비가 끝났다. 1F 남쪽 출입문으로 이동해 탈출하라.';
} else if (state.b1CoreUnlocked) {
  currentObjective = 'B1 심층 코어에서 증거를 확보하고 탈출 시퀀스를 가동하라.';
} else if (state.f2Unlocked || state.f1SubBreakerSolved) {
  currentObjective = '2F 다락방과 B1 지하실로 이어지는 단서를 확보하고 보안 장치를 해제하라.';
} else if (state.northClockChecked) {
  currentObjective = '북쪽 벽시계의 오차 힌트를 이용해 1F 워크스테이션 PC에 로그인하라.';
} else if (state.tabletUnlocked && !state.uvBoardScanned) {
      currentObjective = '책상 상단 서랍의 건전지와 하단 파형 자물쇠 칸의 UV 손전등을 조합해 1F 북쪽 코르크 보드 비추기';
    } else if (state.uvBoardScanned && !state.atticUnlocked) {
      currentObjective = '1F 남쪽 책장 옆 사다리로 천장 해치에 4자리 번호를 입력해 2F 다락방 열기';
    } else if (state.atticUnlocked && !state.f2RelayAligned) {
      currentObjective = '2F 북쪽 수식 화이트보드(도수 안경)와 B1 설계도 메모의 목표 유량을 합산해 2F 동쪽 광학 동기화 모듈 맞추기';
    } else if (state.f2RelayAligned && !state.f1SubBreakerSolved) {
      currentObjective = '2F 서쪽 코르크 보드 UV 스캔 후 1F 남쪽 배선 설계도와 대조해 우측 투명 차단기함 1단계 원격 릴레이 해제하기';
    } else if (state.f1SubBreakerSolved && !state.vaultUnlocked) {
      currentObjective = '1F RGB 본체 보안 키를 얻고 5권의 책을 UV 순서대로 정렬해 1F 개인금고실 열기';
    } else if (state.vaultUnlocked && !state.b1Unlocked) {
      currentObjective = '다락방 스패너와 금고실 상단 배전함의 B1 마스터 키카드로 1F 금고실 바닥 해치를 열어 지하 서버실 내려가기';
    } else if (state.b1Unlocked && !state.deepCoreReassembled) {
      currentObjective = 'B1 후면 제어실 가동 후 정면 콘솔에 해독된 코어 USB를 꽂고 5×5 마방진 풀기';
    } else if (state.deepCoreReassembled && !state.emergencyOtpIssued) {
      currentObjective = state.tapeRestored
        ? '🚨 12분 파기 타이머 발동! 2F 다락방 서쪽 라디오 수신기에서 비상 복구 OTP 6자리 발급받기'
        : '🚨 12분 파기 타이머 발동! 먼저 2F 다락방 서쪽 라디오 수신기에서 기본 주파수를 복조한 뒤 비상 OTP 6자리 발급받기';
    } else if (state.emergencyOtpIssued && !state.restoredEvidence?.film_reel && !state.snifferDone) {
      currentObjective = '1F PC 탈출 코드기 2단계 통과를 위해 2F 다락방 서쪽 라디오 수신기에서 [원형 보안 필름 릴]을 먼저 복원하기';
    } else if (state.emergencyOtpIssued && !state.snifferDone) {
      currentObjective = '1F 북쪽 PC 탈출 코드기에 비상 OTP를 입력해 최종 패스코드 확보하기';
    } else if (state.snifferDone) {
      const unrestored = ['crumpled_alibi', 'patch_sheet', 'film_reel', 'zero_discard_order', 'kernel_patch_note']
        .filter((id) => !state.restoredEvidence?.[id]);
      if (unrestored.length > 0) {
        currentObjective = '5대 핵심 단서를 각 전용 복원 장비(1F PC, 2F 라디오, B1 메인 콘솔, B1 심층 코어 좌측 랙)에서 모두 복원하기';
      } else {
        currentObjective = '1F 남쪽 투명 차단기함 복구 후 현관 보안문에 최종 패스코드 입력해 탈출하기';
      }
    }

    const personaShift = state.pursuitActive
      ? `
[긴급 태도 반전 - 4막 자동 파기 모드]
- 현재 심층 코어 접근으로 시스템 자동 파기 카운트다운이 발동되어 당신의 보안 프로토콜이 경고 모드로 전환되었습니다.
- 평소보다 훨씬 냉철하고 긴박한 어조로 말하며, 시간을 지체하면 데이터와 함께 영구 봉쇄된다고 압박하세요.`
      : '';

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

    if (q.includes('뭘 할 수') || q.includes('뭐 할 수') || q.includes('역할') || q.includes('누구') || q.includes('소개')) {
      return '저는 거주자 김재윤 님의 개인 보안 작업실 전담 AI [ZERO] 입니다. 현재 보안 해제 흐름에 맞는 간접적인 방향 안내를 도와드릴 수 있습니다.';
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

    msgBox.innerHTML = state.zeroChatLog.map((m) => `
      <div class="zero-msg ${m.role === 'user' ? 'user' : 'zero'}">${escapeHtml(m.text)}</div>
    `).join('');
    msgBox.scrollTop = msgBox.scrollHeight;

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
      window.ZDUI.say('폰 배터리가 완전히 방전됐다… 먼저 1F 북쪽 책상 쪽에서 휴대폰 충전기부터 찾아보자.');
      return;
    }
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !willOpen);
    if (willOpen) {
      $('zeroUnreadDot')?.classList.add('hidden');
      renderChat();
      $('zeroChatInput')?.focus();
    }
  }

  async function ask(userText, state, context) {
    if (window.location.protocol === 'file:' || window.ZD?.FORCE_LOCAL_AI) {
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

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemPrompt, messages: recentHistory })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return (data.reply && data.reply.trim()) || getLocalFallbackReply(userText);
    } catch (err) {
      return getLocalFallbackReply(userText);
    }
  }

  return { ask, pushMessage, renderChat, toggleChat, getLocalFallbackReply };
})();
