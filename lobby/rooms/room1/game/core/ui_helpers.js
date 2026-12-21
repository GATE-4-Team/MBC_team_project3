/* =========================================================
   🖥️ 모달(관련 단서 토글), 타자기 대사, 화면 연출 모듈 (core/ui_helpers.js)
   ========================================================= */
window.ZDUI = (() => {
  const $ = (id) => document.getElementById(id);
  let typewriterTimer = null;

  function say(text, speaker = '나') {
    const spEl = $('speakerName');
    const lineEl = $('dialogueLine');
    if (spEl) spEl.textContent = speaker;
    if (!lineEl) return;

    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }

    const str = String(text || '');
    if (str.length <= 2) {
      lineEl.textContent = str;
      return;
    }

    let idx = 0;
    lineEl.textContent = '';
    typewriterTimer = setInterval(() => {
      idx += 2;
      lineEl.textContent = str.slice(0, idx);
      if (idx >= str.length) {
        clearInterval(typewriterTimer);
        typewriterTimer = null;
      }
    }, 16);
  }

  function openModal(title, html, onMount) {
  const modal = document.getElementById('modal');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  if (!modal || !titleEl || !bodyEl) return;

  titleEl.textContent = title;
  bodyEl.innerHTML = html;
  modal.classList.remove('hidden');

  // 버튼 배열이 넘어온 경우
  if (Array.isArray(onMount)) {
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'modal-actions';
    actionsDiv.style.marginTop = '14px';
    actionsDiv.style.display = 'flex';
    actionsDiv.style.gap = '8px';
    actionsDiv.style.justifyContent = 'flex-end';
    onMount.forEach(btnInfo => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = btnInfo.primary ? 'btn primary' : 'btn';
      btn.textContent = btnInfo.label;
      btn.addEventListener('click', () => {
        if (typeof btnInfo.onClick === 'function') btnInfo.onClick();
      });
      actionsDiv.appendChild(btn);
    });
    bodyEl.appendChild(actionsDiv);
  } else if (typeof onMount === 'function') {
    onMount(bodyEl);
  }
}

  function closeModal() {
    $('modalBackdrop').classList.add('hidden');
    document.getElementById('modalMetaContainer')?.remove();
  }

  function showMissingClue(msgEl) {
    const msg = window.ZD ? window.ZD.LOCKED_CLUE_MSG : '아직 관련 단서를 찾지 못한 것 같아… 집 안을 더 조사해 보자.';
    window.ZDAudio.playTone(220, 'sine', 0.14, 0.08);
    if (msgEl) {
      msgEl.innerHTML = `<div class="err-msg">🔒 ${msg}</div>`;
    }
    say(msg);
  }

  function triggerShake(isRedAlert = false) {
    const vp = $('viewport');
    if (!vp) return;
    vp.classList.remove('shake-effect', 'glitch-flash');
    void vp.offsetWidth;
    vp.classList.add('shake-effect');
    if (isRedAlert) vp.classList.add('glitch-flash');
    setTimeout(() => vp.classList.remove('shake-effect', 'glitch-flash'), 450);
  }

  function showPursuitBanner() {
    const old = document.getElementById('pursuitAlertBanner');
    if (old) old.remove();
    const banner = document.createElement('div');
    banner.id = 'pursuitAlertBanner';
    banner.className = 'pursuit-alert-banner';
    banner.innerHTML = `
      <div class="pa-title">🚨 SECURITY ALERT // AUTO-PURGE PROTOCOL</div>
      <div class="pa-desc">비인가 코어 접근 감지! 관할 수사기관 위치 경보 자동 발신 및 12분 후 데이터 파기 카운트다운 시작! 2F 라디오 수신기에서 비상 OTP를 확보하세요!</div>
    `;
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 3800);
  }

  return { say, openModal, closeModal, showMissingClue, triggerShake, showPursuitBanner };
})();
