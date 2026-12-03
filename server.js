/**
 * ESCAPE 로비 + 실시간 채팅 서버  (의존성 없음 · Node 18+)
 *
 *   실행:  node server.js            → http://localhost:3000
 *          node server.js --port=5174
 *
 *   server/config.js      포트, 채널, 제한값
 *   server/chat.js        실시간 채팅 (SSE + POST)
 *   server/static.js      lobby/ 화면 파일 제공
 *   server/yeonhwa-ai.js  3번 방 연화 '흐림' 대사 (OpenAI, 환경 변수 OPENAI_API_KEY)
 *   server/http-utils.js  공통 도우미
 */
const http = require('http');
const { PORT } = require('./server/config');
const { handleChat } = require('./server/chat');
const { serveStatic } = require('./server/static');
const { handleYeonhwaAI } = require('./server/yeonhwa-ai');   // 3번 방 연화 '흐림' 대사 (OPENAI_API_KEY 있을 때만)

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (handleChat(req, res, url)) return;
  if (handleYeonhwaAI(req, res, url)) return;
  serveStatic(url, res);
});

server.listen(PORT, () => console.log(`ESCAPE 로비 + 채팅 서버 실행 중 → http://localhost:${PORT}`));
