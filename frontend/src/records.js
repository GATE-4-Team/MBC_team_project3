/* 기록 / 랭킹 (목업) / 본 결말 — 이 브라우저(localStorage)에 닉네임별로 저장 */

const load = (key) => JSON.parse(localStorage.getItem(key) || '{}');
export const myRecords = (user) => load('esc_records')[user] || [];
// 점수 공식 버전: 방별 기준 시간·힌트 감점(v2)부터. 점수 비교(최고 점수·주간/월간 합계·새 기록)는 같은 공식 기록끼리만. 걸린 시간·클리어 횟수는 예전 기록도 셈
export const SCORE_V = 2;
// 방이 제 방식(config.js score.parts)을 쓰면 버전도 방마다 따로 (score.v)
export const scoreV = (i) => ROOMS[i]?.score?.v ?? SCORE_V;
export const scored = (rs) => rs.filter((r) => r.v >= scoreV(r.room));
export const scoreBase = (r, limit) => r.score?.base || r.time || limit;   // 방 기준 시간(초): 점수·별점에 씀
export function saveRecord(user, r) { const a = load('esc_records'); (a[user] ||= []).push(r); localStorage.setItem('esc_records', JSON.stringify(a)); }

// 점수 = 1000 + 난이도×50 − 600×(걸린 시간÷방 기준 시간) − 유료 힌트×방별 감점 (최저 100). 방 config.js 의 score: { base: 기준 초, hint: 힌트당 감점 }
export const scoreOf = (r, time, paid, limit) => Math.max(100, Math.round(1000 + r.level * 50 - 600 * time / scoreBase(r, limit) - paid * (r.score?.hint ?? 100)));
// 방마다의 방식: config.js score.parts(판) 이 돌려준 [이름, 점수] 들의 합 (최저 100), 별은 score.stars 점수로. 안 정한 방은 위 공통 식
export const partsOf = (r, run) => r.score?.parts?.(run);
export const sumOf = (parts) => Math.max(100, parts.reduce((a, [, n]) => a + n, 0));
export const starsAt = (r, score) => 1 + r.score.stars.filter((n) => score >= n).length;
// 방 기준 시간의 1/3 안·노힌트 = ★3, 2/3 안 = ★2
export const starsOf = (r, time, paid, limit) => { const base = scoreBase(r, limit); return time <= base / 3 && !paid ? 3 : time <= base * 2 / 3 ? 2 : 1; };

/* 본 결말: 방 게임이 알려 준 결말 id (방 config.js info.endings 의 세 번째 값과 맞춰 [?] 안내 창에서 공개) */
export const seenEndings = (user, i) => load('esc_endings')[user]?.[i] || [];
export function saveEnding(user, i, id) {
  if (typeof id !== 'string' || !id || id.length > 80) return;
  const a = load('esc_endings'), s = ((a[user] ||= {})[i] ||= []);
  if (!s.includes(id)) { s.push(id); localStorage.setItem('esc_endings', JSON.stringify(a)); }
}

/* 닉네임을 바꾸면 이 브라우저의 기록·본 결말도 새 이름으로 옮김. 계정마다 마지막 닉네임을 적어 두므로 다른 기기에서 바꾼 것도 다음 로그인 때 따라감.
   옮겼으면 예전 이름을 돌려줌 */
export function followName({ id, nickname }) {
  const names = load('esc_names'), old = names[id];
  if (old === nickname) return null;
  if (old) {
    const recs = load('esc_records'), ends = load('esc_endings');
    if (recs[old]) { recs[nickname] = [...(recs[nickname] || []), ...recs[old]]; delete recs[old]; localStorage.setItem('esc_records', JSON.stringify(recs)); }
    if (ends[old]) {
      const to = (ends[nickname] ||= {});
      for (const i in ends[old]) to[i] = [...new Set([...(to[i] || []), ...ends[old][i]])];
      delete ends[old]; localStorage.setItem('esc_endings', JSON.stringify(ends));
    }
  }
  localStorage.setItem('esc_names', JSON.stringify({ ...names, [id]: nickname }));
  return old || null;
}

// 탈퇴: 이 브라우저에 남은 기록도 지움 (나중에 같은 닉네임을 쓰는 사람에게 보이지 않게)
export function forgetName({ id, nickname }) {
  for (const [key, k] of [['esc_records', nickname], ['esc_endings', nickname], ['esc_names', id]]) { const a = load(key); delete a[k]; localStorage.setItem(key, JSON.stringify(a)); }
}

export function myTotal(user, days) {
  const since = Date.now() - days * 864e5, best = {};
  scored(myRecords(user)).filter((r) => r.at >= since).forEach((r) => { best[r.room] = Math.max(best[r.room] || 0, r.score); });
  return Object.values(best).reduce((a, b) => a + b, 0);
}
export function board(user, kind) {
  const names = ['탈출왕', '밤의기사', '열쇠수집가', '퍼즐마스터', '그림자', '룬술사', '모험가K', '방탈출고수', '수수께끼', '고양이집사', '시간여행자', '도망자'];
  let seed = kind === 'week' ? 41 : 97; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const max = kind === 'week' ? 3400 : 9800;
  const rows = names.map((n) => ({ n, s: Math.round(max * (0.25 + rnd() * 0.75)) }));
  rows.push({ n: user, s: myTotal(user, kind === 'week' ? 7 : 30), me: true });
  rows.sort((a, b) => b.s - a.s); rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}
