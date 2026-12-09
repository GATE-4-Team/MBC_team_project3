/* =========================================================
   🎙️ 1번 방(room1) AI ZERO 전용 백엔드 핸들러 (server/zero-ai.js)
   - .env의 OPENAI_API_KEY를 안전하게 읽어 OpenAI 호출
   ========================================================= */
const { readJSON, json } = require('./http-utils');

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const BASE = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');

async function askZero({ systemPrompt, messages }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.75,
        max_tokens: 260,
        messages: [
          { role: 'system', content: systemPrompt || '' },
          ...(Array.isArray(messages) ? messages : [])
        ]
      })
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch (err) {
    return null;
  }
}

function handleZeroAI(req, res, url) {
  if (url.pathname !== '/ai/zero-chat') return false;
  if (req.method !== 'POST') {
    json(res, 405, { error: 'POST only' });
    return true;
  }
  if (!process.env.OPENAI_API_KEY) {
    json(res, 200, { reply: null });
    return true;
  }

  readJSON(req, 8192)
    .then(askZero, () => null)
    .then((reply) => json(res, 200, { reply }));
  return true;
}

module.exports = { handleZeroAI };