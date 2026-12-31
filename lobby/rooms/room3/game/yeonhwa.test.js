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
{ const r = say('다른 곳으로 가 줘'); assert.match(txt(r), /어디로 가리까/); assert.ok(r.pick); }   // 갈 곳 단추를 띄움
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
assert.match(txt(say('꽃순 어멈이 거짓말한 거야')), /시각을 적는 칸/); assert.strictEqual(S.stage, 'open');   // 시각부터
assert.ok(!Y.checkTimes({ bottari: 'hae', eommeom: 'ja', latch: 'ja', tile: 'ja' }));
assert.ok(Y.checkTimes({ bottari: 'hae', eommeom: 'hae', latch: 'ja', tile: 'ja' }));
Y.onEvent(S, 'dOk'); assert.strictEqual(Y.phase(S), 'open-liar');
assert.match(txt(say('돌쇠가 거짓말했어')), /거짓을 말하지 않았소/); assert.strictEqual(S.stage, 'open');
const def = say('꽃순 어멈이 거짓말한 거야'); assert.ok(!def.event); assert.match(txt(def), /젖 먹여/); assert.strictEqual(S.stage, 'open');   // 2장 방해: 처음엔 어멈을 감쌈
assert.strictEqual(say('꽃순 어멈이 거짓말한 거야').event, 'truth'); assert.strictEqual(S.stage, 'truth');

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
say('대문간 박 서방한테 우물 뚜껑 열어 달라고 해'); assert.ok(S.lid); assert.strictEqual(S.haze, 2); assert.strictEqual(S.at, 'well');   // 박 서방을 따라 우물가로
assert.strictEqual(S.hazeWhy, 'well');
const hz = say('우물가로 가 줘'); assert.doesNotMatch(txt(hz), /다녀오리다/); assert.ok(hz.haze);   // 흐림: 엉뚱한 대답 (main.js 가 LLM 대사로 바꿈)
assert.match(txt(say('아씨, 괜찮소?')), /정신이 아득/); assert.strictEqual(S.haze, 0);
assert.deepStrictEqual(say('우물가로 가서 찢긴 장 찾아 줘').give, ['page', 'daenggi']); assert.strictEqual(S.stage, 'page');
assert.ok(!say('아씨 우물로 가 줘').event); assert.strictEqual(S.stage, 'page');   // 이동 명령의 '아씨'는 정답 아님
assert.ok(Y.checkName('연화') && Y.checkName('연화 아씨') && !Y.checkName('순이') && !Y.checkName('아씨'));   // '아씨'만으론 안 풀림
assert.ok(!say('우물에 잠든 건 너야').event);
assert.ok(!Y.checkName('연화 아니야') && !say('연화는 아니야').event);   // 부정은 정답 아님   // 이름 없이 채팅으로도 안 됨
// 족보·순이 쪽지를 안 찾았으면 두 번째 빈칸 없이 보통 결말
assert.ok(!say('우물에 잠든 건 연화, 너야').event); assert.strictEqual(S.stage, 'page');   // 단서 없이 '연화'는 받지 않음
assert.ok(!say('돌쇠가 우물에 빠졌어').event); assert.strictEqual(S.stage, 'page');   // 돌쇠는 그 뒤에도 증언했음
assert.ok(Y.checkSuni('순이') && !Y.checkSuni('순이는 아니야'));
assert.strictEqual(say('우물에 잠든 건 순이야').event, 'end'); assert.strictEqual(S.stage, 'done'); assert.strictEqual(S.ending, 'normal');   // 첫 결말
assert.strictEqual(Y.nameLv(S), 2);   // 첫 결말은 이름을 끝내 못 찾음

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
assert.deepStrictEqual(['locked', 'open', 'truth', 'page', 'page2', 'done'].map((st) => Y.nameLv({ stage: st })), [0, 1, 2, 2, 3, 3]);   // 이름 빈칸 단계에선 아직 흐림
N.stage = 'page'; assert.doesNotMatch(txt(Y.reply(N, '넌 누구야?')), /연화/);   // 빈칸을 채우는 동안엔 답을 대신 말하지 않음
N.stage = 'page2'; assert.match(txt(Y.reply(N, '넌 누구야?')), /\{연화\}/);   // 이름을 찾은 뒤엔 말함 (화면에선 가림 표시로)

/* ---------- 장소 그림 짚기 ---------- */
// 놋쇠 자물쇠를 열기 전: 애기씨 혼자 다녀옴 → 그림 없이 채팅으로 다 말함
const P = Y.newState(); P.items.note = 1; P.shrineOk = true; Y.onEvent(P, 'lit');
assert.match(txt(Y.reply(P, '사당으로 가 줘')), /영모당/); assert.ok(!Y.viewable(P));
assert.match(Y.onEvent(P, 'unlock').join(' '), /따라 나설/); assert.ok(Y.viewable(P));   // 문이 열리면 함께 나섬
Y.reply(P, '부엌으로 가 줘', { map: true }); assert.ok(!P.asked.eommeom);   // 지도로 함께 온 곳은 도착만 알림 (증언은 어멈을 짚거나 물어봐야)
{ const C = Y.newState(); C.stage = 'open'; Y.reply(C, '부엌으로 가 줘'); assert.ok(C.asked.eommeom); }   // 채팅으로 보내면 혼자 가서 본 것·들은 것을 바로 말함 (나는 별채에 남음)
assert.doesNotMatch(txt(Y.reply(P, '사당으로 가 줘', { map: true })), /영모당/); assert.match(txt(Y.reply(P, '현판 읽어 줘')), /영모당/);
assert.match(Y.inspect(P, 'board').lines.join(' '), /영모당/);
assert.ok(!Y.inspect(P, 'inner').give && !Y.reply(P, '찾아 줘').give);   // 2장 진실 전엔 족보를 안 줌
P.stage = 'truth';
assert.deepStrictEqual(Y.inspect(P, 'inner').give, ['jokbo']); assert.ok(!Y.inspect(P, 'inner').give);   // 감실 = 채팅 "찾아 줘"와 같은 결과, 두 번은 안 줌
assert.ok(Y.spotDone(P, 'inner') && !Y.spotDone(P, 'board'));   // 족보를 가져간 감실은 다 본 자리
P.haze = 1; assert.ok(Y.inspect(P, 'new').dazed);
// 모든 장소: 누를 자리가 그림 안에 있고, 짚으면 대사가 나옴
Object.entries(Y.SPOTS).forEach(([place, spots]) => spots.forEach((sp) => {
  assert.ok(sp.at.length === 4 && sp.at[0] + sp.at[2] <= 100 && sp.at[1] + sp.at[3] <= 100, place + sp.k);
  const Z = Y.newState(); Object.assign(Z, { stage: 'truth', at: place, sarangOk: true });
  assert.ok(Y.inspect(Z, sp.k).lines.length, place + sp.k);
}));
// 고택 지도: 모든 장소에 자리가 있고, 누르면(=goLine 을 채팅에 보냄) 그곳으로 감. 막힌 곳은 채팅과 똑같이 막힘
assert.deepStrictEqual(Object.keys(Y.MAP_SPOTS).sort(), Object.keys(Y.PLACES).sort());
Object.entries(Y.MAP_SPOTS).forEach(([k, at]) => {
  assert.ok(at[0] + at[2] <= 100 && at[1] + at[3] <= 100, 'map ' + k);
  const M = Y.newState(); Object.assign(M, { stage: 'truth', at: k === 'byeol' ? 'kitchen' : 'byeol', shrineOk: true, sarangOk: true });
  Y.reply(M, Y.goLine(k)); assert.strictEqual(M.at, k, 'map ' + k);
});
{ const M = Y.newState(); M.stage = 'open'; Y.reply(M, Y.goLine('well')); assert.strictEqual(M.at, 'byeol'); }   // 2장엔 우물가에 안 감
// 자물쇠를 연 뒤: 채팅은 "다녀오리다", 지도로 짚으면 함께 가는 말 (받침에 따라 은/는)
{ const M = Y.newState(); M.stage = 'open'; assert.match(txt(Y.reply(M, Y.goLine('kitchen'))), /부엌으로 다녀오리다/);
  assert.match(txt(Y.reply(M, Y.goLine('haeng'), { map: true })), /행랑채는 이쪽이오/); assert.doesNotMatch(txt(Y.reply(M, Y.goLine('wall'), { map: true })), /다녀오리다/);
  assert.match(txt(Y.reply(M, Y.goLine('byeol'), { map: true })), /별당으로 돌아가십시다/); assert.strictEqual(M.at, 'byeol'); }
