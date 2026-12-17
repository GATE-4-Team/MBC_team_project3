import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// 개발할 때(npm run dev)는 화면만 여기서 주고, 나머지(방 게임·스타일·소리·API)는 FastAPI 서버(5174)에서 가져옴
const proxy = Object.fromEntries(['/api', '/chat', '/ai', '/rooms', '/css', '/js', '/audio', '/img', '/video'].map((p) => [p, 'http://localhost:5174']));

export default defineConfig({ plugins: [react()], server: { proxy } });
