/* 소설 속 아씨(연화) — 대본형 AI
   플레이어의 말을 의도(이동, 묻기, 찾기, 힌트…)로 바꿔 진행 상황에 맞게 대답함.
   정답 판정은 전부 여기 코드에서 함 (AI가 정답을 흘리지 않게. 나중에 LLM으로 바꿔도 판정은 여기).
   단계: locked(놋쇠 자물쇠) → open(증언·시각) → truth(사랑채·우물) → page(이름) → [page2(만나러 가던 이)] → done
   트루 결말: 족보 탁본(t1) + 순이의 쪽지(t2)를 찾은 뒤 이름을 쓰면 page2 가 열림 */

const PLACES = {
  byeol:  { name: '별당 앞', ro: '으로', words: ['별당', '돌아와', '여기로'] },
  shrine: { name: '사당',    ro: '으로', words: ['사당', '현판', '위패', '족보'] },
  haeng:  { name: '행랑채',  ro: '로',   words: ['행랑', '돌쇠', '머슴'] },
  kitchen:{ name: '부엌',    ro: '으로', words: ['부엌', '어멈', '찬모', '끝순'] },
  gate:   { name: '대문간',  ro: '으로', words: ['대문', '문지기', '박 서방', '박서방'] },
  well:   { name: '우물가',  ro: '로',   words: ['우물'] },
  sarang: { name: '사랑채',  ro: '로',   words: ['사랑채', '사랑방', '아버님 방', '아버지 방', '진사 방'] },
  wall:   { name: '뒷담',    ro: '으로', words: ['뒷담', '담장', '담벼락', '기왓장'] },
};
const LOCK = ['영', '모', '당'];                         // 사당 현판 永慕堂
const LOCK_RINGS = [['월', '영', '송', '해', '청', '무'], ['하', '운', '모', '죽', '월', '정'], ['정', '각', '루', '당', '헌', '재']];
const SUSPECTS = { dolsoe: '머슴 돌쇠', eommeom: '찬모 끝순 어멈', park: '문지기 박 서방' };
const LIAR = 'eommeom';
const NAMES = ['연화', '연화아씨', '아씨', '윤연화'];
// 그날 밤 일을 시각 칸에 늘어놓는 퍼즐 (해시 hae / 자시 ja)
const D_CARDS = [
  { k: 'bottari', t: '순이가 부엌에서 보따리를 쌌다', at: 'hae' },
  { k: 'eommeom', t: '어멈이 등불도 없이 사랑채로 갔다', at: 'hae' },
  { k: 'latch',   t: '별당 놋쇠 자물쇠가 풀렸다', at: 'ja' },
  { k: 'tile',    t: '뒷담에서 기왓장이 떨어졌다', at: 'ja' },
];
// 사랑채에서 가져온 물건을 책의 문장에 맞추는 퍼즐
const EVIDENCE = [
  { k: 'honseo', s: '혼례를 열흘 앞두고, 아씨는 별당에 갇혔다.' },
  { k: 'diary',  s: '아버지는 그 밤의 일을 누구에게도 말하지 않았다.' },
  { k: 'piece',  s: '누가 세게 움켜쥔 듯, 끝이 뜯겨 나간 댕기.' },
];
const ITEMS = {
  note:    { name: '쪽지', icon: '✉️' },
  jokbo:   { name: '족보 한 장', icon: '📜' },
  suni:    { name: '순이의 쪽지', icon: '🗒️' },
  honseo:  { name: '혼서지', icon: '📄' },
  diary:   { name: '진사의 일기', icon: '📓' },
  piece:   { name: '댕기 조각', icon: '🎗️' },
  rope:    { name: '두레박 줄', icon: '🪢' },
  page:    { name: '찢긴 마지막 장', icon: '📃' },
  daenggi: { name: '붉은 댕기', icon: '🎀' },
};
const STAGES = ['locked', 'open', 'truth', 'page', 'page2', 'done'];
// 대사·책 속 이름 {연화} 가림 정도: 0 검은 줄 → 1 짙게 가림 → 2 흐릿하게 → 3 또렷하게 (마지막 장을 찾은 뒤)
const nameLv = (S) => Math.min(STAGES.indexOf(S.stage), 3);

