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

  function openModal(title, html, onMount, guideOrClues = '', maybeClues = []) {
  let guideText = '';
  let clueKeys = [];
  if (Array.isArray(guideOrClues)) {
    clueKeys = guideOrClues;
  } else {
    guideText = guideOrClues || '';
    clueKeys = Array.isArray(maybeClues) ? maybeClues : [];
  }
    const backdrop = document.getElementById('modalBackdrop');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  const closeBtn = document.getElementById('modalClose');
  const headEl = titleEl?.parentElement;

  const safeTitle = String(title || '');
  const isFinalLockedModal = /EPILOGUE|ENDING|최종 수사|BAD ENDING|경찰서 심문/i.test(safeTitle);
  if (closeBtn) {
    closeBtn.classList.toggle('hidden', isFinalLockedModal);
    closeBtn.style.display = isFinalLockedModal ? 'none' : '';
  }
  if (backdrop) {
    backdrop.dataset.lockClose = isFinalLockedModal ? '1' : '0';
  }

    if (!backdrop || !titleEl || !bodyEl) {
      console.warn('모달 DOM 요소(modalBackdrop/modalTitle/modalBody)를 찾을 수 없습니다.');
      return;
    }

    titleEl.textContent = title || '';

    // 이전에 삽입된 헤더 버튼 & 펼쳐지는 박스 정리
    document.getElementById('modalHeaderActions')?.remove();
    document.getElementById('modalMetaContainer')?.remove();

    const hasClues = Array.isArray(clueKeys) && clueKeys.length > 0;

    if (hasClues) {
      // 제목과 같은 줄 오른쪽 끝(X 버튼 앞)에 들어갈 버튼 묶음
      const bar = document.createElement('div');
      bar.id = 'modalHeaderActions';
      bar.style.cssText = 'display:flex;align-items:center;gap:6px;margin-left:auto;margin-right:6px;';

      // 버튼 클릭 시 헤더 아래에 펼쳐질 단서 내용 컨테이너
      const meta = document.createElement('div');
      meta.id = 'modalMetaContainer';
      meta.style.cssText = 'padding:10px 16px 0;display:flex;flex-direction:column;gap:8px;';

      const clueBtn = document.createElement('button');
      clueBtn.type = 'button';
      clueBtn.className = 'btn-ghost';
      clueBtn.style.cssText = 'padding:4px 10px;font-size:12px;border-color:#0284c7;color:#7dd3fc;';
      clueBtn.textContent = `📎 관련 단서 보기 (${clueKeys.length})`;

      const clueBox = document.createElement('div');
      clueBox.className = 'hidden';
      clueBox.style.cssText = 'background:#020617;border:1px solid #0284c7;border-radius:6px;padding:8px 10px;font-size:12px;color:#e0f2fe;line-height:1.5;';

      const notes = window.ZD?.state?.notes || [];
      clueBox.innerHTML = clueKeys.map((k) => {
        const found = notes.find((n) => n.key === k);
        return found
          ? `<div style="margin-bottom:4px">• <b>${found.title}</b>: ${found.detail || found.text || ''}</div>`
          : `<div style="margin-bottom:4px;color:#94a3b8">• 아직 확보하지 않은 단서입니다.</div>`;
      }).join('');

      clueBtn.onclick = () => clueBox.classList.toggle('hidden');
      bar.appendChild(clueBtn);
      meta.appendChild(clueBox);

      // 버튼은 모달 헤더 안(X 버튼 바로 앞)에 삽입
      if (closeBtn && headEl) {
        headEl.insertBefore(bar, closeBtn);
      } else if (headEl) {
        headEl.appendChild(bar);
      }

      // 펼쳐지는 박스는 본문 바로 위에 삽입 (onMount가 bodyEl을 덮어써도 유지됨)
      bodyEl.before(meta);
    }

    bodyEl.innerHTML = html || '';
    backdrop.classList.remove('hidden');
    backdrop.classList.add('flex');
    document.body.classList.add('modal-open');

    if (typeof onMount === 'function') {
      onMount(bodyEl);
    }
  }

  function closeModal() {
    const backdrop = $('modalBackdrop');
    backdrop?.classList.add('hidden');
    backdrop?.classList.remove('flex');
    document.body.classList.remove('modal-open'); // ← 이 줄 추가
    document.getElementById('modalHeaderActions')?.remove();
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
      <div class="pa-desc">비인가 코어 접근 감지! 12분 후 데이터 파기가 자동 집행됩니다. (※ 법적 감사 예외 조항에 따라 단서 복원 모듈은 유지됨) 2F 라디오 수신기에서 비상 OTP를 확보하세요!</div>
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
