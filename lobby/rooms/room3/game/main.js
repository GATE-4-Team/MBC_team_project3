/* 3번 방 게임 화면 — 별당(플레이어 쪽) + 애기씨(연화)와의 대화. 대답·정답 판정은 yeonhwa.js */
const $ = (id) => document.getElementById(id);
// 로비 설정 (소리·화면 흔들림). 값이 깨져 있어도 멈추지 않게
const lobbySettings = () => { try { return JSON.parse(localStorage.getItem('esc_settings')) || {}; } catch { return {}; } };
// 하던 자리에서 이어 감: 로비가 판마다 붙여 주는 ?run= 번호로 저장을 찾음 (새로 고침·다른 페이지에 갔다 와도 같은 판이면 같은 번호, 새 판이면 새 번호)
const RUN = new URLSearchParams(location.search).get('run'), saveKey = RUN ? `r3-save-${RUN}` : null;
// 이 탭의 저장이 없으면 로비가 건넨 계정 [중간 저장](esc_game_<run>)에서 이어 감. 건네받은 것은 읽고 바로 지움
const saved = (() => { try {
  const live = (k) => { const v = JSON.parse(sessionStorage.getItem(k)); return v?.S?.stage === 'done' ? null : v; };   // 끝난 판은 이어 가지 않음
  const v = saveKey && (live(saveKey) || live(`esc_game_${RUN}`));
  sessionStorage.removeItem(`esc_game_${RUN}`);
  return v;
} catch { return null; } })();
try { if (saveKey) Object.keys(sessionStorage).forEach((k) => { if (k.startsWith('r3-save-') && k !== saveKey) sessionStorage.removeItem(k); }); } catch {}   // 지난 판 저장이 쌓이지 않게
const S = Object.assign(newState(), saved?.S);
let bookSeen = saved?.bookSeen || 'locked', bagSeen = saved?.bagSeen || 0, clueSeen = saved?.clueSeen || '';
const T0 = Date.now() - (saved?.spent || 0);   // 해시·자시·축시 시각도 이어 감 (로비 제한 시간처럼 떠나 있던 동안은 멈춤)
const snapshot = () => ({ S, bookSeen, bagSeen, clueSeen, spent: Date.now() - T0 });
const save = () => { if (saveKey) try { sessionStorage.setItem(saveKey, JSON.stringify(snapshot())); } catch {} };
addEventListener('pagehide', save);   // 다른 페이지로 넘어가는 순간의 시각까지 남김
// 로비 [중간 저장]: 지금 상태를 돌려줌 (로비 flow.js askGameState). 부모 창이 보낸 것만 받음
addEventListener('message', (e) => { if (e.source === window.parent && e.data?.type === 'save-request') window.parent.postMessage({ type: 'save-state', data: snapshot() }, '*'); });
const bagCount = () => Object.keys(S.items).length;

/* ---------- 게스트는 놋쇠 자물쇠(영모당)까지만 ---------- */
// shortcut: 화면에서만 막음 (개발자 도구로 풀 수 있음), 꼭 막아야 하면 정답 판정을 서버로 옮길 것
const app = document.querySelector('.app');
const toLobby = (type, more) => window.parent.postMessage({ type, ...more }, '*');
let guest = false;   // 로그인 여부는 서버에 물음. 못 물어봤으면(서버 끊김) 회원을 잘못 막지 않게 그대로 둠
const askGuest = () => fetch('/api/auth/me').then((r) => r.json()).then((d) => { guest = d.user === null; guestWall(); }).catch(() => {});
if (window.parent !== window) askGuest();
function guestWall() {   // 자물쇠를 푼 뒤(이어 하기로 돌아온 때도)엔 바로 못 누르게 하고, 아씨 말이 끝나면 어둡게
  if (!guest) {   // 회원이거나, 막힌 자리에서 방금 가입·로그인함 → 걷고 그대로 이어 함
    if (app.inert) toLobby('r3-wall', { on: false });
    app.inert = false; app.classList.remove('dim'); $('wall').hidden = true;
    return;
  }
  if (S.stage === 'locked') return;
  app.inert = true; toLobby('r3-wall', { on: true });   // 로비 시계도 멈춤 (room3/story.js)
  queue = queue.then(() => { app.classList.add('dim'); $('wall').hidden = false; });
}
$('wallHome').onclick = () => toLobby('room-home');
$('wallJoin').onclick = () => toLobby('room-join');   // 로비(Game.jsx)가 회원가입·로그인 창을 띄우고, 들어가면 room-login 을 보냄
addEventListener('message', (e) => { if (e.source === window.parent && e.data?.type === 'room-login') askGuest(); });

