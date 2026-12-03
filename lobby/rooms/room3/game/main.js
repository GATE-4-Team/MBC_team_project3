/* 3번 방 게임 화면 — 별당(플레이어 쪽) + 애기씨(연화)와의 대화. 대답·정답 판정은 yeonhwa.js */
const $ = (id) => document.getElementById(id);
const S = newState();
let bookSeen = 'locked', bagSeen = 0;
const bagCount = () => Object.keys(S.items).length;

/* ---------- 대화 ---------- */
let queue = Promise.resolve();
function bubble(text, who) {
  const d = document.createElement('div');
  d.className = `msg ${who}`;
  if (who === 'me') d.textContent = text;
  else text.split('{연화}').forEach((part, i) => { if (i) d.append(nameSpan()); d.append(part); });   // 아씨 대사 속 이름은 가림 표시로
  $('log').append(d); $('log').scrollTop = $('log').scrollHeight;
  return d;
}
// 이름 가림: <span class="nm"> 의 보이는 정도는 body[data-nm] (refresh 가 단계마다 바꿈) → 이미 뜬 말풍선·쪽지도 함께 옅어짐
function nameSpan() { const s = document.createElement('span'); s.className = 'nm'; s.textContent = '연화'; return s; }
const nameHtml = (html) => html.replaceAll('{연화}', '<span class="nm">연화</span>');
// 그림 말풍선 (장소 삽화, 건진 물건). 그림을 못 불러오면 말풍선째 없앰
function picBubble({ src, alt, cls = '' }) {
  const d = document.createElement('div');
  d.className = `msg ai pic ${cls}`;
  const img = new Image(); img.src = src; img.alt = alt; img.onerror = () => d.remove();
  d.append(img); $('log').append(d);
  img.onload = () => { $('log').scrollTop = $('log').scrollHeight; };
}
// 받은 물건: 그림이 있으면 그림, 없으면 이모지 한 줄
const ITEM_IMG = { page: 'img/page-torn.png', daenggi: 'img/daenggi.png' };
// 물건 아이콘 그림 (못 불러오면 이모지가 대신 보임: .art + .ico)
const itemIcon = (k) => `<img class="ii art" src="img/icon-${k}.png" alt="" onerror="this.remove()"><span class="ico">${ITEMS[k].icon}</span>`;
function itemBubble(k) {
  if (ITEM_IMG[k]) picBubble({ src: ITEM_IMG[k], alt: ITEMS[k].name, cls: 'item' });
  bubble(` ${ITEMS[k].name} — 세책본 옆에 놓였다`, 'sys').insertAdjacentHTML('afterbegin', itemIcon(k));
}
// 아씨 대사는 순서대로, "…" 뒤에 하나씩. pre 그림은 대사 앞, post 물건은 대사 뒤
// lines 가 Promise 면 (LLM 대사를 기다리는 중) "…" 를 띄워 두고 기다림
function say(lines, after, { pre = [], post = [] } = {}) {
  queue = queue.then(async () => {
    pre.forEach(picBubble);
    if (lines.then) { const t = bubble('…', 'ai typing'); lines = await lines; t.remove(); }
    for (const line of lines) {
      const typing = bubble('…', 'ai typing');
      await new Promise((r) => setTimeout(r, Math.min(1500, 400 + line.length * 18)));
      typing.remove(); bubble(line, 'ai');
    }
    post.forEach(itemBubble);
    refresh(); after && after();
  });
}
const sayEnd = (lines) => say(lines, () => { if (S.stage === 'done') closeBook(); });
$('form').onsubmit = (e) => {
  e.preventDefault();
  const text = $('msg').value.trim(); if (!text) return;
  $('msg').value = ''; send(text);
};
function send(text) {
  bubble(text, 'me');
  const from = S.at, r = reply(S, text);
  const moved = S.at !== from;
  const pre = moved && !viewable(S) ? [{ src: `img/place-${S.at}.jpg`, alt: PLACES[S.at].name }] : [];   // 아씨가 간 곳 (함께 간 곳은 큰 그림으로 띄움)
  if (moved) showPlace();
  if (r.hint && window.parent !== window) window.parent.postMessage({ type: 'r3-hint' }, location.origin);   // 로비 상단 힌트 횟수 +1 (room3/story.js 가 받음)
  refresh();
  say(r.haze || r.chat ? aiLines(r.lines, text, r.chat) : r.lines, () => { if (S.stage === 'done') closeBook(); }, { pre, post: r.give || [] });
}
// 흐림 중 대사·못 알아들은 말: 서버(OpenAI)가 만든 한 줄로 첫 줄을 바꿈. 키가 없거나 실패·지연되면 대본 대사 그대로
async function aiLines(lines, said, chat) {
  const recent = [...$('log').querySelectorAll('.msg.me, .msg.ai:not(.typing):not(.pic)')].slice(-7, -1)   // 방금 한 말은 said 로 따로 감
    .map((d) => `${d.classList.contains('me') ? '독자' : '아씨'}: ${d.textContent}`);
  const body = chat
    ? { kind: 'chat', place: S.at, said, recent }
    : { why: S.hazeWhy, place: S.at, said, recent };
  try {
    const r = await fetch('/ai/yeonhwa-haze', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(9000) });
    const { line } = r.ok ? await r.json() : {};
    if (!line) return lines;
    return chat ? (S.miss % 3 ? [line] : [line, '막혔거든 "힌트"라고 하시오.']) : [line, ...lines.slice(1)];   // 대화: LLM은 맞장구만, 길 안내는 대본 힌트가 맡음
  } catch { return lines; }
}