/* 플레이어가 보는 세책본 — 필사쟁이가 동화처럼 고쳐 쓴 글. 진실이 드러나면 글이 차갑게 바뀜 */
const BOOK = {
  locked: { title: '제1장 — 비 오는 고을',
    text: '옛날 옛적, 비가 그치지 않는 고을에 윤 진사 댁 막내아씨가 살았더래요.\n아씨는 혼례를 열흘 앞두고 별당에 머물렀는데, 놋쇠 자물쇠가 밖에서 걸려 있었대요.\n어느 밤엔가 창틈으로 고운 쪽지 하나가 날아들었더래요.',
    margin: ['창틈 쪽지는 맨눈으론 안 보임. 불을 가까이. — 먼저 빌려 본 이', '마지막 장은 내가 찢었소. 더 읽지 마시오.'] },
  open: { title: '제2장 — 세 사람의 말',
    text: '아씨의 몸종 순이가 패물을 들고 사라졌대요. 포도청 나리가 오자 하인들이 말했대요.\n머슴 돌쇠: "해시쯤 순이가 보따리를 안고 부엌에서 나오는 걸 봤습지요."\n찬모 끝순 어멈: "순이는 부엌에 오지 않았소. 나는 해시 전에 잠들었지."\n문지기 박 서방: "대문은 밤새 잠겨 있었소. 아무도 대문으로 나가지 않았소."\n나리는 진사 어른과 술을 한 잔 하고 돌아갔대요.',
    margin: ['그날 밤 일을 시각대로 늘어놓으면, 누가 거짓말했는지 보인다.'] },
  truth: { title: '제2장 — (글자가 스스로 고쳐 쓰였다)',
    text: '끝순 어멈은 거짓을 말했다.\n해시, 어멈은 순이가 싸던 보따리를 보았다. 그리고 등불도 없이 사랑채로 갔다.\n자시, 우물가에 등롱 하나가 켜졌다가 꺼졌다. 무거운 것이 물에 빠지는 소리가 났다.\n진사는 그 밤 우물을 돌로 덮게 하고, 사랑채 문을 닫아걸었다.',
    margin: ['마지막 장은 우물 속에. 줄은 사랑채에.', '사당의 족보, 뒷담의 기왓장. 이 집은 지운 것이 많다.'] },
  page: { title: '제3장 — 결말 (찢긴 조각)',
    text: '…붉은 댕기만이 물 위에 떠올랐다.\n아버지는 등롱을 끄고 돌아섰다. 그 이름을 다시는 부르지 말라 했다.\n우물에 잠든 이는 ______ 였다.\n그날 밤 이후, 그이는 거울에도, 창호지에도 비치지 않았다.',
    margin: ['이 집 사람은 아무도 이 빈칸을 채울 수 없다. 그러니, 읽는 이여.'] },
  page2: { title: '제3장 — 결말 (마지막 한 줄)',
    text: '우물에 잠든 이는 {연화}였다.\n그날 밤 아씨는 놋쇠 자물쇠를 풀고 나와, 뒷담으로 가던 길이었다.\n그날 밤 아씨가 만나러 가던 이는 ______ 였다.',
    margin: ['동화는 이 줄을 지웠다. 어멈이 끝내 말하지 못한 한 줄.'] },
};

const OPENING = [
  '…거기 누구 있소? 내 방에서 인기척이 나는구려.',
  '나는 이 댁 막내요. …그런데 이상하오, 내 이름이 떠오르지 않소. 혼례를 앞두고 아버님이 이 방에 놋쇠 자물쇠를 거셨는데… 어찌 당신이 안에 있고, 내가 밖에 있는 걸까.',
  '이상하지요. 나는 집안 어디든 다닐 수 있는데, 다들 내 앞에선 고개를 조아리고 비켜설 뿐, 아무도 나를 불러 세우지 않소. 함께 방도를 찾아봅시다.',
];

// 힌트는 지금 막힌 곳(phase)마다 3단계
const HINTS = {
  'locked-note': ['그 책에 무어라도 적혀 있지 않소? 세책본 여백엔 먼저 읽은 이들이 낙서를 남기곤 하오.', '창틈을 살펴보시오. 무언가 끼워져 있을지도 모르오.', '창을 조사해 보시오.'],
  'locked-lit': ['빈 쪽지라… 불에 비춰야 보이는 글씨가 있다 들었소.', '등잔 불빛이 쓸모 있을 게요.', '등잔을 조사해서 쪽지를 비춰 보시오.'],
  'locked-lock': ['"▒당"… 끝 글자가 "당(堂)"인 현판을 찾아야 하오. 나는 집안 어디든 갈 수 있소.', '조상님을 모신 곳엔 흔히 "○○당" 현판이 걸린다 들었소.', '사당으로 보내 주시오. 현판 글자 세 개를 문 자물쇠에 맞추시오.'],
  'open-ask': ['책에 하인들 말이 적혀 있지요? 내가 직접 가서 다시 물어보리다.', '행랑채, 부엌, 대문간을 차례로 보내 주시오.', '세 사람에게 모두 물어야 하오. 아직 못 들은 이가 있소.'],
  'open-d': ['들은 말들을 시각대로 늘어놓아 보시오. 책에 칸이 있소.', '보따리는 돌쇠가 본 때, 어멈의 발걸음은 박 서방이 본 때요. 놋쇠 자물쇠와 기왓장은 박 서방이 밤에 들은 소리요.', '해시: 보따리, 어멈의 발걸음 / 자시: 놋쇠 자물쇠, 기왓장 소리.'],
  'open-liar': ['시각이 맞춰졌으니, 앞뒤가 안 맞는 말을 한 이가 보일 게요.', '해시 전에 잠들었다던 이가 해시에 사랑채로 갔소. 내가 감싸더라도… 시각은 거짓을 하지 않소.', '책에서 끝순 어멈을 짚으시오. 내가 말리거든 한 번 더 짚으시오.'],
  'truth-sarang': ['줄은 사랑채에 있다 했지요… 아버님 방이오.', '나를 사랑채로 보내 주시오. 무섭지만… 당신이 곁에 있다 해 주면.', '사랑채에 가자고 한 뒤, 내가 무서워하면 "괜찮다, 함께 있다"고 달래 주시오.'],
  'truth-search': ['사랑채에서 무얼 찾아보라 하시오.', '사랑채 서안에 무언가 있소.', '사랑채에서 "찾아 줘" 하고 말해 주시오.'],
  'truth-match': ['가져온 물건들이 책의 어느 문장과 맞는지 보시오.', '세책본을 펼치면 물건을 맞춰 놓는 칸이 있소.', '혼서지는 혼례, 일기는 아버님의 침묵, 댕기 조각은 뜯긴 댕기.'],
  'truth-lid': ['우물이 돌로 덮였소. 장정 손이 필요하오.', '대문간 박 서방이라면 힘이 장사요.', '대문간에서 박 서방에게 우물 뚜껑을 열어 달라 하시오.'],
  'truth-well': ['이제 줄을 내릴 수 있소. 우물가로 보내 주시오.', '우물가에서 찢긴 장을 찾아 달라 하시오.', '우물가로 가서 "찾아 줘"라고 하시오.'],
  page: ['거울에도, 창호지에도 비치지 않는 이… 누구일까.', '사당의 새 위패, 이름 자리가 비어 있었지요. 이 빈칸과 같은 자리요.', '…아무도 내 이름을 부르지 않았소. 당신이 불러 주시오. {연화}.'],
  page2: ['창틈의 쪽지, 기억하오? 끝에 번진 이름이 있었지요.', '"▒쇠"… 이 집에 그런 이름을 가진 이는 하나뿐이오.', '…돌쇠. 그이를 쓰시오.'],
  done: ['고맙소.'],
};

