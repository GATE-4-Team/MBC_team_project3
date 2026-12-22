/* 화면이 함께 보는 상태. 게임 흐름(flow.js)은 React 밖에서 길게 이어지는 연출이라, 상태를 컴포넌트 밖에 두고 양쪽에서 씀 */
import { useSyncExternalStore } from 'react';

let state = {
  ready: false,    // 방 파일(lobby/rooms)까지 다 불러왔는지
  intro: false,    // 로그인 화면 앞 인트로 영상이 떠 있는지 ('again' = 다시 보기)
  screen: null,    // 'scr-auth' | 'scr-select' | 'scr-game' | 'scr-result'
  shown: 0,        // 화면을 띄운 횟수 (같은 화면을 다시 띄워도 채팅 창을 처음 모습으로)
  user: null,      // 닉네임
  account: null,   // 회원이면 계정 정보, 게스트면 null
  saves: {},       // 계정의 중간 저장: 방 순번(0부터) → 판 정보
  run: null,       // 지금 하는 판 (window.G 와 같은 것, flow.js startGame)
  result: null,    // 마지막 결과
  modal: null,     // { title, body }
  bot: false,      // 로비 안내 AI 창이 열려 있는지 (채팅 창과 둘 중 하나만 폄)
};
const listeners = new Set();
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };

export const get = () => state;
export function set(patch) { state = { ...state, ...patch }; listeners.forEach((f) => f()); }
export const useStore = () => useSyncExternalStore(subscribe, get);

export const show = (screen) => set({ screen, shown: state.shown + 1, bot: false });
export const openModal = (title, body) => set({ modal: { title, body } });
export const closeModal = () => set({ modal: null });