const CHIPS = {
  locked: ['누구세요?', '거기 뭐가 보여요?', '다른 곳으로 가 줘', '힌트 줘'],
  open: ['사람들한테 물어봐 줘', '다른 곳으로 가 줘', '힌트 줘'],
  truth: ['사랑채로 가 줘', '다른 곳으로 가 줘', '힌트 줘'],
  page: ['붉은 댕기는 누구 거야?', '넌 누구야?', '힌트 줘'],
  page2: ['그 쪽지, 누가 썼을까?', '힌트 줘'],
  done: [],
};
function refresh() {
  $('room').dataset.stage = S.stage;
  document.body.dataset.nm = nameLv(S);
  $('bar').hidden = S.stage !== 'locked';
  $('peek').hidden = !viewable(S) || !$('place').hidden;   // 장소 그림을 닫았으면 다시 여는 단추
  $('peek').textContent = `${PLACES[S.at].name} 보기`;
  $('bookDot').classList.toggle('on', S.stage !== 'done' && (S.stage !== bookSeen || bagCount() > bagSeen));   // 책장이 바뀌었거나 새 물건
  $('where').textContent = S.stage === 'done' ? '…'
    : `지금 위치: ${PLACES[S.at].name}${S.haze ? ' · (넋을 놓은 듯하다)' : S.fear ? ' · (떨고 있다)' : ''}`;
  $('chips').innerHTML = '';
  (S.haze ? ['아씨, 괜찮소?', '천천히 하시오'] : S.fear ? ['괜찮소, 곁에 있겠소', '무서우면 같이 갑시다'] : CHIPS[S.stage]).forEach((c) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = () => send(c);
    $('chips').append(b);
  });
}

