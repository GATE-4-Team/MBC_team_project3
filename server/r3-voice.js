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
const WAIT_MS = 7000;   // 한 줄이 이보다 오래 걸리면 그 줄은 소리 없이 (화면은 그동안 장면 전환 중)

// 한 줄 → mp3 base64, 못 만들면 null. 지문은 괄호를 벗겨 읽힘
async function speak(who, text) {
  const voice = who ? process.env.ELEVENLABS_VOICE_OWNER : process.env.ELEVENLABS_VOICE_NARRATOR;
  if (!process.env.ELEVENLABS_API_KEY || !voice) return null;
  const say = who ? text : text.replace(/^\(|\)$/g, '');
  const model = MODEL();
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), WAIT_MS);
  try {
    const r = await fetch(`${BASE()}/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`, {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY },
      // language_code 는 v3·v4 계열만 받음 (multilingual_v2 엔 보내지 않음). 목소리 설정은 녹음 때와 같은 기본값(안정 0.5, 유사 0.75)
      body: JSON.stringify({ text: say, model_id: model, ...(/^eleven_v[34]/.test(model) ? { language_code: 'ko' } : {}) }),
    });
    if (!r.ok) { console.warn(`[r3-voice] ElevenLabs ${r.status}`); return null; }
    return Buffer.from(await r.arrayBuffer()).toString('base64');
  } catch (e) { console.warn(`[r3-voice] ${e.name}`); return null; }
  finally { clearTimeout(timer); }
}

// 여러 줄을 한꺼번에 (기다리는 시간 = 가장 늦은 한 줄). 키가 없으면 만들지 않음
const speakLines = async (lines) => (process.env.ELEVENLABS_API_KEY ? Promise.all(lines.map(([who, text]) => speak(who, text))) : null);

module.exports = { speak, speakLines };
