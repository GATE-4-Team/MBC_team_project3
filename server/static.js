/* 정적 파일 제공 (lobby/ 폴더) */
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./config');

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4' };

function serveStatic(url, res) {
  let name;
  try { name = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }   // 깨진 %주소가 서버 전체를 끄지 않게
  let file = path.normalize(path.join(ROOT, name));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }   // ../ 로 밖의 파일 접근 차단
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
}

module.exports = { serveStatic };