// 흐림: 진실에 다가갈 때 연화가 잠시 넋을 놓음 (죽음을 받아들이지 못해서). 다정하게 부르면 깨어남
const HAZE = ['…비가 언제 그치려나.', '거긴 가지 않겠소. 가지 말라 하셨소.', '혼례 옷감이 참 곱지요. 붉은빛이…', '당신은 누구요? 왜 자꾸 그런 걸 묻는 게요?', '아무것도 없었소. 정말이오. 아무것도.'];
const WAKE = /괜찮|진정|정신|여기 ?있|걱정|천천히|쉬어|숨|곁에/;   // '아씨'라고 부르기만 해선 안 깨어남: 달래는 말이 있어야 함
const WAKE_LINE = '…미안하오. 잠시 정신이 아득했소. 어디까지 했지요?';
const PERSUADE = /괜찮|무섭|같이|함께|용기|부탁|걱정|지켜|믿어|곁에|할 ?수 ?있|힘내/;

const FALLBACK = [
  '무슨 말씀인지 잘 모르겠소. 갈 곳을 말해 주면 다녀오리다. 사당, 행랑채, 부엌, 대문간, 우물가, 뒷담이 있소.',
  '미안하오, 빗소리에 잘 안 들리오. "거기 뭐가 보여?" 하고 물어봐 주시오.',
  '막혔거든 "힌트"라고 하시오.',
];

function newState() {
  return { stage: 'locked', at: 'byeol', asked: {}, hintLv: {}, hints: 0, miss: 0, items: {},
    lit: false, dSolved: false, fear: 0, fearAt: null, shrineOk: false, sarangOk: false, defended: false, lid: false, lidSeen: false, t1: false, t2: false, haze: 0, hazeN: 0, hazeWhy: null, ending: null };
}

const norm = (s) => s.replace(/\s/g, '');
const checkLock = (chars) => chars.join('') === LOCK.join('');
const checkName = (input) => NAMES.includes(norm(input));
const checkLover = (input) => norm(input).includes('돌쇠');
const checkTimes = (pick) => D_CARDS.every((c) => pick[c.k] === c.at);
const checkMatch = (pick) => EVIDENCE.every((e, i) => pick[i] === e.k);
const findPlace = (t) => Object.keys(PLACES).find((k) => PLACES[k].words.some((w) => t.includes(w)));
const reached = (S, st) => STAGES.indexOf(S.stage) >= STAGES.indexOf(st);
const give = (S, ...keys) => { keys.forEach((k) => { S.items[k] = 1; }); return keys; };
const startHaze = (S, n, why) => { S.haze = n; S.hazeWhy = why; };   // why: 서버 LLM에 넘기는 까닭 (jokbo/suni/well)

function phase(S) {
  if (S.stage === 'locked') return !S.items.note ? 'locked-note' : !S.lit ? 'locked-lit' : 'locked-lock';
  if (S.stage === 'open') return !(S.asked.dolsoe && S.asked.eommeom && S.asked.park) ? 'open-ask' : !S.dSolved ? 'open-d' : 'open-liar';
  if (S.stage === 'truth') return !S.sarangOk ? 'truth-sarang' : !S.items.honseo ? 'truth-search' : !S.items.rope ? 'truth-match' : !S.lid ? 'truth-lid' : 'truth-well';
  return S.stage;
}

