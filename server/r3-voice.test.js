/* 후일담 목소리 만들기 점검 (실제 ElevenLabs·OpenAI 는 부르지 않음, fetch 를 가짜로 바꿈):  node server/r3-voice.test.js */
const assert = require('assert');
const MP3 = () => ({ ok: true, arrayBuffer: async () => new TextEncoder().encode('MP3').buffer });   // 가짜 ElevenLabs
const AI = () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify({   // 가짜 OpenAI: 1단계 후일담 대사
  lines: [{ who: '', text: '(방울이 딸랑 운다.)' }, { who: '헌책방 주인', text: '어서 오시오.' }], choices: ['가요', '나요', '다요'] }) } }] }) });
const calls = [];
global.fetch = async (url, o) => { calls.push({ url, o }); return url.includes('/chat/completions') ? AI() : MP3(); };
const { speak, speakLines } = require('./r3-voice');

(async () => {
  delete process.env.ELEVENLABS_API_KEY;
  assert.strictEqual(await speakLines([['헌책방 주인', '어서 오시오.']]), null);   // 키가 없으면 만들지 않음
  assert.strictEqual(calls.length, 0);

  Object.assign(process.env, { ELEVENLABS_API_KEY: 'k', ELEVENLABS_VOICE_OWNER: 'owner-id', ELEVENLABS_VOICE_NARRATOR: 'narr-id', ELEVENLABS_MODEL: 'eleven_v4' });
  const b64 = Buffer.from('MP3').toString('base64');
  assert.deepStrictEqual(await speakLines([['헌책방 주인', '어서 오시오.'], ['', '(방울이 운다.)']]), [b64, b64]);
  assert.strictEqual(calls[0].url, 'https://api.elevenlabs.io/v1/text-to-speech/owner-id?output_format=mp3_44100_64');
  assert.strictEqual(calls[0].o.headers['xi-api-key'], 'k');
  assert.deepStrictEqual(JSON.parse(calls[0].o.body), { text: '어서 오시오.', model_id: 'eleven_v4', language_code: 'ko' });
  assert.match(calls[1].url, /narr-id/);
  assert.strictEqual(JSON.parse(calls[1].o.body).text, '방울이 운다.');   // 지문은 괄호를 벗겨 읽힘

  process.env.ELEVENLABS_MODEL = 'eleven_multilingual_v2';
  calls.length = 0; await speak('헌책방 주인', '그렇소.');
  assert.strictEqual(JSON.parse(calls[0].o.body).language_code, undefined);   // multilingual_v2 엔 language_code 를 보내지 않음

  delete process.env.ELEVENLABS_VOICE_NARRATOR;
  calls.length = 0; assert.strictEqual(await speak('', '(방울이 운다.)'), null); assert.strictEqual(calls.length, 0);   // 목소리 ID 가 없으면 그 줄은 소리 없이

  const ok = global.fetch; global.fetch = async () => ({ ok: false, status: 401 });
  assert.strictEqual(await speak('헌책방 주인', '그렇소.'), null);   // 실패하면 null → 화면은 자막만
  global.fetch = ok;

  process.env.ELEVENLABS_VOICE_NARRATOR = 'narr-id';
  // 무료 계정: 설정한 목소리가 402 paid_plan_required 면 기본 목소리로 다시 읽고, 그 뒤로도 기본 목소리
  calls.length = 0;
  global.fetch = async (url, o) => { calls.push({ url, o }); return /owner-id|narr-id/.test(url) ? { ok: false, status: 402, text: async () => '{"detail":{"code":"paid_plan_required"}}' } : MP3(); };
  assert.deepStrictEqual(await speakLines([['헌책방 주인', '그렇소.'], ['', '(방울이 운다.)']]), [b64, b64]);   // 한꺼번에 보낸 두 줄 모두 다시 읽힘
  assert.deepStrictEqual(calls.map((c) => c.url.match(/speech\/([^?]+)/)[1]), ['owner-id', 'narr-id', 'pqHfZKP75CvOlQylNhV4', 'JBFqnCBsd6RMkjVDRZzb']);
  calls.length = 0; assert.strictEqual(await speak('헌책방 주인', '그렇소.'), b64); assert.match(calls[0].url, /pqHfZKP75CvOlQylNhV4/);   // 그 뒤론 바로 기본 목소리
  let now = 0, most = 0;   // 무료 계정은 한 번에 2줄까지만 보냄 (넘으면 429)
  global.fetch = async () => { most = Math.max(most, ++now); await new Promise((r) => setTimeout(r, 20)); now--; return MP3(); };
  assert.deepStrictEqual(await speakLines(Array(5).fill(['헌책방 주인', '그렇소.'])), Array(5).fill(b64)); assert.strictEqual(most, 2);
  global.fetch = ok;

  // 후일담 처리 전체: AI 대사가 검사를 통과하면 줄마다 소리가 붙음
  Object.assign(process.env, { OPENAI_API_KEY: 'o', ELEVENLABS_VOICE_NARRATOR: 'narr-id' }); delete process.env.ANTHROPIC_API_KEY;
  const r = await require('./yeonhwa-ai').askEpilogue({ step: 0 });
  assert.strictEqual(r.lines.length, 2); assert.deepStrictEqual(r.voice, [b64, b64]);
  console.log('r3-voice OK');
})().catch((e) => { console.error(e); process.exit(1); });