// 우물 뚜껑을 본 뒤 박 서방을 짚으면 열어 달라 청함
const Q = Y.newState(); Object.assign(Q, { stage: 'truth', at: 'gate' });
assert.doesNotMatch(Y.inspect(Q, 'park').lines.join(' '), /뚜껑/);
Q.at = 'well'; Y.inspect(Q, 'well'); assert.ok(Q.lidSeen);
// 돌쇠는 뚜껑을 못 밈: 떨며 사과만, 뚜껑은 닫힌 채 (짚기·채팅 둘 다)
Q.at = 'haeng'; assert.match(Y.inspect(Q, 'dolsoe').lines.join(' '), /죄송해요.*박 서방/); assert.ok(!Q.lid);
assert.match(txt(Y.reply(Q, '돌쇠한테 뚜껑 밀어 달라고 해')), /죄송해요/); assert.ok(!Q.lid); assert.strictEqual(Q.at, 'haeng');
Q.at = 'gate'; assert.match(Y.inspect(Q, 'park').lines.join(' '), /뚜껑/); assert.ok(Q.lid); assert.ok(Q.haze > 0); assert.strictEqual(Q.at, 'well');

// 무서워할 때 달래는 말 + 다른 장소 → 그 장소로 감
const F = Y.newState(); Y.reply(F, '사당으로 가 줘'); Y.reply(F, '괜찮아, 부엌으로 가자'); assert.strictEqual(F.at, 'kitchen'); assert.strictEqual(F.fear, 0);

/* ---------- 그 밖 ---------- */
const miss = Y.reply(Y.newState(), 'ㅁㄴㅇㄹ'); assert.match(txt(miss), /갈 곳을 말해/); assert.ok(miss.chat);   // 못 알아들은 말 → main.js 가 LLM 대답으로 바꿈
assert.ok(!miss.talk);   // 못 알아들은 말은 3번째마다 힌트 안내가 붙음 (talk 아님)
// 마음·사연·인사 물음 → 대본 대답을 그대로 두되 main.js 가 AI 말로 풀 수 있게 (talk). 진행 상태는 바뀌지 않음
['안녕', '고마워', '혼례는 언제야?', '아버지는 어떤 분이야?', '박 서방은 누구야?', '무서워?'].forEach((q) => {
  const T = Y.newState(), r = Y.reply(T, q); assert.ok(r.chat && r.talk, q); assert.strictEqual(r.lines.length, 1, q); assert.strictEqual(T.at, 'byeol', q);
});
assert.ok(!Y.reply(Y.newState(), '부엌으로 가 줘').talk);   // 이동·조사는 대본 그대로
// 사람에 대해 묻는 말은 가지 않고 대화(AI 대답), 증언을 듣는 말·가자는 말은 찾아감
['돌쇠랑 무슨 관계야?', '돌쇠랑 무슨 관계야', '어멈은 어때?', '꽃순 어멈은 몇 살이야?'].forEach((q) => { const T = Y.newState(), r = Y.reply(T, q); assert.ok(r.chat && r.talk, q); assert.strictEqual(T.at, 'byeol', q); });
[['돌쇠한테 가 줘', 'haeng'], ['돌쇠한테 물어봐 줘', 'haeng'], ['어멈은 뭐 봤어?', 'kitchen'], ['박 서방 불러 줘', 'gate']].forEach(([q, at]) => { const T = Y.newState(); Y.reply(T, q); assert.strictEqual(T.at, at, q); });
{ const O = Y.newState(); O.stage = 'open'; assert.ok(!Y.reply(O, '어멈 말이 수상하지 않아?').chat); }
// 사랑채 달래기: "같이 가 주겠소"(추천 단추 포함) 또는 지도로 짚어 시작했으면 함께 감(together), 그냥 "괜찮아"면 아씨 혼자
{ const truthAt = () => Object.assign(Y.newState(), { stage: 'truth' });
  const A1 = truthAt(); Y.reply(A1, '사랑채로 가 줘'); Y.reply(A1, '괜찮소, 곁에 있겠소'); const a = Y.reply(A1, '무서우면 같이 갑시다');
  assert.strictEqual(A1.at, 'sarang'); assert.ok(a.together); assert.match(txt(a), /이쪽이오/);
  const A2 = truthAt(); Y.reply(A2, '사랑채로 가 줘', { map: true }); Y.reply(A2, '괜찮아'); const b = Y.reply(A2, '걱정 마'); assert.ok(b.together, '지도로 시작');
  const A3 = truthAt(); Y.reply(A3, '사랑채로 가 줘'); Y.reply(A3, '괜찮아'); const c = Y.reply(A3, '걱정 마');
  assert.strictEqual(A3.at, 'sarang'); assert.ok(!c.together); assert.match(txt(c), /다녀오리다/);
  const A4 = Y.newState(); Y.reply(A4, '사당으로 가 줘'); const d = Y.reply(A4, '같이 가자, 괜찮아'); assert.strictEqual(A4.at, 'shrine'); assert.ok(!d.together, '자물쇠 전엔 따라갈 수 없음'); }
