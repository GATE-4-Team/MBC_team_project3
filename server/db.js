/* MySQL 커넥션 풀 (mysql2/promise) */
const mysql = require('mysql2/promise');
const { DB } = require('./config');

const pool = mysql.createPool({
  host: DB.host,
  port: DB.port,
  user: DB.user,
  password: DB.password,
  database: DB.database,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true,
});

async function checkConnection() {
  try {
    await pool.query('SELECT 1');
    console.log(`MySQL 연결 완료 → ${DB.user}@${DB.host}:${DB.port}/${DB.database}`);
  } catch (err) {
    console.warn(`[경고] MySQL 연결 실패 (${err.code || err.message}) — .env 설정과 MySQL 서버 실행 여부를 확인해 주세요.`);
  }
}

module.exports = { pool, checkConnection };
