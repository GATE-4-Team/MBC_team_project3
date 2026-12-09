/* 3번 방 나레이션 — 중요한 순간에 해설 한 줄을 대화창에 띄우고(소리를 꺼도 보임) 소리 내어 읽어 줌.
   목소리: 지금은 브라우저에 든 한국어 음성(Edge 는 자연스러운 음성, 크롬은 기계음에 가까움).
   녹음 파일로 바꾸기: voice/<id>.mp3 를 넣고 아래 RECORDED 에 그 id 를 적으면, 그 줄만 브라우저 음성 대신 파일을 틂.
   크기는 로비의 소리 설정(켜기/끄기, 효과음 볼륨)을 따름. bubble·queue·sfxVol 은 main.js 것 */
const NARR = {
  start: '빗소리가 창호지를 두드린다. 책장 속 별당, 문 너머에서 누군가 나를 부른다.',
  lit: '불빛 아래, 보이지 않던 글자가 하나둘 떠오른다.',
  open: '자물쇠가 풀리고 문이 열린다. 빗속에 선 애기씨의 얼굴은 핏기 하나 없이 창백하다.',
  truth: '거짓 하나가 무너졌다. 그날 밤, 누군가는 모든 것을 보고 있었다.',
  lid: '무거운 돌 뚜껑이 밀려난다. 우물 아래에서 차가운 물비린내가 올라온다.',
  page: '젖은 마지막 장과 붉은 댕기. 책의 빈칸이 이름 하나를 기다리고 있다.',
  page2: '빗소리가 문득 멎는다. 아직 불리지 못한 이름이 하나 더 남았다.',
  ja: '어느새 자시. 멀리서 종이 울리고, 빗줄기가 한층 굵어진다.',
  chuk: '축시에 접어든다. 등잔 불꽃이 가늘게 떨린다. 밤이 얼마 남지 않았다.',
};
const RECORDED = [];   // 예: ['start', 'open'] → voice/start.mp3, voice/open.mp3 를 틂

let narrQ = Promise.resolve(), narrAudio = null, narrOff = false, narrOk;
// 브라우저는 이 창에서 첫 클릭·키 입력이 있기 전엔 소리를 막음 → 그때까지 기다리되, 15초가 지나면 그 줄의 목소리는 건너뜀 (글은 이미 떠 있음)
const narrUnlocked = new Promise((r) => { narrOk = r; });
addEventListener('pointerdown', () => narrOk(), { once: true });
addEventListener('keydown', () => narrOk(), { once: true });
addEventListener('pagehide', () => hushNarr());

// 음성 목록은 늦게 채워짐 (처음 부르면 빈 목록) → 채워질 때까지 잠깐 기다림
const voiceList = () => new Promise((r) => {
  const now = speechSynthesis.getVoices(); if (now.length) return r(now);
  speechSynthesis.addEventListener('voiceschanged', () => r(speechSynthesis.getVoices()), { once: true });
  setTimeout(() => r(speechSynthesis.getVoices()), 2000);
});
window.speechSynthesis?.getVoices();   // 미리 불러오기 시작
async function koVoice() {
  const vs = (await voiceList()).filter((v) => /^ko/i.test(v.lang));
  return vs.find((v) => /Natural|Online|Neural/i.test(v.name)) || vs.find((v) => /Google/i.test(v.name)) || vs[0];   // Edge 자연 음성 > 크롬 Google > 윈도우 기본(Heami)
}
function speak(id) {
  return new Promise((done) => {
    const v = sfxVol(); if (narrOff || !v) return done();
    setTimeout(done, 20000);   // 끝났다는 알림이 안 오는 브라우저가 있어 다음 줄이 막히지 않게
    const tts = async () => {
      const ko = window.speechSynthesis && await koVoice(); if (!ko || narrOff) return done();   // 한국어 음성이 없으면 글만
      const u = Object.assign(new SpeechSynthesisUtterance(NARR[id]), { voice: ko, lang: ko.lang, rate: 0.92, pitch: 0.85, volume: v });
      u.onend = u.onerror = done; speechSynthesis.speak(u);
    };
    if (!RECORDED.includes(id)) return tts();
    let fell = false; const fall = () => { if (!fell) { fell = true; tts(); } };   // 파일이 없거나 못 틀면 브라우저 음성으로
    narrAudio = Object.assign(new Audio(`voice/${id}.mp3`), { volume: v });
    narrAudio.onended = done; narrAudio.onerror = fall;
    narrAudio.play().catch(fall);
  });
}
// 나레이션 한 줄: 앞서 쌓인 대사가 다 뜬 뒤 글을 띄우고, 그때 읽기 시작 (대사는 목소리를 기다리지 않고 이어짐)
function narrate(id) {
  if (!NARR[id] || narrOff) return;
  queue = queue.then(() => {
    bubble(NARR[id], 'sys narr');
    const at = Date.now();
    narrQ = narrQ.then(() => Promise.race([narrUnlocked, new Promise((r) => setTimeout(r, 15000))]))
      .then(() => Date.now() - at < 15000 && speak(id));
  });
}
// 책이 덮이거나 로비가 다른 화면으로 가면 읽던 것을 멈추고 더 읽지 않음 (main.js hush)
function hushNarr() { narrOff = true; window.speechSynthesis?.cancel(); narrAudio?.pause(); }
