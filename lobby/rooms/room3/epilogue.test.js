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

console.log('epilogue OK');
