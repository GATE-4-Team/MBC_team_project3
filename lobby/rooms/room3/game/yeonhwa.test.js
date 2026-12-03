/* 연화 대본 AI 자체 점검:  node lobby/rooms/room3/game/yeonhwa.test.js */
const assert = require('assert');
const Y = require('./yeonhwa.js');
const S = Y.newState();
const say = (t) => Y.reply(S, t);
const txt = (r) => r.lines.join(' ');

// 1. 빗장: 우물은 아직 못 감, 지정 없는 이동은 되묻기, 사당에서 현판 글자
assert.match(txt(say('우물로 가 줘')), /발이 떨어지지/); assert.strictEqual(S.at, 'byeol');
assert.match(txt(say('다른 곳으로 가 줘')), /어디로 가리까/);
assert.match(txt(say('사당에 가서 현판 읽어 줘')), /영모당/); assert.strictEqual(S.at, 'shrine');
say('대문 앞에 가 봐'); assert.strictEqual(S.at, 'gate');   // '대문 앞'이 별당으로 새지 않음
assert.ok(Y.checkLock(['영', '모', '당']) && !Y.checkLock(['월', '하', '정']));
Y.LOCK.forEach((ch, i) => assert.ok(Y.LOCK_RINGS[i].includes(ch)));   // 고리에 정답 글자가 있어야 풀 수 있음
Y.onEvent(S, 'unlock'); assert.strictEqual(S.stage, 'open');

// 2. 증언: 부엌 어멈만 책과 다른 말
assert.match(txt(say('부엌 어멈한테 물어봐 줘')), /우물물을 길어/);
assert.match(txt(say('행랑채 돌쇠는 뭐래?')), /부엌에서 나오는/);
assert.match(txt(say('사당에서 물어봐')), /물어볼 사람이 없소/);
assert.match(txt(say('돌쇠가 거짓말했어')), /거짓을 말하지 않았소/); assert.strictEqual(S.stage, 'open');
assert.strictEqual(say('끝순 어멈이 거짓말한 거야').event, 'truth'); assert.strictEqual(S.stage, 'truth');

// 3. 우물: 이제 갈 수 있고, 찢긴 장을 찾으면 결말 단계
assert.ok(!say('부엌에서 찾아 봐').give);
assert.strictEqual(say('우물가로 가서 찢긴 장 찾아 줘').give, 'page'); assert.strictEqual(S.stage, 'page');
// 이동 명령에 '아씨'가 섞여도 정답으로 처리되지 않음
assert.ok(!say('아씨 우물로 가 줘').event); assert.strictEqual(S.stage, 'page');
assert.ok(Y.checkName('연화') && Y.checkName('연화 아씨') && !Y.checkName('순이'));
assert.strictEqual(say('우물에 잠든 건 너야').event, 'end'); assert.strictEqual(S.stage, 'done');

// 모르는 말 → 캐릭터 말투 안내, 힌트는 단계별로 올라감
assert.match(txt(Y.reply(Y.newState(), 'ㅁㄴㅇㄹ')), /갈 곳을 말해/);
const H = Y.newState(); const h1 = txt(Y.reply(H, '힌트')); Y.reply(H, '힌트'); const h3 = txt(Y.reply(H, '힌트'));
assert.notStrictEqual(h1, h3); assert.match(h3, /사당/);
// 단계마다 책장이 있음
['locked', 'open', 'truth', 'page'].forEach((k) => assert.ok(Y.BOOK[k].text));

console.log('yeonhwa OK');
