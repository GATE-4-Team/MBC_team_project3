/* 연화 '흐림' 대사 정리 점검:  node server/yeonhwa-ai.test.js */
const assert = require('assert');
const { tidy } = require('./yeonhwa-ai');

assert.strictEqual(tidy('"…비가 언제 그치려나."'), '…비가 언제 그치려나.');   // 따옴표 벗김
assert.strictEqual(tidy('「혼례 옷감이 곱구려」'), '혼례 옷감이 곱구려');
assert.strictEqual(tidy('아씨: 비가 그치지 않소.'), '비가 그치지 않소.');   // 머리말 제거
assert.strictEqual(tidy('아씨: "비가 그치지 않소."'), '비가 그치지 않소.');
assert.strictEqual(tidy(''), null);
assert.strictEqual(tidy(undefined), null);
// 정답·결말이 섞이면 버림 → 게임은 대본 대사를 씀
['영모당이오', '꽃순이 그랬소', '돌쇠를 기다렸소', '나는 연화요', '나는 이미 죽었소', '아버님이 밀었소'].forEach((s) => assert.strictEqual(tidy(s), null, s));
assert.ok(tidy('가'.repeat(150)).length <= 80);   // 너무 길면 자름
assert.strictEqual(tidy('첫 줄\n둘째 줄'), '첫 줄 둘째 줄');   // 줄바꿈은 공백으로

// Claude 응답에서 대사 글자만 꺼냄 (생각 블록은 건너뜀, 거절이면 대본 대사로)
const { textOf, askClaude } = require('./yeonhwa-claude');
assert.strictEqual(textOf({ stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '비가 그치지 않소.' }] }), '비가 그치지 않소.');
assert.strictEqual(textOf({ stop_reason: 'refusal', content: [{ type: 'text', text: '…' }] }), null);
assert.strictEqual(textOf({ stop_reason: 'end_turn', content: [] }), null);
assert.strictEqual(textOf(undefined), null);

// 키가 비어 있어도 서버가 죽지 않고 null (→ 대본 대사)
const saved = process.env.ANTHROPIC_API_KEY; delete process.env.ANTHROPIC_API_KEY;
askClaude('시험', '안녕').then((line) => {
  assert.strictEqual(line, null);
  if (saved !== undefined) process.env.ANTHROPIC_API_KEY = saved;
  console.log('yeonhwa-ai OK');
});