/* ---------- 대화 ---------- */
let queue = Promise.resolve();
// 아씨가 전해 주는 증언: 말풍선 머리에 그 사람 얼굴 (얼굴 그림이 있는 사람만)
const WIT_FACE = [[/^돌쇠[가는]/, 'dolsoe', '돌쇠'], [/^(꽃순 )?어멈[이은]/, 'eomeom', '꽃순 어멈'], [/^박 서방[이은] /, 'park', '박 서방']];
// 아씨 표정 (img/face-yeonhwa-○.png): 참 결말(dazed) > 넋 놓음(cold) > 놀람·의문 > 슬픔 > 평온. dazed 얼굴은 참 결말에 이른 뒤에만
// shortcut: 낱말로만 고름, 대사마다 표정을 정해 두고 싶으면 yeonhwa.js 대사에 표시를 달 것
function moodOf(t) {
  if (S.ending === 'true') return 'dazed';
  if (S.haze) return 'cold';   // 넋을 놓은 동안: 잿빛 얼굴로 외면
  if (/…[^.。\n]*\?|어째서|무슨 뜻|설마|이상하|그럴 리/.test(t)) return 'surprised';   // "…사당이오?", "…집안의 수치?"
  if (/미안|눈물|울며|울고|슬프|가엾|그리워|저리|아프|놓쳤|죽|잃/.test(t)) return 'sad';
  return 'calm';
}
function bubble(text, who) {
  const d = document.createElement('div');
  d.className = `msg ${who}`;
  if (who.includes('typing')) d.setAttribute('aria-hidden', 'true');   // "…" 입력 중 표시는 화면 읽기가 매번 읽지 않게
  if (who === 'me') d.textContent = text;
  else text.split('{연화}').forEach((part, i) => { if (i) d.append(nameSpan()); d.append(part); });   // 아씨 대사 속 이름은 가림 표시로
  if (who.startsWith('ai')) d.dataset.who = $('who').textContent;   // 말풍선 위 이름표 (CSS ::after)
  if (who === 'ai') {   // 대사에 맞는 표정: 머리말 얼굴을 바꾸고, 말풍선 얼굴은 대화가 끊긴 뒤 첫 말이나 표정이 바뀐 말에만
    const prev = $('log').lastElementChild, mood = d.dataset.face = moodOf(text);
    if (!prev?.matches('.msg.ai[data-face]') || prev.dataset.face !== mood) d.classList.add('face');
    const ava = $('ava'); if (ava) ava.src = `img/face-yeonhwa-${mood}.png`;   // 그림을 못 불러와 지워졌으면 이모지가 대신 보임
  }
  const w = who === 'ai' && WIT_FACE.find(([re]) => re.test(text));
  if (w) d.insertAdjacentHTML('afterbegin', `<span class="wit"><img src="img/face-${w[1]}.png" alt="" onerror="this.remove()">${w[2]}의 말</span>`);
  $('log').append(d); $('log').scrollTop = $('log').scrollHeight;
  return d;
}
// 이름 가림: <span class="nm"> 의 보이는 정도는 body[data-nm] (refresh 가 단계마다 바꿈) → 이미 뜬 말풍선·쪽지도 함께 옅어짐
function nameSpan() { const s = document.createElement('span'); s.className = 'nm'; s.textContent = '연화'; return s; }
const nameHtml = (html) => html.replaceAll('{연화}', '<span class="nm">연화</span>');
// 그림 말풍선 (장소 삽화, 건진 물건). 그림을 못 불러오면 말풍선째 없앰
function picBubble({ src, alt, cls = '', lid }) {
  const d = document.createElement('div');
  d.className = `msg ai pic ${cls}`;
  const img = new Image(); img.src = src; img.alt = alt; img.onerror = () => d.remove();
  d.append(img); $('log').append(d);
  img.onload = () => { $('log').scrollTop = $('log').scrollHeight; };
  if (lid) lidFade(img);
}
// 우물 뚜껑이 막 열림: 닫힌 우물 그림을 잠깐 보여 준 뒤, 뚜껑 열린 그림을 위에 겹쳐 서서히 떠오르게 함 (대사 "밀어 열었소"와 맞춤)
function lidFade(img) {
  img.src = 'img/place-well.jpg';
  const o = Object.assign(new Image(), { src: 'img/place-well-open.jpg', alt: '', className: 'lidOpen' });
  img.after(o);
  setTimeout(() => { o.classList.add('go'); scrape(); }, 1600);
  o.addEventListener('transitionend', (e) => { if (e.propertyName === 'opacity') { img.src = o.src; o.remove(); } });
}
// 받은 물건: 그림이 있으면 그림, 없으면 이모지 한 줄
const ITEM_IMG = { page: 'img/page-torn.png', daenggi: 'img/daenggi.png' };
// 물건 아이콘 그림 (못 불러오면 이모지가 대신 보임: .art + .ico)
const itemIcon = (k) => `<img class="ii art" src="img/icon-${k}.png" alt="" onerror="this.remove()"><span class="ico">${ITEMS[k].icon}</span>`;
function itemBubble(k) {
  if (ITEM_IMG[k]) picBubble({ src: ITEM_IMG[k], alt: ITEMS[k].name, cls: 'item' });
  chime();
  bubble(` ${ITEMS[k].name} — 세책본 옆에 놓였다`, 'sys').insertAdjacentHTML('afterbegin', itemIcon(k));
}
// 아씨 대사는 순서대로, "…" 뒤에 하나씩. pre 그림은 대사 앞, post 물건은 대사 뒤
// lines 가 Promise 면 (LLM 대사를 기다리는 중) "…" 를 띄워 두고 기다림
// wit: false 면 '박 서방의 말' 머리표를 붙이지 않음 (애기씨가 그 사람을 두고 하는 말)
function say(lines, after, { pre = [], post = [], wit = true } = {}) {
  let cue = voxCue();   // 이 대사 묶음을 부른 일로 상태가 어떻게 바뀌었는지 → 추임새 (첫 말풍선과 함께)
  queue = queue.then(async () => {
    pre.forEach(picBubble);
    if (lines.then) { const t = bubble('…', 'ai typing'); lines = await lines; t.remove(); }
    for (const line of lines) {
      if (typeof line !== 'string') { picBubble(line); continue; }   // 대사 사이에 끼운 그림 (우물 뚜껑)
      const typing = bubble('…', 'ai typing');
      await new Promise((r) => setTimeout(r, Math.min(1500, 400 + line.length * 18)));
      typing.remove(); const b = bubble(line, 'ai'); if (!wit) b.querySelector('.wit')?.remove();
      if (/^…?\s*이건/.test(line)) vox('igeon');   // 애기씨가 "…이건" 하고 말을 꺼낼 때 (소반 짚기 등)
      if (cue && (cue !== 'sigh' || line === WAKE_LINE || !lines.includes(WAKE_LINE))) { vox(cue); if (cue === 'fear') heartbeat(); cue = null; }   // 저절로 깨어날 땐 [엉뚱한 말, 깨는 말] → 한숨은 깨는 말에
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
function send(text, o) {
  bubble(text, 'me'); goPick = false;
  if (!$('place').hidden) o = { ...o, map: true };   // 이미 애기씨와 밖에 나와 있으면(큰 그림) 채팅·선택지로 보내도 함께 감
  const from = S.at, lidWas = S.lid, r = reply(S, text, o);
  const lidNow = S.lid && !lidWas, moved = S.at !== from || lidNow;   // lidNow: 박 서방이 방금 뚜껑을 엶 → 우물가로 옮겨 닫힌 그림에서 열린 그림으로
  const together = moved && (o?.map || r.together) && viewable(S);   // 지도로 짚었거나, 이미 함께 나와 있거나, "같이 가 주겠소" 하고 달래서 함께 감 → 큰 그림. 별당 안에서 그냥 채팅으로 보내면 아씨 혼자 가고 나는 별당에 남음
  const pre = together ? [] : lidNow ? (from === 'gate' ? [] : [{ src: 'img/place-gate.jpg', alt: PLACES.gate.name }])   // 다른 곳에서 부탁하면 먼저 대문간에 들름 → 대문간 그림부터
    : moved ? [{ src: placeSrc(), alt: PLACES[S.at].name }] : [];   // 아씨가 간 곳을 대화창 그림으로
  if (lidNow && !together) { const i = r.lines.indexOf(LID_ASK); r.lines.splice(i, 0, { src: 'img/place-well.jpg', alt: '우물가', lid: true }); }
  if (moved) { if (together) { showPlace(); if (lidNow) lidFade($('placeImg')); } else hidePlace(); steps(); }   // 함께 있을 때 뚜껑을 열면 큰 그림에서 열림 (touch 와 같음)
  if (r.hint && window.parent !== window) window.parent.postMessage({ type: 'room-hint' }, '*');   // '*': file:// 로 열면 origin 이 'null' 이라 주소를 지정하면 오류. 받는 쪽(로비 flow.js)이 이 게임 화면에서 온 것인지 확인함   // 로비 상단 힌트 횟수 +1 (room3/story.js 가 받음)
  refresh();
  say(r.haze || r.chat ? aiLines(r.lines, text, r.chat, r.talk, r.servant) : r.lines, () => { if (r.pick) { goPick = true; refresh(); } if (S.stage === 'done') closeBook(); }, { pre, post: r.give || [], wit: !r.chat || !!r.servant });   // 대화(chat)는 하인에게 되물은 답(servant)만 하인의 말
}
// 흐림 중 대사·못 알아들은 말·마음/사연 물음(talk): 서버(Claude/OpenAI)가 만든 한 줄로 첫 줄을 바꿈. 키가 없거나 실패·지연되면 대본 대사 그대로
// servant: 이미 증언을 들은 하인에게 되물음 → 마지막 줄(그 하인의 증언)을 AI가 전하는 하인의 대답으로 바꿈. 앞줄("○○로 다녀오리다…")은 그대로
async function aiLines(lines, said, chat, talk, servant) {
  const recent = [...$('log').querySelectorAll('.msg.me, .msg.ai:not(.typing):not(.pic)')].slice(-7, -1)   // 방금 한 말은 said 로 따로 감
    .map((d) => `${d.classList.contains('me') ? '독자' : '아씨'}: ${[...d.childNodes].map((n) => n.classList?.contains('nm') ? '▒' : n.textContent).join('')}`.slice(0, 160));   // 가린 이름은 서버(LLM)에도 안 보냄
  // 애기씨가 지금 아는 것: 서버가 장별로 정리함 (정답·결말은 서버도 넣지 않음)
  const now = { stage: S.stage, met: Object.keys(S.asked), items: Object.keys(S.items), lid: S.lid, t1: S.t1, t2: S.t2 };
  const body = chat
    ? { kind: 'chat', place: S.at, said, recent, base: talk ? lines[lines.length - 1] : undefined, servant, ...now }   // base: 대본의 대답. AI는 이 사실 안에서 제 말로 풀어 답함
    : { why: S.hazeWhy, place: S.at, said, recent, ...now };
  try {
    const r = await fetch('/ai/yeonhwa-haze', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(6000) });
    const { line } = r.ok ? await r.json() : {};
    if (!line) return lines;
    return chat ? (talk ? [...lines.slice(0, -1), line] : S.miss % 3 ? [line] : [line, '막혔거든 "힌트"라고 하시오.']) : [line, ...lines.slice(1)];   // 대화: LLM은 말만, 길 안내는 대본 힌트가 맡음
  } catch { return lines; }
}

// [다른 곳으로 가 줘] → 애기씨가 갈 곳을 말한 뒤 그 곳들을 단추로 (누르면 "○○로 가 줘"를 보낸 것과 같음). 다음 말을 하면 원래 단추로
let goPick = false;
const pickPlaces = () => ['shrine', 'haeng', 'kitchen', 'gate', ...(reached(S, 'truth') ? ['well', 'sarang'] : []), 'wall'].filter((k) => k !== S.at);   // yeonhwa.js placeList 와 같은 순서
const CHIPS = {
  locked: ['누구세요?', '거기 뭐가 보여요?', '다른 곳으로 가 주세요', '힌트 주세요'],
  open: ['사람들한테 물어봐 주세요', '다른 곳으로 가 주세요', '힌트 주세요'],
  truth: ['사랑채로 가 주세요', '다른 곳으로 가 주세요', '힌트 주세요'],
  page: ['붉은 댕기는 누구 거예요?', '당신은 누구세요?', '힌트 주세요'],   // '아씨는 누구세요?'는 빈칸 물음으로 읽혀서 '당신'
  pageSuni: ['그날 밤 사라진 사람은요?', '당신은 누구세요?', '힌트 주세요'],   // 족보 탁본·순이 쪽지를 덜 찾았을 때
  page2: ['그 쪽지, 누가 썼을까요?', '힌트 주세요'],
  done: [],
};
let sentStage = null;   // 로비에 마지막으로 알린 장
function refresh() {
  if (S.stage !== sentStage && window.parent !== window) { sentStage = S.stage; window.parent.postMessage({ type: 'r3-stage', stage: S.stage }, '*'); }   // 로비 story.js 가 실패 결말에서 어디까지 갔는지에 맞춰 주인 대사를 고름
  if (S.stage === 'done') $('place').hidden = true;   // 결말이 나면 장소 그림을 더 짚지 못하게
  document.querySelector('.stage').inert = !$('place').hidden;   // 그림이 덮은 방 물건엔 Tab 이 가지 않게
  $('room').dataset.stage = S.stage;
  document.body.dataset.nm = nameLv(S);
  $('bar').hidden = S.stage !== 'locked';
  $('msg').disabled = $('form').querySelector('button').disabled = S.stage === 'done';   // 책이 덮이는 동안 더 말하지 않게
  $('peek').hidden = S.stage === 'locked' || S.stage === 'done' || !$('place').hidden;   // 별채 안: [지도 보기](peek) / 밖을 볼 때: 그림 위 [지도 보기](placeBack)
  $('place').classList.toggle('haze', S.haze > 0);   // 넋을 놓으면 장소 그림도 흐려짐
  const spots = SPOTS[S.at] || [];
  $('spots').querySelectorAll('.spot').forEach((b) => b.classList.toggle('used', spotDone(S, spots[+b.dataset.i]?.k)));   // 장소 그림을 닫았으면 다시 여는 단추
  const dotOn = S.stage !== 'done' && (S.stage !== bookSeen || bagCount() > bagSeen);   // 책장이 바뀌었거나 새 물건
  if (dotOn && !$('bookDot').classList.contains('on')) pageTurn();
  $('bookDot').classList.toggle('on', dotOn);
  $('book').setAttribute('aria-label', dotOn ? '세책본 (새로 적힌 것이 있다)' : '세책본');   // 빨간 점을 화면 읽기에도 알림
  const clueOn = S.stage !== 'done' && clueBody() !== clueSeen;   // 단서 창을 연 뒤로 새 단서가 생김
  $('clueDot').classList.toggle('on', clueOn); $('clueBtn').setAttribute('aria-label', clueOn ? '모은 단서 보기 (새 단서가 있다)' : '모은 단서 보기');
  $('who').textContent = S.ending === 'true' ? '연화 아씨' : '애기씨';   // 참 결말(두 빈칸 다 맞춤)이면 이름을 되찾음
  $('where').textContent = S.stage === 'done' ? '…'
    : `지금 위치: ${PLACES[S.at].name}${S.haze ? ' · (넋을 놓은 듯하다)' : S.fear ? ' · (떨고 있다)' : ''}`;
  const chipAt = [...$('chips').children].indexOf(document.activeElement);
  $('chips').innerHTML = '';
  if (goPick && !S.haze && !S.fear && S.stage !== 'done') pickPlaces().forEach((k) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'go'; b.textContent = PLACES[k].name; b.onclick = () => send(goLine(k));
    $('chips').append(b);
  });
  else (S.haze ? ['아씨, 괜찮아요?', '천천히 하세요'] : S.fear ? (S.fearAt === 'shrine' && S.stage === 'locked' ? ['쪽지가 가리키는 곳이 거기 같아요', '아무 일 없을 거예요, 걱정 마세요.'] : ['괜찮아요, 곁에 있을게요', '무서우면 같이 가요']) : CHIPS[S.stage === 'page' && !(S.t1 && S.t2) ? 'pageSuni' : S.stage])
    .map((c) => (c === '사랑채로 가 주세요' && S.sarangOk ? '우물가로 가 주세요' : c)).forEach((c) => {   // 사랑채에 한 번 들어간 뒤엔 다음 갈 곳
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = () => send(c);
    $('chips').append(b);
  });
  if (chipAt >= 0) $('chips').children[Math.min(chipAt, $('chips').children.length - 1)]?.focus();   // 키보드로 누른 단추가 다시 그려져도 포커스를 잃지 않게
  save();
}

// 로비 상단 "힌트" 버튼 (room3/story.js 가 보냄) → 채팅에 "힌트 줘"를 보낸 것처럼
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.data?.type !== 'r3-ask-hint' || S.stage === 'done' || app.inert) return;   // 책이 덮이는 동안과 게스트가 막힌 뒤엔 힌트를 세지 않음
  if (S.haze) return queue = queue.then(() => bubble('애기씨는 넋을 놓은 듯 대답이 없다. 먼저 말을 걸어 깨우자.', 'sys'));   // 엉뚱한 대답만 나와 고장처럼 보이지 않게
  send('힌트 주세요');
});

