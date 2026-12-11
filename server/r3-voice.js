/**
 * 3번 방 후일담: AI 가 새로 쓴 대사를 녹음과 같은 목소리로 읽기 (ElevenLabs 글→음성)
 *   yeonhwa-ai.js askEpilogue 가 검사를 통과한 AI 대사에만 부름 → 아무 글이나 읽어 주는 창구는 없음 (비용·악용 막기)
 *   환경 변수:  ELEVENLABS_API_KEY        (없으면 늘 null → 화면은 자막만)
 *              ELEVENLABS_VOICE_OWNER    헌책방 주인 목소리 ID
 *              ELEVENLABS_VOICE_NARRATOR 지문(괄호 글)을 읽는 목소리 ID (없으면 지문은 소리 없이)
 *              ELEVENLABS_MODEL          (기본 eleven_v4: 녹음을 만든 모델)   ELEVENLABS_BASE_URL (기본 https://api.elevenlabs.io, 시험용)
 *   키는 서버에만 있음. 브라우저엔 만든 mp3 를 base64 로 대사 옆에 실어 보냄
 */
const MODEL = () => process.env.ELEVENLABS_MODEL || 'eleven_v4';
const BASE = () => (process.env.ELEVENLABS_BASE_URL || 'https://api.elevenlabs.io').replace(/\/$/, '');
const WAIT_MS = 7000;   // 목소리 만들기는 한 번 요청에 이 시간까지. 넘긴 줄은 소리 없이 (화면은 그동안 장면 전환 중)
// 무료 계정은 라이브러리 목소리를 API로 못 씀(402 paid_plan_required) → 그 뒤로는 ElevenLabs 기본 목소리로 읽음
// 유료로 올린 뒤 서버를 다시 켜면 .env 에 적은 목소리로 돌아감
const FREE_VOICE = { owner: 'pqHfZKP75CvOlQylNhV4', narrator: 'JBFqnCBsd6RMkjVDRZzb' };   // Bill(나이 든 남자) / George(이야기꾼)
let freePlan = false;

// 한꺼번에 보내는 줄 수: 무료 계정은 2줄까지(넘으면 429)
let busy = 0; const waiting = [];
async function slot(fn) {
  while (busy >= (freePlan ? 2 : 8)) await new Promise((r) => waiting.push(r));
  busy++;
  try { return await fn(); } finally { busy--; waiting.shift()?.(); }
}

// 한 줄 → mp3 base64, 못 만들면 null. 지문은 괄호를 벗겨 읽힘. until: 이 시각까지 못 만들면 null
async function speak(who, text, until = Date.now() + WAIT_MS) {
  const set = who ? process.env.ELEVENLABS_VOICE_OWNER : process.env.ELEVENLABS_VOICE_NARRATOR;
  if (!process.env.ELEVENLABS_API_KEY || !set) return null;
  const free = FREE_VOICE[who ? 'owner' : 'narrator'];
  const say = who ? text : text.replace(/^\(|\)$/g, '');
  const model = MODEL();
  const r = await slot(async () => {
    const left = until - Date.now(), voice = freePlan ? free : set;
    if (left <= 0) return { why: 'AbortError' };
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), left);
    try {
      const res = await fetch(`${BASE()}/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`, {
        method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY },
        // language_code 는 v3·v4 계열만 받음 (multilingual_v2 엔 보내지 않음). 목소리 설정은 녹음 때와 같은 기본값(안정 0.5, 유사 0.75)
        body: JSON.stringify({ text: say, model_id: model, ...(/^eleven_v[34]/.test(model) ? { language_code: 'ko' } : {}) }),
      });
      if (res.ok) return { mp3: Buffer.from(await res.arrayBuffer()).toString('base64') };
      return { status: res.status, paid: res.status === 402 && voice !== free && /paid_plan_required/.test(await res.text().catch(() => '')) };
    } catch (e) { return { why: e.name }; }
    finally { clearTimeout(timer); }
  });
  if (r.mp3) return r.mp3;
  if (r.paid) {   // 여러 줄을 한꺼번에 보내므로, 기본 목소리로 안 읽은 줄은 모두 다시
    if (!freePlan) console.warn('[r3-voice] 무료 계정이라 설정한 목소리를 못 씀 → 기본 목소리로 읽음');
    freePlan = true;
    return speak(who, text, until);
  }
  console.warn(`[r3-voice] ${r.why || `ElevenLabs ${r.status}`}`); return null;
}

// 여러 줄을 한꺼번에 (모두 합쳐 WAIT_MS 안에). 키가 없으면 만들지 않음
const speakLines = async (lines) => {
  if (!process.env.ELEVENLABS_API_KEY) return null;
  const until = Date.now() + WAIT_MS;
  return Promise.all(lines.map(([who, text]) => speak(who, text, until)));
};

module.exports = { speak, speakLines };
