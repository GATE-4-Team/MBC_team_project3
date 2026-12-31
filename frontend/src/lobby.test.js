// 로비 공통 도우미(lobby/js/core)와 방 설정(lobby/rooms/*/config.js) 점검:  frontend 폴더에서 npm test
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { scoreOf, starsOf } from './records.js';

const lobby = new URL('../../lobby/', import.meta.url);
const read = (path) => readFileSync(new URL(path, lobby), 'utf8');
// 로비 파일은 모듈이 아니라 <script> 라서, 함수로 감싸 그 안의 이름을 꺼냄
const utils = (saved = {}) => new Function('localStorage', `${read('js/core/utils.js')}\nreturn { esc, fmt, settings, saveSettings };`)(
  { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = v; } });
const { ROOMS, defineRoom, CONCEPT, TIME_LIMIT } = new Function(`${read('js/core/rooms.js')}\nreturn { ROOMS, defineRoom, CONCEPT, TIME_LIMIT };`)();
for (const n of [1, 2, 3, 4]) new Function('defineRoom', read(`rooms/room${n}/config.js`))(defineRoom);

test('글자 바꾸기: 닉네임·제목에 든 태그와 따옴표가 화면에서 태그로 읽히지 않음', () => {
  const { esc } = utils();
  assert.equal(esc(`<img src="x" onerror='a()'>&`), '&lt;img src=&quot;x&quot; onerror=&#39;a()&#39;&gt;&amp;');
  assert.equal(esc('&lt;'), '&amp;lt;');   // 이미 바꾼 글도 글자 그대로 보임
  assert.deepEqual([esc(0), esc(null), esc('가나')], ['0', 'null', '가나']);
});

test('시계 글자: 분:초, 초는 늘 두 자리, 한 시간이 넘어도 분으로', () => {
  const { fmt } = utils();
  assert.deepEqual([0, 9, 59.9, 60, 605, 3661].map(fmt), ['0:00', '0:09', '0:59', '1:00', '10:05', '61:01']);
});

test('설정: 저장한 것만 바뀌고 나머지는 기본값, 저장하면 다음에 그대로 읽음', () => {
  assert.deepEqual(utils().settings, { sfx: 0.7, bgm: 0.5, sound: true, anim: 'full', shake: true, lang: 'ko' });
  const saved = { esc_settings: '{"sfx":0,"shake":false}' }, first = utils(saved);
  assert.deepEqual([first.settings.sfx, first.settings.shake, first.settings.bgm], [0, false, 0.5]);   // 0·false 도 고른 값
  first.settings.anim = 'short'; first.saveSettings();
  assert.deepEqual(utils(saved).settings, first.settings);
});

test('방 등록: 여러 파일이 나눠 적어도 한 방으로 합쳐짐', () => {
  const box = new Function(`${read('js/core/rooms.js')}\nreturn { ROOMS, defineRoom };`)();
  box.defineRoom(2, { title: '둘', level: 1 }); box.defineRoom(2, { level: 3 }); box.defineRoom(1, { title: '하나' });
  assert.deepEqual(box.ROOMS, [{ title: '하나' }, { title: '둘', level: 3 }]);
});

test('방 설정: 카드에 쓰는 값이 다 있고, 게임 주소와 카드 그림 파일이 실제로 있음', () => {
  assert.equal(ROOMS.length, 4);
  ROOMS.forEach((r, i) => {
    const at = `${i + 1}번 방`;
    for (const key of ['owner', 'title', 'tease', 'color', 'bg']) assert.ok(r[key], `${at} ${key}`);
    assert.ok(CONCEPT[r.concept], `${at} concept`); assert.ok(['2D', '3D'].includes(r.type), `${at} type`);
    assert.ok(Number.isInteger(r.level) && r.level >= 1 && r.level <= 5, `${at} level`);
    assert.ok(existsSync(new URL(r.url, lobby)), `${at} ${r.url}`);
    const pictures = [...r.art.matchAll(/url\(\/([^)]+)\)/g)].map((m) => m[1]);
    assert.ok(pictures.length, `${at} art`);
    for (const p of pictures) assert.ok(existsSync(new URL(p, lobby)), `${at} ${p}`);
    assert.ok(r.info.story && r.info.how.length, `${at} 안내`);
  });
});