/* ---------- 장소 그림 (애기씨가 간 곳을 보고 짚음) ---------- */
// 우물가는 박 서방이 돌 뚜껑을 열기 전·후 그림이 다름
const placeSrc = () => S.at === 'well' && S.lid ? 'img/place-well-open.jpg' : S.at === 'byeol' ? 'img/place-byeol.webp' : `img/place-${S.at}.jpg`;   // 별당은 종이 바탕을 지운 투명 그림
let placeTold = false;
function showPlace() {
  const spots = SPOTS[S.at];
  $('place').hidden = !viewable(S);   // 놋쇠 자물쇠를 열기 전엔 애기씨 혼자 다녀옴
  if ($('place').hidden) return refresh();
  $('placeImg').src = placeSrc(); $('placeImg').alt = PLACES[S.at].name; placeCue();   // 처음 닿았을 때만 그곳 소리
  $('spots').innerHTML = spots.map((p, i) => p.hideOpen && S.lid ? '' : `<button class="spot" tabindex="-1" data-i="${i}" aria-label="${p.name}" style="left:${p.at[0]}%;top:${p.at[1]}%;width:${p.at[2]}%;height:${p.at[3]}%"></button>`).join('');
  $('spots').querySelectorAll('.spot').forEach((b) => b.onclick = () => touch(spots[+b.dataset.i]));
  $('place').setAttribute('aria-label', `${PLACES[S.at].name} 그림`);
  if (!placeTold) { placeTold = true; queue = queue.then(() => bubble('그림 속 눈에 띄는 곳을 누르면 애기씨가 살펴본다.', 'sys')); }   // 처음 한 번 (화면 읽기에도 알려짐)
  closePanel(); refresh();
  if (document.activeElement !== $('msg')) $('place').focus({ preventScroll: true });   // 채팅 중이 아니면 키보드 포커스를 그림으로 (짚을 자리로 옮기면 숨은 자리가 드러남)
}
function hidePlace() {
  const inside = $('place').contains(document.activeElement);
  $('place').hidden = true; refresh();
  if (inside) $('peek').focus({ preventScroll: true });   // 그림 안에 있던 포커스는 [지도 보기] 단추로
}
// 장소 그림마다 비율이 달라서(4:3, 16:9) 불러온 그림 비율에 맞춤 → 누를 자리 % 가 그림과 맞음
$('placeImg').onload = (e) => $('placeImg').parentNode.style.setProperty('--ar', e.target.naturalWidth / e.target.naturalHeight);
$('placeBack').onclick = () => openMap();   // 밖에서도 지도로 다음 곳을 고름 (별채로 돌아가기도 지도에서, Esc 는 바로 별채로)
$('peek').onclick = () => openMap();
const touching = new Set();   // 같은 자리를 연달아 눌러도 대답이 끝나기 전엔 한 번만
function touch(p) {
  if (touching.has(p.k)) return; touching.add(p.k);
  goPick = false; tap(); const lidWas = S.lid, r = inspect(S, p.k);
  queue = queue.then(() => bubble(`${p.name}${(p.name.charCodeAt(p.name.length - 1) - 0xac00) % 28 ? '을' : '를'} 짚었다`, 'sys'));   // 앞 대사가 끝난 뒤에 끼움
  if (S.lid && !lidWas) queue = queue.then(() => { showPlace(); lidFade($('placeImg')); steps(); });   // 박 서방을 짚어 뚜껑을 엶: 함께 우물가로, 큰 그림에서 뚜껑이 사라짐
  if (r.dazed) return queue = queue.then(() => { bubble('애기씨는 넋을 놓은 듯 대답이 없다. 말을 걸어 깨워 보자.', 'sys'); touching.delete(p.k); });
  say(r.lines, () => touching.delete(p.k), { post: r.give || [] });
}

