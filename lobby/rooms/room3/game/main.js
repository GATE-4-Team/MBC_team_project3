/* 3번 방 게임 화면 — 별당(플레이어 쪽) + 연화 아씨와의 대화. 대답 로직은 yeonhwa.js */
const $ = (id) => document.getElementById(id);
const S = newState();
let bookSeen = 'locked';

/* ---------- 대화 ---------- */
let queue = Promise.resolve();
function bubble(text, who) {
  const d = document.createElement('div');
  d.className = `msg ${who}`; d.textContent = text;
  $('log').append(d); $('log').scrollTop = $('log').scrollHeight;
  return d;
}
// 그림 말풍선 (장소 삽화, 건진 물건). 그림을 못 불러오면 말풍선째 없앰
function picBubble({ src, alt, cls = '' }) {
  const d = document.createElement('div');
  d.className = `msg ai pic ${cls}`;
  const img = new Image(); img.src = src; img.alt = alt; img.onerror = () => d.remove();
  d.append(img); $('log').append(d);
  img.onload = () => { $('log').scrollTop = $('log').scrollHeight; };
}
// 아씨 대사는 순서대로, "…" 뒤에 하나씩. pre 그림은 대사 앞, post 그림은 대사 뒤
function say(lines, after, { pre = [], post = [] } = {}) {
  queue = queue.then(async () => {
    pre.forEach(picBubble);
    for (const line of lines) {
      const typing = bubble('…', 'ai typing');
      await new Promise((r) => setTimeout(r, Math.min(1500, 400 + line.length * 18)));
      typing.remove(); bubble(line, 'ai');
    }
    post.forEach(picBubble);
    refresh(); after && after();
  });
}
$('form').onsubmit = (e) => {
  e.preventDefault();
  const text = $('msg').value.trim(); if (!text) return;
  $('msg').value = ''; send(text);
};
function send(text) {
  bubble(text, 'me');
  const from = S.at, r = reply(S, text);
  const pre = S.at !== from ? [{ src: `img/place-${S.at}.jpg`, alt: PLACES[S.at].name }] : [];   // 아씨가 간 곳
  const post = r.give === 'page' ? [{ src: 'img/page-torn.png', alt: '찢긴 마지막 장', cls: 'item' }, { src: 'img/daenggi.png', alt: '붉은 댕기', cls: 'item' }] : [];
  refresh();
  say(r.lines, () => { if (r.event === 'end') closeBook(); }, { pre, post });
}

const CHIPS = {
  locked: ['누구세요?', '거기 뭐가 보여요?', '다른 곳으로 가 줘', '힌트 줘'],
  open: ['사람들한테 물어봐 줘', '다른 곳으로 가 줘', '힌트 줘'],
  truth: ['찢긴 장은 어디 있을까?', '다른 곳으로 가 줘', '힌트 줘'],
  page: ['붉은 댕기는 누구 거야?', '넌 누구야?', '힌트 줘'],
  done: [],
};
function refresh() {
  $('room').dataset.stage = S.stage;
  $('bar').textContent = S.stage === 'locked' ? '🔒' : '';
  $('bookDot').classList.toggle('on', S.stage !== bookSeen && S.stage !== 'done');   // 책장이 새로 바뀌었음
  $('where').textContent = S.stage === 'done' ? '…' : `지금 위치: ${PLACES[S.at].icon} ${PLACES[S.at].name}`;
  $('chips').innerHTML = '';
  CHIPS[S.stage].forEach((c) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = () => send(c);
    $('chips').append(b);
  });
}

/* ---------- 별당 (플레이어가 직접 조사) ---------- */
// 배경 그림이 뜨면 CSS 문살 대신 그림 속 문살을 씀
const bgImg = new Image();
bgImg.onload = () => $('room').classList.add('art');
bgImg.src = 'img/bg.jpg';
function panel(html) { $('panelBody').innerHTML = html; $('panel').classList.remove('hidden'); }
const closePanel = () => $('panel').classList.add('hidden');
$('panelX').onclick = closePanel;
function shake() { $('room').classList.remove('shake'); void $('room').offsetWidth; $('room').classList.add('shake'); }

