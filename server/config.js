/* 서버 설정값 */
const path = require('path');

const PORT = Number((process.argv.find((a) => a.startsWith('--port=')) || '').split('=')[1] || process.env.PORT || 3000);
const ROOT = path.join(__dirname, '..', 'lobby');        // 화면 파일이 있는 폴더
const CHANNELS = new Set(['lobby', 'room-1', 'room-2', 'room-3', 'room-4']);
const HISTORY_MAX = 50;                                  // 채널별로 기억할 최근 메시지 수
const RATE = { windowMs: 3000, max: 5 };                 // 3초에 5개까지 (도배 방지)

module.exports = { PORT, ROOT, CHANNELS, HISTORY_MAX, RATE };
