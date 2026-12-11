/**
 * ESCAPE 로비 + 인증(MySQL) + 실시간 채팅 서버 (Node 18+)
 *
 *   실행:  node server.js            → http://localhost:3000
 *          node server.js --port=5174
 *
 *   server/config.js      포트, 채널, 제한값, DB 설정 (.env 자동 로드)
 *   server/db.js          MySQL 커넥션 풀
 *   server/auth.js        회원가입 / 로그인 / 세션 API
 *   server/chat.js        실시간 채팅 (SSE + POST)
 *   server/saves.js       방 중간 저장 (로그인 계정, MySQL game_saves)
 *   server/static.js      lobby/ 화면 파일 제공
 *   server/yeonhwa-ai.js  3번 방 연화 '흐림' 대사 (ANTHROPIC_API_KEY 면 Claude, 아니면 OPENAI_API_KEY 로 OpenAI)
 *   server/http-utils.js  공통 도우미
 */
const http = require('http');
const { PORT } = require('./server/config');
const { checkConnection } = require('./server/db');
const { handleAuth } = require('./server/auth');
const { handleChat } = require('./server/chat');
const { handleSaves } = require('./server/saves');
const { serveStatic } = require('./server/static');
const { handleYeonhwaAI } = require('./server/yeonhwa-ai');   // 3번 방 연화 '흐림' 대사 (ANTHROPIC_API_KEY 나 OPENAI_API_KEY 있을 때만)
const { handleZeroAI } = require('./server/zero-ai');         // 1번 방 AI ZERO
const { handleJhohnoAI } = require('./lobby/rooms/room2/server/jhohno-ai');   // 2번 방 조오노 가족 '직접 말하기' (OPENAI_API_KEY 있을 때만)

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (handleAuth(req, res, url)) return;
  if (handleChat(req, res, url)) return;
  if (handleSaves(req, res, url)) return;
  if (handleYeonhwaAI(req, res, url)) return;
  if (handleZeroAI(req, res, url)) return;
  if (handleJhohnoAI(req, res, url)) return;
  serveStatic(url, res);
});

server.listen(PORT, () => {
  console.log(`ESCAPE 로비 + 채팅 서버 실행 중 → http://localhost:${PORT}`);
  checkConnection();
});