// 세책본: 단계마다 책장이 바뀌고, 거짓말한 사람 짚기 / 결말 빈칸 쓰기를 여기서 함
$('book').onclick = () => {
  const stage = S.stage === 'done' ? 'page' : S.stage, B = BOOK[stage];
  bookSeen = S.stage; refresh();
  let act = '';
  if (S.stage === 'open') act = `<p class="ask">거짓을 말한 이를 붓으로 짚는다.</p><div class="row">${Object.entries(SUSPECTS)
    .map(([k, v]) => `<button class="act" data-liar="${k}">${v}</button>`).join('')}</div>`;
  if (S.stage === 'page') act = `<form id="nameForm" class="row"><input id="nameIn" placeholder="빈칸에 쓸 이름" maxlength="10" aria-label="빈칸에 쓸 이름"><button class="act">붓으로 쓰기</button></form>`;
  panel(`<div class="page"><h3>「붉은 댕기」 ${B.title}</h3><p class="text">${B.text}</p>
    ${B.margin.map((m) => `<p class="margin">${m}</p>`).join('')}</div>${act}`);
  document.querySelectorAll('[data-liar]').forEach((b) => b.onclick = () => pickLiar(b.dataset.liar));
  if ($('nameForm')) $('nameForm').onsubmit = (e) => {
    e.preventDefault();
    if (checkName($('nameIn').value)) { closePanel(); say(onEvent(S, 'end'), closeBook); }
    else { shake(); $('nameIn').value = ''; say(onEvent(S, 'wrongName')); }
  };
};
function pickLiar(k) {
  if (k !== LIAR) { shake(); return say(onEvent(S, 'wrongLiar')); }
  closePanel(); say(onEvent(S, 'truth')); refresh();
}

// 창호지 문: 글자 자물쇠 세 고리
const ringAt = [0, 0, 0];
$('door').onclick = () => {
  if (S.stage !== 'locked') return panel('<img class="shot" src="img/door-open.jpg" alt="" onerror="this.remove()"><h3>창호지 문</h3><p>문이 열려 있다. 마루엔 아무도 없다. 젖은 발자국만 찍혀 있다.</p><p>…그런데 아씨의 목소리는 바로 문 앞에서 들린다.</p>');
  panel(`<img class="shot" src="img/door.jpg" alt="" onerror="this.remove()"><h3>창호지 문</h3><p>문 너머에서 아씨 목소리가 들리는데… 창호지엔 그림자 하나 비치지 않는다.</p>
    <p>문살 틈으로 손을 넣으면 빗장의 글자 자물쇠를 돌릴 수 있다.</p>
    <div class="lock">${LOCK_RINGS.map((ring, i) => `<div class="ring"><button class="rb" data-r="${i}" data-d="-1" aria-label="${i + 1}번째 고리 위로">▲</button>
      <span class="ch" id="ch${i}">${ring[ringAt[i]]}</span><button class="rb" data-r="${i}" data-d="1" aria-label="${i + 1}번째 고리 아래로">▼</button></div>`).join('')}</div>
    <button class="act" id="tryLock">빗장 당기기</button>`);
  document.querySelectorAll('.rb').forEach((b) => b.onclick = () => {
    const i = +b.dataset.r, n = LOCK_RINGS[i].length;
    ringAt[i] = (ringAt[i] + +b.dataset.d + n) % n; $(`ch${i}`).textContent = LOCK_RINGS[i][ringAt[i]];
  });
  $('tryLock').onclick = () => {
    if (checkLock(ringAt.map((r, i) => LOCK_RINGS[i][r]))) { closePanel(); say(onEvent(S, 'unlock')); refresh(); }
    else { shake(); say(onEvent(S, 'lockFail')); }
  };
};

$('mirror').onclick = () => panel(`<h3>🪞 경대</h3><p>${S.stage === 'page' || S.stage === 'done'
  ? '거울엔 당신 얼굴만 비친다. 아씨는 분명 등 뒤 문 앞에 서 있다고 했는데.'
  : '아씨의 경대다. 빗과 분첩이 가지런한데, 댕기를 두던 자리만 비어 있다.'}</p>`);
$('lamp').onclick = () => panel(`<h3>🪔 등잔</h3><p>바람 한 점 없는데 불꽃이 자꾸 흔들린다. 기름이 반쯤 남았다.</p><p class="mute">${$('time').textContent}</p>`);
$('win').onclick = () => panel('<h3>창</h3><p>빗줄기가 창호지를 두드린다. 멀리 우물가 쪽은 칠흑같이 어둡다.</p>');

// 밤이 깊어 감: 해시 → 자시 → 축시
const t0 = Date.now();
setInterval(() => {
  const s = (Date.now() - t0) / 1000;
  $('time').textContent = s < 200 ? '🌧️ 해시(亥時)' : s < 400 ? '🌧️ 자시(子時)' : '🌧️ 축시(丑時)';
  $('room').classList.toggle('late', s >= 400);
}, 5000);

function closeBook() {
  closePanel();
  $('ghost')?.classList.add('on');   // 문 앞에 서 있던 아씨가 잠깐 비침
  setTimeout(() => {
    $('closing').classList.remove('hidden');
    setTimeout(() => { if (window.parent !== window) window.parent.postMessage({ type: 'escape-clear' }, '*'); }, 2400);
  }, 2200);
}

refresh();
say(OPENING);
