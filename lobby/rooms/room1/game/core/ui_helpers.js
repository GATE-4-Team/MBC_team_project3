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

  function openModal(title, html, onMount, helpText = '', relatedNoteKeys = []) {
    const ZD = window.ZD;
    const FX = window.ZDAudio.FX;
    const titleEl = $('modalTitle');
    const bodyEl = $('modalBody');
    const notes = ZD ? ZD.state.notes : [];
    const matchedNotes = notes.filter((n) => relatedNoteKeys.includes(n.key) && !window.ZDState?.isNoteUsed?.(n.key));

    // 기존에 생성된 상단 단서/도움말 컨테이너 제거
    const oldMeta = document.getElementById('modalMetaContainer');
    if (oldMeta) oldMeta.remove();

    titleEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%">
        <span>${title}</span>
        <div style="display:flex;gap:6px;flex-shrink:0">
          ${matchedNotes.length ? `<button type="button" id="modalClueToggleBtn" class="btn-ghost" style="padding:3px 10px;font-size:12px;border-radius:999px;border-color:#fbbf24;color:#fbbf24" title="확보한 단서 보기">📌 단서</button>` : ''}
          ${helpText ? `<button type="button" id="modalHelpToggleBtn" class="btn-ghost" style="padding:3px 10px;font-size:12px;border-radius:999px;border-color:#38bdf8;color:#38bdf8" title="퍼즐 규칙 보기">?</button>` : ''}
        </div>
      </div>
    `;

    // modalBody 바깥(바로 위)에 독립 컨테이너로 삽입하여 render(body)가 덮어쓰지 못하게 함
    if (matchedNotes.length || helpText) {
      const metaDiv = document.createElement('div');
      metaDiv.id = 'modalMetaContainer';
      metaDiv.style.cssText = 'padding: 10px 20px 0; max-width: 680px; margin: 0 auto; width: 100%; box-sizing: border-box;';
      metaDiv.innerHTML = `
        ${matchedNotes.length ? `
          <div id="modalClueBox" class="hidden" style="background:rgba(251,191,36,0.12);border:1px solid #fbbf24;border-radius:8px;padding:10px 14px;margin-bottom:8px;font-size:12.5px;color:#fef3c7;line-height:1.55;word-break:keep-all">
            ${matchedNotes.map((n) => `<div>• <b>${n.title}:</b> ${n.detail}</div>`).join('')}
          </div>
        ` : ''}
        ${helpText ? `
          <div id="modalHelpBox" class="hidden" style="background:rgba(56,189,248,0.12);border:1px solid #38bdf8;border-radius:8px;padding:10px 14px;margin-bottom:8px;font-size:12.5px;color:#e0f2fe;line-height:1.5;word-break:keep-all">
            💡 ${helpText}
          </div>
        ` : ''}
      `;
      bodyEl.parentNode.insertBefore(metaDiv, bodyEl);

      const clueBtn = titleEl.querySelector('#modalClueToggleBtn');
      const clueBox = metaDiv.querySelector('#modalClueBox');
      if (clueBtn && clueBox) {
        clueBtn.onclick = (e) => {
          e.stopPropagation();
          FX.click();
          clueBox.classList.toggle('hidden');
        };
      }

      const helpBtn = titleEl.querySelector('#modalHelpToggleBtn');
      const helpBox = metaDiv.querySelector('#modalHelpBox');
      if (helpBtn && helpBox) {
        helpBtn.onclick = (e) => {
          e.stopPropagation();
          FX.click();
          helpBox.classList.toggle('hidden');
        };
      }
    }

    bodyEl.innerHTML = html;
    $('modalBackdrop').classList.remove('hidden');

    if (onMount) onMount(bodyEl);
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
