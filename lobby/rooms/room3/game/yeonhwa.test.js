/* 연화 대본 AI 자체 점검:  node lobby/rooms/room3/game/yeonhwa.test.js */
const assert = require('assert');
const Y = require('./yeonhwa.js');
const txt = (r) => r.lines.join(' ');

/* ---------- 보통 결말까지 ---------- */
const S = Y.newState();
const say = (t) => Y.reply(S, t);
// 1. 놋쇠 자물쇠: 우물·사랑채는 아직 못 감, 지정 없는 이동은 되묻기, 쪽지 → 사당 현판 글자
assert.strictEqual(Y.phase(S), 'locked-note');
assert.match(txt(say('우물로 가 줘')), /발이 떨어지지/); assert.strictEqual(S.at, 'byeol');
assert.match(txt(say('사랑채로 가 줘')), /갈 까닭이 없소/); assert.strictEqual(S.at, 'byeol');
assert.match(txt(say('다른 곳으로 가 줘')), /어디로 가리까/);
S.items.note = 1; assert.strictEqual(Y.phase(S), 'locked-lit');   // 창에서 쪽지를 주움 (main.js)
const lit = Y.onEvent(S, 'lit').join(' '); assert.match(lit, /▒당/); assert.doesNotMatch(lit, /사당/);   // 쪽지만으론 어디인지 모름 assert.strictEqual(Y.phase(S), 'locked-lock');
assert.match(txt(say('사당에 가서 현판 읽어 줘')), /발길이 내키지/); assert.strictEqual(S.at, 'byeol');   // 1장 방해: 사당은 처음엔 머뭇거림
assert.match(txt(say('사당 가자')), /괜찮다고/); assert.strictEqual(S.at, 'byeol');
assert.match(txt(say('괜찮아, 같이 가자')), /영모당/); assert.strictEqual(S.at, 'shrine'); assert.ok(S.shrineOk);   // 달래면 감 (자물쇠 전이라 채팅으로 다 말함)
say('대문 앞에 가 봐'); assert.strictEqual(S.at, 'gate');   // '대문 앞'이 별당으로 새지 않음
assert.ok(Y.checkLock(['영', '모', '당']) && !Y.checkLock(['월', '하', '정']));
Y.LOCK.forEach((ch, i) => assert.ok(Y.LOCK_RINGS[i].includes(ch)));   // 고리에 정답 글자가 있어야 풀 수 있음
Y.onEvent(S, 'unlock'); assert.strictEqual(S.stage, 'open');

// 2. 증언 → 시각 맞추기 → 거짓말한 이
assert.match(txt(say('부엌 어멈한테 물어봐 줘')), /잠들어/);
assert.match(txt(say('행랑채 돌쇠는 뭐래?')), /보따리/);
assert.match(txt(say('사당에서 물어봐')), /물어볼 사람이 없소/);
assert.strictEqual(Y.phase(S), 'open-ask');
const park = txt(say('대문간 박 서방한테 물어봐')); assert.strictEqual(Y.phase(S), 'open-d');
assert.match(park, /해시.*사랑채 쪽으로/); assert.match(park, /자시.*자물쇠.*기왓장/);   // 시각 카드 4장 중 3장의 단서가 여기서 나옴
assert.match(txt(say('끝순 어멈이 거짓말한 거야')), /시각을 적는 칸/); assert.strictEqual(S.stage, 'open');   // 시각부터
assert.ok(!Y.checkTimes({ bottari: 'hae', eommeom: 'ja', latch: 'ja', tile: 'ja' }));
assert.ok(Y.checkTimes({ bottari: 'hae', eommeom: 'hae', latch: 'ja', tile: 'ja' }));
Y.onEvent(S, 'dOk'); assert.strictEqual(Y.phase(S), 'open-liar');
assert.match(txt(say('돌쇠가 거짓말했어')), /거짓을 말하지 않았소/); assert.strictEqual(S.stage, 'open');
const def = say('끝순 어멈이 거짓말한 거야'); assert.ok(!def.event); assert.match(txt(def), /젖 먹여/); assert.strictEqual(S.stage, 'open');   // 2장 방해: 처음엔 어멈을 감쌈
assert.strictEqual(say('끝순 어멈이 거짓말한 거야').event, 'truth'); assert.strictEqual(S.stage, 'truth');

