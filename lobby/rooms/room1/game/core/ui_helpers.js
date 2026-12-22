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

  function openModal(title, html, onMount, hintText = '', clueKeys = []) {
  const backdrop = document.getElementById('modalBackdrop');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  const hintBox = document.getElementById('modalHintBox'); // HTML에 없으면 bodyEl 하단에 동적 생성

  if (!backdrop || !titleEl || !bodyEl) {
    console.warn('모달 DOM 요소(modalBackdrop/modalTitle/modalBody)를 찾을 수 없습니다.');
    return;
  }

  titleEl.textContent = title || '';

  // 힌트 & 관련 단서 HTML 추가
  let extraHtml = '';
  if (hintText) {
    extraHtml += `
      <div class="mt-3 pt-2 border-t border-white/10">
        <button type="button" id="btnToggleModalHint" class="text-xs px-2.5 py-1 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30 hover:bg-amber-500/30">
          💡 힌트 보기
        </button>
        <div id="modalHintText" class="hidden mt-2 text-xs text-amber-100/90 bg-black/40 p-2.5 rounded border border-amber-400/20">
          ${hintText}
        </div>
      </div>`;
  }
  if (Array.isArray(clueKeys) && clueKeys.length > 0) {
    extraHtml += `
      <div class="mt-2 flex flex-wrap gap-1.5 text-[11px] text-cyan-200/80">
        <span>관련 단서:</span>
        ${clueKeys.map(k => `<span class="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30">${k}</span>`).join('')}
      </div>`;
  }

  bodyEl.innerHTML = (html || '') + extraHtml;
  backdrop.classList.remove('hidden');
  backdrop.classList.add('flex');

  const btnHint = bodyEl.querySelector('#btnToggleModalHint');
  const hintTextEl = bodyEl.querySelector('#modalHintText');
  if (btnHint && hintTextEl) {
    btnHint.onclick = () => hintTextEl.classList.toggle('hidden');
  }

  if (typeof onMount === 'function') {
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

  function triggerVfx(type = 'alert') {
  const vp = document.getElementById('viewport');
  if (!vp) return;
  const cls = type === 'success' ? 'success-flash' : (type === 'shake' ? 'shake-effect' : 'alert-flash');
  vp.classList.remove('alert-flash', 'success-flash', 'shake-effect');
  void vp.offsetWidth; // 리플로우 강제 (연속 재생용)
  vp.classList.add(cls);
  if (type === 'alert') {
    vp.classList.add('shake-effect');
  }
}

  return { say, openModal, closeModal, showMissingClue, triggerShake, showPursuitBanner, triggerVfx };
})();