// 이미 함께 밖에 나와 있을 때(main.js 가 map 을 붙임): 물으러 가기·달래기·있는 곳 물음도 함께
{ const W = Object.assign(Y.newState(), { stage: 'open', at: 'shrine' }); const a = Y.reply(W, '사람들한테 물어봐 주세요', { map: true });
  assert.strictEqual(W.at, 'haeng'); assert.match(txt(a), /행랑채는 이쪽이오/); assert.doesNotMatch(txt(a), /다녀오리다/);
  assert.match(txt(Y.reply(W, '지금 어디예요?', { map: true })), /당신과 함께 행랑채/); assert.match(txt(Y.reply(W, '지금 어디예요?')), /당신은 별당 안/);
  const V = Object.assign(Y.newState(), { stage: 'truth', at: 'kitchen' }); Y.reply(V, '사랑채로 가 주세요'); Y.reply(V, '괜찮아요'); assert.ok(Y.reply(V, '걱정 마세요', { map: true }).together); }
// 하인 되묻기: 이 장에서 처음 듣는 증언은 대본, 이미 들은 하인에게 다시 물으면 servant 로 AI 에게 (대본 증언이 바탕·실패 시 대본)
{ const D = Y.newState(); D.stage = 'open';
  const r1 = Y.reply(D, '돌쇠한테 물어봐 줘'); assert.ok(!r1.chat); assert.match(txt(r1), /해시에 순이/); assert.strictEqual(D.told.dolsoe, 'open');
  const r2 = Y.reply(D, '돌쇠한테 순이가 평소에 어땠는지 물어봐 줘'); assert.strictEqual(r2.servant, 'dolsoe'); assert.ok(r2.chat && r2.talk);
  assert.deepStrictEqual(r2.lines, [r1.lines[r1.lines.length - 1]], '이미 그 앞이면 "나 지금 ○○에 있소" 없이 증언 한 줄');
  Y.reply(D, '부엌으로 가 줘');   // 어멈 증언 (처음)
  const r3 = Y.reply(D, '돌쇠한테 다시 물어봐'); assert.strictEqual(r3.servant, 'dolsoe'); assert.match(r3.lines[0], /다녀오리다/);   // 다시 가서 되물음 → 앞줄은 이동
  D.stage = 'truth'; D.at = 'byeol';
  const r4 = Y.reply(D, '돌쇠한테 물어봐 줘'); assert.ok(!r4.chat); assert.match(txt(r4), /제 입을 막고/);   // 3장 첫 반응은 대본
  assert.strictEqual(Y.reply(D, '돌쇠한테 그날 밤 어디 있었는지 물어봐').servant, 'dolsoe');
  D.stage = 'page'; assert.ok(!Y.reply(D, '돌쇠한테 물어봐 줘').servant);   // 마지막 장(답을 쓰는 장)엔 AI 되묻기 없음
  const old = Y.newState(); old.stage = 'open'; delete old.told; old.asked.park = true; old.at = 'gate';   // told 가 없는 예전 저장본
  assert.ok(!Y.reply(old, '박 서방한테 물어봐').chat); assert.strictEqual(old.told.park, 'open'); }   // 2장 퍼즐 물음은 AI가 아니라 대본이 이끎
assert.ok(!Y.reply(Y.newState(), '힌트').chat); assert.ok(Y.reply(Y.newState(), '힌트 줘').hint);   // 알아들은 말은 대본 그대로, 힌트는 로비 횟수에 셈
const H = Y.newState(); const h1 = txt(Y.reply(H, '힌트')); Y.reply(H, '힌트'); const h3 = txt(Y.reply(H, '힌트'));
assert.notStrictEqual(h1, h3); assert.match(h3, /창을 조사/);
assert.ok(!Y.reply(H, '힌트').hint);   // 마지막 힌트를 다시 받으면 횟수에 안 셈
['locked', 'open', 'truth', 'page', 'page2'].forEach((k) => assert.ok(Y.BOOK[k].text));