/* ---------- 별당 (플레이어가 직접 조사) ---------- */
// 배경 그림이 뜨면 CSS 문살 대신 그림 속 문살을 씀
const bgImg = new Image();
bgImg.onload = () => $('room').classList.add('art');
bgImg.src = 'img/bg.jpg';
// 창이 뜨면 키보드 포커스를 창으로, 닫으면 누르던 자리로 돌려 놓음
let lastFocus;
function panel(html) {
  if ($('panel').classList.contains('hidden')) lastFocus = document.activeElement;
  $('panelBody').innerHTML = html; $('panel').classList.remove('hidden'); $('panel').focus({ preventScroll: true });
  $('panel').setAttribute('aria-label', $('panelBody').querySelector('h3')?.textContent.trim() || '살펴보기');   // 화면 읽기가 창 이름을 읽게
}
function closePanel() {
  if ($('panel').classList.contains('hidden')) return;
  const mine = $('panel').contains(document.activeElement) || document.activeElement === document.body;   // 그새 채팅 등으로 옮겼으면 그대로 둠
  $('panel').classList.add('hidden'); if (mine) lastFocus?.focus?.({ preventScroll: true });
}
// Esc: 열린 창 → 장소 그림 순서로 닫음
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('panel').classList.contains('hidden')) closePanel();
  else if (!$('place').hidden) hidePlace();
});
$('panelX').onclick = closePanel;

// 모은 단서: 지금까지 알아낸 것을 게임 상태(S)에서 뽑아 한 창에 정리 (따로 저장하지 않음)
function clueBody() {
  const sec = (title, list) => (list = list.filter(Boolean)).length ? `<h4>${title}</h4><ul>${list.map((l) => `<li>${l}</li>`).join('')}</ul>` : '';
  const truth = reached(S, 'truth');
  const html = sec('쪽지·현판', [
    S.items.note && (!S.lit ? '<b>창틈의 빈 쪽지</b> — 아무 글씨도 없다. 불에 비춰 볼까?'
      : S.stage === 'locked' ? '<b>창틈 쪽지</b> — "놋쇠 자물쇠 글자는 ▒당 현판 그대로"'
      : '<b>창틈 쪽지</b> — "… 아씨께. 놋쇠 자물쇠 글자는 ▒당 현판 그대로 … ▒▒ 올림"'),
    S.shrineOk && '<b>사당 현판</b> — 永慕堂 (영모당)',
  ]) + sec('하인들의 증언', [
    S.asked.dolsoe && '<b>머슴 돌쇠</b> — 해시에 순이가 보따리를 안고 부엌에서 나오는 걸 봤다.',
    S.asked.eommeom && `<b>꽃순 어멈</b> — 해시 전에 잠들어 아무것도 모른다.${truth ? ' <em>(거짓이었다)</em>' : ''}`,
    S.asked.park && '<b>문지기 박 서방</b> — 해시 끝 무렵 어멈이 등불도 없이 사랑채로 갔다. 자시엔 별당 자물쇠 풀리는 소리, 이어 뒷담에서 기왓장 떨어지는 소리.',
  ]) + sec('밝혀낸 것', [
    S.dSolved && '그날 밤 일을 시각대로 정리했다.',
    truth && '<b>거짓을 말한 이</b> — 꽃순 어멈. 해시에 순이의 보따리를 보고, 사랑채로 가 진사에게 알렸다.',
    S.lid ? '박 서방이 우물의 돌 뚜껑을 열었다.' : S.lidSeen && '<b>우물 돌 뚜껑</b> — 꿈쩍도 않는다. 장정 손이 필요하다.',
    S.t1 && '<b>족보 탁본</b> — 긁혀 지워진 이름 하나가 떠올랐다.',
    S.t2 && '<b>순이의 쪽지</b> — "우리 아씨 미안.. 나리가 아씨를 미.."',
    reached(S, 'page') && '우물에서 <b>찢긴 마지막 장</b>과 <b>붉은 댕기</b>를 건졌다.',
  ]);
  const keys = Object.keys(S.items);
  return html + (keys.length ? `<div class="bag"><span>가진 물건</span>${keys.map((k) => `<button class="item" data-item="${k}">${itemIcon(k)} ${itemName(k)}</button>`).join('')}</div>` : '');
}
function openClues() {
  const body = clueBody(); clueSeen = body; refresh(); rustle();
  panel(`<div class="clues"><h3>📜 모은 단서</h3>${body || '<p class="mute">아직 모은 단서가 없다. 애기씨와 이야기하고, 방 안을 살펴보자.</p>'}</div>`);
  document.querySelectorAll('[data-item]').forEach((b) => b.onclick = () => showItem(b.dataset.item, openClues));   // 물건 정보 → '← 단서로' 돌아옴
}
$('clueBtn').onclick = openClues;
function shake() { thud(); if (lobbySettings().shake === false) return; $('room').classList.remove('shake'); void $('room').offsetWidth; $('room').classList.add('shake'); }   // 틀렸을 때마다 불림 → 둔탁한 소리도 여기서
const pick = (sel, key) => Object.fromEntries([...document.querySelectorAll(sel)].map((s) => [s.dataset[key], s.value]));

