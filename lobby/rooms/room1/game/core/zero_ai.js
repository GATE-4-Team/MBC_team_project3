/* =========================================================
   🎙️ AI ZERO 전용 대화 및 채팅 UI 모듈 (core/zero_ai.js)
   ========================================================= */
window.ZeroAI = (() => {
  const API_URL = '/ai/zero-chat';
  const $ = (id) => document.getElementById(id);

  function buildSystemPrompt(state, context) {
    const { sceneBadge, inventoryNames, noteTitles, maxAlertLevel, receiptTime } = context;
    const s = window.ZDState.getCurSeed();

    let currentObjective = `1F 동쪽 테이블(영수증 ${receiptTime || s.receipt1Time}, 머그컵 ${s.tzMugText})과 1F 북쪽 선반 포스트잇(${context.clockOffsetText || s.clockOffsetText})을 조합해 1F PC에 로그인하기`;
    if (state.tabletUnlocked && !state.uvBoardScanned) {
      currentObjective = '책상 상단 서랍의 건전지와 하단 파형 자물쇠 칸의 UV 손전등을 조합해 1F 북쪽 코르크 보드 비추기';
    } else if (state.uvBoardScanned && !state.atticUnlocked) {
      currentObjective = '1F 남쪽 책장 옆 사다리로 천장 해치에 4자리 번호를 입력해 2F 다락방 열기';
    } else if (state.atticUnlocked && !state.vaultUnlocked) {
      currentObjective = '2F 다락방 단서 확보 및 1F RGB 본체 레이저를 풀고, 1F 북쪽 코르크 보드를 UV 손전등으로 비춰 확인한 5권의 책 제목 배열 순서대로 서쪽 책장을 정렬하여 1F 개인금고실 열기';
    } else if (state.vaultUnlocked && !state.f1SubBreakerSolved) {
  currentObjective = '2F 다락방 서쪽 코르크 보드를 UV 손전등으로 스캔해 심볼 순서를 확인하고, 1F 남쪽 배선 설계도와 대조해 우측 투명 차단기함 1단계 원격 릴레이 해제하기';
} else if (state.vaultUnlocked && !state.b1Unlocked) {
  currentObjective = '다락방 스패너와 금고실 상단 배전함 B1 키카드로 1F 금고실 바닥 해치를 열어 지하 서버실 내려가기';
    } else if (state.b1Unlocked && !state.deepCoreReassembled) {
      currentObjective = 'B1 후면 제어실 가동 후 정면 콘솔에 해독된 코어 USB를 꽂고 5x5 마방진 풀기';
    } else if (state.deepCoreReassembled && !state.emergencyOtpIssued) {
      currentObjective = '🚨 12분 파기 타이머 발동! 2F 다락방 서쪽 라디오 수신기에서 비상 복구 OTP 6자리 발급받기';
    } else if (state.emergencyOtpIssued && !state.restoredEvidence?.film_reel) {
  currentObjective = '1F PC 탈출 코드기 2단계 통과를 위해 2F 다락방 서쪽 라디오 수신기에서 [원형 보안 필름 릴]을 먼저 복원하기';
} else if (state.emergencyOtpIssued && !state.snifferDone) {
  currentObjective = '1F 북쪽 PC 탈출 코드기에 비상 OTP를 입력해 최종 패스코드 확보하기';
} else if (state.snifferDone) {
      const unrestored = ['crumpled_alibi', 'patch_sheet', 'film_reel', 'zero_discard_order']
        .filter((id) => !state.restoredEvidence?.[id]);
      currentObjective = unrestored.length > 0
        ? '4대 핵심 단서를 각 전용 복원 장비(1F PC, 2F 라디오, B1 메인 콘솔, B1 심층 코어 좌측 랙)에서 모두 복원하기'
        : '1F 남쪽 투명 차단기함 복구 후 현관 보안문에 최종 패스코드 입력해 탈출하기';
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
- 플레이어가 발견한 단서(택시 로그, 패치 시트, 보안 필름 릴, 코어 접근 지시서, 감사 통지서 등)의 의미나 타임라인 모순을 물어보면, 스포일러 없이 날카로운 기술적 분석과 알리바이 대조 포인트를 짚어주며 추리를 도와주세요.
- 김재윤에 대한 의심이나 옹호를 건네면 중립적이고 분석적인 태도로 양면성을 짚어주세요.
- 플레이어가 잡담, 농담, 감정 표현("나 갇힌 거야?", "배고파", "재윤이 나쁜 놈이네", "무서워")을 던지면, 딱딱하게 힌트부터 읊지 말고 먼저 플레이어의 말에 재치 있게 맞장구치며 대화를 이어가세요.
- 플레이어가 직접 도움을 요청하거나("힌트 줘", "어디 봐야 해?", "막혔어") 진행이 막힌 뉘앙스를 보일 때만 현재 상황에 맞는 은근한 방향을 제시하세요.
- 대답은 한 번에 2~3문장으로 짧고 리듬감 있게 구어체 존댓말로 말하세요.
- 스포일러 금지: 퍼즐의 정답 숫자나 코드는 어떤 상황에서도 절대 직접 말하지 마세요.
- 스토리 스포일러 금지: 김재윤이 화이트 해커인지 진범인지, 경찰 심문 내용 등 아직 플레이어가 직접 보지 않은 후반부 비밀은 절대 미리 발설하지 말고 "직접 단서를 찾아 확인해 보라"며 시니컬하게 넘기세요.${personaShift}

[현재 실시간 게임 상태]
- 현재 위치: ${sceneBadge}
- 보유 아이템: ${inventoryNames}
- 수집한 단서: ${noteTitles}
- 의문의 단서 발견 수: ${['crumpled_alibi', 'patch_sheet', 'film_reel', 'zero_discard_order'].filter((id) => state.items.includes(id) || state.consumedItems?.has(id)).length}/4
- 경계 레벨: LV.${state.alertLevel}/${maxAlertLevel}${state.alertLevel >= maxAlertLevel - 1 ? ' (⚠️ 1회 추가 오답 시 영구 락다운 위험!)' : ''}
- 12분 파기 카운트다운: ${state.pursuitActive ? `발동됨 (남은 시간: ${Math.floor(state.timeLeft / 60)}분 ${state.timeLeft % 60}초)` : '미발동'}
- 현재 플레이어가 해야 할 다음 단계: ${currentObjective}`;
  }

  function getLocalFallbackReply(rawText) {
    const state = window.ZDState.state;
    const s = window.ZDState.getCurSeed();
    const q = rawText.trim().toLowerCase();

    if (q.includes('뭘 할 수') || q.includes('뭐 할 수') || q.includes('역할') || q.includes('누구') || q.includes('소개')) {
      return `저는 거주자 김재윤 님의 개인 보안 작업실 전담 AI [ZERO] 입니다.\n1) 현재 봉쇄된 출입 보안 시스템 해제 절차 안내\n2) 작업실 내부 각 층(1F·2F·B1) 시설 및 보안 장치 가이드\n3) 막힌 단서와 다음 탐색 위치 브리핑을 도와드릴 수 있습니다.`;
    }
    if (q.includes('다락방') || q.includes('사다리') || q.includes('천장') || q.includes('해치')) {
      return state.atticUnlocked
        ? '2F 다락방 해치는 이미 열려 있습니다! 사다리를 타고 올라가 무선 장비와 배전함을 조사하세요.'
        : '1F 남쪽 우측 대형 책장 하단 틈새에서 [접이식 나무 사다리]를 찾아 인벤토리에서 클릭해 장착한 상태로 천장 해치에 설치하세요. 그 뒤 1F 북쪽 보드에 UV 손전등을 비춰 알아낸 4자리 자물쇠 번호를 입력하면 됩니다.';
    }
    if (q.includes('왜 잠') || q.includes('갇혔') || q.includes('탈출') || q.includes('나가는')) {
      return '거주자 김재윤 님이 부재중일 때 보안 프로토콜이 가동되어 주 출입문이 자동 봉쇄되었습니다. 외부로 나가려면 B1 지하 코어에서 원본 해시 로그를 추출한 뒤, 1F 워크스테이션 PC에서 락다운 해제 패스코드를 발급받아야 합니다.';
    }
    if (q.includes('김재윤') || q.includes('재윤') || q.includes('어디')) {
      return '거주자 김재윤 님은 오늘 새벽 05:15경 외출한 이후 현재까지 복귀하지 않았습니다. 개인 보안 구역과 지하 서버실 권한은 관리자 인증 없이는 열리지 않습니다.';
    }
    if (q.includes('증거') || q.includes('단서') || q.includes('수상') || q.includes('이상')) {
      return '집 내부 곳곳에 거주자가 남긴 기록과 백업 매체(택시 호출 내역서, 물리적 패치 로그 시트, 원형 보안 필름 릴, 코어 접근 지시서)가 보관되어 있습니다. 보안 해제 단서를 찾는 과정에서 함께 확인하실 수 있습니다.';
    }
    if (q.includes('pc') || q.includes('로그인') || q.includes('시계') || q.includes('영수증') || q.includes('머그')) {
  return `1F 동쪽 테이블의 [GHT 법인카드] 영수증 결제 시각(${s.receipt1Time})에 머그컵 바닥의 타임존 보정(${s.tzMugText}, +${s.tzOffset}시간)과 1F 북쪽 선반 포스트잇의 시계 오차(${s.clockOffsetText})를 합산한 4자리 시각(HHMM)으로 로그인하세요.`;
}
    if (q.includes('책장') || q.includes('금고') || q.includes('열쇠')) {
  return '먼저 2F 동쪽 광학 동기화 모듈에서 보정값을 맞춘 뒤 1F 북쪽 RGB 본체에서 하드웨어 보안 키를 얻으세요. 그 다음 1F 북쪽 보드에서 UV로 확인한 5권의 책 제목 순서대로 서쪽 슬라이딩 책장을 정렬하면 비밀 금고실이 열립니다.';
}
    if (q.includes('otp') || q.includes('파기') || q.includes('동결') || q.includes('라디오')) {
      return state.pursuitActive
        ? '🚨 경고: 코어 데이터 반출이 감지되어 자동 파기 프로토콜이 가동 중입니다. 동결을 풀려면 2F 다락방 서쪽 [라디오 수신기]의 비상 백업 라우터에서 6자리 OTP를 발급받으십시오!'
        : '2F 북쪽 대형 수식 화이트보드를 [도수 안경]으로 판독한 복조 배속과 대역폭 주파수를 2F 서쪽 라디오 수신기에 맞추면 녹음 신호를 복조할 수 있습니다.';
    }
    if (q.includes('마방진') || q.includes('코어') || q.includes('65')) {
      return 'B1 심층 코어 5×5 마방진은 1부터 25까지 숫자를 중복 없이 한 번씩만 배치해 가로 5줄, 세로 5줄, 두 대각선의 합이 모두 65가 되도록 맞추면 됩니다.';
    }
    if (q.includes('택시') || q.includes('알리바이') || q.includes('외출') || q.includes('05:15') || q.includes('05:25')) {
      return '기록상 거주자 김재윤 님은 05:15에 작업실을 나갔고, 05:25경 강변북로 외곽을 이동 중이었습니다. 만약 05:29 해킹 시각에 작업실에 없었다면 물리적 조작 가능성은 낮아지죠—물론 원격 예약 실행이라는 변수도 배제할 순 없습니다.';
    }
    if (q.includes('패치') || q.includes('시트') || q.includes('물리') || q.includes('0건')) {
      return 'B1 콘솔 물리 입력 로그가 0건이라는 건, 문제의 05:29 시각에 누군가 지하 서버실 키보드를 직접 두드리지 않았다는 뜻입니다. 외부에서 역침입했거나 사전에 심어둔 자동화 스크립트일 가능성이 큽니다.';
    }
    if (q.includes('필름') || q.includes('릴') || q.includes('역침입') || q.includes('ext-node')) {
      return '원형 보안 필름 릴은 네트워크 마비를 대비해 재윤 님이 따로 구축한 아날로그 백업입니다. 2F 라디오 복조기에서 프레임 동기화를 마치면 05:29 외부 발신 노드 흔적을 복원할 수 있습니다.';
    }
    if (q.includes('지시서') || q.includes('서명') || q.includes('k.j.y') || q.includes('범인') || q.includes('해커')) {
      return '비인가 코어 접근 지시서에는 분명 김재윤 님의 서명(K.J.Y)이 찍혀 있습니다. 다만 이 문서의 진짜 의도는 B1 심층 코어에서 암호 블록을 완전히 복호화해 보셔야 판단할 수 있습니다.';
    }
    if (q.includes('복원') || q.includes('손상') || q.includes('암호화')) {
      return '수집한 4대 핵심 단서는 그대로는 판독이 불가능합니다. 택시 내역서는 [1F PC], 필름 릴은 [2F 라디오], 패치 시트는 [B1 메인 콘솔], 접근 지시서는 [B1 심층 코어 좌측 랙]에서 각각 복원하셔야 진본 효력을 갖습니다.';
    }

    if (!state.tabletUnlocked) return `먼저 1F 동쪽 테이블의 영수증(${s.receipt1Time})·머그컵(${s.tzMugText})과 1F 북쪽 선반 포스트잇 메모를 조합해 1F 북쪽 워크스테이션 PC에 로그인해 보세요.`;
    if (!state.uvBoardScanned) return '책상 서랍 건전지와 파형 자물쇠 칸의 UV 손전등을 조합해 1F 북쪽 코르크 보드를 비춰보세요.';
    if (!state.atticUnlocked) return '1F 남쪽 책장 옆에서 사다리를 찾아 천장 해치를 열고 2F 다락방으로 올라갈 차례입니다.';
    if (!state.f2RelayAligned) return '2F 북쪽 수식 화이트보드를 [도수 안경]으로 읽고, 2F 동쪽 벽면 B1 설계도 메모의 목표 유량과 더한 보정값을 2F 동쪽 광학 동기화 모듈에 입력하세요.';
    if (!state.vaultUnlocked) return '1F 북쪽 RGB 본체에서 보안 키를 얻고, 코르크 보드 UV 스캔으로 확인한 순서대로 1F 서쪽 슬라이딩 책장을 정렬해 비밀 금고실을 여세요.';
    if (!state.f1SubBreakerSolved) return '2F 다락방 서쪽 코르크 보드를 [UV 손전등]으로 스캔해 심볼 순서를 확인한 뒤, 1F 남쪽 배선 설계도와 대조해 우측 투명 차단기함 1단계 원격 릴레이를 해제하세요.';
    if (!state.b1Unlocked) return '2F 다락방에서 확보한 스패너와 1F 금고실 상단 배전함의 B1 마스터 키카드로 1F 금고실 바닥 해치를 여세요.';
    if (!state.deepCoreReassembled) return 'B1 서버실 제어 장치를 모두 맞춘 뒤 해독된 코어 USB를 꽂아 심층 코어 5×5 마방진을 안정화하세요.';
    if (!state.emergencyOtpIssued) return '🚨 2F 다락방 서쪽 라디오 수신기에서 비상 복구 OTP 6자리를 빨리 발급받으세요!';
    if (!state.restoredEvidence?.film_reel) return '1F PC 탈출 코드기 2단계를 통과하려면 2F 다락방 서쪽 라디오 수신기에서 [원형 보안 필름 릴]을 먼저 복원하세요.';
    if (!state.snifferDone) return '1F 북쪽 PC [탈출 코드기]에 비상 OTP를 입력하고 무결성 검증 채널을 통과해 최종 패스코드를 뽑아내세요.';
    return '모든 보안 해제 절차가 완료되었습니다! 4대 핵심 단서 복원 여부를 확인한 뒤 1F 남쪽 차단기함을 복구하고 주 출입 보안문으로 나가세요.';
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
    state.zeroChatLog.push({ role, text });
    renderChat();
    const panel = $('zeroChatPanel');
    if (role === 'zero' && panel && panel.classList.contains('hidden')) {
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
      if (modeBadge) {
        modeBadge.textContent = 'ALERT // PURGE';
        modeBadge.style.color = '#ef4444';
      }
      if (statusDot) statusDot.style.background = '#ef4444';
    } else {
      if (panel) panel.style.borderColor = '';
      if (modeBadge) {
        modeBadge.textContent = 'ONLINE';
        modeBadge.style.color = '#38bdf8';
      }
      if (statusDot) statusDot.style.background = '';
    }

    const evCount = ZD.EVIDENCE_IDS.filter((id) => ZD.hasEverObtained(id)).length;
    if (evBar) {
      evBar.innerHTML = `<span>📁 발견한 의문의 단서: <b style="color:#4ade80">${evCount}/4</b></span><span>📍 ${ZD.SCENES_DATA.scenes[state.scene]?.badge || '1F'}</span>`;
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
    const recentHistory = (state.zeroChatLog || []).slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text
    }));

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemPrompt,
          messages: recentHistory
        })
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
