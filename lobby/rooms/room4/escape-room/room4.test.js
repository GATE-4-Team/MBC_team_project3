/* 4번 방이 로비에 보내는 신호 점검 (화면·소리·AI·서버는 부르지 않음):  node lobby/rooms/room4/escape-room/room4.test.js
   index.html 이 불러오는 스크립트를 가짜 화면에서 그대로 돌리고, 단추를 눌러 끝까지 가 봄 */
const assert = require('assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');

const html = read('index.html');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1].split('?')[0]);   // ?v=7 같은 캐시 방지 표시는 파일 이름이 아님
let ENDINGS; new Function('defineRoom', read('../config.js'))((n, r) => { ENDINGS = r.info.endings.map((e) => e[2]); });

/* ---------- 브라우저 흉내: 게임이 쓰는 만큼만 ---------- */
class El {
  constructor(id = '') { Object.assign(this, { id, children: [], parentNode: null, textContent: '', className: '', value: '', on: {}, dataset: {}, offsetHeight: 0, scrollTop: 0 });
    this.style = { setProperty() {} };
    const set = new Set(); this.classList = { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c), toggle: (c, v) => (v ? set.add(c) : set.delete(c)) }; }
  append(...els) { els.forEach((e) => { e.parentNode = this; this.children.push(e); }); }
  appendChild(e) { this.append(e); return e; }
  prepend(e) { this.append(e); }
  insertBefore(e) { this.append(e); return e; }
  replaceChildren(...els) { this.children = []; this.append(...els); }
  remove() {}
  addEventListener(type, f) { this.on[type] = f; }
  removeEventListener() {}
  contains(e) { return all(this).includes(e); }
  getContext() { return new Proxy({}, { get: () => () => {}, set: () => true }); }   // 그림은 안 봄
}
const all = (el) => [el, ...el.children.flatMap(all)];