// 돌쇠의 쪽지 (밥물로 써서 불에 비춰야 보임). 빗물에 번진 곳은 ▒
// 문이 열리면 쪽지 글씨가 몇 자 풀림 → 플레이어에게 알림 (단서 창에도 서명이 더해져 빨간 점이 켜짐)
const noteClearer = () => { if (S.items.note && S.lit) bubble('(세책본 옆 쪽지의 번진 글씨 몇 자가 또렷해졌다.)', 'sys'); };
// 처음(놋쇠 자물쇠를 열기 전)엔 이름·'아씨'를 번진 글씨로(검은 줄 아님) → 문이 열린 뒤엔 '아씨'가 드러나고, 이름은 단계마다 옅어짐(.nm). 서명(돌쇠)은 끝까지 번져 있음 — '…쇠'는 애기씨가 기억해 냄
const noteHtml = () => { const first = S.stage === 'locked';
  return `<div class="page note"><p>${first ? '<i class="blot">▒▒ ▒▒</i>' : '{연화} 아씨'}께</p><p>놋쇠 자물쇠 글자는 <i class="blot">▒</i>당 현판 그대로라 하옵니다.</p>
  <p>자시에 뒷<i class="blot">▒</i>에서 기다리겠<i class="blot">▒▒</i>다.</p><p class="sign"><i class="blot">▒▒</i> 올림</p></div>`; };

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
  bookSeen = S.stage; bagSeen = bagCount(); refresh(); rustle();
  panel(`<div class="page"><h3>「붉은 댕기」 ${B.title}</h3><p class="text">${nameHtml(B.text)}</p>
    ${B.margin.map((m) => `<p class="margin">${m}</p>`).join('')}</div>${bookAct()}${bagHtml()}`);
  document.querySelectorAll('[data-liar]').forEach((b) => b.onclick = () => pickLiar(b.dataset.liar, b));
  document.querySelectorAll('[data-item]').forEach((b) => b.onclick = () => showItem(b.dataset.item));
  if ($('dTry')) $('dTry').onclick = () => {
    if (cooling()) return;
    if (checkTimes(pick('[data-card]', 'card'))) { bell(); say(onEvent(S, 'dOk')); openBook(); } else { wrong($('dTry'), filled('[data-card]')); say(onEvent(S, 'dBad')); }
  };
  if ($('evTry')) $('evTry').onclick = () => {
    if (cooling()) return;
    const p = pick('[data-ev]', 'ev');
    if (checkMatch(EVIDENCE.map((_, i) => p[i]))) { closePanel(); bell(); say(onEvent(S, 'matchOk'), null, { post: ['rope'] }); }
    else { wrong($('evTry'), filled('[data-ev]')); say(onEvent(S, 'matchBad')); }
  };
  if ($('nameForm')) $('nameForm').onsubmit = (e) => {
    e.preventDefault();
    if (cooling()) return;
    const v = $('nameIn').value; brush();
    if (checkSuni(v)) { closePanel(); sayEnd(onEvent(S, 'suniEnd')); }   // 첫 결말
    else if (checkName(v) && S.t1 && S.t2) { closePanel(); sayEnd(onEvent(S, 'end')); }   // 단서를 다 모았으면 두 번째 빈칸으로
    else { const ev = checkName(v) ? 'end' : /돌쇠/.test(v) ? 'notDolsoe' : 'wrongName'; wrong($('nameForm').querySelector('button'), v.trim() && ev !== 'end'); $('nameIn').value = ''; say(ev === 'wrongName' ? wrongLines(ev, v) : onEvent(S, ev)); }   // 'end'는 단서가 모자라면 받지 않고 안내만. 단서가 담긴 notDolsoe·end 는 늘 대본
  };
  if ($('loverForm')) $('loverForm').onsubmit = (e) => {
    e.preventDefault();
    if (cooling()) return;
    brush();
    if (checkLover($('loverIn').value)) { closePanel(); sayEnd(onEvent(S, 'trueEnd')); }
    else { const v = $('loverIn').value; wrong($('loverForm').querySelector('button'), v.trim()); $('loverIn').value = ''; say(wrongLines('wrongLover', v)); }
  };
}
// 빈칸에 틀린 이름을 썼을 때: 판정은 대본, 애기씨의 반응만 AI가 쓴 이름에 맞춰 바꿈 (실패하면 대본 대사). 정답 이름은 서버가 그 장에서 거름
const wrongLines = (ev, v) => aiLines(onEvent(S, ev), `세책본 빈칸에 「${v.trim().slice(0, 20)}」라고 써넣었는데 책이 받아들이지 않았다`, true, true);
$('book').onclick = openBook;
// 틀리면 3초 동안 다시 못 함 (자물쇠·시각·증거·이름을 마구 눌러 맞히지 못하게). 창을 닫았다 열어도 같음
let coolUntil = 0;
let coolTold = 0;
const cooling = () => {   // 기다리는 중에 누르면 한 번 알려 줌 (고장처럼 보이지 않게)
  if (Date.now() >= coolUntil) return false;
  if (coolTold !== coolUntil) { coolTold = coolUntil; queue = queue.then(() => bubble('…잠시 숨을 고르고 다시 해 보자.', 'sys')); }
  return true;
};
function cool(btn) { coolUntil = Date.now() + 3000; if (btn) { btn.disabled = true; setTimeout(() => { btn.disabled = false; }, 3000); } }
// 오답: 흔들고 3초 쉬게 함. counts 가 참이면 점수에서도 뺌 (칸을 덜 채웠거나, 맞는 이름인데 단서가 모자란 때는 세지 않음)
function wrong(btn, counts = true) { shake(); cool(btn); if (counts) S.wrong++; }
const filled = (sel) => [...document.querySelectorAll(sel)].every((s) => s.value);
function pickLiar(k, btn) {
  if (cooling()) return;
  const r = accuse(S, k);   // 어멈을 처음 짚으면 애기씨가 막아섬
  if (!r.event) { if (k !== LIAR) wrong(btn); return say(r.lines); }   // 어멈을 감싸는 첫 번째는 틀린 게 아님 (흔들지도 않음)
  if (r.event === 'truth') bell();
  closePanel(); say(r.lines); refresh();
}

