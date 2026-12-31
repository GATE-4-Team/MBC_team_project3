import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { applyFit } from './fit.js';
import { onGameMessage, restoreSession } from './flow.js';
import { set } from './store.js';

applyFit(); addEventListener('resize', applyFit);
// 뼈대를 바로 그림 → index.html 의 defer 파일들(연출 엔진, 방 파일)이 #scr-game, #fx 등을 찾을 수 있게
flushSync(() => createRoot(document.getElementById('root')).render(<App />));

// DOMContentLoaded 는 defer 파일이 모두 실행된 뒤에 옴 → 그때부터 방 목록(ROOMS)을 쓸 수 있음
addEventListener('DOMContentLoaded', () => {
  set({ ready: true });
  addEventListener('message', onGameMessage);
  restoreSession();
});
