/* 1. 로그인 / 회원가입 / 설정 */

/* ==========================================================
   1. 로그인 / 회원가입 / 설정
   ========================================================== */
const users = () => JSON.parse(localStorage.getItem('esc_users') || '{}');
$('authTabs').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; SFX.click();
  document.querySelectorAll('#authTabs button').forEach((x) => x.classList.toggle('on', x === b));
  const t = b.dataset.tab;
  $('fLogin').classList.toggle('hidden', t !== 'login');
  $('fSignup').classList.toggle('hidden', t !== 'signup');
  $('pSettings').classList.toggle('hidden', t !== 'settings');
  $('authFoot').classList.toggle('hidden', t === 'settings');
  $('authErr').textContent = '';
  if (t === 'settings') renderSettings($('pSettings'));
});
const authErr = (m) => { $('authErr').textContent = m; SFX.error(); };
$('fLogin').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = $('lid').value.trim();
  if (!id || !$('lpw').value) return authErr('아이디와 비밀번호를 입력해 주세요.');
  const u = users()[id]; if (!u) return authErr('등록되지 않은 아이디예요. 회원가입을 먼저 해 주세요.');
  login(u.nick);
});
$('fSignup').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = $('sid').value.trim(), nick = $('snick').value.trim();
  if (!id || !nick || !$('spw').value) return authErr('모든 항목을 입력해 주세요.');
  if ($('spw').value !== $('spw2').value) return authErr('비밀번호가 서로 달라요.');
  const all = users(); if (all[id]) return authErr('이미 사용 중인 아이디예요.');
  all[id] = { nick }; localStorage.setItem('esc_users', JSON.stringify(all));
  login(nick);
});
$('guestBtn').addEventListener('click', () => login('게스트' + Math.floor(100 + Math.random() * 900)));

function renderSettings(box) {
  box.innerHTML = `
    <div class="set-row"><div>효과음<small>입장·탈출 연출 사운드</small></div>
      <label class="toggle"><input type="checkbox" id="sSound" ${settings.sound ? 'checked' : ''}><span></span></label></div>
    <div class="set-row"><div>효과음 볼륨</div><input type="range" id="sVol" min="0" max="1" step="0.05" value="${settings.sfx}"></div>
    <div class="set-row"><div>입장 / 탈출 연출<small>간단히: 스토리 영상 없이 짧은 연출만</small></div>
      <div class="seg2" id="sAnim"><button data-v="full" class="${settings.anim === 'full' ? 'on' : ''}">스토리 영상</button><button data-v="short" class="${settings.anim === 'short' ? 'on' : ''}">간단히</button></div></div>
    <div class="set-row"><div>화면 흔들림</div><label class="toggle"><input type="checkbox" id="sShake" ${settings.shake ? 'checked' : ''}><span></span></label></div>
    <div class="set-row"><div>언어</div><select id="sLang"><option value="ko">한국어</option><option value="en" disabled>English (예정)</option></select></div>
    <p class="note" style="margin-top:14px">설정은 이 브라우저에 자동 저장돼요</p>`;
  box.querySelector('#sSound').onchange = (e) => { settings.sound = e.target.checked; saveSettings(); audio(); SFX.click(); };
  box.querySelector('#sVol').oninput = (e) => { settings.sfx = +e.target.value; saveSettings(); audio(); };
  box.querySelector('#sVol').onchange = () => SFX.select();
  box.querySelector('#sShake').onchange = (e) => { settings.shake = e.target.checked; saveSettings(); };
  box.querySelectorAll('#sAnim button').forEach((b) => b.onclick = () => {
    settings.anim = b.dataset.v; saveSettings(); SFX.click();
    box.querySelectorAll('#sAnim button').forEach((x) => x.classList.toggle('on', x === b));
  });
}

function login(nick) {
  audio(); SFX.select();
  user = nick; $('nick').textContent = nick;
  renderCards(); show('scr-select');
}
$('logoutBtn').addEventListener('click', () => { SFX.click(); user = null; $('lpw').value = ''; show('scr-auth'); });