// 가진 물건 자세히 보기
function showItem(k, back = openBook) {
  const view = {
    note: () => S.lit ? noteHtml() : '<h3>' + itemIcon('note') + ' 빈 쪽지</h3><p>아무 글씨도 없다. 빗물에 젖었는데도 종이가 이상하게 빳빳하다.</p>',
    jokbo: () => `<div class="page"><h3>윤씨 족보</h3><p class="text">장남 재문 · 차남 재학 · 장녀 서화\n막내딸 ${S.t1
      ? '<b class="red">연화</b> — <b class="red">집안의 수치로 이 이름을 지운다.</b>' : '<span class="scratch">(칼로 깊게 긁혀 있다)</span>'}</p></div>
      ${S.t1 ? '' : '<button class="act" id="rub">서안의 먹으로 문질러 본다</button>'}`,
    suni: () => '<div class="page note"><p>우리 아씨 미안..</p><p>나리가 아씨를 미..</p></div><p>삐뚤빼뚤한 언문. 글을 다 배우지 못한 손이다. 끝이 급하게 끊겼다.</p>',
    honseo: () => '<h3>' + itemIcon('honseo') + ' 혼서지</h3><p>한양 권씨 댁과의 혼인 문서. 혼례 날짜는 바로 이레 뒤다.</p>',
    diary: () => `<h3>${itemIcon('diary')} 진사의 일기</h3><p>"…그 아이 이름을 다시는 입에 올리지 말라 일렀다."</p>${S.items.rope ? '<p class="margin">"내 손이 그 아이를 놓쳤다. 줄은 끊어졌고, 나는 등롱을 껐다."</p>' : '<p>마지막 장은 먹이 번져 있다.</p>'}`,
    piece: () => '<h3>' + itemIcon('piece') + ' 댕기 조각</h3><p>붉은 비단 조각. 끝이 거칠게 뜯겨 있다.</p>',
    rope: () => '<h3>' + itemIcon('rope') + ' 두레박 줄</h3><p>끊겨 나간 두레박 줄 한 토막. 끝이 아직 젖어 있다.</p>',
    page: () => '<img class="itemimg" src="img/page-torn.png" alt="" onerror="this.remove()"><h3>찢긴 마지막 장</h3><p>글자가 반쯤 번졌다. 나머지는 세책본에.</p>',
    daenggi: () => '<img class="itemimg" src="img/daenggi.png" alt="" onerror="this.remove()"><h3>붉은 댕기</h3><p>{연화} 아씨의 댕기. 끝이 뜯겨 나갔다.</p>',
  }[k];
  panel(`${nameHtml(view())}<button class="act" id="backBook">${back === openClues ? '← 단서로' : '← 세책본으로'}</button>`);
  $('backBook').onclick = back;
  if ($('rub')) $('rub').onclick = () => { rubbing(); say(onEvent(S, 'rubbed')); showItem('jokbo', back); };
}

// 창호지 문: 글자 자물쇠 세 고리
const ringAt = [0, 0, 0];
// 열린 문: 고택 지도. 장소를 누르면 채팅에 "○○로 가 줘"를 보낸 것과 같음 (타이핑 이동도 그대로)
const mapHtml = () => `<div class="map"><img src="img/map.webp" alt="" onerror="this.remove()">${Object.entries(MAP_SPOTS).map(([k, [l, t, w, h]]) =>
  `<button class="mspot${k === S.at ? ' here' : ''}" data-go="${k}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"><span>${PLACES[k].name}${k === S.at ? ' · 애기씨' : ''}</span></button>`).join('')}</div>`;
// 지도 창: 문을 눌러도, 오른쪽 위 [지도 보기]를 눌러도 같은 창. 지도를 맨 위에 둬서 좁은 화면에서도 스크롤 없이 보임
function openMap(more = '') {
  rustle(true);
  panel(`<h3>고택 지도</h3>${mapHtml()}<p class="mute">애기씨를 보낼 곳을 짚거나, 채팅으로 말해도 된다.${viewable(S) ? ' 애기씨가 있는 곳을 짚으면 그곳을 내다본다.' : ''}</p>${more}`);
  document.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => {
    closePanel();
    if (b.dataset.go === S.at && viewable(S)) return showPlace();   // 이미 가 있는 곳 = 그곳 그림을 다시 봄
    send(goLine(b.dataset.go), { map: true });   // 지도로 짚으면 함께 가는 말 (yeonhwa.js goSay)
  });
}
$('door').onclick = () => {
  if (S.stage !== 'locked') {
    const look = S.at === 'byeol'
      ? '<p>문이 열려 있다. 빗물에 젖은 마루 위, 애기씨가 문 바로 앞에 서서 나를 가만히 쳐다보고 있다.</p><p>비에 젖어서인지, 추워서인지… 애기씨의 얼굴은 핏기 하나 없이 창백하다. 젖은 머리칼 끝에서 물방울이 똑, 똑 떨어진다.</p>'
      : `<p>문이 열려 있다. 애기씨가 서 있던 마루엔 젖은 발자국만 남았다.</p><p>애기씨는 지금 ${PLACES[S.at].name}에 가 있다. 창백하던 그 얼굴이 자꾸 눈에 밟힌다.</p>`;
    return S.stage === 'done' ? panel('<h3>창호지 문</h3>' + look) : openMap(look);
  }
  panel(`<img class="shot" src="img/door.jpg" alt="" onerror="this.remove()"><h3>창호지 문</h3><p>문 너머에서 애기씨 목소리가 들리는데… 창호지엔 그림자 하나 비치지 않는다.</p>
    <p>문 안쪽에 놋쇠 글자 자물쇠가 걸려 있다. 애기씨 말로는 바깥에도 똑같은 것이 한 쌍으로 걸려 있어, 이쪽을 풀면 함께 풀린다고 한다.</p>
    <div class="lock"><img class="lockimg" src="img/door-lock.png" alt="" onerror="this.remove()">${LOCK_RINGS.map((ring, i) => `<div class="ring"><button class="rb" data-r="${i}" data-d="-1" aria-label="${i + 1}번째 고리 위로">▲</button>
      <span class="ch" id="ch${i}" aria-live="polite">${ring[ringAt[i]]}</span><button class="rb" data-r="${i}" data-d="1" aria-label="${i + 1}번째 고리 아래로">▼</button></div>`).join('')}</div>
    <button class="act" id="tryLock">놋쇠 자물쇠 당기기</button>`);
  document.querySelectorAll('.rb').forEach((b) => b.onclick = () => {
    const i = +b.dataset.r, n = LOCK_RINGS[i].length;
    ringAt[i] = (ringAt[i] + +b.dataset.d + n) % n; $(`ch${i}`).textContent = LOCK_RINGS[i][ringAt[i]]; ringTick();
  });
  $('tryLock').onclick = () => {
    if (cooling()) return;
    if (checkLock(ringAt.map((r, i) => LOCK_RINGS[i][r]))) { closePanel(); clank(); vox('door', SFX_GAIN); say(onEvent(S, 'unlock'), noteClearer); refresh(); guestWall(); }
    else { wrong($('tryLock')); say(onEvent(S, 'lockFail')); }
  };
};

$('mirror').onclick = () => (/^(page|page2|done)$/.test(S.stage) && eerie(), panel(`<h3>경대</h3><p>${S.stage === 'page' || S.stage === 'page2' || S.stage === 'done'
  ? (S.at === 'byeol' ? '거울엔 내 얼굴만 비친다. 애기씨는 분명 등 뒤 문 앞에 서 있다고 했는데.' : `거울엔 내 얼굴만 비친다. 애기씨는 ${PLACES[S.at].name}에 가 있다는데… 등 뒤가 서늘하다.`)
  : '애기씨의 경대다. 빗과 분첩이 가지런한데, 댕기를 두던 자리만 비어 있다.'}</p>`));
// 창: 문살 틈에 끼워진 빈 쪽지
$('win').onclick = () => {
  if (S.items.note) return panel('<h3>창</h3><p>빗줄기가 창호지를 두드린다. 멀리 우물가 쪽은 칠흑같이 어둡다.</p>');
  S.items.note = 1; refresh(); chime();
  panel('<h3>창</h3><p>빗줄기가 창호지를 두드린다.</p><p>…문살 틈에 접힌 종이가 끼워져 있다. 펼쳐 보니 <b>아무 글씨도 없다.</b> 빗물에 젖었는데도 종이가 이상하게 빳빳하다.</p><p class="got">' + itemIcon('note') + ' 빈 쪽지를 얻었다.</p>');
};
// 등잔: 빈 쪽지를 비추면 글자가 떠오름
$('lamp').onclick = () => {
  vox('candle', SFX_GAIN);
  const can = S.items.note && !S.lit;
  panel(`<h3>등잔</h3><p>바람 한 점 없는데 불꽃이 자꾸 흔들린다. 기름이 반쯤 남았다.</p><p class="mute">${$('time').textContent}</p>
    ${can ? '<button class="act" id="lightNote">쪽지를 불빛에 비춰 본다</button>' : ''}`);
  if (can) $('lightNote').onclick = () => {
    panel(`<p>불빛에 가까이 대자, 누런 글자가 천천히 떠올랐다.</p>${nameHtml(noteHtml())}`);
    whoosh(); say(onEvent(S, 'lit'));
  };
};

