/**
 * 3번 방 「붉은 댕기」 — 연화 아씨 대사를 Claude 로 만들기 (yeonhwa-ai.js 가 ANTHROPIC_API_KEY 있을 때 부름)
 *   환경 변수:  ANTHROPIC_API_KEY  (Claude Console 에서 만든 키)
 *              ANTHROPIC_MODEL    (기본 claude-haiku-5-5: 짧은 대사라 가장 싸고 빠른 모델)
 *   실패·거절·시간 초과면 null → 게임은 대본 대사를 씀. 키는 서버에만 있음 (브라우저로 보내지 않음)
 */
const { default: Anthropic } = require('@anthropic-ai/sdk');

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
let client;   // .env 를 읽은 뒤 처음 부를 때 만듦 (ANTHROPIC_API_KEY 는 SDK 가 직접 읽음)

// 응답에서 대사 글자만 꺼냄. 안전 거절(refusal)이면 null
function textOf(msg) {
  if (!msg || msg.stop_reason === 'refusal') return null;
  const text = (msg.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  return text || null;
}

async function askClaude(system, user, maxTokens = 1024, timeout = 8000) {
  // 게임 화면이 "…" 로 기다리므로 8초에 끊고 다시 시도하지 않음 (실패하면 대본 대사가 대신 나옴)
  try {
    client ??= new Anthropic({ timeout: 8000, maxRetries: 0 });   // 키가 비면 여기서 오류 → 아래에서 null
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: maxTokens,             // 대사는 짧지만 생각(thinking) 토큰도 여기서 함께 씀 (후일담 JSON 은 더 크게)
      output_config: { effort: 'low' },  // 한두 문장 대사라 깊이 생각할 필요 없음 → 빠르고 쌈
      system,
      messages: [{ role: 'user', content: user }],
    }, { timeout });
    return textOf(msg);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) console.warn('[yeonhwa-claude] 키가 잘못됨 (401)');
    else if (e instanceof Anthropic.RateLimitError) console.warn('[yeonhwa-claude] 요청이 너무 많음 (429)');
    else if (e instanceof Anthropic.APIError) console.warn(`[yeonhwa-claude] ${e.status ?? e.name}`);
    else console.warn(`[yeonhwa-claude] ${e.name}`);
    return null;
  }
}

module.exports = { askClaude, textOf, MODEL };