// 3. 사랑채: 무서워함 → 두 번 달래면 들어감 → 물건 → 맞추기 → 줄
assert.match(txt(say('사랑채로 가 줘')), /무섭소/); assert.notStrictEqual(S.at, 'sarang');
assert.match(txt(say('사랑채 가자')), /발이 떨어지지/);
assert.match(txt(say('괜찮아, 곁에 있을게')), /조금만 더/);
assert.match(txt(say('무서우면 같이 가자')), /사랑채/); assert.strictEqual(S.at, 'sarang'); assert.ok(S.sarangOk);
assert.strictEqual(Y.phase(S), 'truth-search');
assert.deepStrictEqual(say('서안에서 찾아 줘').give, ['honseo', 'diary', 'piece']);
assert.ok(!Y.checkMatch(['diary', 'honseo', 'piece']) && Y.checkMatch(['honseo', 'diary', 'piece']));
Y.onEvent(S, 'matchOk'); assert.ok(S.items.rope); assert.strictEqual(Y.phase(S), 'truth-lid');

// 4. 우물: 뚜껑은 박 서방 → (흐림) → 줄로 찢긴 장
assert.match(txt(say('우물가로 가서 찾아 줘')), /돌 뚜껑/); assert.strictEqual(S.stage, 'truth');
say('대문간 박 서방한테 우물 뚜껑 열어 달라고 해'); assert.ok(S.lid); assert.strictEqual(S.haze, 2);
assert.strictEqual(S.hazeWhy, 'well');
const hz = say('우물가로 가 줘'); assert.doesNotMatch(txt(hz), /다녀오리다/); assert.ok(hz.haze);   // 흐림: 엉뚱한 대답 (main.js 가 LLM 대사로 바꿈)
assert.match(txt(say('아씨, 괜찮소?')), /정신이 아득/); assert.strictEqual(S.haze, 0);
assert.deepStrictEqual(say('우물가로 가서 찢긴 장 찾아 줘').give, ['page', 'daenggi']); assert.strictEqual(S.stage, 'page');
assert.ok(!say('아씨 우물로 가 줘').event); assert.strictEqual(S.stage, 'page');   // 이동 명령의 '아씨'는 정답 아님
assert.ok(Y.checkName('연화') && Y.checkName('연화 아씨') && !Y.checkName('순이'));
// 족보·순이 쪽지를 안 찾았으면 두 번째 빈칸 없이 보통 결말
assert.strictEqual(say('우물에 잠든 건 너야').event, 'end'); assert.strictEqual(S.stage, 'done'); assert.strictEqual(S.ending, 'normal');

/* ---------- 트루 결말 ---------- */
const T = Y.newState(); Object.assign(T, { stage: 'truth', shrineOk: true, sarangOk: true, lid: true }); T.items.rope = 1;
const tsay = (t) => Y.reply(T, t);
assert.deepStrictEqual(tsay('사당에 가서 족보 가져와 줘').give, ['jokbo']);
Y.onEvent(T, 'rubbed'); assert.ok(T.t1); assert.strictEqual(T.haze, 3);
assert.ok(tsay('아씨, 뭐라고?').haze);   // '아씨'라고 부르기만 해선 안 깨어남
tsay('뭐라고?'); assert.match(txt(tsay('뭐라고?')), /정신이 아득/); assert.strictEqual(T.haze, 0);   // 세 마디 뒤 저절로 깨어남
assert.deepStrictEqual(tsay('뒷담에 가서 찾아 봐').give, ['suni']); assert.ok(T.t2); assert.ok(T.haze > 0);
tsay('정신 차려');
tsay('우물가에서 찾아 줘'); assert.strictEqual(T.stage, 'page');
Y.onEvent(T, 'end'); assert.strictEqual(T.stage, 'page2');   // 두 번째 빈칸이 열림
assert.ok(Y.checkLover('돌쇠') && Y.checkLover('머슴 돌쇠') && !Y.checkLover('순이'));
assert.strictEqual(tsay('돌쇠를 만나러 갔던 거야').event, 'end'); assert.strictEqual(T.stage, 'done'); assert.strictEqual(T.ending, 'true');

