/* 방 목록 — 각 방은 rooms/roomN/ 폴더의 파일들이 defineRoom() 으로 스스로 등록함
   새 방 추가: rooms/room5/ 폴더를 만들고 frontend/index.html 에 그 방 파일들을 추가 */
const ROOMS = [];
function defineRoom(n, data) { ROOMS[n - 1] = Object.assign(ROOMS[n - 1] || {}, data); }
const CONCEPT = { summer: '여름', winter: '겨울', abroad: '해외', puzzle: '퍼즐', domestic: '국내', cyber: 'SF', fantasy: '판타지' };   // fantasy: 2번 방   // cyber: 1번 방
const TIME_LIMIT = 6000;