function describe(S) {
  switch (S.at) {
    case 'byeol': return S.stage === 'locked'
      ? '별당 문 앞이오. 문에 놋쇠 글자 자물쇠가 걸려 있소. 세 줄짜리 글자 고리를 돌려 맞추는 것이구려.'
      : '별당 마루요. 당신이 보이오. …비가 들이쳐 마루가 흠뻑 젖었구려.';
    case 'shrine': return '조상님 위패를 모신 사당이오. 문 위 현판엔 "영모당(永慕堂)", 길이 그리워한다는 뜻이오.'
      + ' …위패 하나가 새로 놓였는데, 이름 자리가 비어 있소.' + (S.items.jokbo ? '' : ' 감실엔 족보가 펼쳐져 있구려.');
    case 'haeng': return S.stage === 'locked' ? '행랑채요. 머슴 돌쇠가 등에 멍이 든 채 웅크려 있다가, 날 보더니 황급히 땅에 엎드리오. 고개도 못 들고 어깨만 덜덜 떠는구려.' : testimony(S, 'dolsoe');
    case 'kitchen': return S.stage === 'locked' ? '부엌이오. 끝순 어멈이 아궁이 앞에서 밥을 한 그릇 더 푸고 있소. 아무도 먹지 않는 밥을. …내가 들어서자 주걱을 떨어뜨리고, 허리를 깊이 숙인 채 숨도 크게 못 쉬는구려.' : testimony(S, 'eommeom');
    case 'gate': return S.stage === 'locked' ? '대문간이오. 박 서방이 빗속에서 대문을 지키고 있소. 힘깨나 쓰게 생겼는데… 날 보자 그 큰 몸을 잔뜩 움츠리고 땅만 내려다보는구려.' : testimony(S, 'park');
    case 'well':
      if (reached(S, 'page')) return '물이 너무 맑소. 바닥까지 다 보일 것만 같은데… 아니, 보고 싶지 않소.';
      if (!S.lid) { S.lidSeen = true; return '우물이 커다란 돌 뚜껑으로 덮여 있소. 혼자선 꿈쩍도 않소. 두레박 줄도 끊어져 없구려.'; }
      return S.items.rope ? '뚜껑은 열렸소. 줄을 이어 내리면 무언가 건질 수 있겠소.' : '뚜껑은 열렸는데, 물이 깊어 손이 닿지 않소. 두레박 줄이 있어야겠소.';
    case 'sarang': return '사랑채요. 병풍 뒤에서 마른기침 소리만 들리오. 아버님은… 날 보지 않으시오.'
      + (S.items.honseo ? '' : ' 서안 위에 종이 뭉치와 일기책이 흐트러져 있소.');
    case 'wall': return '뒷담이오. 우물 쪽 담장 위 기왓장 하나가 떨어져 깨져 있소.' + (S.t2 ? '' : ' 그 밑에 무언가 끼워져 있는 것 같소.');
  }
}

function testimony(S, who) {
  S.asked[who] = true;
  const after = reached(S, 'truth');
  return {
    dolsoe: after ? '돌쇠가 날 보고 "아씨…" 하고 부르려다 제 입을 막고, 무릎을 꿇은 채 떠는구려. 눈이 붉소. 어째서일까.'
      : '돌쇠가 엎드린 채 떨리는 목소리로 아뢰오. 해시에 순이가 보따리를 안고 부엌에서 나오는 걸 봤다 하오. 그 말을 했다가 매를 맞았다는구려. …"쇤네가 감히…" 하고는 끝내 고개를 들지 못하오.',
    eommeom: after ? '끝순 어멈이 날 보더니 바닥에 이마를 대고 울며 엎드리오. "아씨, 죽을죄를… 아씨를 살리려 했습니다…" 무슨 뜻일까.'
      : '어멈이 두 손을 모아 비비며 아뢰오. 해시 전에 잠들어 아무것도 모른다고만 하오. 책에 적힌 그대로요. …목소리가 떨리고, 내 얼굴을 똑바로 보지 못하는구려. 그래도 어멈은 날 키운 사람이오. 날 속일 리 없소.',
    park: '박 서방이 몇 걸음 물러나 허리를 굽히고, 떨리는 목소리로 아뢰오. 대문은 밤새 잠겨 있었다 하오. 그런데 해시 끝 무렵, 어멈이 등불도 없이 사랑채 쪽으로 가는 걸 봤다는구려. 자시 종 칠 무렵엔 별당 쪽에서 놋쇠 자물쇠 풀리는 소리가 철컥 났고, 조금 뒤 뒷담 쪽에서 기왓장 떨어지는 소리가 났다 하오.',
  }[who];
}

function search(S) {
  switch (S.at) {
    case 'shrine':
      if (S.items.jokbo) return { line: '족보는 이미 한 장 가져왔소.' };
      return { line: '감실의 족보를 한 장 가져왔소. 윤씨 집안 자손들 이름이… 맨 끝 막내딸 칸만 칼로 긁혀 있소.\n서안에 먹이 있지요? 문질러 보면 긁힌 자국이 드러날지도 모르오.', give: give(S, 'jokbo') };
    case 'wall':
      if (S.t2) return { line: '쪽지는 이미 찾았소.' };
      S.t2 = true; startHaze(S, 3, 'suni');
      return { line: '찾았소. 기왓장 밑에 젖은 쪽지가… 서툰 글씨요. "우리 아씨 미안.. 나리가 아씨를 미.."\n…순이 글씨요. 내가 가르쳐 준. 나리가… 아버님이… 나를?\n아니, 아니오. 그럴 리 없소. 비가… 비가 언제 그치려나.', give: give(S, 'suni') };
    case 'sarang':
      if (!reached(S, 'truth')) return { line: '여기엔 찾을 만한 것이 없소.' };
      if (S.items.honseo) return { line: '서안의 물건은 이미 다 가져왔소. 책에 맞춰 보시오.' };
      return { line: '서안 위에서 몇 가지를 가져왔소. 혼서지, 아버님의 일기책… 그리고 붉은 천 조각.\n이 천 조각은… 내 댕기 끝자락이구려. 어째서 아버님 방에.\n책에 맞춰 보면 무언가 알 수 있을 게요.', give: give(S, 'honseo', 'diary', 'piece') };
    case 'well':
      if (reached(S, 'page')) return { line: '찢긴 장은 이미 찾았소. 이제 당신 책의 빈칸을 채워야 하오.' };
      if (!S.lid) { S.lidSeen = true; return { line: '돌 뚜껑이 덮여 있어 찾을 수가 없소. 장정 손이 필요하오.' }; }
      if (!S.items.rope) return { line: '물이 깊어 닿지 않소. 두레박 줄이 있어야겠소.' };
      S.stage = 'page';
      return { line: '줄을 이어 내렸소… 걸렸소. 찢긴 마지막 장이오. 그리고… 내 붉은 댕기로구려. 끝이 뜯겨 나갔소.\n글자가 반쯤 번졌소. "…그날 밤 이후, 그이는 거울에도, 창호지에도 비치지 않았다." 나머지는 당신 책에 남아 있지 않소?', give: give(S, 'page', 'daenggi') };
  }
  return { line: S.stage === 'truth' ? '여기엔 없소. …책에 적힌 곳을 떠올려 보시오.' : '여기엔 찾을 만한 것이 없소.' };
}