function boot({ lobby = true, anim } = {}) {   // 새로 연 게임. lobby: 로비 iframe 안인지, anim: 로비 설정의 스토리 보기(full)·안보기(short). 안 주면 오프닝을 이미 본 것으로
  const sent = [], body = new El(), stats = new El(), box = anim ? { esc_settings: JSON.stringify({ anim }) } : {}, session = anim ? {} : { siren432_intro_played: '1' };
  const store = (o) => ({ getItem: (k) => o[k] ?? null, setItem: (k, v) => { o[k] = String(v); }, removeItem: (k) => { delete o[k]; } });
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) body.append(new El(id));
  let now = 0, seq = 0; const timers = new Map();
  const timer = (every) => (f, ms) => { timers.set(++seq, { f, at: now + ms, every: every ? ms : 0 }); return seq; };
  const clear = (id) => timers.delete(id);
  const win = {
    console, AbortController, URL, addEventListener() {}, removeEventListener() {}, requestAnimationFrame: (f) => f(), cancelAnimationFrame() {},
    localStorage: store(box), sessionStorage: store(session),
    setTimeout: timer(false), setInterval: timer(true), clearTimeout: clear, clearInterval: clear,
    fetch: () => assert.fail('서버를 부르면 안 됨'),
    document: { body, createElement: () => new El(), getElementById: (id) => [body, stats].flatMap(all).find((e) => e.id === id) || null,
      querySelector: (s) => (s === '.top-hud .hud-stats' ? stats : null), querySelectorAll: () => [], addEventListener() {} },
  };
  win.window = win;
  win.parent = lobby ? { postMessage: (m) => sent.push(JSON.parse(JSON.stringify(m))) } : win;
  if (!lobby) win.postMessage = (m) => sent.push(m);   // 따로 열었을 때 자기 자신에게라도 보내면 걸림
  vm.createContext(win);
  vm.runInContext('Math.random = () => 0.99', win);   // 훼방이 끼어들지 않게
  // 폭탄 카드가 어느 화면에도 안 붙어 있어도(미니게임 모음으로 옮기는 중) 신호는 보도록 4방에 붙임
  for (const f of scripts) vm.runInContext(read(f).replace('wrap.append(kwCard, slotCard);', 'wrap.append(kwCard, slotCard, createBombWireCard());'), win, { filename: f });

  const get = win.document.getElementById;
  const g = {
    sent, box, get,
    not: (type) => sent.filter((m) => m.type !== type),
    wait(ms) {   // 시계를 돌림
      for (const end = now + ms; ;) {
        const [id, t] = [...timers].filter(([, x]) => x.at <= end).sort((a, b) => a[1].at - b[1].at)[0] || [];
        if (!t) { now = end; return; }
        now = t.at; if (t.every) t.at += t.every; else timers.delete(id);
        t.f();
      }
    },
    press(where, text) { const b = all(get(where)).find((e) => e.onclick && e.textContent.includes(text)); assert.ok(b, `단추 없음: ${text}`); b.onclick(); },
    clue(name) { g.press('room-stage', name); all(get('dream-ov')).find((e) => e.onclick).onclick(); },   // 단서 창을 닫아야 방이 다시 그려짐
    solve(clues, code) {   // 단서 셋 → 문 → 다이얼 → 해제
      clues.forEach(g.clue); g.press('room-stage', '열기 (자물쇠)');
      [...code].forEach((d, i) => { for (let k = 0; k < Number(d); k++) all(get('room-stage')).filter((e) => e.textContent === '▲')[i].onclick(); });
      g.press('room-stage', '자물쇠 해제 시도'); g.wait(1500);   // 문 여는 연출
    },
    escape() {
      g.solve(['젖은 구두', '벽면 당직표', '붉은 볼펜'], '1930');
      g.solve(['소각로 밸브', '찢어진 손수건', '실적 분배표'], '1945');
      g.solve(['낡은 바늘쌈', '만주 송금표', '붉은 봉인'], '0432');
      g.solve(['저승 출근부', '공모 인장', '432Hz 릴'], '0432');
    },
    ends: () => sent.filter((m) => m.type.startsWith('escape-')),
    times: () => sent.filter((m) => m.type === 'room-time').map((m) => m.left),
    runOut() { get('hud-timer').on.click(); for (let i = 0; i < 2000 && !get('hud-timer').textContent.endsWith('00:00'); i++) g.wait(1000); },   // 00:00 → 바로 결말
  };
  return g;
}
const CLEAR = { type: 'escape-clear', roomId: 4, ending: 'e48' }, FAIL = { type: 'escape-fail', reason: 'e44' };
assert.ok(ENDINGS.includes(CLEAR.ending) && ENDINGS.includes(FAIL.reason));   // 로비 안내 창이 아는 id

/* ---------- 시계: 열자마자, 그리고 1초마다 게임 시계 그대로 ---------- */
{ const g = boot();
  assert.deepStrictEqual(g.sent, [{ type: 'room-time', left: 510 }]);
  g.wait(3000); assert.deepStrictEqual(g.times(), [510, 509, 508, 507]);
  assert.ok(g.get('hud-timer').textContent.endsWith('08:27'));
  g.wait(147000); const t = g.times(); assert.ok(t.at(-1) > t.at(-2));   // 역행하면 로비 시계도 거꾸로
  assert.deepStrictEqual(g.ends(), []);
}

/* ---------- 탈출: 결말 창을 닫을 때 한 번 ---------- */
{ const g = boot(); g.escape();
  assert.deepStrictEqual(g.not('room-time').map((m) => m.id), ['e1', 'e2', 'e3']);
  g.wait(2000); assert.deepStrictEqual(g.ends(), []);   // 결말을 읽는 중
  g.press('dream-ov', '닫기'); assert.deepStrictEqual(g.ends(), [CLEAR]);
  g.wait(60000); assert.deepStrictEqual(g.ends(), [CLEAR]);
}
{ const g = boot(); g.escape(); g.wait(20000); assert.deepStrictEqual(g.ends(), [CLEAR]); }   // 창을 안 닫아도 알림

/* ---------- 로비 설정 '스토리 안보기': 오프닝도 끝 결말 창도 없이 로비로 ---------- */
assert.ok(boot({ anim: 'full' }).get('dream-ov').children.length);   // 보기면 오프닝이 나옴
{ const g = boot({ anim: 'short' }), ov = g.get('dream-ov'); assert.strictEqual(ov.children.length, 0);
  g.escape(); g.wait(1000); assert.deepStrictEqual([g.ends(), ov.classList.contains('hidden')], [[CLEAR], true]);
}
{ const g = boot({ anim: 'short' }); g.runOut(); g.wait(2000); assert.deepStrictEqual([g.ends(), g.get('dream-ov').children.length], [[FAIL], 0]); }