/* ---------- 3차 검토 ---------- */
{ // 자물쇠 전·2장 중엔 트루 결말 단서(순이 쪽지·족보)를 못 얻음
  const Q = Y.newState(); assert.ok(!Y.reply(Q, '뒷담에 가서 찾아 줘').give && !Q.t2 && !Q.haze);
  Q.stage = 'open'; Q.shrineOk = true; assert.ok(!Y.reply(Q, '사당에서 찾아 줘').give);
  // '범인'·'수상'도 지목으로 알아들음
  const O = Y.newState(); Object.assign(O, { stage: 'open', dSolved: true });
  assert.match(txt(Y.reply(O, '범인은 어멈이야')), /젖 먹여/); assert.strictEqual(Y.reply(O, '어멈이 수상해').event, 'truth');
  // 겁낼 때 힌트는 달래 달라는 말
  const F = Y.newState(); Y.onEvent(F, 'unlock'); Y.reply(F, '사당으로 가 줘');
  const h = Y.reply(F, '힌트 줘'); assert.match(txt(h), /사당 가기를 겁내/); assert.ok(!h.hint); assert.strictEqual(F.fear, 1);
}
/* ---------- 4차 검토 (50회) ---------- */
{ const st = (o) => Object.assign(Y.newState(), o), end = (o, m) => Y.reply(st(o), m).event;
  // 이름을 불러 주는 말도 정답, 묻거나 부정하면 아님
  ['연화야', '연화!', '너 연화지?', '연화 맞지?', '네 이름은 연화'].forEach((m) => { assert.strictEqual(end({ stage: 'page', t1: true, t2: true }, m), 'end', m); assert.ok(!end({ stage: 'page' }, m), m); });
  ['연화가 누구야?', '연화 아니야'].forEach((m) => assert.ok(!end({ stage: 'page' }, m), m));
  ['돌쇠야', '돌쇠 보러 가던 길이었지'].forEach((m) => assert.strictEqual(end({ stage: 'page2' }, m), 'end', m));
  ['돌쇠가 아니였어', '돌쇠 아니야', '돌쇠한테 가 줘'].forEach((m) => assert.ok(!end({ stage: 'page2' }, m), m));
  assert.ok(!Y.checkLover('돌쇠 아니야'));
  // "사람들한테 물어봐 줘": 아직 못 들은 사람에게 차례로
  const A = st({ stage: 'open' }); ['haeng', 'kitchen', 'gate'].forEach((p) => { Y.reply(A, '사람들한테 물어봐 줘'); assert.strictEqual(A.at, p); });
  assert.ok(A.asked.dolsoe && A.asked.eommeom && A.asked.park);
  // 마지막 장에선 못 알아들어도 갈 곳 대신 빈칸 이야기
  assert.doesNotMatch(txt(Y.reply(st({ stage: 'page' }), 'ㅁㄴㅇ')), /갈 곳/);
  assert.match(txt(Y.reply(st({ stage: 'truth' }), '어디로 갈 수 있어?')), /사랑채/);
  assert.doesNotMatch(txt(Y.reply(st({ stage: 'open' }), '다른 곳으로 가 줘')), /사랑채/);
  // '숨기는'엔 안 깨어나고 '숨 쉬어'엔 깨어남
  const H = st({ stage: 'open', haze: 3 }); Y.reply(H, '뭘 숨기는 거야?'); assert.strictEqual(H.haze, 2); Y.reply(H, '숨 좀 쉬어'); assert.strictEqual(H.haze, 0);
  assert.match(txt(Y.reply(st({ stage: 'truth', at: 'sarang', sarangOk: true }), '아버지한테 물어봐')), /아버님께/);
  assert.match(txt(Y.reply(st({}), '영모당')), /자물쇠 고리/); assert.match(txt(Y.reply(st({}), '창틈에 뭐 있어?')), /당신 쪽/);
  assert.match(txt(Y.reply(st({ stage: 'open' }), '수상한 사람 없어?')), /세 사람/);
  // 우물 뚜껑: 채팅도 우물을 보고 온 뒤에야 (그림 짚기와 같은 조건)
  const L = st({ stage: 'truth', at: 'gate' }); Y.reply(L, '뚜껑 열어 줘'); assert.ok(!L.lid); L.lidSeen = true; Y.reply(L, '뚜껑 열어 줘'); assert.ok(L.lid);
  // 자물쇠는 안팎 한 쌍
  assert.match(txt(Y.reply(st({}), '거기 뭐가 보여?')), /한 쌍/);
}
/* ---------- 5차 검토 (50회) ---------- */
{ const st = (o) => Object.assign(Y.newState(), o), end = (o, m) => Y.reply(st(o), m).event;
  ['아니, 연화야!', '연화 씨 맞죠?'].forEach((m) => assert.strictEqual(end({ stage: 'page', t1: true, t2: true }, m), 'end', m));
  ['연화가 아닐까?', '연화는 아니었어'].forEach((m) => assert.ok(!end({ stage: 'page' }, m), m));
  assert.strictEqual(end({ stage: 'page2' }, '아니야 돌쇠야'), 'end'); assert.ok(!end({ stage: 'page2' }, '돌쇠가 아니였어'));
  assert.ok(Y.checkName('아니, 연화') && !Y.checkLover('돌쇠는 아니야'));
  // 겁낸 채 물어보러 가면 겁은 접어 둠
  const F = st({ stage: 'open' }); Y.reply(F, '사당으로 가 줘'); Y.reply(F, '사람들한테 물어봐 줘'); assert.strictEqual(F.at, 'haeng'); assert.strictEqual(F.fear, 0);
  assert.ok(!Y.reply(st({ stage: 'done', ending: 'normal' }), '힌트 줘').hint);   // 끝난 뒤 힌트는 안 셈
  assert.ok(Y.reply(st({ stage: 'open' }), '어디로 가야 할지 모르겠어').hint);
  assert.match(txt(Y.reply(st({ stage: 'truth' }), '연화야')), /들은 듯/); assert.match(txt(Y.reply(st({ stage: 'truth', t1: true }), '연화야')), /족보/);
  // 마지막 장을 건질 때 트루 결말 단서가 남았으면 알림
  const W = st({ stage: 'truth', at: 'well', lid: true }); W.items.rope = 1; assert.match(txt(Y.reply(W, '찾아 줘')), /족보.*기왓장/);
  const W2 = st({ stage: 'truth', at: 'well', lid: true, t1: true, t2: true }); W2.items.rope = 1; assert.doesNotMatch(txt(Y.reply(W2, '찾아 줘')), /지운 것/);
}
/* ---------- 6차 검토 (100회) ---------- */
{ const st = (o) => Object.assign(Y.newState(), { items: { note: 1 }, lit: true }, o), say1 = (o, m) => { const s = st(o); return { s, r: Y.reply(s, m), x: txt(Y.reply(st(o), m)) }; };
  // 사람을 물으면 가지 않고 알려 줌
  [['순이가 누구야?', /몸종/], ['돌쇠가 누구야?', /머슴/], ['꽃순 어멈은 누구야?', /젖 먹여/], ['박 서방은 어떤 사람이야?', /대문/]].forEach(([m, re]) => {
    const { s, x } = say1({ stage: 'open' }, m); assert.match(x, re, m); assert.strictEqual(s.at, 'byeol', m); });
  assert.match(say1({ stage: 'page2' }, '▒쇠가 누구야?').x, /쇠 올림/);
  // 우물에서 직접 밀어 본 뒤엔 박 서방에게 부탁 가능
  const L = st({ stage: 'truth' }); Y.reply(L, '우물 열어 줘'); assert.ok(L.lidSeen); L.at = 'gate'; Y.reply(L, '뚜껑 열어 달라고 해'); assert.ok(L.lid);
  assert.match(say1({}, '쪽지 뭐라고 써 있어?').x, /▒당 현판/);
  assert.ok(say1({ stage: 'open', at: 'kitchen' }, '어멈은 뭐라고 했어?').s.asked.eommeom);
  // 독자 쪽 물건
  ['책 읽어 줘', '거울 봐', '등잔 켜 줘'].forEach((m) => assert.match(say1({}, m).x, /당신 쪽/, m));
  assert.match(say1({ stage: 'truth', items: { jokbo: 1 } }, '족보 문질러').x, /먹으로/);
  assert.doesNotMatch(say1({ stage: 'truth', at: 'sarang', sarangOk: true }, '일기책 읽어 줘').x, /당신 쪽/);
  // 귀신·죽음 물음, 마지막 장의 물음
  assert.match(say1({}, '너 귀신이야?').x, /서 있지 않소/);
  ['우물에 잠든 건 누구야?', '너 죽었어'].forEach((m) => { const { s, x } = say1({ stage: 'page' }, m); assert.match(x, /사라진 이/, m); assert.strictEqual(s.at, 'byeol'); });
  assert.match(say1({ stage: 'page2' }, '머슴이야').x, /이름을 불러/); assert.match(say1({ stage: 'page2' }, '그 쪽지, 누가 썼을까?').x, /쇠 올림/);
  // 자주 나올 말
  [['고마워', /고맙소/], ['패물은?', /순이/], ['포도청', /나리/], ['미안해', /미안할/], ['무서워', /무섭소/]].forEach(([m, re]) => assert.match(say1({ stage: 'open' }, m).x, re, m));
  assert.match(say1({}, '열쇠 있어?').x, /자물쇠/);
  // 갈 곳 목록: 우물가·사랑채는 2장 진실 뒤에
  assert.doesNotMatch(say1({ stage: 'open' }, '다른 곳으로 가 줘').x, /우물가|사랑채/); assert.match(say1({ stage: 'truth' }, '다른 곳으로 가 줘').x, /우물가, 사랑채/);
}
/* ---------- 7차 검수 (반복) ---------- */
{ const st = (o) => Object.assign(Y.newState(), { items: { note: 1 }, lit: true }, o), say1 = (o, m) => { const s = st(o); return { s, x: txt(Y.reply(s, m)) }; };
  // 남의 죽음을 물으면 자기 귀신 이야기로 새지 않음, 묻기 말은 사람 설명보다 묻기
  ['순이 죽었어?', '순이는 살아 있어?'].forEach((m) => assert.doesNotMatch(say1({ stage: 'open' }, m).x, /서 있지 않소/, m));
  assert.strictEqual(say1({ stage: 'open' }, '돌쇠한테 누구 봤는지 물어봐').s.asked.dolsoe, true);
  assert.doesNotMatch(say1({ stage: 'open' }, '책상 위에 뭐 있어?').x, /당신 쪽/);
  assert.match(say1({}, '등잔 불빛에 쪽지 비춰 봤어').x, /▒당 현판/);
  // 어디·비밀번호·갇힘
  assert.match(say1({}, '여기 어디야?').x, /별당/); assert.match(say1({}, '비밀번호 알려줘').x, /자물쇠/); assert.match(say1({}, '너도 갇혔어?').x, /갇힌 건 당신/);
  assert.strictEqual(say1({ stage: 'open' }, '돌쇠 만나고 싶어').s.asked.dolsoe, true);
  assert.match(say1({ stage: 'open' }, '순이 어디 갔어?').x, /순이/);
  // 2장 진실 뒤 "뚜껑 열어"·"두레박"은 우물가로, 가진 물건은 손에 있다고
  { const { s } = say1({ stage: 'truth' }, '뚜껑 열어'); assert.strictEqual(s.at, 'well'); assert.ok(s.lidSeen); }
  assert.strictEqual(say1({ stage: 'truth', lid: true, items: { rope: 1 } }, '두레박 내려').s.stage, 'page');
  assert.match(say1({ stage: 'truth', items: { jokbo: 1 } }, '족보 봐줘').x, /먹으로/);
  assert.match(say1({ stage: 'page', items: { page: 1 } }, '찢긴 장 보여줘').x, /당신 손에/);
  assert.match(say1({ stage: 'truth' }, '일기책 읽어').x, /사랑채 서안/);
  // 누구 말이 맞는지·시각 물음은 가지 않고 퍼즐로, 순이 쪽지, 아버님께 묻기, 병풍
  ['돌쇠 말이 맞아?', '어멈 말 믿어도 돼?', '해시에 뭐 있었어?'].forEach((m) => assert.strictEqual(say1({ stage: 'open' }, m).s.at, 'byeol', m));
  assert.match(say1({ stage: 'truth' }, '순이 쪽지 어디 있어?').x, /뒷담/); assert.doesNotMatch(say1({ stage: 'open' }, '순이 쪽지 어디 있어?').x, /뒷담/);
  assert.match(say1({ stage: 'truth' }, '아버지께 여쭤봐').x, /감히/);
  assert.strictEqual(say1({ stage: 'truth', sarangOk: true }, '병풍 뒤 봐').s.at, 'sarang');
  // 마지막 장: 지워진 이름·빠진 사람·쪽지 물음은 빈칸으로, 만나러 가던 이 단계에선 다른 이름·"누구 만나러"를 서명으로
  assert.match(say1({ stage: 'page' }, '쪽지 첫머리 이름').x, /쪽지의 글씨/);   // 쪽지 물음은 쪽지 대답으로
  assert.match(say1({ stage: 'page' }, '붉은 댕기는 누구 거야?').x, /내 댕기/);
  ['족보에 지워진 이름', '우물에 빠진 사람'].forEach((m) => { const { s, x } = say1({ stage: 'page' }, m); assert.match(x, /사라진 이/, m); assert.strictEqual(s.at, 'byeol', m); });
  [['박 서방', /아니오/], ['순이야', /아니오/], ['누구 만나러 갔어?', /쇠 올림/], ['뒷담에서 누구 기다렸어?', /쇠 올림/]].forEach(([m, re]) => {
    const { s, x } = say1({ stage: 'page2' }, m); assert.match(x, re, m); assert.strictEqual(s.at, 'byeol', m); assert.strictEqual(s.stage, 'page2', m); });
  assert.strictEqual(say1({ stage: 'page2' }, '박 서방한테 가 줘').s.at, 'gate');
  assert.match(txt(Y.inspect(st({ stage: 'truth', at: 'well', items: { rope: 1 } }), 'bucket')), /이으면/);
  // 1장 쪽지: 빈 쪽지를 말하면 불빛 힌트, 비춘 뒤엔 단서, 책 여백 낙서는 독자 쪽
  ['쪽지 찾았어', '종이에 아무것도 없어'].forEach((m) => assert.match(say1({ lit: false }, m).x, /불에 비춰/, m));
  assert.match(say1({}, '쪽지에 글씨가 보여').x, /▒당 현판/); assert.match(say1({}, '낙서 읽어줘').x, /당신 쪽/); assert.match(say1({}, '글자 고리 돌려').x, /자물쇠/);
  assert.match(say1({ stage: 'open' }, '쪽지 다시 봐줘').x, /당신 손에/);
  // 3장: 맞추기·줄 물음, 우물을 본 뒤 "박 서방 불러 줘"·"장정 불러"는 뚜껑 부탁
  const T3 = { stage: 'truth', sarangOk: true, items: { note: 1, honseo: 1, diary: 1, piece: 1 } };
  assert.match(say1(T3, '물건 맞춰봤어').x, /맞춰 놓는 칸/); assert.match(say1(T3, '줄 어디서 구해?').x, /책에 맞춰/);
  ['박 서방 불러줘', '장정 불러'].forEach((m) => assert.ok(say1(Object.assign({}, T3, { lidSeen: true }), m).s.lid, m));
  // 부탁이 아닌 말로는 뚜껑이 열리지도, 다른 곳으로 가지도 않음
  ['너가 장정인데', '네가 장정이잖아', '너가 장정인데 뚜껑 열어 봐', '난 장정인데', '너는 장정 아니야?', '내가 장정이야', '박 서방이 장정이네', '돌쇠도 장정이잖아', '장정이 어디 있어?', '장정이 필요하대', '문 열어 줘'].forEach((m) => {
    const { s } = say1(Object.assign({}, T3, { lidSeen: true, at: 'well' }), m); assert.ok(!s.lid, m); assert.strictEqual(s.at, 'well', m); });
  ['대문 열어 줘', '장정한테 가 줘'].forEach((m) => { const { s } = say1(Object.assign({}, T3, { lidSeen: true, at: 'well' }), m); assert.ok(!s.lid, m); assert.strictEqual(s.at, 'gate', m); });
  assert.match(say1(Object.assign({}, T3, { lidSeen: true }), '넌 장정이잖아').x, /장정일 리가/); assert.match(say1(Object.assign({}, T3, { lidSeen: true }), '제가 장정입니다').x, /그 손은 여기까지/);
  ['네가 장정 데려와', '장정 구해 줘', '박 서방한테 부탁해', '문지기한테 열어 달라고 해'].forEach((m) => assert.ok(say1(Object.assign({}, T3, { lidSeen: true }), m).s.lid, m));
  assert.ok(say1(Object.assign({}, T3, { items: { ...T3.items, rope: 1 } }), '장정 불러').s.lid);   // 우물을 안 봤어도 줄이 있으면 (그림에서 짚을 때와 같음)
  assert.ok(!say1(T3, '박 서방 불러줘').s.lid); assert.match(say1({ stage: 'open' }, '장정이 누구야?').x, /박 서방/);
  // 부르는 말·같이 가자·칸·그곳에 누가 있는지
  ['아씨', '저기요', '들려요?', '내 말 들리니'].forEach((m) => assert.match(say1({}, m).x, /들리오/, m));
  assert.doesNotMatch(say1({ stage: 'open' }, '어멈 얘기 들려줘').x, /목소리가 또렷이/);
  assert.match(say1({ stage: 'open' }, '같이 가자').x, /함께 가 보리다/); assert.strictEqual(say1({ stage: 'open' }, '같이 부엌 가자').s.at, 'kitchen');
  assert.ok(say1({ fear: 1, fearAt: 'shrine' }, '같이 가자').s.shrineOk);
  assert.match(say1({ stage: 'open' }, '시각 칸 어디 있어?').x, /세책본/);
  { const { s, x } = say1({ stage: 'open' }, '부엌에 누구 있어?'); assert.match(x, /꽃순 어멈/); assert.strictEqual(s.at, 'byeol'); }
  assert.notStrictEqual(say1({ stage: 'page' }, '연화라고 하지 마').s.stage, 'done'); assert.notStrictEqual(say1({ stage: 'page2' }, '돌쇠라고는 안 해').s.stage, 'done');
  assert.strictEqual(say1({ stage: 'page', t1: true, t2: true }, '연화라고 써').s.stage, 'page2'); assert.strictEqual(say1({ stage: 'page' }, '순이라고 써').s.stage, 'done'); assert.strictEqual(say1({ stage: 'page2' }, '돌쇠라고 써').s.stage, 'done');
  assert.match(say1({}, '마지막 글자가 당이야').x, /자물쇠/);
  // "다 들었어"는 못 들은 이를 짚음, "증언 정리"는 힌트, 증인에게 "본 거 말해 줘"는 묻기, 탁본·마지막 장 그림자
  { const { s, x } = say1({ stage: 'open', asked: { dolsoe: 1 } }, '다 물어봤어'); assert.match(x, /어멈, 문지기 박 서방의 말은 듣지/); assert.strictEqual(s.at, 'byeol'); }
  assert.match(say1({ stage: 'open', asked: { dolsoe: 1, eommeom: 1, park: 1 } }, '다 들었어').x, /시각대로/);
  assert.strictEqual(say1({ stage: 'open' }, '증언 정리해줘').s.at, 'byeol');
  assert.ok(say1({ stage: 'open' }, '박 서방이 본 거 다시 말해줘').s.asked.park);
  assert.match(say1({ stage: 'truth', items: { jokbo: 1 } }, '먹으로 문질렀어').x, /문질러 보시오/); assert.match(say1({ stage: 'truth', items: { jokbo: 1 }, t1: true }, '탁본 떴어').x, /이미 떴/);
  assert.match(say1({ stage: 'page' }, '거울에 안 비쳐').x, /사라진 이/);
  assert.ok(say1({ stage: 'open', at: 'haeng', asked: { dolsoe: 1 } }, '다음 사람').s.asked.eommeom);
  assert.strictEqual(say1({ stage: 'truth', lid: true, items: { rope: 1 } }, '줄 이어서 내려줘').s.stage, 'page');
  assert.match(say1({ stage: 'page' }, '이름 쓰는 곳 어디야?').x, /마지막 장/);
  assert.doesNotMatch(say1({ stage: 'open' }, '그럴 줄 알았어 비가 내려').x, /찾을 만한/);
  ['여기가 어디야?', '어디 있어 아씨?', '너 지금 어디야?', '어디야?'].forEach((m) => assert.match(say1({ stage: 'open' }, m).x, /있소/, m));
  assert.doesNotMatch(say1({}, '열쇠 어디 있어?').x, /나는 지금/);
  assert.match(say1({}, '그림자가 안 보여').x, /그림자가 안 보인다/); assert.doesNotMatch(say1({ stage: 'truth', sarangOk: true }, '병풍 뒤 그림자 봐줘').x, /그림자가 안 보인다/); assert.match(say1({}, '문 앞에 있어?').x, /문 바로 앞/);
  assert.ok(say1({ stage: 'open' }, '어멈은 몇 시에 잤대?').s.asked.eommeom); assert.match(say1({ stage: 'page' }, '순이는 어떻게 됐어?').x, /순이/);
  assert.match(say1({ stage: 'truth' }, '혼례가 언제야?').x, /이레/);   // 사흘이 지나 열흘 → 이레
  ['괜찮아?', '울지 마', '혼자 두지 마'].forEach((m) => assert.match(say1({}, m).x, /견딜 만하오/, m));
  assert.ok(say1({ fear: 1, fearAt: 'shrine' }, '괜찮아?').s.shrineOk);
  assert.strictEqual(say1({ stage: 'open', at: 'kitchen' }, '다시 와').s.at, 'byeol');
  assert.match(say1({ stage: 'truth', items: { jokbo: 1 } }, '족보에 누구 이름 지워졌어?').x, /문질러/);
  assert.match(say1({ stage: 'page2' }, '쇠 자로 끝나는 이름').x, /쇠 올림/); assert.match(say1({ stage: 'page2' }, '돌쇠 말고 누구 있어?').x, /아니라면/); assert.match(say1({ stage: 'open' }, '밖으로 나갈게').x, /나갈 수/);
}
/* ---------- 8차 검수 (200회) ---------- */
{ const st = (o) => Object.assign(Y.newState(), { items: { note: 1 }, lit: true }, o), say1 = (o, m) => { const s = st(o); return { s, r: Y.reply(s, m), x: txt(Y.reply(st(o), m)) }; };
  // 1. "돌쇠 오라버니"도 정답
  assert.strictEqual(say1({ stage: 'page2' }, '돌쇠 오라버니').r.event, 'end');
  // 2·3. 이름이 들어 있어도 마음·사연을 물으면 가지 않음, 마지막 장의 "네가 우물에 있어"도
  [['돌쇠 좋아했어?', /가슴이 저릴까/], ['돌쇠는 어떻게 됐어?', /돌쇠/], ['어멈 용서해', /미워할 수가/], ['우물에서 무슨 일 있었어?', /아득/], ['어멈은 왜 거짓말했어?', /어멈/]].forEach(([m, re]) => {
    const { s, x } = say1({ stage: 'truth' }, m); assert.match(x, re, m); assert.strictEqual(s.at, 'byeol', m); });
  assert.strictEqual(say1({ stage: 'truth' }, '어멈한테 가 봐').s.at, 'kitchen'); assert.strictEqual(say1({ stage: 'truth' }, '왜 사당 안 가?').s.at, 'byeol');   // 가자는 말은 그대로 감 (사당은 겁부터)
  { const { s, x } = say1({ stage: 'page' }, '네가 우물에 있어'); assert.match(x, /사라진 이/); assert.strictEqual(s.at, 'byeol'); }
  // 4. "들었대"도 묻기
  { const { s, x } = say1({ stage: 'open' }, '박 서방은 뭘 들었대?'); assert.ok(s.asked.park); assert.match(x, /기왓장/); }
  // 5. 포도청은 자기소개로 새지 않음
  assert.match(say1({ stage: 'open' }, '포도청 나리는 누구야?').x, /술 한잔/);
  // 6·7. 창백·젖은 머리는 비 맞은 이야기, 지도는 열린 문으로
  ['창백해 보여', '머리 왜 젖었어?', '추워?'].forEach((m) => assert.match(say1({ stage: 'open' }, m).x, /젖어 있었는지/, m));
  assert.match(say1({ stage: 'page2' }, '창백해 보여').x, /우물물/);
  assert.match(say1({ stage: 'open' }, '지도 보여 줘').x, /열린 문/); assert.match(say1({}, '지도 있어?').x, /지도는 없소/);
}
/* ---------- 사당 머뭇거림 선택지 (독자는 갇혀 있어 '같이 가자' 대신) ---------- */
['쪽지가 가리키는 곳이 거기 같아요', '아무 일 없을 거예요, 걱정 마세요.', '쪽지의 위치가 거기를 말하는 거 같아'].forEach((m) => {   // 해요체 단추 + 예전에 치던 말
  const F = Object.assign(Y.newState(), { items: { note: 1 }, lit: true }); Y.reply(F, '사당으로 가 줘'); assert.strictEqual(F.fearAt, 'shrine');
  const x = txt(Y.reply(F, m)); assert.strictEqual(F.at, 'shrine', m); assert.match(x, /당신 말을 믿고/, m); assert.doesNotMatch(x, /곁에 있다/, m);
});
assert.match(txt(Y.reply(Y.newState(), '별당으로 돌아와')), /세 글자로 된 고리/);
{ // 새 선택지 문구는 처음(자물쇠 전)에만: 문이 열린 뒤 사당 앞에선 예전 대답·힌트
  const O = Object.assign(Y.newState(), { stage: 'open', fear: 1, fearAt: 'shrine' }); assert.match(txt(Y.reply(O, '힌트')), /곁에 있겠다고/);
  assert.match(txt(Y.reply(O, '걱정하지 마')), /곁에 있다 하니/); assert.strictEqual(O.at, 'shrine');
  const L = Object.assign(Y.newState(), { fear: 1, fearAt: 'shrine' }); assert.match(txt(Y.reply(L, '힌트')), /왜 거기여야/);
}
{ // 쪽지를 못 주웠거나 안 비춰 본 채 마지막 빈칸까지 오면: 본 적 없는 쪽지 대신 창틈·등잔으로
  const no = (o) => Object.assign(Y.newState(), o), say2 = (o, m) => txt(Y.reply(no(o), m));
  [['page2', '쪽지 누가 썼어?'], ['page2', '누구 만나러 갔어?']].forEach(([st, m]) => {
    assert.match(say2({ stage: st }, m), /창틈을 살펴보시오/, st + m); assert.doesNotMatch(say2({ stage: st }, m), /쇠 올림|첫머리/, st + m);
    assert.match(say2({ stage: st, items: { note: 1 } }, m), /불에 비춰/, st + m);
    assert.match(say2({ stage: st, items: { note: 1 }, lit: true }, m), /쇠 올림|첫머리/, st + m); });   // 쪽지를 읽었으면 예전대로
  assert.match(say2({ stage: 'page2' }, '박 서방'), /^…그이는 아니오.*창틈을 살펴보시오/);
  const H = no({ stage: 'page2' }); assert.match(txt(Y.reply(H, '힌트')), /창틈/); Y.reply(H, '힌트'); assert.match(txt(Y.reply(H, '힌트')), /돌쇠/);   // 마지막 힌트는 그대로 답
  assert.match(txt(Y.reply(no({ stage: 'page2', items: { note: 1 }, lit: true }), '힌트')), /끝에 번진 이름/);
}
{ // 9차 검토: 문이 열린 뒤 대답, 첫 결말 길에선 아직 죽음을 모름
  const st = (o) => Object.assign(Y.newState(), o), x = (o, m) => txt(Y.reply(st(o), m));
  assert.match(x({ stage: 'locked' }, '같이 가자'), /함께 갈 순 없으니/); assert.match(x({ stage: 'open' }, '같이 가자'), /함께 가 보리다/);
  assert.match(x({ stage: 'locked' }, '갇혔어'), /갇힌 건 당신/); assert.match(x({ stage: 'open' }, '갇혔어'), /문은 열렸는데/);
  assert.match(x({ stage: 'page' }, '너 살아 있어?'), /모르겠소/); assert.match(x({ stage: 'page' }, '왜 이렇게 젖었어'), /모르겠소/); assert.match(x({ stage: 'page2' }, '너 귀신이야?'), /이제는 알고/);
  assert.match(Y.onEvent(st({ stage: 'page', t1: true }), 'end')[1], /뒷담의 기왓장… 그것부터/);
  assert.match(Y.onEvent(st({ stage: 'page' }), 'end')[1], /그것들부터/);
}
{ // 10차 검토: 마지막 장 자기소개, 사당 현판, 참 결말의 순이
  const st = (o) => Object.assign(Y.newState(), o), x = (o, m) => txt(Y.reply(st(o), m));
  assert.match(x({ stage: 'page' }, '넌 누구야?'), /떠오르지 않소/); assert.match(x({ stage: 'page', t1: true, t2: true }, '넌 누구야?'), /혀끝에서/);
  assert.match(x({ stage: 'open', at: 'shrine' }, '현판 읽어 줘'), /^현판엔/);
  assert.match(Y.onEvent(st({ stage: 'page2' }), 'trueEnd').join(' '), /뒷담을 넘어/);
}
{ // 막힘 검토: 족보 문지르는 곳 안내, 빠진 단서만 짚는 힌트
  const st = (o) => Object.assign(Y.newState(), o);
  assert.match(txt(Y.reply(st({ stage: 'truth', items: { jokbo: 1 } }), '족보 문질러')), /가진 물건에서 족보를 펼쳐/);
  const lastHint = (o) => { const s = st(o); Y.reply(s, '힌트'); Y.reply(s, '힌트'); return txt(Y.reply(s, '힌트')); };
  assert.match(lastHint({ stage: 'page' }), /족보와 뒷담의 기왓장이/);
  assert.match(lastHint({ stage: 'page', t1: true }), /그런데 뒷담의 기왓장이/); assert.doesNotMatch(lastHint({ stage: 'page', t1: true }), /족보/);
  assert.match(lastHint({ stage: 'page', t2: true }), /그런데 사당의 족보가/);
}
console.log('yeonhwa OK');
/* ---------- 해요체 단추·부탁 (2026-12-08 검수) ---------- */
{ const st = (o) => Object.assign(Y.newState(), { items: { note: 1 }, lit: true }, o);
  // "가 주세요"·"힌트 주세요"·"물어봐 주세요"도 "가 줘"처럼
  { const s = st({ stage: 'open' }); Y.reply(s, '부엌으로 가 주세요'); assert.strictEqual(s.at, 'kitchen'); assert.ok(s.asked.eommeom); }
  assert.ok(Y.reply(st({}), '힌트 주세요').hint); assert.ok(Y.reply(st({}), '다른 곳으로 가 주세요').pick);
  { const s = st({ stage: 'open' }); Y.reply(s, '사람들한테 물어봐 주세요'); assert.ok(Object.keys(s.asked).length === 1); }
  assert.strictEqual(Y.goLine('shrine'), '사당으로 가 주세요');
  // 단추 문구가 의도대로 먹힘
  assert.match(txt(Y.reply(st({ stage: 'page' }), '붉은 댕기는 누구 거예요?')), /내 댕기/);
  assert.match(txt(Y.reply(st({ stage: 'page' }), '당신은 누구세요?')), /떠오르지 않소/); assert.match(txt(Y.reply(st({ stage: 'page2' }), '당신은 누구세요?')), /\{연화\}/);
  assert.match(txt(Y.reply(st({ stage: 'page2' }), '그 쪽지, 누가 썼을까요?')), /쇠 올림/);
  assert.match(txt(Y.reply(st({ stage: 'truth', haze: 2 }), '아씨, 괜찮아요?')), /정신이 아득/);
  assert.match(txt(Y.reply(st({ stage: 'truth', haze: 2 }), '천천히 하세요')), /정신이 아득/);
  { const s = st({ stage: 'truth', at: 'byeol' }); Y.reply(s, '사랑채로 가 주세요'); Y.reply(s, '괜찮아요, 곁에 있을게요'); const r = Y.reply(s, '무서우면 같이 가요'); assert.strictEqual(s.at, 'sarang'); assert.ok(r.together); }
  // 돌쇠에게 뚜껑 부탁: 돌쇠가 하는 말 줄이 '돌쇠가'로 시작해 얼굴 머리표가 붙고, 뒤 지문엔 안 붙음
  { const L = Y.inspect(st({ stage: 'truth', at: 'haeng', lidSeen: true }), 'dolsoe').lines; assert.match(L[1], /^돌쇠가.*죄송해요/); assert.doesNotMatch(L[2], /^돌쇠[가는]/); }
  // 순이가 우물가에서 본 것은 뒷담 쪽지(t2)를 찾은 뒤에야
  assert.doesNotMatch(txt(Y.reply(st({ stage: 'truth' }), '왜 이런 일이 생긴 거야?')), /무언가를 보았소/);
  assert.match(txt(Y.reply(st({ stage: 'truth', t2: true }), '왜 이런 일이 생긴 거야?')), /무언가를 보았소/);
}
console.log('해요체 검수 OK');
/* ---------- 힌트: 막힌 곳마다 세 단계, 네 번째부터는 같은 말이라 횟수에 안 셈 ---------- */
{ const all = { dolsoe: true, eommeom: true, park: true }, read = { items: { note: 1 }, lit: true };
  const last = {};
  for (const [key, o] of Object.entries({
    'locked-note': {}, 'locked-lit': { items: { note: 1 } }, 'locked-lock': read,
    'open-ask': { stage: 'open' }, 'open-d': { stage: 'open', asked: all }, 'open-liar': { stage: 'open', asked: all, dSolved: true },
    'truth-sarang': { stage: 'truth' }, 'truth-search': { stage: 'truth', sarangOk: true }, 'truth-match': { stage: 'truth', sarangOk: true, items: { honseo: 1 } },
    'truth-lid': { stage: 'truth', sarangOk: true, items: { honseo: 1, rope: 1 } }, 'truth-well': { stage: 'truth', sarangOk: true, items: { honseo: 1, rope: 1 }, lid: true },
    'page-suni': { stage: 'page' }, page: { stage: 'page', t1: true, t2: true }, page2: { stage: 'page2', ...read },
  })) {
    const H = Object.assign(Y.newState(), structuredClone(o)); assert.strictEqual(Y.phase(H), key);
    const got = [1, 2, 3, 4].map(() => Y.reply(H, '힌트'));
    assert.deepStrictEqual(got.map((r) => !!r.hint), [true, true, true, false], key);
    assert.strictEqual(new Set(got.slice(0, 3).map(txt)).size, 3, `${key} 단계마다 다른 말`);
    assert.strictEqual(txt(got[3]), txt(got[2]), key); assert.strictEqual(H.hints, 4, key);
    assert.strictEqual(Y.phase(H), key, `${key} 힌트만으론 진행되지 않음`);
    last[key] = txt(got[2]);
  }
  // 마지막 힌트가 실제 정답과 맞음
  const [hae, ja] = last['open-d'].split(' / ');
  assert.match(hae, /해시.*보따리.*어멈의 발걸음/); assert.match(ja, /자시.*자물쇠.*기왓장/);
  assert.deepStrictEqual(Y.D_CARDS.filter((c) => c.at === 'hae').map((c) => c.k), ['bottari', 'eommeom']);
  assert.ok(last['open-liar'].includes(Y.SUSPECTS[Y.LIAR].replace('찬모 ', '')));
  assert.ok(Y.checkName(last.page) && Y.checkLover(last.page2));
}
console.log('힌트 단계 OK');