/* ---------- 장소 그림 (애기씨가 간 곳을 보고 짚음) ---------- */
function showPlace() {
  const spots = SPOTS[S.at];
  $('place').hidden = !viewable(S);   // 놋쇠 자물쇠를 열기 전엔 애기씨 혼자 다녀옴
  if ($('place').hidden) return refresh();
  $('placeImg').src = `img/place-${S.at}.jpg`; $('placeImg').alt = PLACES[S.at].name;
  $('spots').innerHTML = spots.map((p, i) => `<button class="spot" data-i="${i}" aria-label="${p.name}" style="left:${p.at[0]}%;top:${p.at[1]}%;width:${p.at[2]}%;height:${p.at[3]}%"></button>`).join('');
  $('spots').querySelectorAll('.spot').forEach((b) => b.onclick = () => touch(spots[+b.dataset.i]));
  closePanel(); refresh();
}
// 장소 그림마다 비율이 달라서(4:3, 16:9) 불러온 그림 비율에 맞춤 → 누를 자리 % 가 그림과 맞음
$('placeImg').onload = (e) => $('placeImg').parentNode.style.setProperty('--ar', e.target.naturalWidth / e.target.naturalHeight);
$('placeBack').onclick = () => { $('place').hidden = true; refresh(); };
$('peek').onclick = showPlace;
function touch(p) {
  const r = inspect(S, p.k);
  queue = queue.then(() => bubble(`${p.name}${(p.name.charCodeAt(p.name.length - 1) - 0xac00) % 28 ? '을' : '를'} 짚었다`, 'sys'));   // 앞 대사가 끝난 뒤에 끼움
  if (r.dazed) return queue = queue.then(() => bubble('애기씨는 넋을 놓은 듯 대답이 없다. 말을 걸어 깨워 보자.', 'sys'));
  say(r.lines, null, { post: r.give || [] });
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
const pick = (sel, key) => Object.fromEntries([...document.querySelectorAll(sel)].map((s) => [s.dataset[key], s.value]));

// 돌쇠의 쪽지 (밥물로 써서 불에 비춰야 보임). 빗물에 번진 곳은 ▒
const NOTE_HTML = `<div class="page note"><p>{연화} 아씨께</p><p>놋쇠 자물쇠 글자는 <i class="blot">▒</i>당 현판 그대로라 하옵니다.</p>
  <p>자시에 뒷<i class="blot">▒</i>에서 기다리겠<i class="blot">▒▒</i>다.</p><p class="sign"><i class="blot">▒</i>쇠 올림</p></div>`;

// 세책본: 단계마다 책장이 바뀌고, 시각 맞추기 / 거짓말한 이 짚기 / 증거 맞추기 / 빈칸 쓰기를 여기서 함
function bookAct() {
  if (S.stage === 'open' && !S.dSolved) return `<p class="ask">그날 밤 일을 시각대로 늘어놓는다.</p><div class="cards">${D_CARDS.map((c) =>
    `<label class="card"><span>${c.t}</span><select data-card="${c.k}"><option value="">?</option><option value="hae">해시</option><option value="ja">자시</option></select></label>`).join('')}</div>
    <button class="act" id="dTry">붓으로 적기</button>`;
  if (S.stage === 'open') return `<p class="ask">거짓을 말한 이를 붓으로 짚는다.</p><div class="row">${Object.entries(SUSPECTS)
    .map(([k, v]) => `<button class="act" data-liar="${k}">${v}</button>`).join('')}</div>`;
  if (S.stage === 'truth' && S.items.honseo && !S.items.rope) return `<p class="ask">사랑채에서 가져온 물건을 책의 문장에 맞춰 놓는다.</p><div class="cards">${EVIDENCE.map((e, i) =>
    `<label class="card"><span>${e.s}</span><select data-ev="${i}"><option value="">?</option>${['diary', 'piece', 'honseo']
      .map((k) => `<option value="${k}">${ITEMS[k].name}</option>`).join('')}</select></label>`).join('')}</div>
    <button class="act" id="evTry">맞춰 보기</button>`;
  if (S.stage === 'page') return `<form id="nameForm" class="row"><input id="nameIn" placeholder="빈칸에 쓸 이름" maxlength="10" aria-label="빈칸에 쓸 이름"><button class="act">붓으로 쓰기</button></form>`;
  if (S.stage === 'page2') return `<form id="loverForm" class="row"><input id="loverIn" placeholder="만나러 가던 이" maxlength="10" aria-label="만나러 가던 이의 이름"><button class="act">붓으로 쓰기</button></form>`;
  return '';
}
const itemName = (k) => k === 'note' && !S.lit ? '빈 쪽지' : k === 'jokbo' && S.t1 ? '족보 (탁본)' : ITEMS[k].name;
function bagHtml() {
  const keys = Object.keys(S.items);
  return keys.length ? `<div class="bag"><span>가진 물건</span>${keys.map((k) => `<button class="item" data-item="${k}">${itemIcon(k)} ${itemName(k)}</button>`).join('')}</div>` : '';
}
function openBook() {
  const key = S.stage === 'done' ? (S.ending === 'true' ? 'page2' : 'page') : S.stage, B = BOOK[key];
  bookSeen = S.stage; bagSeen = bagCount(); refresh();
  panel(`<div class="page"><h3>「붉은 댕기」 ${B.title}</h3><p class="text">${nameHtml(B.text)}</p>
    ${B.margin.map((m) => `<p class="margin">${m}</p>`).join('')}</div>${bookAct()}${bagHtml()}`);
  document.querySelectorAll('[data-liar]').forEach((b) => b.onclick = () => pickLiar(b.dataset.liar));
  document.querySelectorAll('[data-item]').forEach((b) => b.onclick = () => showItem(b.dataset.item));
  if ($('dTry')) $('dTry').onclick = () => {
    if (checkTimes(pick('[data-card]', 'card'))) { say(onEvent(S, 'dOk')); openBook(); } else { shake(); say(onEvent(S, 'dBad')); }
  };
  if ($('evTry')) $('evTry').onclick = () => {
    const p = pick('[data-ev]', 'ev');
    if (checkMatch(EVIDENCE.map((_, i) => p[i]))) { closePanel(); say(onEvent(S, 'matchOk'), null, { post: ['rope'] }); }
    else { shake(); say(onEvent(S, 'matchBad')); }
  };
  if ($('nameForm')) $('nameForm').onsubmit = (e) => {
    e.preventDefault();
    if (checkName($('nameIn').value)) { closePanel(); sayEnd(onEvent(S, 'end')); }
    else { shake(); $('nameIn').value = ''; say(onEvent(S, 'wrongName')); }
  };
  if ($('loverForm')) $('loverForm').onsubmit = (e) => {
    e.preventDefault();
    if (checkLover($('loverIn').value)) { closePanel(); sayEnd(onEvent(S, 'trueEnd')); }
    else { shake(); $('loverIn').value = ''; say(onEvent(S, 'wrongLover')); }
  };
}
$('book').onclick = openBook;
function pickLiar(k) {
  const r = accuse(S, k);   // 어멈을 처음 짚으면 애기씨가 막아섬
  if (!r.event) { shake(); return say(r.lines); }
  closePanel(); say(r.lines); refresh();
}

// 가진 물건 자세히 보기
function showItem(k) {
  const view = {
    note: () => S.lit ? NOTE_HTML : '<h3>' + itemIcon('note') + ' 빈 쪽지</h3><p>아무 글씨도 없다. 빗물에 젖었는데도 종이가 이상하게 빳빳하다.</p>',
    jokbo: () => `<div class="page"><h3>윤씨 족보</h3><p class="text">장남 재문 · 차남 재학 · 장녀 서화\n막내딸 ${S.t1
      ? '{연화} — <b class="red">집안의 수치로 이 이름을 지운다.</b>' : '<span class="scratch">(칼로 깊게 긁혀 있다)</span>'}</p></div>
      ${S.t1 ? '' : '<button class="act" id="rub">서안의 먹으로 문질러 본다</button>'}`,
    suni: () => '<div class="page note"><p>우리 아씨 미안..</p><p>나리가 아씨를 미..</p></div><p>삐뚤빼뚤한 언문. 글을 다 배우지 못한 손이다. 끝이 급하게 끊겼다.</p>',
    honseo: () => '<h3>' + itemIcon('honseo') + ' 혼서지</h3><p>한양 권씨 댁과의 혼인 문서. 혼례 날짜는 바로 열흘 뒤다.</p>',
    diary: () => `<h3>${itemIcon('diary')} 진사의 일기</h3><p>"…그 아이 이름을 다시는 입에 올리지 말라 일렀다."</p>${S.items.rope ? '<p class="margin">"내 손이 그 아이를 놓쳤다. 줄은 끊어졌고, 나는 등롱을 껐다."</p>' : '<p>마지막 장은 먹이 번져 있다.</p>'}`,
    piece: () => '<h3>' + itemIcon('piece') + ' 댕기 조각</h3><p>붉은 비단 조각. 끝이 거칠게 뜯겨 있다.</p>',
    rope: () => '<h3>' + itemIcon('rope') + ' 두레박 줄</h3><p>끊어진 두레박 줄. 끝이 아직 젖어 있다.</p>',
    page: () => '<img class="itemimg" src="img/page-torn.png" alt="" onerror="this.remove()"><h3>찢긴 마지막 장</h3><p>글자가 반쯤 번졌다. 나머지는 세책본에.</p>',
    daenggi: () => '<img class="itemimg" src="img/daenggi.png" alt="" onerror="this.remove()"><h3>붉은 댕기</h3><p>{연화} 아씨의 댕기. 끝이 뜯겨 나갔다.</p>',
  }[k];
  panel(`${nameHtml(view())}<button class="act" id="backBook">← 세책본으로</button>`);
  $('backBook').onclick = openBook;
  if ($('rub')) $('rub').onclick = () => { say(onEvent(S, 'rubbed')); showItem('jokbo'); };
}

// 창호지 문: 글자 자물쇠 세 고리
const ringAt = [0, 0, 0];
$('door').onclick = () => {
  if (S.stage !== 'locked') return panel('<img class="shot" src="img/door-open.jpg" alt="" onerror="this.remove()"><h3>창호지 문</h3><p>문이 열려 있다. 마루엔 아무도 없다. 젖은 발자국만 찍혀 있다.</p><p>…그런데 아씨의 목소리는 바로 문 앞에서 들린다.</p>');
  panel(`<img class="shot" src="img/door.jpg" alt="" onerror="this.remove()"><h3>창호지 문</h3><p>문 너머에서 아씨 목소리가 들리는데… 창호지엔 그림자 하나 비치지 않는다.</p>
    <p>문살 틈으로 손을 넣으면 놋쇠 자물쇠의 글자 고리를 돌릴 수 있다.</p>
    <div class="lock"><img class="lockimg" src="img/door-lock.png" alt="" onerror="this.remove()">${LOCK_RINGS.map((ring, i) => `<div class="ring"><button class="rb" data-r="${i}" data-d="-1" aria-label="${i + 1}번째 고리 위로">▲</button>
      <span class="ch" id="ch${i}">${ring[ringAt[i]]}</span><button class="rb" data-r="${i}" data-d="1" aria-label="${i + 1}번째 고리 아래로">▼</button></div>`).join('')}</div>
    <button class="act" id="tryLock">놋쇠 자물쇠 당기기</button>`);
  document.querySelectorAll('.rb').forEach((b) => b.onclick = () => {
    const i = +b.dataset.r, n = LOCK_RINGS[i].length;
    ringAt[i] = (ringAt[i] + +b.dataset.d + n) % n; $(`ch${i}`).textContent = LOCK_RINGS[i][ringAt[i]];
  });
  $('tryLock').onclick = () => {
    if (checkLock(ringAt.map((r, i) => LOCK_RINGS[i][r]))) { closePanel(); say(onEvent(S, 'unlock')); refresh(); }
    else { shake(); say(onEvent(S, 'lockFail')); }
  };
};

$('mirror').onclick = () => panel(`<h3>경대</h3><p>${S.stage === 'page' || S.stage === 'page2' || S.stage === 'done'
  ? '거울엔 당신 얼굴만 비친다. 아씨는 분명 등 뒤 문 앞에 서 있다고 했는데.'
  : '아씨의 경대다. 빗과 분첩이 가지런한데, 댕기를 두던 자리만 비어 있다.'}</p>`);
// 창: 문살 틈에 끼워진 빈 쪽지
$('win').onclick = () => {
  if (S.items.note) return panel('<h3>창</h3><p>빗줄기가 창호지를 두드린다. 멀리 우물가 쪽은 칠흑같이 어둡다.</p>');
  S.items.note = 1; refresh();
  panel('<h3>창</h3><p>빗줄기가 창호지를 두드린다.</p><p>…문살 틈에 접힌 종이가 끼워져 있다. 펼쳐 보니 <b>아무 글씨도 없다.</b> 빗물에 젖었는데도 종이가 이상하게 빳빳하다.</p><p class="got">' + itemIcon('note') + ' 빈 쪽지를 얻었다.</p>');
};
// 등잔: 빈 쪽지를 비추면 글자가 떠오름
$('lamp').onclick = () => {
  const can = S.items.note && !S.lit;
  panel(`<h3>등잔</h3><p>바람 한 점 없는데 불꽃이 자꾸 흔들린다. 기름이 반쯤 남았다.</p><p class="mute">${$('time').textContent}</p>
    ${can ? '<button class="act" id="lightNote">쪽지를 불빛에 비춰 본다</button>' : ''}`);
  if (can) $('lightNote').onclick = () => {
    panel(`<p>불빛에 가까이 대자, 누런 글자가 천천히 떠올랐다.</p>${nameHtml(NOTE_HTML)}`);
    say(onEvent(S, 'lit'));
  };
};

// 천둥: WebAudio 로 즉석 생성. 로비의 소리 설정(esc_settings)을 따르고, 브라우저가 첫 클릭·입력 전엔 소리를 막으므로 그 전 벼락은 소리 없이 지나감
let ac;
const unlockAudio = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); };
addEventListener('pointerdown', unlockAudio); addEventListener('keydown', unlockAudio);
function sfxVol() { const st = JSON.parse(localStorage.getItem('esc_settings') || '{}'); return st.sound === false ? 0 : (st.sfx ?? 0.7); }
function noiseBuf(dur, brown) {
  const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0, last = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; d[i] = brown ? (last = (last + 0.02 * w) / 1.02) * 3.5 : w; }
  return b;
}
function playNoise(buf, { type, freq, sweep, at, dur }, gainAt) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at;
  s.buffer = buf; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  gainAt(g.gain, t); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + dur);
}
function thunder() {
  const v = sfxVol(); if (!ac || ac.state !== 'running' || !v) return;
  // 1) 번쩍과 함께 쩍 갈라지는 소리
  playNoise(noiseBuf(0.5), { type: 'bandpass', freq: 2200, sweep: 500, at: 0, dur: 0.5 }, (g, t) => {
    g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(0.35 * v, t + 0.01); g.exponentialRampToValueAtTime(0.0001, t + 0.5); });
  // 2) 조금 늦게 낮게 굴러가는 우르릉 (몇 번 출렁이다 잦아듦)
  const dur = 4.5;
  playNoise(noiseBuf(dur, true), { type: 'lowpass', freq: 260, sweep: 60, at: 0.15, dur }, (g, t) => {
    g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(1.2 * v, t + 0.25);
    for (let k = 1; k <= 3; k++) g.linearRampToValueAtTime((0.5 + Math.random() * 0.6) * v, t + 0.25 + k * 0.7);
    g.exponentialRampToValueAtTime(0.0001, t + dur); });
}