/* ---------- 폭탄 전선 10가닥: '즉시 탈출' 한 가닥만 탈출로 알림 ---------- */
{ const out = [];
  for (let i = 0; i < 10; i++) {
    const g = boot(); g.box.siren432_escape_stage = '3'; g.clue('젖은 구두'); g.press('room-menu', '4방');
    const bomb = all(g.get('room-stage')).find((e) => e.onpointerdown); bomb.getBoundingClientRect = () => ({ left: 0, top: 0, width: 720, height: 250 });
    bomb.onpointerdown({ clientX: 115 + i * 54, clientY: 120 }); g.wait(3000);
    if (g.box.siren432_escape_stage === '4') { g.press('dream-ov', '닫기'); out.push(...g.ends()); } else { g.wait(30000); assert.deepStrictEqual(g.ends(), []); }
  }
  assert.deepStrictEqual(out, [CLEAR]);
}

/* ---------- 실패: '바로 결말'로 바꾼 판의 시간 초과 ---------- */
{ const g = boot(); g.runOut();
  assert.strictEqual(g.times().at(-1), 0); assert.deepStrictEqual(g.not('room-time'), [{ type: 'room-ending', id: 'e44' }]);
  g.wait(3000); g.press('dream-ov', '닫기'); assert.deepStrictEqual(g.ends(), [FAIL]);
  g.escape(); g.wait(30000); assert.deepStrictEqual(g.ends(), [FAIL]);   // 끝난 뒤의 탈출은 보내지 않음
}
{ const g = boot(); g.wait(1500000); assert.ok(g.times().includes(0)); assert.deepStrictEqual(g.ends(), []); }   // 기본(역행)은 00:00 이어도 안 끝남

/* ---------- 게임이 이어지는 결말: 본 것만 알리고 판은 안 끝냄 ---------- */
{ const g = boot(); g.box.siren432_escape_stage = '3'; g.clue('젖은 구두');   // 다시 그려져 4방 탭이 열림
  g.press('room-menu', '4방'); g.press('room-stage', '왕명 #1'); g.press('room-stage', '왕명 #3');
  assert.deepStrictEqual(g.not('room-time'), [{ type: 'room-ending', id: 'e43' }, { type: 'room-ending', id: 'e44' }]);
  g.wait(3000); g.press('dream-ov', '닫기'); g.wait(30000); assert.deepStrictEqual(g.ends(), []);
}

{ const g = boot(); g.box.siren432_escape_stage = '3'; g.clue('젖은 구두'); g.press('room-menu', '4방');   // 고리 대출 다섯 번
  for (let i = 0; i < 5; i++) { assert.deepStrictEqual(g.not('room-time'), []); g.press('room-stage', '고리 대출'); }
  assert.deepStrictEqual(g.not('room-time'), [{ type: 'room-ending', id: 'e46' }]);
}

/* ---------- 힌트: 이 게임의 [힌트 보기]는 대가가 없어 유료 힌트로 세지 않음 ---------- */
{ const g = boot(); g.press('room-stage', '힌트 보기'); assert.deepStrictEqual(g.not('room-time'), []); }

/* ---------- 게임만 따로 열면: 신호 없이 예전처럼 ---------- */
{ const g = boot({ lobby: false }); g.escape(); g.wait(3000);
  assert.ok(!g.get('dream-ov').classList.contains('hidden')); g.press('dream-ov', '닫기'); assert.ok(g.get('dream-ov').classList.contains('hidden'));
  assert.strictEqual(g.box.siren432_escape_stage, '4'); assert.deepStrictEqual(JSON.parse(g.box.siren432_archive_40), ['e1', 'e2', 'e3', 'e48']);
  g.wait(30000); assert.deepStrictEqual(g.sent, []);
}
{ const g = boot({ lobby: false }); g.runOut(); g.wait(30000); assert.deepStrictEqual(g.sent, []); assert.ok(g.box.siren432_archive_40.includes('e44')); }

console.log('room4 OK');