// 천둥: WebAudio 로 즉석 생성. 로비의 소리 설정(esc_settings)을 따르고, 브라우저가 첫 클릭·입력 전엔 소리를 막으므로 그 전 벼락은 소리 없이 지나감
let ac;
const unlockAudio = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); loadVox(); ac.resume().then(startRain); };
addEventListener('pointerdown', unlockAudio); addEventListener('keydown', unlockAudio);
function sfxVol() {
  const st = lobbySettings();
  return st.sound === false ? 0 : (st.sfx ?? 0.7);
}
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
  if (window.parent !== window) return window.parent.postMessage({ type: 'r3-thunder' }, '*');   // 로비 안: 로비(room3/story.js r3Thunder)가 냄 → 게임 화면을 클릭하기 전에도 번쩍임과 함께 들림
  const v = sfxVol(); if (!ac || ac.state !== 'running' || !v) return;
  // 창호지가 두 번 번쩍이는 때(style.css @keyframes bolt 4%·13% = 0.06·0.2초)에 맞춰 쩍, 쩌억
  [[0.05, 0.4], [0.19, 0.5]].forEach(([at, p]) => playNoise(noiseBuf(0.4), { type: 'bandpass', freq: 2600, sweep: 600, at, dur: 0.4 }, env(p * v, 0.008, 0.4)));
  // 이어서 우르릉: 노트북 스피커에서도 들리는 중간 음 + 낮은 음이 번쩍임이 잦아드는 동안 굴러가다 사라짐
  playNoise(noiseBuf(3.5, true), { type: 'lowpass', freq: 800, sweep: 150, at: 0.15, dur: 3.5 }, env(1.4 * v, 0.25, 3.5));
  playNoise(noiseBuf(4, true), { type: 'lowpass', freq: 200, sweep: 60, at: 0.2, dur: 4 }, env(1.2 * v, 0.3, 4));
}