/* 장소 그림 속 누를 곳 (포인트&클릭). at: 장소 그림 기준 % [left, top, width, height]
   놋쇠 자물쇠를 열기 전엔 독자가 따라 나설 수 없어 그림이 뜨지 않음 (viewable). 별당은 독자가 있는 방이라 없음 */
const SPOTS = {
  shrine: [
    { k: 'board', name: '현판', at: [50.5, 25.5, 15, 8.5] },
    { k: 'new', name: '새 위패', at: [51.5, 63.5, 7, 16.5] },
    { k: 'rows', name: '위패들', at: [9.5, 52, 22, 13] },
    { k: 'rows', name: '위패들', at: [75.5, 52, 20, 15] },
    { k: 'inner', name: '안쪽 감실', at: [53, 47, 16, 13] },
  ],
  haeng: [
    { k: 'dolsoe', name: '돌쇠', at: [44, 71, 11, 16] },
    { k: 'haengDoor', name: '행랑방 문', at: [51.5, 47, 8.5, 24] },
    { k: 'stones', name: '돌담', at: [60, 74, 13, 14] },
  ],
  kitchen: [
    { k: 'eommeom', name: '끝순 어멈', at: [50, 61, 10, 25] },
    { k: 'pot', name: '가마솥', at: [61, 65, 13, 23] },
    { k: 'table', name: '소반', at: [75, 63, 12, 26] },
    { k: 'jar', name: '장독', at: [33, 72, 7.5, 11] },
  ],
  gate: [
    { k: 'park', name: '박 서방', at: [48, 41, 10, 29] },
    { k: 'gateRoof', name: '대문', at: [32, 21, 36, 15] },
    { k: 'puddle', name: '물웅덩이', at: [24, 72, 52, 18] },
  ],
  well: [
    { k: 'well', name: '우물', at: [47, 58, 39, 29] },
    { k: 'bucket', name: '두레박', at: [40.5, 68, 7, 13] },
    { k: 'far', name: '사랑채 쪽', at: [2, 16, 36, 33] },
  ],
  sarang: [
    { k: 'father', name: '아버님 그림자', at: [57, 49, 7.5, 25] },
    { k: 'desk', name: '서안 놓인 방', at: [39.5, 49, 8, 27] },
    { k: 'maru', name: '마루', at: [10, 74, 64, 9] },
  ],
  wall: [
    { k: 'tile', name: '떨어진 기왓장', at: [33, 71, 20, 16] },
    { k: 'shard', name: '기왓장 조각', at: [16, 84, 8, 8] },
    { k: 'roof', name: '담장 위 기와', at: [0, 18, 100, 13] },
  ],
};
const viewable = (S) => !!SPOTS[S.at] && S.stage !== 'locked' && S.stage !== 'done';
// 대문간 박 서방에게 우물 뚜껑을 부탁 (채팅·그림 짚기 둘 다)
function openLid(S) {
  S.lid = true; startHaze(S, 2, 'well');
  return ['박 서방에게 청했소. 박 서방이 "예, 예이, 아씨!" 하고 허둥지둥 달려와, 끙 소리를 내며 우물 돌 뚜껑을 밀어 열었소.', '…싫소. 저 안은 들여다보고 싶지 않소. 가지 말라 하셨소.'];
}
// 그림 속 한 곳을 짚으면 애기씨가 그 자리를 살펴보고 말함. 넋을 놓았을 땐(dazed) 대답 없음 → 말로 깨워야 함
function inspect(S, k) {
  if (S.haze > 0) return { lines: [], dazed: true };
  const found = () => { const r = search(S); return { lines: r.line.split('\n'), give: r.give }; };   // 채팅 "찾아 줘"와 같은 결과
  switch (k) {
    case 'board': return { lines: ['현판을 올려다보았소. "영모당(永慕堂)"… 길이 그리워한다는 뜻이오.'] };
    case 'new': return { lines: ['가운데 홀로 세워진 새 위패요. 이름 자리가 하얗게 비어 있소.', '…이상하오. 눈을 뗄 수가 없구려.'] };
    case 'rows': return { lines: ['조상님 위패가 줄지어 있소. 들이친 빗물에 먹 글씨가 조금씩 번졌구려.'] };
    case 'inner': return found();
    case 'dolsoe': return { lines: [testimony(S, 'dolsoe')] };
    case 'haengDoor': return { lines: ['행랑방 문이오. 안엔 낡은 거적 한 장뿐이오. 돌쇠가 여기서 지내는 게요.'] };
    case 'stones': return { lines: ['돌담 아래 돌이 몇 개 빠져 있소. 누가 자꾸 디디고 넘은 자국 같기도 하고…'] };
    case 'eommeom': return { lines: [testimony(S, 'eommeom')] };
    case 'pot': return { lines: ['가마솥에선 밥이 끓고 있소. 아무도 먹지 않는 밥을, 어멈은 매일 짓는다 하오.'] };
    case 'table': return { lines: ['소반 위에 밥그릇 하나, 수저 한 벌이 놓여 있소.', '…이건 늘 내 몫이던 자리요.'] };
    case 'jar': return { lines: ['장독이오. 뚜껑 위에 빗물이 찰랑찰랑 고였구려.'] };
    case 'park':   // 우물 뚜껑을 보고 온 뒤라면 박 서방에게 열어 달라 청함
      if (S.stage === 'truth' && !S.lid && S.lidSeen) return { lines: openLid(S) };
      return { lines: [testimony(S, 'park')] };
    case 'gateRoof': return { lines: ['대문이오. 밤새 굳게 잠겨 있었다 하오. 문고리에 빗물이 줄줄 흐르는구려.'] };
    case 'puddle': return { lines: ['물웅덩이에 박 서방의 등불이 흔들리며 비치는구려.'] };
    case 'well': return found();
    case 'bucket': return { lines: ['두레박이오. 줄이 중간에서 끊어져 있구려. 이래서는 물을 길을 수 없소.'] };
    case 'far': return { lines: ['저 너머가 사랑채 쪽이오. 등불 하나 켜져 있지 않구려.'] };
    case 'father': return { lines: ['병풍 너머로 아버님 그림자가 앉아 계시오. 마른기침 소리만 나고… 나를 돌아보지 않으시오.'] };
    case 'desk': return found();
    case 'maru': return { lines: ['마루가 빗물에 젖었소. 누군가 맨발로 오간 자국이 있구려.'] };
    case 'tile': return found();
    case 'shard': return { lines: ['깨진 기왓장 조각이오. 담장 위에서 떨어진 게요. 박 서방이 들었다는 그 소리였을까.'] };
    case 'roof': return { lines: ['담장 위 기와가 한 장 빠져 있소. 누가 넘으려다 밟은 자리 같구려.'] };
  }
  return { lines: [] };
}

