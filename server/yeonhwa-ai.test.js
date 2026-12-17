/* 연화 '흐림' 대사 정리 점검:  node server/yeonhwa-ai.test.js */
const assert = require('assert');
const { tidy } = require('./yeonhwa-ai');

assert.strictEqual(tidy('"…비가 언제 그치려나."'), '…비가 언제 그치려나.');   // 따옴표 벗김
assert.strictEqual(tidy('「혼례 옷감이 곱구려」'), '혼례 옷감이 곱구려');
assert.strictEqual(tidy('아씨: 비가 그치지 않소.'), '비가 그치지 않소.');   // 머리말 제거
assert.strictEqual(tidy('아씨: "비가 그치지 않소."'), '비가 그치지 않소.');
['웨쳤소', '웨치는구려', '웨침이었소'].forEach((s) => assert.strictEqual(tidy(`돌쇠가 ${s}.`, 'open'), `돌쇠가 ${s.replace('웨', '외')}.`));   // AI 오탈자
assert.strictEqual(tidy(''), null);
assert.strictEqual(tidy(undefined), null);
// 정답·결말이 섞이면 버림 → 게임은 대본 대사를 씀
['영모당이오', '꽃순이 그랬소', '돌쇠를 기다렸소', '나는 연화요', '나는 이미 죽었소', '아버님이 밀었소'].forEach((s) => assert.strictEqual(tidy(s), null, s));
assert.ok(tidy('가'.repeat(250)).length <= 130);   // 너무 길면 자름
assert.strictEqual(tidy('첫 줄\n둘째 줄'), '첫 줄 둘째 줄');   // 줄바꿈은 공백으로
// 하인 이름은 세책본 2장부터 허용, 각 장의 답은 그 장에서 막음
assert.strictEqual(tidy('돌쇠는 말수가 적소.', 'open'), '돌쇠는 말수가 적소.');
assert.strictEqual(tidy('어멈을 미워할 수 없소.', 'truth'), '어멈을 미워할 수 없소.');
assert.strictEqual(tidy('돌쇠는 말수가 적소.', 'page2'), null);
assert.strictEqual(tidy('순이가 보고 싶소.', 'page'), null);
assert.strictEqual(tidy('순이가 보고 싶소.', 'truth'), '순이가 보고 싶소.');
['나는 연화요', '나는 이미 죽었소', '우물에 잠든 이요'].forEach((s) => assert.strictEqual(tidy(s, 'page2'), null, s));
assert.strictEqual(tidy('돌쇠요', 'hack'), null);   // 모르는 장이면 1장처럼 엄하게
assert.strictEqual(tidy('어멈 말은 돌쇠가 본 것과 어긋나오.', 'open'), null);   // 2장 퍼즐 실마리
assert.strictEqual(tidy('아씨로서 답한다. 대본의 뜻은 유지한다. 나도 모르겠소.', 'truth'), null);   // 지시문 되뇜
assert.strictEqual(tidy('아씨가 아는 것에 따르면 기억나지 않소.', 'page2'), null);

// 애기씨가 아는 것: 장에 맞게 쌓이고, 정답은 들어 있지 않음
const { knows } = require('./yeonhwa-ai');
const k0 = knows({}), k1 = knows({ stage: 'open', met: ['park', 'evil'], items: ['note', 'x'] }), k4 = knows({ stage: 'page2', t1: true, t2: true, lid: true });
assert.strictEqual(k0.stage, 'locked'); assert.match(k0.text, /자물쇠/); assert.doesNotMatch(k0.text, /돌쇠|어멈/);
assert.match(k1.text, /박 서방: 대문은/); assert.doesNotMatch(k1.text, /evil|돌쇠: 해시/); assert.match(k1.text, /창틈 쪽지/);
assert.doesNotMatch(k1.text, /거짓/);   // 2장엔 누가 거짓말했는지 모름
assert.match(knows({ stage: 'truth' }).text, /거짓/);
[k0, k1, k4, knows({ stage: 'page', t1: true, t2: true })].forEach((k) => assert.doesNotMatch(k.text, /영모|연화|돌쇠를 만나|죽/));

// 하인 되묻기: 하인마다 끝내 말하지 않는 것을 대답에서 거름
const { SERVANT } = require('./yeonhwa-ai');
assert.strictEqual(tidy('돌쇠가 아씨를 기다렸다 하오.', 'truth', SERVANT.dolsoe.ban), null);
assert.strictEqual(tidy('어멈이 그 밤 사랑채에 갔다 하오.', 'open', SERVANT.eommeom.ban), null);
assert.strictEqual(tidy('박 서방이 우물 속엔 무엇이 있는지 모른다 하오.', 'truth', SERVANT.park.ban), null);
assert.strictEqual(tidy('돌쇠가 순이는 착한 아이였다 하오.', 'open', SERVANT.dolsoe.ban), '돌쇠가 순이는 착한 아이였다 하오.');
Object.values(SERVANT).forEach((s) => [s.open, s.truth].forEach((t) => assert.doesNotMatch(t, /연화|죽었|돌쇠를 연모|만나러/)));   // 하인 표에도 정답 없음

// 후일담 AI 대답 확인: 모양·말투·설정이 어긋나면 null (→ 대본)
const { epiCheck } = require('./yeonhwa-ai');
const E = (lines, choices) => JSON.stringify({ lines: lines.map(([who, text]) => ({ who, text })), choices });
const good = E([['헌책방 주인', '어서 오시오. 그 책이구려.'], ['', '방울이 딸랑 운다.']], ['책 속에 있었어요.', '저절로 생겼어요.', '무슨 사연이에요?']);
assert.deepStrictEqual(epiCheck('```json\n' + good + '\n```', 0).lines[1], ['', '(방울이 딸랑 운다.)']);   // 코드 표시 벗김, 지문은 괄호로
assert.strictEqual(epiCheck('그냥 글', 0), null);
assert.strictEqual(epiCheck(E([['헌책방 주인', '어서 오세요.'], ['', '(…)']], ['가', '나', '다']), 0), null);   // 하오체 아님
assert.strictEqual(epiCheck(E([['헌책방 주인', '진사가 딸을 밀었소.'], ['', '(…)']], ['가', '나', '다']), 0), null);   // 설정 뒤집기
assert.strictEqual(epiCheck(E([['헌책방 주인', '순이는 시집가 잘 살았다 하오.'], ['', '(…)']], ['가', '나', '다']), 0), null);   // 순이의 뒤는 모름
assert.strictEqual(epiCheck(E([['연화', '고맙소.'], ['', '(…)']], ['가', '나', '다']), 0), null);   // 정해진 사람만
assert.ok(epiCheck(good, 1));   // 선택지 수는 단계마다 (2단계도 3개)
assert.strictEqual(epiCheck(good, 2), null);   // 장부 단계: 선택지 2개, 이름이 떠오르는 지문 필요
assert.ok(epiCheck(E([['헌책방 주인', '그렇소.'], ['', '(빈자리에 이름이 떠오른다.)']], ['빈 줄은요?', '그분들은요?']), 2));
assert.deepStrictEqual(epiCheck(E([['헌책방 주인', '당신 자리요.'], ['', '(붓을 내민다.)']], []), 3).choices, []);   // 끝 선택지는 대본
assert.strictEqual(epiCheck(E([['헌책방 주인', '그렇소.'], ['', '(이름이 떠오른다.)']], ['맨 아래 빈 줄은 뭐냐고 물어본다', '그분들은요?']), 2), null);   // 선택지가 설명이면 버림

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
