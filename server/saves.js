/**
 * 방 중간 저장 (로그인한 계정만, MySQL auth_db.game_saves — 계정·방마다 한 칸)
 *   GET    /api/save          내 저장 전부   → { ok, saves: { "3": data, ... } }
 *   POST   /api/save          { room, data } 저장(덮어씀)
 *   DELETE /api/save?room=3   지움 (탈출·실패로 판이 끝났을 때)
 * data 는 로비가 만든 판 정보(쓴 시간·힌트·게임 상태)를 JSON 그대로 둠. 서버는 크기만 봄
 */
const { pool } = require('./db');
const { getSession } = require('./auth');
const { readJSON, json } = require('./http-utils');

const MAX_BYTES = 60000;   // 3번 방 한 판 저장은 수 KB
let ready = null;          // 표가 없으면 처음 쓸 때 만듦 (schema.sql 과 같은 정의)
const table = () => ready ||= pool.query(`CREATE TABLE IF NOT EXISTS game_saves (
    user_id BIGINT UNSIGNED NOT NULL, room TINYINT UNSIGNED NOT NULL, data MEDIUMTEXT NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, room), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)`).catch((e) => { ready = null; throw e; });

const roomOf = (v) => { const n = Number(v); return Number.isInteger(n) && n >= 1 && n <= 4 ? n : 0; };
function fail(res, err) {
  console.error('[save DB error]', err && (err.code || err.message));
  return json(res, 503, { error: '데이터베이스에 연결할 수 없어 저장하지 못했어요.' });
}

async function list(res, uid) {
  try {
    await table();
    const [rows] = await pool.execute('SELECT room, data FROM game_saves WHERE user_id = ?', [uid]);
    const saves = {};
    for (const r of rows) try { saves[r.room] = JSON.parse(r.data); } catch { /* 깨진 칸은 없는 셈 */ }
    return json(res, 200, { ok: true, saves });
  } catch (e) { return fail(res, e); }
}
async function put(req, res, uid) {
  let b;
  try { b = await readJSON(req, MAX_BYTES); } catch { return json(res, 400, { error: '저장할 내용이 너무 크거나 형식이 틀렸어요.' }); }
  const room = roomOf(b.room);
  if (!room || !b.data || typeof b.data !== 'object') return json(res, 400, { error: 'invalid' });
  try {
    await table();
    await pool.execute('INSERT INTO game_saves (user_id, room, data) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)',
      [uid, room, JSON.stringify(b.data)]);
    return json(res, 200, { ok: true });
  } catch (e) { return fail(res, e); }
}
async function drop(res, uid, room) {
  if (!room) return json(res, 400, { error: 'invalid' });
  try { await table(); await pool.execute('DELETE FROM game_saves WHERE user_id = ? AND room = ?', [uid, room]); return json(res, 200, { ok: true }); }
  catch (e) { return fail(res, e); }
}

/** 저장 요청이면 처리하고 true, 아니면 false */
function handleSaves(req, res, url) {
  if (url.pathname !== '/api/save') return false;
  const sess = getSession(req);
  if (!sess) { json(res, 401, { error: '로그인한 계정만 중간 저장을 할 수 있어요.' }); return true; }
  const uid = sess.user.id;
  if (req.method === 'GET') list(res, uid);
  else if (req.method === 'POST') put(req, res, uid);
  else if (req.method === 'DELETE') drop(res, uid, roomOf(url.searchParams.get('room')));
  else json(res, 405, { error: 'method not allowed' });
  return true;
}

module.exports = { handleSaves };