function hint(S) {
  const key = phase(S), list = HINTS[key], lv = S.hintLv[key] || 0;
  S.hintLv[key] = lv + 1; S.hints++;
  return list[Math.min(lv, list.length - 1)];
}

/* 플레이어 쪽에서 일어난 일에 연화가 반응 */
function onEvent(S, name) {
  switch (name) {
    case 'lit': S.lit = true;
      return ['무어라 쓰여 있소? …"▒당 현판 그대로"라. 앞 글자가 번져서 읽을 수가 없구려.', '▒당?? 이 위치가 어디를 가리키는 것일지 잘 모르겠소… 이 집에 현판 걸린 곳이 한둘이 아니라.', '짚이는 곳이 있거든 나를 보내 주시오. 가서 현판을 읽어 드리리다.'];
    case 'unlock': S.stage = 'open';
      return ['놋쇠 자물쇠가 풀렸소!', '…어찌 그리 놀라시오? 나 여기 있소, 문 바로 앞에.', '그런데 이상하오. 문이 열리자마자 그 책장이 저절로 넘어가는 소리가 났소.', '문이 열렸으니 이제 당신도 나를 따라 나설 수 있겠구려. 어디로 가 보리까?'];
    case 'lockFail': return ['자물쇠가 꿈쩍도 않소. 글자가 틀린 게요.'];
    case 'dOk': S.dSolved = true;
      return ['시각을 맞춰 보니… 해시 전에 잠들었다던 이가, 해시에 사랑채로 갔구려.', '책에서 거짓을 말한 이를 짚어 보시오.'];
    case 'dBad': return ['앞뒤가 맞지 않소. 들은 말을 다시 떠올려 보시오.'];
    case 'truth': S.stage = 'truth';
      return ['끝순 어멈이… 거짓을 말했구려. 어멈이 아버님께 무언가를 알린 게요.', '책의 글자가 스스로 고쳐 쓰이고 있소. 동화 같던 글이… 차갑게 바뀌었소.', '우물을 돌로 덮었다니… 찢긴 장이 거기 있다면, 줄부터 구해야겠소.'];
    case 'wrongLiar': return ['그이는 거짓을 말하지 않았소. 내가 직접 들었는걸.'];
    case 'rubbed': S.t1 = true; startHaze(S, 3, 'jokbo');
      return ['…집안의 수치? 막내딸이?', '아니오. 우리 집에 그런 딸은 없소. 그건… 내가 아니오.', '…비가, 비가 너무 많이 오는구려.'];
    case 'matchOk': give(S, 'rope');
      return ['맞소. 혼서지, 아버님의 일기, 그리고… 내 댕기 끝자락.', '일기 맨 끝장에 이렇게 적혀 있소. "내 손이 그 아이를 놓쳤다. 줄은 끊어졌고, 나는 등롱을 껐다."', '일기 밑에 끊어진 두레박 줄이 감겨 있었소. 이것이면 우물에 닿겠소.'];
    case 'matchBad': return ['…맞지 않는 것 같소. 다시 보시오.'];
    case 'end':
      if (S.t1 && S.t2) { S.stage = 'page2';
        return ['…{연화}. 그래, 나였구려. 우물에 빠진 것은 나였소.', '그런데 이상하오. 책장 맨 끝에… 빈칸이 하나 더 떠올랐소.', '그날 밤 내가 누구를 만나러 가던 길이었는지. 당신은… 알고 있소?']; }
      S.stage = 'done'; S.ending = 'normal';
      return ['…{연화}. 그래, 나였구려. 그날 밤 우물에 빠진 것은 나였소.', '아버님이 나를… 아니, 모르겠소. 기억이 거기서 끊기오.', '그래도 고맙소, 낯선 독자여. 내 이름을 불러 준 이는 당신이 처음이오. …이제 책을 덮으시오.'];
    case 'wrongName': return ['…책이 그 글자를 받아들이지 않는구려. 잉크가 번져 지워지오.'];
    case 'trueEnd': S.stage = 'done'; S.ending = 'true';
      return ['…돌쇠. 그래, 돌쇠였소.', '그 밤 나는 그이를 만나러 뒷담으로 가고 있었소. 아버님은 그걸 아시고 노하셨지. "머슴 놈과 달아나겠다는 게냐!"',
        '아버님은 나를 밀지 않으셨소. 붙잡으려 하셨지. 내가 뿌리쳤고, 발밑이 미끄러웠소. 순이는 멀리서 그걸 잘못 보았고… 그 때문에 순이까지.',
        '이제 다 기억나오. 고맙소. 이제야 이 이야기가 정말로 끝이 나는구려. …책을 덮으시오.'];
    case 'wrongLover': return ['…그이가 아니오. 그 이름엔 가슴이 뛰지 않소.'];
  }
  return [];
}

