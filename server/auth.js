/**
 * 회원가입 / 로그인 / 세션 API (MySQL auth_db.users + bcrypt)
 *   POST /api/auth/signup  { userid, name, email, nickname, password }
 *   POST /api/auth/login   { userid, password }
 *   POST /api/auth/logout
 *   GET  /api/auth/me
 */
const crypto = require('crypto');
const dns = require('dns').promises;
const bcrypt = require('bcrypt');
const { BCRYPT_ROUNDS } = require('./config');
const { pool } = require('./db');
const { clean, readJSON, json } = require('./http-utils');

const COOKIE_NAME = 'esc_sid';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7일
const sessions = new Map();                     // sid -> { user, exp }

const USERID_RE = /^[a-zA-Z0-9]{6,50}$/;
const PASSWORD_RE = /^[a-zA-Z0-9]{10,100}$/;
const NAME_RE = /^[가-힣a-zA-Z0-9 ]{1,50}$/;
const NICK_RE = /^[가-힣a-zA-Z0-9]{1,30}$/;
const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

async function hasValidMx(email) {
  const domain = email.split('@')[1];
  if (!domain) return false;
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => setTimeout(() => reject(new Error('DNS_TIMEOUT')), 3000)),
    ]);
    return Array.isArray(records) && records.some((r) => r && r.exchange && r.exchange !== '.');
  } catch {
    return false;
  }
}

function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    out[part.slice(0, eq).trim()] = decodeURIComponent(part.slice(eq + 1).trim());
  }
  return out;
}

function createSession(user) {
  const sid = crypto.randomBytes(32).toString('hex');
  sessions.set(sid, { user, exp: Date.now() + SESSION_TTL_MS });
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  return `${COOKIE_NAME}=${sid}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}`;
}

function getSession(req) {
  const sid = parseCookies(req)[COOKIE_NAME];
  if (!sid) return null;
  const sess = sessions.get(sid);
  if (!sess) return null;
  if (sess.exp < Date.now()) { sessions.delete(sid); return null; }
  return { sid, user: sess.user };
}

function handleDbError(res, err) {
  if (err && err.code === 'ER_DUP_ENTRY') {
    const msg = String(err.sqlMessage || err.message || '');
    if (msg.includes('userid')) return json(res, 409, { error: '이미 사용 중인 아이디예요.' });
    if (msg.includes('email')) return json(res, 409, { error: '이미 사용 중인 이메일이에요.' });
    if (msg.includes('nickname')) return json(res, 409, { error: '이미 사용 중인 닉네임이에요.' });
    return json(res, 409, { error: '이미 등록된 정보가 있어요.' });
  }
  console.error('[auth DB error]', err && (err.code || err.message));
  return json(res, 503, { error: '데이터베이스에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.' });
}

/* ---------- 회원가입 ---------- */
async function signup(req, res) {
  let body;
  try { body = await readJSON(req); } catch { return json(res, 400, { error: '요청 형식이 올바르지 않아요.' }); }

  const userid = clean(body.userid, 50);
  const name = clean(body.name, 50);
  const email = clean(body.email, 255).toLowerCase();
  const nickname = clean(body.nickname, 30);
  const password = typeof body.password === 'string' ? body.password : '';
  const password2 = typeof body.password2 === 'string' ? body.password2 : '';

  if (!USERID_RE.test(userid)) {
    return json(res, 400, { error: '아이디는 영문과 숫자만 사용하여 6~50자로 입력해 주세요.' });
  }
  if (!NAME_RE.test(name)) {
    return json(res, 400, { error: '이름은 한글, 영문, 숫자만 입력해 주세요.' });
  }
  if (!EMAIL_RE.test(email)) {
    return json(res, 400, { error: '올바른 이메일 형식(영문·숫자)으로 입력해 주세요.' });
  }
  if (!NICK_RE.test(nickname)) {
    return json(res, 400, { error: '닉네임은 한글, 영문, 숫자만 사용하여 1~30자로 입력해 주세요.' });
  }
  if (!PASSWORD_RE.test(password)) {
    return json(res, 400, { error: '비밀번호는 영문과 숫자만 사용하여 10자 이상 입력해 주세요.' });
  }
  if (password !== password2) {
    return json(res, 400, { error: '비밀번호와 비밀번호 확인이 서로 달라요.' });
  }
  if (!(await hasValidMx(email))) {
    return json(res, 400, { error: '유효하지 않은 이메일 주소예요. 실제 사용 가능한 이메일을 입력해 주세요.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const [result] = await pool.execute(
      'INSERT INTO users (userid, password_hash, name, email, nickname) VALUES (?, ?, ?, ?, ?)',
      [userid, passwordHash, name, email, nickname]
    );
    const user = { id: Number(result.insertId), userid, name, email, nickname };
    const cookie = createSession(user);
    return json(res, 201, { ok: true, user }, { 'Set-Cookie': cookie });
  } catch (err) {
    return handleDbError(res, err);
  }
}

/* ---------- 로그인 ---------- */
async function login(req, res) {
  let body;
  try { body = await readJSON(req); } catch { return json(res, 400, { error: '요청 형식이 올바르지 않아요.' }); }

  const userid = clean(body.userid, 50);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!userid || !password) {
    return json(res, 400, { error: '아이디와 비밀번호를 입력해 주세요.' });
  }

  try {
    const [rows] = await pool.execute(
      'SELECT id, userid, password_hash, name, email, nickname FROM users WHERE userid = ? LIMIT 1',
      [userid]
    );
    const row = rows[0];
    if (!row || !(await bcrypt.compare(password, row.password_hash))) {
      return json(res, 401, { error: '아이디 또는 비밀번호가 올바르지 않아요.' });
    }
    const user = { id: Number(row.id), userid: row.userid, name: row.name, email: row.email, nickname: row.nickname };
    const cookie = createSession(user);
    return json(res, 200, { ok: true, user }, { 'Set-Cookie': cookie });
  } catch (err) {
    return handleDbError(res, err);
  }
}

/* ---------- 로그아웃 ---------- */
function logout(req, res) {
  const sess = getSession(req);
  if (sess) sessions.delete(sess.sid);
  return json(res, 200, { ok: true }, {
    'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`,
  });
}

/* ---------- 현재 로그인 상태 확인 ---------- */
function me(req, res) {
  const sess = getSession(req);
  if (!sess) return json(res, 200, { ok: false, user: null });
  return json(res, 200, { ok: true, user: sess.user });
}

/** 인증 API 요청이면 처리하고 true, 아니면 false */
function handleAuth(req, res, url) {
  if (url.pathname === '/api/auth/signup' && req.method === 'POST') { signup(req, res); return true; }
  if (url.pathname === '/api/auth/login' && req.method === 'POST') { login(req, res); return true; }
  if (url.pathname === '/api/auth/logout' && req.method === 'POST') { logout(req, res); return true; }
  if (url.pathname === '/api/auth/me' && req.method === 'GET') { me(req, res); return true; }
  return false;
}

module.exports = { handleAuth, getSession };   // getSession: saves.js 가 로그인 계정 확인에 씀
