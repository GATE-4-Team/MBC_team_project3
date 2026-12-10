/* 1. 로그인 / 회원가입 / 설정 */

/* ==========================================================
   1. 로그인 / 회원가입 / 설정 (MySQL 서버 인증 연동)
   ========================================================== */
let authUser = null;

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
const authErr = (m) => { const el = $('authErr'); el.textContent = m; el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); SFX.error(); };

async function authPost(url, payload, btn) {
  $('authErr').textContent = '';
  if (btn) btn.disabled = true;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { authErr(data.error || '요청을 처리하지 못했어요.'); return null; }
    return data;
  } catch {
    authErr('서버에 연결할 수 없어요. node server.js 가 실행 중인지 확인해 주세요.');
    return null;
  } finally {
    if (btn) btn.disabled = false;
  }
}

$('fLogin').addEventListener('submit', async (e) => {
  e.preventDefault();
  const userid = $('lid').value.trim();
  const password = $('lpw').value;
  if (!userid || !password) return authErr('아이디와 비밀번호를 입력해 주세요.');
  const btn = e.target.querySelector('button[type="submit"]');
  const data = await authPost('/api/auth/login', { userid, password }, btn);
  if (!data) return;
  $('lpw').value = '';
  login(data.user.nickname, data.user);
});

const USERID_RE = /^[a-zA-Z0-9]{6,50}$/;
const PASSWORD_RE = /^[a-zA-Z0-9]{10,100}$/;
const NAME_RE = /^[가-힣a-zA-Z0-9 ]{1,50}$/;
const NICK_RE = /^[가-힣a-zA-Z0-9]{1,30}$/;
const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

$('fSignup').addEventListener('submit', async (e) => {
  e.preventDefault();
  const userid = $('sid').value.trim();
  const name = $('sname').value.trim();
  const email = $('semail').value.trim();
  const nickname = $('snick').value.trim();
  const password = $('spw').value;
  const password2 = $('spw2').value;
  if (!userid || !name || !email || !nickname || !password || !password2) return authErr('모든 항목을 입력해 주세요.');
  if (!USERID_RE.test(userid)) return authErr('아이디는 영문과 숫자만 사용하여 6~50자로 입력해 주세요.');
  if (!NAME_RE.test(name)) return authErr('이름은 한글, 영문, 숫자만 입력해 주세요.');
  if (!EMAIL_RE.test(email)) return authErr('올바른 이메일 형식(영문·숫자)으로 입력해 주세요.');
  if (!NICK_RE.test(nickname)) return authErr('닉네임은 한글, 영문, 숫자만 사용하여 1~30자로 입력해 주세요.');
  if (!PASSWORD_RE.test(password)) return authErr('비밀번호는 영문과 숫자만 사용하여 10자 이상 입력해 주세요.');
  if (password !== password2) return authErr('비밀번호와 비밀번호 확인이 서로 달라요.');
  const btn = e.target.querySelector('button[type="submit"]');
  const data = await authPost('/api/auth/signup', { userid, name, email, nickname, password, password2 }, btn);
  if (!data) return;
  $('spw').value = ''; $('spw2').value = '';
  login(data.user.nickname, data.user);
});

// 같은 탭에선 같은 게스트 이름 → 다른 페이지에 갔다 와도 하던 판을 이어 감 (game.js savedRun)
$('guestBtn').addEventListener('click', () => {
  const nick = sessionStorage.getItem('esc_guest') || '게스트' + Math.floor(100 + Math.random() * 900);
  try { sessionStorage.setItem('esc_guest', nick); } catch {}
  login(nick, null);
});

function renderSettings(box) {
  box.innerHTML = `
    <div class="set-row"><div>효과음<small>입장·탈출 연출 사운드</small></div>
      <label class="toggle"><input type="checkbox" id="sSound" ${settings.sound ? 'checked' : ''}><span></span></label></div>
    <div class="set-row"><div>효과음 볼륨</div><input type="range" id="sVol" min="0" max="1" step="0.05" value="${settings.sfx}"></div>
    <div class="set-row"><div>배경음 볼륨<small>로비 음악 (효과음과 따로)</small></div><input type="range" id="sBgm" min="0" max="1" step="0.05" value="${settings.bgm}"></div>
    <div class="set-row"><div>입장 / 탈출 연출<small>간단히: 스토리 영상 없이 짧은 연출만</small></div>
      <div class="seg2" id="sAnim"><button data-v="full" class="${settings.anim === 'full' ? 'on' : ''}">스토리 영상</button><button data-v="short" class="${settings.anim === 'short' ? 'on' : ''}">간단히</button></div></div>
    <div class="set-row"><div>화면 흔들림</div><label class="toggle"><input type="checkbox" id="sShake" ${settings.shake ? 'checked' : ''}><span></span></label></div>
    <div class="set-row"><div>언어</div><select id="sLang"><option value="ko">한국어</option><option value="en" disabled>English (예정)</option></select></div>
    <p class="note" style="margin-top:14px">설정은 이 브라우저에 자동 저장돼요</p>`;
  box.querySelector('#sSound').onchange = (e) => { settings.sound = e.target.checked; saveSettings(); audio(); SFX.click(); };
  box.querySelector('#sVol').oninput = (e) => { settings.sfx = +e.target.value; saveSettings(); audio(); };
  box.querySelector('#sVol').onchange = () => SFX.select();
  box.querySelector('#sBgm').oninput = (e) => { settings.bgm = +e.target.value; saveSettings(); };   // 로비 배경음(bgm.js)이 input 이벤트로 바로 따라감
  box.querySelector('#sShake').onchange = (e) => { settings.shake = e.target.checked; saveSettings(); };
  box.querySelectorAll('#sAnim button').forEach((b) => b.onclick = () => {
    settings.anim = b.dataset.v; saveSettings(); SFX.click();
    box.querySelectorAll('#sAnim button').forEach((x) => x.classList.toggle('on', x === b));
  });
}

function login(nick, account = null, silent = false) {
  if (!silent) { audio(); SFX.select(); }
  authUser = account;
  user = nick; $('nick').textContent = nick;
  renderCards(); show('scr-select');
  loadSaves().then(() => { if ($('scr-select').classList.contains('active')) renderCards(); });   // 계정 중간 저장이 있으면 카드에 [하던 곳에서 이어 하기]
}

async function restoreSession() {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok && data.user) {
      login(data.user.nickname, data.user, true);
      return;
    }
  } catch { /* 서버 미연결 시 기본 로그인 화면 표시 */ }
  show('scr-auth');
}

$('logoutBtn').addEventListener('click', () => {
  SFX.click();
  fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  authUser = null; user = null; SAVES = {}; $('lpw').value = '';
  show('scr-auth');
});
