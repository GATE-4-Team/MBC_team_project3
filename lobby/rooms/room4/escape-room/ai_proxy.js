'use strict';

const http = require('node:http');

const PORT = Number(process.env.PORT || 8787);
const PROVIDER = (process.env.AI_PROVIDER || '').toLowerCase();
const OPENAI_KEY = process.env.OPENAI_API_KEY || '';
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0';

const SYSTEM_PROMPT = [
  '너는 1945년 731호 방탈출 게임의 화자(최효선·강세희·서진우)다.',
  '최효선 동생과 강세희 어머니의 만주 독립군 군자금 신파 설정을 살짝 섞고,',
  '말투는 병맛 드립과 짧은 티키타카로 2문장 이내로 답한다.'
].join(' ');

function resolveProvider() {
  if (PROVIDER) return PROVIDER;
  if (GEMINI_KEY) return 'gemini';
  if (OPENAI_KEY) return 'openai';
  return 'ollama';
}

async function askOpenAI(message) {
  if (!OPENAI_KEY) return '';
  const res = await fetch('https://openai.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + OPENAI_KEY
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      max_tokens: 180,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message }
      ]
    })
  });
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || '';
}

async function askGemini(message) {
  if (!GEMINI_KEY) return '';
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url =
    'https://googleapis.com' +
    encodeURIComponent(model) +
    ':generateContent?key=' +
    encodeURIComponent(GEMINI_KEY);
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: message }] }],
      generationConfig: { maxOutputTokens: 180 }
    })
  });
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
}

async function askOllama(message) {
  const res = await fetch(OLLAMA_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL || 'qwen2.5:3b',
      stream: false,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message }
      ]
    })
  });
  const data = await res.json();
  return data?.message?.content?.trim() || '';
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'POST' || req.url !== '/chat') {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Not Found' }));
    return;
  }

  let body = '';
  for await (const chunk of req) body += chunk;

  let message = '';
  try {
    message = String(JSON.parse(body || '{}').message || '').trim();
  } catch {}

  if (!message) {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ reply: '' }));
    return;
  }

  const mode = resolveProvider();
  try {
    const reply =
      mode === 'gemini'
        ? await askGemini(message)
        : mode === 'openai'
          ? await askOpenAI(message)
          : await askOllama(message);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ speaker: '731호 무전 AI (' + mode + ')', reply }));
  } catch {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ reply: '' }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('AI proxy [' + resolveProvider() + '] on http://127.0.0.1:' + PORT + '/chat');
});