/* 후일담 대본 자체 점검:  node lobby/rooms/room3/epilogue.test.js */
const assert = require('assert');
const { EPI_STEPS, EPI_ENDS, epiNew, epiView, epiChoose } = require('./epilogue.js');

const WHO = new Set(['', '헌책방 주인', '연화']);
const LAST = { name: '…다음 장은, 당신 차례요.', empty: '이 책은 이제 슬픈 책이 아니오.', yeonhwa: '…고맙소.' };
const FIRST = { blame: '내 탓이다', forgive: '들었더라면', ask: '일어난 일이 될까 봐' };

// 모든 길: 2단계 마음 3가지 × 끝 갈래 3가지 → 4번 고르면 끝, 끝 줄은 고정
for (const [ki, kind] of ['blame', 'forgive', 'ask'].entries()) {
  for (const [ei, end] of ['name', 'empty', 'yeonhwa'].entries()) {
    let st = epiNew();
    st = epiChoose(st, 0);
    assert.strictEqual(st.step, 1);
    st = epiChoose(st, ki);
    assert.strictEqual(st.kind, kind);
    const v = epiView(st);   // 3단계: 첫마디가 고른 마음에 맞고, 이름이 떠오르는 줄이 "옅어지" 지문
    assert.ok(v.lines[0][1].includes(FIRST[kind]), `${kind} 첫마디`);
    assert.ok(v.lines[v.reveal][1].includes('옅어지'), '이름 떠오르는 줄');
    st = epiChoose(st, 0);
    st = epiChoose(st, ei);
    assert.strictEqual(st.end, end);
    const e = epiView(st);
    assert.ok(e.done && e.choices.length === 0);
    assert.strictEqual(e.lines[e.lines.length - 1][1], LAST[end], `${end} 마지막 줄`);
    assert.strictEqual(epiChoose(st, 0), st, '끝난 뒤엔 그대로');
  }
}

// 고른 말에 주인이 먼저 대답함: 1단계 세 가지 → 2단계 첫 줄이 서로 다름, 3단계 '이분들은…' → 4단계 첫 줄이 그 대답
const amumFirst = [0, 1, 2].map((i) => epiView(epiChoose(epiNew(), i)).lines[0][1]);
assert.strictEqual(new Set(amumFirst).size, 3, '1단계 선택마다 다른 대답');
amumFirst.forEach((t) => assert.ok(t.includes('내력'), '대답 뒤 내력으로 넘어감'));
const at3 = epiChoose(epiChoose(epiNew(), 0), 0);
assert.ok(epiView(epiChoose(at3, 1)).lines[0][1].includes('제 길로'), "'이분들은…' 대답");
assert.ok(epiView(epiChoose(at3, 0)).lines[0][1].includes('당신 자리'), "'빈 줄은요?' 는 바로 자리 이야기");

// 잘못된 번호는 무시
const s0 = epiNew();
assert.strictEqual(epiChoose(s0, 9), s0);
assert.strictEqual(epiChoose(s0, -1), s0);

// 모든 줄: 말하는 이는 정해진 셋, 지문은 괄호, 한 줄 80자 이하 (AI 가 만든 줄에도 같은 기준을 씀)
const all = [...EPI_STEPS.flatMap((s) => [...s.lines, ...Object.values(s.first || {}).flat()]), ...Object.values(EPI_ENDS).flatMap((e) => e.lines)];
for (const [who, text] of all) {
  assert.ok(WHO.has(who), `말하는 이: ${who}`);
  assert.ok(text.length <= 80, `80자 초과: ${text}`);
  if (!who) assert.ok(/^\(.*\)$/.test(text), `지문은 괄호: ${text}`);
}
// 연화의 목소리는 끝 갈래 ③에서 한 번만
assert.strictEqual(all.filter(([w]) => w === '연화').length, 1);
// 설정표를 뒤집는 말이 대본에 없음
assert.ok(!all.some(([, t]) => /밀었|떠밀|돌쇠.*죽|순이.*(우물|죽)/.test(t)));

// AI 가 쓴 대사·선택지 끼우기: 선택지는 문장만 바뀌고 고르는 번호의 뜻은 그대로, 모양이 틀리면 대본
const { epiUseAI } = require('./epilogue.js');
const A = { lines: [['헌책방 주인', '어서 오시오.'], ['', '(방울이 운다.)']], choices: ['가', '나', '다'] };
const v0 = epiUseAI(epiNew(), epiView(epiNew()), A);
assert.deepStrictEqual(v0.lines, A.lines); assert.deepStrictEqual(v0.choices, A.choices);
assert.strictEqual(epiChoose(epiNew(), 2).kind, 'origin');   // AI 문장이어도 3번째는 '사연을 물음'
const scr = epiView(epiNew());
assert.strictEqual(epiUseAI(epiNew(), scr, null), scr);   // 키 없음·실패
assert.strictEqual(epiUseAI(epiNew(), scr, { lines: [['돌쇠', '…'], ['', '(…)']] }), scr);   // 정해진 사람만 말함
assert.deepStrictEqual(epiUseAI(epiNew(), scr, { ...A, choices: ['가'] }).choices, scr.choices);   // 선택지 수가 다르면 대본 선택지
const led = epiChoose(epiChoose(epiNew(), 0), 0);   // 3단계 장부
assert.deepStrictEqual(epiUseAI(led, epiView(led), A).lines, epiView(led).lines, '이름 떠오르는 지문이 없으면 대본');
const ledAI = epiUseAI(led, epiView(led), { lines: [['헌책방 주인', '그렇소.'], ['', '(빈자리에 이름이 떠오른다.)']], choices: ['가', '나'] });
assert.strictEqual(ledAI.reveal, 1);
const blank = epiChoose(led, 0), blankAI = epiUseAI(blank, epiView(blank), { lines: A.lines, choices: ['가', '나', '다'] });
assert.deepStrictEqual(blankAI.choices, epiView(blank).choices, '끝 갈래 선택지는 늘 대본');
const endV = epiView(epiChoose(blank, 2)); assert.strictEqual(epiUseAI(epiChoose(blank, 2), endV, A), endV, '끝 장면은 늘 대본');

console.log('epilogue OK');
