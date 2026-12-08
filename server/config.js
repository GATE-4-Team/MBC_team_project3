/* 서버 설정값 (.env 자동 로드 포함) */
const fs = require('fs');
const path = require('path');

/* 프로젝트 루트의 .env 파일을 process.env 로 읽기 (이미 설정된 환경변수는 유지) */
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (key && process.env[key] === undefined) process.env[key] = val;
  }
}

const PORT = Number((process.argv.find((a) => a.startsWith('--port=')) || '').split('=')[1] || process.env.PORT || 3000);
const ROOT = path.join(__dirname, '..', 'lobby');        // 화면 파일이 있는 폴더
const CHANNELS = new Set(['lobby', 'room-1', 'room-2', 'room-3', 'room-4']);
const HISTORY_MAX = 50;                                  // 채널별로 기억할 최근 메시지 수
const RATE = { windowMs: 3000, max: 5 };                 // 3초에 5개까지 (도배 방지)

const DB = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'auth_db',
};

const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);

module.exports = { PORT, ROOT, CHANNELS, HISTORY_MAX, RATE, DB, BCRYPT_ROUNDS };