// 짧은 소리용 음량 곡선: atk 초 만에 peak 까지 올랐다가 dur 초에 잦아듦
const env = (peak, atk, dur) => (g, t) => { g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(peak, t + atk); g.exponentialRampToValueAtTime(0.0001, t + dur); };
const soundOn = () => ac && ac.state === 'running' && sfxVol() > 0 && !quiet && !offStage();   // 로비가 다른 화면이거나 책이 덮였으면 게임 소리를 내지 않음
// 빗소리: 첫 클릭 뒤부터 낮게 계속 깔림 (한 번만 시작)
let rain;
// 책이 덮였거나 로비가 다른 화면으로 넘어가면(iframe 은 남아 있음) 빗소리·벼락을 멈춤
let quiet = false;
const hush = () => { quiet = true; rain?.stop(); };
const offStage = () => window.frameElement && !window.frameElement.closest('.screen.active');
function startRain() {
  if (window.parent !== window) return;   // 로비 안에선 로비(room3/story.js r3RainSound)가 입장 영상부터 빗소리를 깔아 줌 → 이 빗소리는 게임만 따로 열었을 때
  const v = sfxVol(); if (rain || !v || quiet) return;
  rain = ac.createBufferSource(); rain.buffer = noiseBuf(3); rain.loop = true;
  const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.6; g.gain.value = 0.03 * v;
  rain.connect(f).connect(g).connect(ac.destination); rain.start(); rain.g = g;
}
// 로비(다른 문서)에서 소리 설정을 바꾸면 storage 이벤트가 옴 → 빗소리 크기도 맞춤 (꺼져 있다 켜지면 그때 시작)
addEventListener('storage', (e) => {
  if (e.key !== 'esc_settings' || !ac || ac.state !== 'running') return;
  if (rain) rain.g.gain.value = 0.03 * sfxVol(); else startRain();
});
// 애기씨 추임새 (녹음 ../voice/*.mp3): 넋을 놓기 시작 = 공포(fear), 댕기 조각·댕기를 찾음 = 놀람(gasp), 머뭇거리기 시작·넋에서 깨어남 = 한숨(sigh), "…이건"으로 시작하는 말 = igeon
const VOX = {}, VOX_GAIN = 0.7;   // VOX_GAIN: 추임새 크기 (로비 효과음 볼륨에 곱함). 너무 크거나 작으면 이 값만 바꿈
// 녹음 효과음 (../sfx/*.mp3): lock 자물쇠 풀림, paper 물건 얻음, maru 행랑·사랑 마루, door 자물쇠가 풀리며 문이 열림, lock1 고리 한 칸, faild 틀림, clear 퍼즐 풀림, paper1 지도 펼침, candle 등잔, bot 붓질, stone 우물 돌 뚜껑
const SFX_FILES = ['lock', 'lock1', 'paper', 'paper1', 'maru', 'door', 'candle', 'bot', 'stone', 'faild', 'clear'], SFX_GAIN = 0.5;   // SFX_GAIN: 녹음 효과음 크기 (최고 음량을 맞춰 둔 파일이라 한 값으로 맞춤)
const loadVox = () => [...['fear', 'gasp', 'sigh', 'igeon', 'step'], ...SFX_FILES].forEach((n) => { VOX[n] ||= fetch(`../${SFX_FILES.includes(n) ? 'sfx' : 'voice'}/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).catch(() => null); });
const moodMark = () => ({ haze: S.haze > 0, fear: S.fear > 0, piece: !!S.items.piece, daenggi: !!S.items.daenggi });
let mark = moodMark();   // 이어 하기로 넋 놓은 채 돌아와도 처음부터 공포가 울리지 않게, 불러온 상태에서 시작
function voxCue() {
  const was = mark; mark = moodMark();
  if (!was.haze && mark.haze) return 'fear';
  if ((!was.piece && mark.piece) || (!was.daenggi && mark.daenggi)) return 'gasp';
  if ((!was.fear && mark.fear) || (was.haze && !mark.haze)) return 'sigh';
  return null;
}
function vox(n, gain = VOX_GAIN) {
  if (!soundOn()) return;
  VOX[n]?.then((buf) => {
    if (!buf || !soundOn()) return;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = gain * sfxVol();
    s.connect(g).connect(ac.destination); s.start();
  });
}
// 발소리: 애기씨가 다른 곳으로 갈 때 저벅저벅 세 걸음 (녹음 ../voice/step.mp3 한 파일에 세 걸음, 1.5초)
const STEP_GAIN = 1;   // 녹음이 대사보다 작게(최고 0.39) 들어 있어 그대로 틂
function steps() { vox('step', STEP_GAIN); }
// 책장 소리: 세책본에 새 내용이 생겨 알림 점이 켜질 때
function pageTurn() { paper(); }   // 녹음 (종이)
// 맑은 음 하나 (종·방울 소리의 재료)
function tone(freq, at, dur, peak, type = 'sine') {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = freq; env(peak, 0.01, dur)(g.gain, t);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
// 물건을 얻음: 한지에 물건을 내려놓는 소리 (녹음)
function chime() { paper(); }
let paperAt = 0;
function paper() { if (Date.now() - paperAt < 400) return; paperAt = Date.now(); vox('paper', SFX_GAIN * 0.6); }   // 물건 얻음·세책본 새 내용·창 열기가 같은 종이 소리라 겹치면 한 번만
// 틀림: 둔탁하게 쿵
function thud() { vox('faild', SFX_GAIN); }   // 녹음
// 풀었음(시각 맞추기·거짓말한 이·증거 맞추기): 작은 풍경 같은 종소리
function bell() { vox('clear', SFX_GAIN); }   // 녹음
// 시각이 바뀜: 멀리서 낮게 울리는 범종
function toll() { if (!soundOn()) return; const v = sfxVol(); tone(98, 0, 6, 0.3 * v); tone(197, 0, 4.5, 0.12 * v); tone(265, 0, 3, 0.05 * v); }
// 놋쇠 자물쇠가 풀림 (녹음)
function clank() { vox('lock', SFX_GAIN); }
// 우물 돌 뚜껑이 밀림: 묵직하게 긁히는 소리
function scrape() { vox('stone', SFX_GAIN); }   // 녹음
// 등잔 불꽃이 확 일어남
function whoosh() { if (!soundOn()) return; playNoise(noiseBuf(0.7), { type: 'bandpass', freq: 400, sweep: 1800, at: 0, dur: 0.7 }, env(0.25 * sfxVol(), 0.2, 0.7)); }
// 족보를 먹으로 문지름: 사각사각 네 번
function rubbing() { vox('bot', SFX_GAIN); }   // 녹음 (붓질과 같은 먹 소리)
// 책이 덮이며 아씨가 비침: 숨결 같은 속삭임
function whisper() {
  if (!soundOn()) return; const v = sfxVol();
  playNoise(noiseBuf(1.8), { type: 'bandpass', freq: 900, sweep: 2400, at: 0, dur: 1.8 }, env(0.12 * v, 0.6, 1.8));
  playNoise(noiseBuf(1.6), { type: 'bandpass', freq: 1600, sweep: 700, at: 0.7, dur: 1.6 }, env(0.1 * v, 0.5, 1.6));
}
// 한지 바스락: 세책본·단서 창을 펼칠 때 (지도는 더 낮고 길게 = 큰 종이를 펴는 소리)
function rustle(big) { if (big) vox('paper1', SFX_GAIN); else paper(); }   // 녹음: 세책본·단서 = 종이, 지도 = 큰 종이
// 놋쇠 고리를 한 칸 돌림: 작고 마른 '딸깍'
function ringTick() { vox('lock1', SFX_GAIN); }   // 녹음
// 그림 속 자리를 짚음: 나무를 손끝으로 '톡'
function tap() { if (!soundOn()) return; const v = sfxVol(); tone(420, 0, 0.09, 0.12 * v, 'triangle'); playNoise(noiseBuf(0.05), { type: 'lowpass', freq: 1500, sweep: 500, at: 0, dur: 0.05 }, env(0.2 * v, 0.002, 0.05)); }
// 세책본 빈칸에 붓으로 씀: 붓 소리 (녹음)
function brush() { vox('bot', SFX_GAIN); }
// 넋을 놓기 시작: 낮고 무거운 심장 두 번 (공포 추임새와 함께)
function heartbeat() { if (!soundOn()) return; const v = sfxVol(); [0, 0.32, 1.1, 1.42].forEach((at, i) => tone(i % 2 ? 50 : 58, at, 0.22, (i % 2 ? 0.45 : 0.6) * v)); }
// 거울에 나만 비침 (애기씨가 있어야 할 자리에 아무도 없음): 맑지만 어긋난 두 음이 떨리며 사라짐
function eerie() { if (!soundOn()) return; const v = sfxVol(); tone(1480, 0, 2.4, 0.05 * v); tone(1510, 0.05, 2.4, 0.05 * v); tone(740, 0.1, 2.2, 0.04 * v, 'triangle'); }
// 장소에 닿았을 때 그곳 소리 한 번: 우물=물방울, 부엌=아궁이 불티, 사당=삐걱 마루+촛불, 대문간=문짝 삐걱, 뒷담=바람, 행랑·사랑=마루 삐걱
const PLACE_CUE = {
  well: (v) => [0, 0.55, 0.9].forEach((at, i) => { tone(1300 - i * 180, at, 0.12, 0.09 * v); tone(700 - i * 90, at + 0.02, 0.18, 0.05 * v); }),
  kitchen: (v) => { for (let i = 0; i < 7; i++) playNoise(noiseBuf(0.03), { type: 'highpass', freq: 2500, sweep: 4000, at: Math.random() * 1.4, dur: 0.03 }, env(0.18 * v, 0.001, 0.03)); },
  shrine: (v) => { tone(180, 0, 0.9, 0.06 * v, 'sawtooth'); tone(880, 0.6, 1.6, 0.03 * v); },
  gate: (v) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(140, t); o.frequency.linearRampToValueAtTime(230, t + 1.1);
    env(0.05 * v, 0.2, 1.2)(g.gain, t); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.2); },
  wall: (v) => playNoise(noiseBuf(2.2), { type: 'bandpass', freq: 500, sweep: 1300, at: 0, dur: 2.2 }, env(0.16 * v, 0.9, 2.2)),
  haeng: () => vox('maru', SFX_GAIN),   // 녹음
  sarang: () => vox('maru', SFX_GAIN),
};
let cuedAt = null;
function placeCue() { if (S.at === cuedAt) return; cuedAt = S.at; if (soundOn()) PLACE_CUE[S.at]?.(sfxVol()); }

// 벼락: 처음엔 5초 뒤, 그 뒤로 10~24초마다 게임 내내 창호지 세 곳이 번쩍 + 천둥 (움직임 줄이기 설정이면 번쩍임만 CSS 에서 꺼짐)
(function bolt(ms) {
  setTimeout(() => { if (quiet || offStage()) return hush(); const b = $('bolt'); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); thunder(); bolt(10000 + Math.random() * 14000); }, ms);
})(5000);

// 밤이 깊어 감: 해시 → 자시 → 축시 (제한 시간 20분에 맞춤)
let hour = null;   // 처음 재는 시각은 조용히 (이어 하기로 자시부터 시작해도 종이 울리지 않게)
setInterval(() => {
  const s = (Date.now() - T0) / 1000, h = s < 400 ? '해시(亥時)' : s < 800 ? '자시(子時)' : '축시(丑時)';
  if (hour && h !== hour && S.stage !== 'done') toll();
  $('time').textContent = hour = h;
  $('room').classList.toggle('late', s >= 800);
  if (offStage()) hush();
}, 5000);

function closeBook() {
  closePanel(); $('place').hidden = true; whisper(); hush();   // 속삭임을 먼저: hush 뒤엔 soundOn 이 소리를 막음
  $('ghost')?.classList.add('on');   // 문 앞에 서 있던 아씨가 잠깐 비침
  // 어두운 '책이 덮였다' 가림막 없이 바로 로비의 결말 영상으로 (보통 결말의 "다른 결말이 있다"는 영상 끝 쪽지가 알림)
  setTimeout(() => {
    if (window.parent === window) return;
    window.parent.postMessage({ type: 'r3-ending', ending: S.ending }, '*');   // 로비의 3번 방 story.js 가 결말 영상을 고름
    window.parent.postMessage({ type: 'room-ending', id: S.ending }, '*');     // 로비 [?] 안내 창의 결말 공개 (normal/true)
    window.parent.postMessage({ type: 'escape-clear', ending: S.ending, wrong: S.wrong }, '*');   // 결말·오답 수는 점수에 씀 (../config.js score)
  }, 2000);
}

refresh();
if (saved) { placeTold = true; bubble('(읽던 자리에서 이어 읽는다.)', 'sys'); say(['…다시 오셨구려. 어디까지 했지요?']); }   // 새로 고쳤거나 다른 페이지에 갔다 왔을 때
else say(OPENING);
if (window.parent !== window && !saved) window.parent.postMessage({ type: 'r3-ending', ending: 'normal' }, '*');   // 지난 판의 결말 값이 로비에 남지 않게