// 거짓말한 이 짚기 (책·채팅 둘 다). 2장: 어멈을 짚으면 처음 한 번은 애기씨가 감싸며 막아섬
function accuse(S, who) {
  if (who !== LIAR) return { lines: onEvent(S, 'wrongLiar') };
  if (!S.defended) { S.defended = true;
    return { lines: ['…어멈을 짚으시오? 아니오, 어멈은 날 젖 먹여 키운 사람이오. 어멈이 날 속였을 리 없소.', '…붓을 거두시오. 다시 생각해 보시오.'] }; }
  return { lines: ['…시각이 그렇게 말한다면, 할 수 없구려.', ...onEvent(S, 'truth')], event: 'truth' };
}

/* 플레이어 채팅 → { lines, give?, event? } */
function reply(S, raw) {
  const t = raw.trim().toLowerCase();
  if (!t) return { lines: ['…?'] };

  // 흐림: 몇 마디 동안 엉뚱한 대답. 다정하게 부르면 바로 깨어남
  if (S.haze > 0) {
    if (WAKE.test(t)) { S.haze = 0; return { lines: [WAKE_LINE] }; }
    S.haze--;
    const l = HAZE[S.hazeN++ % HAZE.length];
    return { lines: S.haze === 0 ? [l, WAKE_LINE] : [l], haze: true };   // haze: 첫 줄은 main.js 가 LLM 대사로 바꿔 끼울 수 있음
  }

  // 채팅으로 정답을 말해도 인정 (거짓말한 사람 / 이름 / 만나러 가던 이)
  if (S.stage === 'open' && /거짓|속였|속인/.test(t)) {
    const who = /어멈|찬모|끝순/.test(t) ? 'eommeom' : /돌쇠|머슴/.test(t) ? 'dolsoe' : /박|문지기/.test(t) ? 'park' : null;
    if (who && !S.dSolved) return { lines: ['먼저 그날 밤 일을 차례대로 짚어 봐야겠소. 책에 시각을 적는 칸이 있지 않소?'] };
    if (who) return accuse(S, who);
  }
  if (S.stage === 'page' && /연화|아씨|너|당신|그쪽/.test(t) && /잠든|죽은|죽었|빠진|빠졌|였어|였구|였잖|이었|이야|잖아/.test(t)) return { lines: onEvent(S, 'end'), event: 'end' };
  if (S.stage === 'page2' && /돌쇠/.test(t) && /만나|연모|사모|좋아|사랑|정인|였|이야|잖아/.test(t)) return { lines: onEvent(S, 'trueEnd'), event: 'end' };

  // 꺼리는 곳(사당·사랑채) 앞에서 무서워할 때: 달래 주면 들어감
  if (S.fear > 0 && PERSUADE.test(t)) {
    if (--S.fear > 0) return { lines: ['…고맙소. 그래도 조금만, 조금만 더 말해 주시오.'] };
    const p = S.fearAt; S[p + 'Ok'] = true; S.at = p;
    return { lines: ['…알겠소. 당신이 곁에 있다 하니, 가 보리다.', `${PLACES[p].name}${PLACES[p].ro} 다녀오리다…`, viewable(S) ? '무엇부터 살펴볼까요? 눈에 띄는 곳을 짚어 주시오.' : describe(S)] };
  }

  const out = []; let gave;
  const target = findPlace(t);
  const wantAsk = /물어|증언|뭐래|뭐라고|얘기|말 ?들어|여쭤/.test(t);
  const wantSearch = /찾아|뒤져|조각|찢긴|마지막 ?장|건져|가져|줄 ?내려/.test(t);
  const wantLook = /보여|보이|봐|살펴|둘러|뭐가|뭐 ?있|어때|읽어/.test(t);   // '어떤'은 뺌: "아버지는 어떤 분?"이 둘러보기로 새지 않게
  const wantLid = /뚜껑|들어 ?올|밀어|열어/.test(t);
  if (!target && !wantAsk && !wantSearch && !wantLid && /다른 ?곳|다른 ?데|가 ?봐|가 ?줘|가 ?주시오|다녀|이동|옮겨/.test(t))
    return { lines: ['어디로 가리까? 사당, 행랑채, 부엌, 대문간, 우물가, 뒷담이 있소.'] };

  if (target && S.fear && target !== S.fearAt) S.fear = 0;   // 다른 곳으로 가자 하면 무서움은 접어 둠
  // 1장: 사당엔 새 위패(이름 빈 자리)가 있어 처음엔 머뭇거림 → 한 번 달래야 감
  if (target === 'shrine' && S.at !== 'shrine' && !S.shrineOk) {
    if (S.fear) return { lines: ['…그래도 내키지 않소. 당신이 괜찮다고 말해 주면 모를까.'] };
    S.fear = 1; S.fearAt = 'shrine';
    return { lines: ['…사당이오?', '요 며칠 그쪽엔 발길이 내키지 않소. 새 위패가 하나 놓였다는데… 왠지 보고 싶지 않구려.'] };
  }
  if (target === 'well' && !reached(S, 'truth')) return { lines: ['우물가엔… 이상하게 발이 떨어지지 않소. 가고 싶지 않구려.'] };
  if (target === 'sarang' && S.at !== 'sarang') {
    if (!reached(S, 'truth')) return { lines: ['아버님 방엔 아무도 들이지 않으시오. 지금은 갈 까닭이 없소.'] };
    if (!S.sarangOk) {
      if (S.fear) return { lines: ['…아직은 발이 떨어지지 않소. 조금만 더 곁에 있어 주시오.'] };
      S.fear = 2; S.fearAt = 'sarang';
      return { lines: ['…아버님 방에?', '아버님은 그 밤 이후 아무도 들이지 않으시오. 병풍 뒤에서… 나를 보실까 봐 무섭소.'] };
    }
  }
  if (target && target !== S.at) { S.at = target; out.push(`${PLACES[target].name}${PLACES[target].ro} 다녀오리다…`); }
  else if (target) out.push(`나 지금 ${PLACES[target].name}에 있소.`);

  // 대문간 박 서방에게 우물 뚜껑을 부탁
  if (wantLid && S.at === 'gate' && S.stage === 'truth' && !S.lid) {
    out.push(...openLid(S));
    return { lines: out };
  }
  if (wantLid && S.at === 'well' && !S.lid && !wantSearch) { out.push('돌 뚜껑이 꿈쩍도 않소. 장정 손이 필요하오.'); return { lines: out }; }

  if (wantSearch) { const r = search(S); out.push(...r.line.split('\n')); gave = r.give; }
  else if (wantAsk && !['haeng', 'kitchen', 'gate'].includes(S.at)) out.push('여기엔 물어볼 사람이 없소. 행랑채, 부엌, 대문간에 사람이 있소.');
  else if (target && !wantLook && !wantAsk && viewable(S)) out.push('무엇부터 살펴볼까요? 눈에 띄는 곳을 짚어 주시오.');   // 함께 와서 그림이 뜨는 곳: 바로 다 말하지 않음
  else if (target || wantLook || wantAsk) out.push(describe(S));
  if (out.length) return { lines: out, give: gave };

  if (/힌트|모르겠|막혔|어떻게|뭘 ?해|뭐 ?해|도와/.test(t)) return { lines: [hint(S)], hint: true };   // hint: main.js 가 로비 상단 힌트 횟수를 올림
  if (/빗장|자물쇠|문 ?열|문을/.test(t))
    return { lines: [S.stage === 'locked' ? '문에 놋쇠 글자 자물쇠가 걸려 있소. 글자를 알아야 열 수 있구려. 그 책에 무슨 단서가 없소?' : '문은 이미 열렸소.'] };
  if (/나가|탈출|출구|집에/.test(t)) return { lines: ['이 이야기가 끝나야 나갈 수 있을 게요. 찢긴 마지막 장을 채워야 하오.'] };
  if (/댕기/.test(t)) return { lines: [reached(S, 'page') ? '…내 댕기요. 그날 밤 맸던.' : '내가 아끼던 붉은 댕기가 있었는데, 요 며칠 보이지 않소.'] };
  if (/쪽지|편지/.test(t)) return { lines: [S.lit ? '그 쪽지의 글씨… 자꾸 마음이 저리오. 누가 쓴 것일까.' : '쪽지라니요? 나는 모르는 일이오.'] };
  if (/아버|진사/.test(t)) return { lines: [reached(S, 'truth') ? '아버님은 그 밤 이후 사랑채에서 나오지 않으시오. 기침 소리만…' : '아버님은 엄한 분이시오. 이 혼인이 집안을 살린다 하셨소.'] };
  if (/누구|정체|이름|너는|넌 |당신|그쪽/.test(t))
    return { lines: [reached(S, 'page') ? '나는… {연화}요. 창틈 쪽지 첫머리에 적힌 그 이름이 내 이름이었소. 그런데 사흘 전 밤부터의 일이 기억나지 않소.'
      : '나는 윤 진사 댁 막내요. 다들 애기씨라고만 부르니… 이상하오, 내 이름이 도무지 떠오르지 않소.'] };
  if (/왜|무슨 ?일|순이|사라|기억|사건/.test(t))
    return { lines: [reached(S, 'truth') ? '순이는 그날 밤 우물가에서 무언가를 보았소. 그런데… 순이는 어디로 갔을까.'
      : '하녀 순이가 사흘 전 밤에 사라졌소. 패물을 훔쳤다 하는데… 순이는 그럴 아이가 아니오.'] };
  if (/안녕|반가|처음/.test(t)) return { lines: ['이 밤에 인사라니, 반갑구려.'] };
  if (/고마|감사/.test(t)) return { lines: ['고맙긴요.'] };
  return { lines: [FALLBACK[S.miss++ % FALLBACK.length]], chat: true };   // chat: 못 알아들은 말 → main.js 가 LLM 대답으로 바꿀 수 있음
}

if (typeof module !== 'undefined') module.exports = { PLACES, SPOTS, inspect, viewable, accuse, LOCK, LOCK_RINGS, SUSPECTS, LIAR, D_CARDS, EVIDENCE, ITEMS, BOOK, OPENING,
  newState, reply, onEvent, phase, nameLv, checkLock, checkName, checkLover, checkTimes, checkMatch };