test('방 설정의 결말: id 가 겹치지 않고, 저장할 수 있는 모양임', () => {
  ROOMS.forEach((r, i) => {
    const ids = r.info.endings.flatMap(([name, text, id]) => { assert.ok(name && text, `${i + 1}번 방`); return id; });
    assert.equal(new Set(ids).size, ids.length, `${i + 1}번 방`);
    for (const id of ids) assert.ok(typeof id === 'string' && id && id.length <= 80, `${i + 1}번 방 ${id}`);   // records.js saveEnding 의 조건
  });
});

test('1번 방 결말 id 는 게임이 실제로 알리는 값과 같음', () => {
  const game = read('rooms/room1/game/puzzles/interrogation.js') + read('rooms/room1/game/core/state.js');
  for (const id of ROOMS[0].info.endings.flatMap((e) => e[2])) assert.ok(game.includes(`'${id}'`), id);
});

test('1번 방은 로비의 [중간 저장] 신호를 들음 (못 들으면 이어 하기가 안 됨)', () => {
  assert.ok(read('../frontend/src/flow.js').includes("postMessage({ type: 'save-request' }"));
  assert.match(read('rooms/room1/game/core/main.js'), /type === 'save-request'[^{]*\{\s*const ok = S\.saveManualProgress/);
});

test('2번 방 결말 id 는 서버가 받는 값과 같음 (clear 는 로비 탈출)', () => {
  const sent = [...read('../backend/game.py').match(/^ENDINGS = \((.*?)\)/m)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.deepEqual(ROOMS[1].info.endings.flatMap((e) => e[2]).sort(), [...sent, 'clear'].sort());
});

test('4번 방 결말 id 는 index.html 이 실제로 불러오는 게임이 알리는 값과 같음', () => {
  const dir = 'rooms/room4/escape-room/', files = [...read(`${dir}index.html`).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  const game = files.map((f) => read(dir + f)).join('\n');
  const sent = new Set([...game.matchAll(/unlockEnd\('(\w+)'|endId: '(\w+)'/g)].map((m) => m[1] || m[2]));
  assert.deepEqual(ROOMS[3].info.endings.flatMap((e) => e[2]).sort(), [...sent].sort());
});

test('1·4번 방 점수·별점: 서버와 같은 표 (backend/test_backend.py test_score_table)', () => {
  const table = [   // [방, 걸린 시간, 유료 힌트, 점수, 별]
    [1, 600, 0, 1178, 3], [1, 600, 1, 1078, 2], [1, 5400, 0, 1000, 3], [1, 5401, 0, 1000, 2], [1, 10800, 2, 600, 2], [1, 10801, 0, 800, 1],
    [4, 60, 0, 1114, 3], [4, 140, 0, 1000, 3], [4, 141, 0, 999, 2], [4, 280, 1, 750, 2], [4, 281, 0, 799, 1], [4, 999999, 0, 100, 1],
  ];
  for (const [n, time, paid, score, stars] of table) {
    const r = ROOMS[n - 1];
    assert.deepEqual([scoreOf(r, time, paid, TIME_LIMIT), starsOf(r, time, paid, TIME_LIMIT)], [score, stars], JSON.stringify([n, time, paid]));
  }
});

test('1번 방 휴대폰: [메뉴] 단추(game.css)와 채팅(chat.css)이 같은 화면 기준을 씀 (다르면 채팅이 단추를 가리거나 채팅만 사라짐)', () => {
  const media = (css, rule) => read(css).split(rule)[0].match(/@media [^{]+/g).at(-1).trim();
  assert.equal(media('css/chat.css', 'body:has(#scr-game[data-room="1"].ghud-closed) #chat'), media('css/game.css', '#scr-game[data-room="1"] .ghud-toggle-btn {'));
});