// 벼락: 처음엔 5초 뒤, 그 뒤로 12~30초마다 창호지 세 곳이 번쩍 + 천둥 (움직임 줄이기 설정이면 번쩍임만 CSS 에서 꺼짐)
(function bolt(ms) {
  setTimeout(() => { const b = $('bolt'); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); thunder(); bolt(12000 + Math.random() * 18000); }, ms);
})(5000);

// 밤이 깊어 감: 해시 → 자시 → 축시 (제한 시간 20분에 맞춤)
const t0 = Date.now();
setInterval(() => {
  const s = (Date.now() - t0) / 1000;
  $('time').textContent = s < 400 ? '해시(亥時)' : s < 800 ? '자시(子時)' : '축시(丑時)';
  $('room').classList.toggle('late', s >= 800);
}, 5000);

function closeBook() {
  closePanel(); $('place').hidden = true;
  $('ghost')?.classList.add('on');   // 문 앞에 서 있던 아씨가 잠깐 비침
  $('closingText').textContent = S.ending === 'true' ? '책이 덮였다. 마지막 한 줄까지.' : '책이 덮였다.';
  setTimeout(() => {
    $('closing').classList.remove('hidden');
    setTimeout(() => {
      if (window.parent === window) return;
      window.parent.postMessage({ type: 'r3-ending', ending: S.ending }, '*');   // 로비의 3번 방 story.js 가 결말 영상을 고름
      window.parent.postMessage({ type: 'escape-clear' }, '*');
    }, 2400);
  }, 2200);
}

refresh();
say(OPENING);