/* ---------- 이름: 마지막 장을 찾기 전엔 모름, 가림 정도는 단계마다 옅어짐 ---------- */
const N = Y.newState();
assert.doesNotMatch(Y.OPENING.join(' '), /연화/);
assert.doesNotMatch(txt(Y.reply(N, '넌 누구야?')), /연화/);
assert.deepStrictEqual(['locked', 'open', 'truth', 'page', 'page2', 'done'].map((st) => Y.nameLv({ stage: st })), [0, 1, 2, 3, 3, 3]);
N.stage = 'page'; assert.match(txt(Y.reply(N, '넌 누구야?')), /\{연화\}/);   // 마지막 장 뒤엔 이름을 말함 (화면에선 가림 표시로)

/* ---------- 장소 그림 짚기 ---------- */
// 놋쇠 자물쇠를 열기 전: 애기씨 혼자 다녀옴 → 그림 없이 채팅으로 다 말함
const P = Y.newState(); P.items.note = 1; P.shrineOk = true; Y.onEvent(P, 'lit');
assert.match(txt(Y.reply(P, '사당으로 가 줘')), /영모당/); assert.ok(!Y.viewable(P));
assert.match(Y.onEvent(P, 'unlock').join(' '), /따라 나설/); assert.ok(Y.viewable(P));   // 문이 열리면 함께 나섬
Y.reply(P, '부엌으로 가 줘'); assert.ok(!P.asked.eommeom);   // 함께 온 곳은 도착만 알림 (증언은 어멈을 짚거나 물어봐야)
assert.doesNotMatch(txt(Y.reply(P, '사당으로 가 줘')), /영모당/); assert.match(txt(Y.reply(P, '현판 읽어 줘')), /영모당/);
assert.match(Y.inspect(P, 'board').lines.join(' '), /영모당/);
assert.deepStrictEqual(Y.inspect(P, 'inner').give, ['jokbo']); assert.ok(!Y.inspect(P, 'inner').give);   // 감실 = 채팅 "찾아 줘"와 같은 결과, 두 번은 안 줌
P.haze = 1; assert.ok(Y.inspect(P, 'new').dazed);
// 모든 장소: 누를 자리가 그림 안에 있고, 짚으면 대사가 나옴
Object.entries(Y.SPOTS).forEach(([place, spots]) => spots.forEach((sp) => {
  assert.ok(sp.at.length === 4 && sp.at[0] + sp.at[2] <= 100 && sp.at[1] + sp.at[3] <= 100, place + sp.k);
  const Z = Y.newState(); Object.assign(Z, { stage: 'truth', at: place, sarangOk: true });
  assert.ok(Y.inspect(Z, sp.k).lines.length, place + sp.k);
}));
// 우물 뚜껑을 본 뒤 박 서방을 짚으면 열어 달라 청함
const Q = Y.newState(); Object.assign(Q, { stage: 'truth', at: 'gate' });
assert.doesNotMatch(Y.inspect(Q, 'park').lines.join(' '), /뚜껑/);
Q.at = 'well'; Y.inspect(Q, 'well'); assert.ok(Q.lidSeen);
Q.at = 'gate'; assert.match(Y.inspect(Q, 'park').lines.join(' '), /뚜껑/); assert.ok(Q.lid); assert.ok(Q.haze > 0);

/* ---------- 그 밖 ---------- */
const miss = Y.reply(Y.newState(), 'ㅁㄴㅇㄹ'); assert.match(txt(miss), /갈 곳을 말해/); assert.ok(miss.chat);   // 못 알아들은 말 → main.js 가 LLM 대답으로 바꿈
assert.ok(!Y.reply(Y.newState(), '힌트').chat); assert.ok(Y.reply(Y.newState(), '힌트 줘').hint);   // 알아들은 말은 대본 그대로, 힌트는 로비 횟수에 셈
const H = Y.newState(); const h1 = txt(Y.reply(H, '힌트')); Y.reply(H, '힌트'); const h3 = txt(Y.reply(H, '힌트'));
assert.notStrictEqual(h1, h3); assert.match(h3, /창을 조사/);
['locked', 'open', 'truth', 'page', 'page2'].forEach((k) => assert.ok(Y.BOOK[k].text));

console.log('yeonhwa OK');
