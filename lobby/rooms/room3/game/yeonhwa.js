/* 소설 속 아씨(연화) — 대본형 AI
   플레이어의 말을 의도(이동, 묻기, 찾기, 힌트…)로 바꿔 진행 상황에 맞게 대답함.
   정답 판정은 전부 여기 코드에서 함 (AI가 정답을 흘리지 않게. 나중에 LLM으로 바꿔도 판정은 여기).
   단계: locked(놋쇠 자물쇠) → open(증언·시각) → truth(사랑채·우물) → page(우물에 잠든 이) → [page2(만나러 가던 이)] → done
   첫 결말: 빈칸에 '순이' → 아씨는 끝내 이름을 못 찾음
   트루 결말: 족보 탁본(t1) + 순이의 쪽지(t2)를 찾은 뒤에만 '연화'를 받아 page2 가 열림 */

const PLACES = {
  byeol:  { name: '별당 앞', ro: '으로', words: ['별당', '돌아와', '여기로', '이리 와', '이리와', '다시 와'] },
  shrine: { name: '사당',    ro: '으로', words: ['사당', '현판', '위패', '족보'] },
  haeng:  { name: '행랑채',  ro: '로',   words: ['행랑', '돌쇠', '머슴'] },
  kitchen:{ name: '부엌',    ro: '으로', words: ['부엌', '어멈', '찬모', '꽃순'] },
  gate:   { name: '대문간',  ro: '으로', words: ['대문', '문지기', '박 서방', '박서방', '장정'] },
  well:   { name: '우물가',  ro: '로',   words: ['우물'] },
  sarang: { name: '사랑채',  ro: '로',   words: ['사랑채', '사랑방', '아버님 방', '아버지 방', '진사 방', '병풍'] },
  wall:   { name: '뒷담',    ro: '으로', words: ['뒷담', '담장', '담벼락', '기왓장'] },
};
const LOCK = ['영', '모', '당'];                         // 사당 현판 永慕堂
const LOCK_RINGS = [['월', '영', '송', '해', '청', '무'], ['하', '운', '모', '죽', '월', '정'], ['정', '각', '루', '당', '헌', '재']];
const SUSPECTS = { dolsoe: '머슴 돌쇠', eommeom: '찬모 꽃순 어멈', park: '문지기 박 서방' };
const LIAR = 'eommeom';
// "○○는 누구야?" 대답 (그 사람한테 가 버리지 않게). 꽃순 어멈을 순이보다 먼저 봄
const PEOPLE = [
  [/어멈|꽃순|찬모/, '부엌일을 맡은 꽃순 어멈이오. 나를 젖 먹여 키운 사람이오.'],
  [/순이/, '내 몸종 순이요. 언문을 가르쳐 주었더니 곧잘 썼소. 사흘 전 밤에 사라졌소.'],
  [/돌쇠|머슴/, '행랑채 머슴 돌쇠요. 말수는 적어도 성실하오. …그 이름을 들으면 왜 가슴이 저릴까.'],
  [/박 ?서방|문지기|장정/, '대문을 지키는 박 서방이오. 힘이 장사라, 무거운 것도 번쩍 드오.'],
];
const WITNESS = { haeng: 'dolsoe', kitchen: 'eommeom', gate: 'park' };   // 사람이 있는 곳 → 그곳의 증인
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
// 대사·책 속 이름 {연화} 가림 정도: 0 검은 줄 → 1 짙게 가림 → 2 흐릿하게 (2장 진실·마지막 장) → 3 또렷하게 (이름을 불러 준 뒤)
const nameLv = (S) => S.stage === 'page' || (S.stage === 'done' && S.ending === 'normal') ? 2 : Math.min(STAGES.indexOf(S.stage), 3);   // 이름을 불러 주기 전엔 흐린 채로 (첫 결말은 끝내 못 찾음), 부른 뒤에야 붉게 또렷이

/* 플레이어가 보는 세책본 — 필사쟁이가 동화처럼 고쳐 쓴 글. 진실이 드러나면 글이 차갑게 바뀜 */
const BOOK = {
  locked: { title: '제1장 — 비 오는 고을',
    text: '옛날 옛적, 비가 그치지 않는 고을에 윤 진사 댁 막내아씨가 살았더래요.\n아씨는 혼례를 열흘 앞두고 별당에 머물렀는데, 문 안팎엔 똑같이 생긴 놋쇠 자물쇠가 한 쌍으로 걸려 있었대요.\n어느 밤엔가 창틈으로 고운 쪽지 하나가 날아들었더래요.',
    margin: ['창틈 쪽지는 맨눈으론 안 보임. 불을 가까이. — 먼저 빌려 본 이', '마지막 장은 내가 찢었소. 더 읽지 마시오.'] },
  open: { title: '제2장 — 세 사람의 말',
    text: '아씨의 몸종 순이가 패물을 들고 사라졌대요. 포도청 나리가 오자 하인들이 말했대요.\n머슴 돌쇠: "해시쯤 순이가 보따리를 안고 부엌에서 나오는 걸 봤습지요."\n찬모 꽃순 어멈: "순이는 부엌에 오지 않았소. 나는 해시 전에 잠들었지."\n문지기 박 서방: "대문은 밤새 잠겨 있었소. 아무도 대문으로 나가지 않았소."\n나리는 진사 어른과 술을 한잔하고 돌아갔대요.',
    margin: ['그날 밤 일을 시각대로 늘어놓으면, 누가 거짓말했는지 보인다.'] },
  truth: { title: '제2장 — (글자가 스스로 고쳐 쓰였다)',
    text: '꽃순 어멈은 거짓을 말했다.\n해시, 어멈은 순이가 싸던 보따리를 보았다. 그리고 등불도 없이 사랑채로 갔다.\n자시, 우물가에 등롱 하나가 켜졌다가 꺼졌다. 무거운 것이 물에 빠지는 소리가 났다.\n진사는 그 밤 우물을 돌로 덮게 하고, 사랑채 문을 닫아걸었다.',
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
  '나는 이 댁 막내요. …그런데 이상하오, 내 이름이 떠오르지 않소. 혼례를 앞두고 아버님이 이 방 문 안팎에 똑같은 놋쇠 자물쇠를 한 쌍으로 거셨는데… 어찌 당신이 안에 있고, 내가 밖에 있는 걸까.',
  '이상하지요. 나는 집안 어디든 다닐 수 있는데, 다들 내 앞에선 고개를 조아리고 비켜설 뿐, 아무도 나를 불러 세우지 않소. 함께 방도를 찾아봅시다.',
];

// 힌트는 지금 막힌 곳(phase)마다 3단계
const HINTS = {
  'locked-note': ['그 책에 무어라도 적혀 있지 않소? 세책본 여백엔 먼저 읽은 이들이 낙서를 남기곤 하오.', '창틈을 살펴보시오. 무언가 끼워져 있을지도 모르오.', '창을 조사해 보시오.'],
  'locked-lit': ['빈 쪽지라… 불에 비춰야 보이는 글씨가 있다 들었소.', '등잔 불빛이 쓸모 있을 게요.', '등잔을 조사해서 쪽지를 비춰 보시오.'],
  'locked-lock': ['"▒당"… 끝 글자가 "당(堂)"인 현판을 찾아야 하오. 나는 집안 어디든 갈 수 있소.', '조상님을 모신 곳엔 흔히 "○○당" 현판이 걸린다 들었소.', '사당으로 보내 주시오. 내가 머뭇거리거든 달래 주시오. 현판 글자 세 개를 문 자물쇠에 맞추시오.'],
  'open-ask': ['책에 하인들 말이 적혀 있지요? 내가 직접 가서 다시 물어볼 수 있소. 누구에게 갈지 말해 주시오.', '행랑채, 부엌, 대문간을 차례로 보내 주시오.', '세 사람에게 모두 물어야 하오. 아직 못 들은 이가 있소. 가서 그 사람을 짚거나 "물어봐 주세요" 하시오.'],
  'open-d': ['들은 말들을 시각대로 늘어놓아 보시오. 책에 칸이 있소.', '보따리는 돌쇠가 본 때, 어멈의 발걸음은 박 서방이 본 때요. 놋쇠 자물쇠와 기왓장은 박 서방이 밤에 들은 소리요.', '해시: 보따리, 어멈의 발걸음 / 자시: 놋쇠 자물쇠, 기왓장 소리.'],
  'open-liar': ['시각이 맞춰졌으니, 앞뒤가 안 맞는 말을 한 이가 보일 게요.', '해시 전에 잠들었다던 이가 해시에 사랑채로 갔소. 내가 감싸더라도… 시각은 거짓을 말하지 않소.', '책에서 꽃순 어멈을 짚으시오. 내가 말리거든 한 번 더 짚으시오.'],
  'truth-sarang': ['줄은 사랑채에 있다 했지요… 아버님 방이오.', '나를 사랑채로 보내 주시오. 무섭지만… 당신이 곁에 있다 해 주면.', '사랑채에 가자고 한 뒤, 내가 무서워하면 "괜찮다, 함께 있다"고 달래 주시오.'],
  'truth-search': ['사랑채에서 무얼 찾아보라 하시오.', '사랑채 서안에 무언가 있소.', '사랑채에서 서안 놓인 방을 짚거나 "찾아 주세요" 하고 말해 주시오.'],
  'truth-match': ['가져온 물건들이 책의 어느 문장과 맞는지 보시오.', '세책본을 펼치면 물건을 맞춰 놓는 칸이 있소.', '혼서지는 혼례, 일기는 아버님의 침묵, 댕기 조각은 뜯긴 댕기.'],
  'truth-lid': ['우물이 돌로 덮였소. 장정 손이 필요하오.', '대문간 박 서방이라면 힘이 장사요.', '대문간에서 박 서방을 짚거나, 우물 뚜껑을 열어 달라 하시오.'],
  'truth-well': ['이제 줄을 내릴 수 있소. 우물가로 보내 주시오.', '우물가에서 찢긴 장을 찾아 달라 하시오.', '우물가로 가서 우물을 짚거나 "찾아 주세요"라고 하시오.'],
  'page-suni': ['그날 밤 이 집에서 사라진 이가 있었지요. 패물을 들고 달아났다던…', '박 서방 말로는 그 밤 대문으로 나간 이가 없었소. 그럼 순이는 어디로 갔겠소?', '…순이일까. 그 아이가 저 우물에…? 그런데 사당의 족보와 뒷담의 기왓장이 자꾸 마음에 걸리오. 이 집엔 지운 것이 더 있는 듯하오.'],
  page: ['거울에도, 창호지에도 비치지 않는 이… 누구일까.', '사당의 새 위패, 이름 자리가 비어 있었지요. 그 빈자리에 들어갈 이름은, 족보에서 긁혀 지워진 그 이름일 게요.', '…아무도 내 이름을 부르지 않았소. 당신이 불러 주시오. {연화}.'],
  page2: ['창틈의 쪽지, 기억하오? 끝에 번진 이름이 있었지요.', '번진 서명… "…쇠 올림"이었던 것 같소. 이 집에 "쇠" 자로 끝나는 이름은 하나뿐이오.', '…돌쇠. 그이를 쓰시오.'],
  done: ['고맙소.'],
};

// 흐림: 진실에 다가갈 때 연화가 잠시 넋을 놓음 (죽음을 받아들이지 못해서). 다정하게 부르면 깨어남
const HAZE = ['…비가 언제 그치려나.', '거긴 가지 않겠소. 가지 말라 하셨소.', '혼례 옷감이 참 곱지요. 붉은빛이…', '당신은 누구요? 왜 자꾸 그런 걸 묻는 게요?', '아무것도 없었소. 정말이오. 아무것도.'];
const WAKE = /괜찮|진정|정신|여기 ?있|걱정|천천히|쉬어|숨 ?(을 )?(쉬|돌|골)|심호흡|곁에/;   // '숨'만 보면 "숨기는 거야?"에도 깨어나서 숨 쉬기만   // '아씨'라고 부르기만 해선 안 깨어남: 달래는 말이 있어야 함
const WITH = /같이|함께|데려|따라|곁에/;   // 달랠 때 "같이 가 주겠소" → 독자도 함께 감
const WAKE_LINE ='…미안하오. 잠시 정신이 아득했소. 어디까지 했지요?';
const PERSUADE = /괜찮|무섭|같이|함께|용기|부탁|걱정|지켜|믿어|곁에|할 ?수 ?있|힘내|쪽지.*(거기|그곳|가리키|말하)/;   // "쪽지의 위치가 거기를 말하는 거 같아"도

// 갈 수 있는 곳 (사랑채는 2장 진실 뒤에야 갈 까닭이 생김)
const placeList = (S) => `사당, 행랑채, 부엌, 대문간, ${reached(S, 'truth') ? '우물가, 사랑채, ' : ''}뒷담이 있소.`;   // 우물가·사랑채는 2장 진실 뒤에야 갈 수 있음
// 못 알아들은 말. 마지막 장(빈칸 쓰기)에선 갈 곳 대신 빈칸으로 이끎
const FALLBACK = (S) => reached(S, 'page') ? [
  '…그 빈칸이 자꾸 마음에 걸리오. 당신이 채워 주시오.',
  '미안하오, 빗소리에 잘 안 들리오. 세책본의 빈칸을 다시 보아 주시오.',
  '막혔거든 "힌트"라고 하시오.',
] : [
  `무슨 말씀인지 잘 모르겠소. 갈 곳을 말해 주면 다녀오리다. ${placeList(S)}`,
  '미안하오, 빗소리에 잘 안 들리오. "거기 뭐가 보여요?" 하고 물어봐 주시오.',
  '막혔거든 "힌트"라고 하시오.',
];

function newState() {
  return { stage: 'locked', at: 'byeol', asked: {}, told: {}, hintLv: {}, hints: 0, miss: 0, wrong: 0, items: {},
    lit: false, dSolved: false, fear: 0, fearAt: null, shrineOk: false, sarangOk: false, defended: false, lid: false, lidSeen: false, t1: false, t2: false, haze: 0, hazeN: 0, hazeWhy: null, ending: null };
}

const norm = (s) => s.replace(/\s/g, '');
const checkLock = (chars) => chars.join('') === LOCK.join('');
// "연화 아니야", "돌쇠가 아니였어"는 정답이 아님. 부정은 이름 바로 뒤에 올 때만 봄 ("아니, 연화야!"는 정답)
const denies = (t, name) => new RegExp(`${name}(이|가|는|은)?(아니|아닌|아냐|아닐)|${name}(이)?라고(는|도)?(하지마|안|못|말)|${name}(말고|빼고)`).test(norm(t));   // "연화라고 하지 마"도 부정
const checkName = (input) => norm(input).includes('연화') && !denies(input, '연화');   // '아씨'만으론 안 됨: 이름을 알아내야 풂
const checkSuni = (input) => norm(input).includes('순이') && !denies(input, '순이');   // 첫 결말의 답
const checkLover = (input) => norm(input).includes('돌쇠') && !denies(input, '돌쇠');
const checkTimes = (pick) => D_CARDS.every((c) => pick[c.k] === c.at);
const checkMatch = (pick) => EVIDENCE.every((e, i) => pick[i] === e.k);
const findPlace = (t) => Object.keys(PLACES).find((k) => PLACES[k].words.some((w) => t.includes(w)));
const reached = (S, st) => STAGES.indexOf(S.stage) >= STAGES.indexOf(st);
const give = (S, ...keys) => { keys.forEach((k) => { S.items[k] = 1; }); return keys; };
// 마음·사연·인사 물음: 대본 대답을 base 로 넘겨 main.js 가 AI 말로 풀어 줄 수 있게 (판정·진행은 대본이 함, 실패하면 이 줄 그대로)
const talk = (line) => ({ lines: [line], chat: true, talk: true });
const startHaze = (S, n, why) => { S.haze = n; S.hazeWhy = why; };   // why: 서버 LLM에 넘기는 까닭 (jokbo/suni/well)

function phase(S) {
  if (S.stage === 'locked') return !S.items.note ? 'locked-note' : !S.lit ? 'locked-lit' : 'locked-lock';
  if (S.stage === 'open') return !(S.asked.dolsoe && S.asked.eommeom && S.asked.park) ? 'open-ask' : !S.dSolved ? 'open-d' : 'open-liar';
  if (S.stage === 'truth') return !S.sarangOk ? 'truth-sarang' : !S.items.honseo ? 'truth-search' : !S.items.rope ? 'truth-match' : !S.lid ? 'truth-lid' : 'truth-well';
  if (S.stage === 'page') return S.t1 && S.t2 ? 'page' : 'page-suni';   // 단서를 다 모아야 '연화'로 이끎
  return S.stage;
}

function describe(S) {
  switch (S.at) {
    case 'byeol': return S.stage === 'locked'
      ? '별당 문 앞이오. 바깥쪽에도 놋쇠 글자 자물쇠가 걸려 있소. 당신 쪽 것과 똑같은 세 글자로 된 고리요. 한 쌍이라, 안쪽 것을 풀면 이쪽도 함께 풀린다 들었소.'
      : '별당 마루요. 당신이 보이오. …비가 들이쳐 마루가 흠뻑 젖었구려.';
    case 'shrine': return '조상님 위패를 모신 사당이오. 문 위 현판엔 "영모당(永慕堂)"이라 적혀 있소. 길이 그리워한다는 뜻이오.'
      + ' …위패 하나가 새로 놓였는데, 이름 자리가 비어 있소.' + (S.items.jokbo ? '' : ' 감실엔 족보가 모셔져 있구려.');
    case 'haeng': return S.stage === 'locked' ? '행랑채요. 머슴 돌쇠가 등에 멍이 든 채 웅크려 있다가, 날 보더니 황급히 땅에 엎드리오. 고개도 못 들고 어깨만 덜덜 떠는구려.' : testimony(S, 'dolsoe');
    case 'kitchen': return S.stage === 'locked' ? '부엌이오. 꽃순 어멈이 아궁이 앞에서 밥을 한 그릇 더 푸고 있소. 아무도 먹지 않는 밥을. …내가 들어서자 주걱을 떨어뜨리고, 허리를 깊이 숙인 채 숨도 크게 못 쉬는구려.' : testimony(S, 'eommeom');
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
  (S.told ??= {})[who] = after ? 'truth' : 'open';   // 이 장에서 증언을 들었음 → 다음에 되물으면 AI가 하인의 대답을 전함 (reply 참고). 예전 저장본엔 told 가 없어 ??=
  return {
    dolsoe: after ? '돌쇠가 날 보고 "아씨…" 하고 부르려다 제 입을 막고, 무릎을 꿇은 채 떠는구려. 눈이 붉소. 어째서일까.'
      : '돌쇠가 엎드린 채 떨리는 목소리로 아뢰오. 해시에 순이가 보따리를 안고 부엌에서 나오는 걸 봤다 하오. 그 말을 했다가 매를 맞았다는구려. …"쇤네가 감히…" 하고는 끝내 고개를 들지 못하오.',
    eommeom: after ? '꽃순 어멈이 날 보더니 바닥에 이마를 대고 울며 엎드리오. "아씨, 죽을죄를… 아씨를 살리려 했습니다…" 무슨 뜻일까.'
      : '어멈이 두 손을 모아 비비며 아뢰오. 해시 전에 잠들어 아무것도 모른다고만 하오. 책에 적힌 그대로요. …목소리가 떨리고, 내 얼굴을 똑바로 보지 못하는구려. 그래도 어멈은 날 키운 사람이오. 날 속일 리 없소.',
    park: '박 서방이 몇 걸음 물러나 허리를 굽히고, 떨리는 목소리로 아뢰오. 대문은 밤새 잠겨 있었다 하오. 그런데 해시 끝 무렵, 어멈이 등불도 없이 사랑채 쪽으로 가는 걸 봤다는구려. 자시 종 칠 무렵엔 별당 쪽에서 놋쇠 자물쇠 풀리는 소리가 철컥 났고, 조금 뒤 뒷담 쪽에서 기왓장 떨어지는 소리가 났다 하오.',
  }[who];
}

function search(S) {
  switch (S.at) {
    case 'shrine':
      if (S.items.jokbo) return { line: '족보는 이미 한 장 가져왔소.' };
      if (!reached(S, 'truth')) return { line: '감실의 족보는 집안 어른들만 펼쳐 보는 것이오. 지금은 함부로 손댈 까닭이 없소.' };   // 트루 결말 단서는 2장의 진실이 드러난 뒤에
      return { line: '감실의 족보를 한 장 가져왔소. 윤씨 집안 자손들 이름이… 맨 끝 막내딸 칸만 칼로 긁혀 있소.\n서안에 먹이 있지요? 세책본 옆 가진 물건에서 족보를 펼쳐, 서안의 먹으로 문질러 보시오. 긁힌 자국이 드러날지도 모르오.', give: give(S, 'jokbo') };
    case 'wall':
      if (S.t2) return { line: '쪽지는 이미 찾았소.' };
      if (!reached(S, 'truth')) return { line: '기왓장 밑을 들춰 보려다… 왠지 손이 가지 않소. 지금은 그냥 두리다.' };
      S.t2 = true; startHaze(S, 3, 'suni');
      return { line: '찾았소. 기왓장 밑에 젖은 쪽지가… 서툰 글씨요. "우리 아씨 미안.. 나리가 아씨를 미.."\n…순이 글씨요. 내가 가르쳐 준. 나리가… 아버님이… 나를?\n아니, 아니오. 그럴 리 없소. 비가… 비가 언제 그치려나.', give: give(S, 'suni') };
    case 'sarang':
      if (!reached(S, 'truth')) return { line: '여기엔 찾을 만한 것이 없소.' };
      if (S.items.honseo) return { line: '서안의 물건은 이미 다 가져왔소. 책에 맞춰 보시오.' };
      return { line: '서안 위에서 몇 가지를 가져왔소. 혼서지, 아버님의 일기책… 그리고 붉은 천 조각.\n이 천 조각은… 내 댕기 끝자락이구려. 어째서 아버님 방에.\n책에 맞춰 보면 무언가 알 수 있을 게요.', give: give(S, 'honseo', 'diary', 'piece') };
    case 'well':
      if (reached(S, 'page')) return { line: '찢긴 장은 이미 찾았소. 이제 당신 책의 빈칸을 채워야 하오.' };
      if (!S.lid) { S.lidSeen = true; return { line: '돌 뚜껑이 덮여 있어 손을 쓸 수가 없소. 장정 손이 필요하오.' }; }
      if (!S.items.rope) return { line: '물이 깊어 닿지 않소. 두레박 줄이 있어야겠소.' };
      S.stage = 'page';
      return { line: '줄을 이어 내렸소… 걸렸소. 찢긴 마지막 장이오. 그리고… 내 붉은 댕기로구려. 끝이 뜯겨 나갔소.\n글자가 반쯤 번졌소. "…그날 밤 이후, 그이는 거울에도, 창호지에도 비치지 않았다." 나머지는 당신 책에 남아 있지 않소?'
        + (S.t1 && S.t2 ? '' : '\n…그런데 이 집엔 지운 것이 더 있는 듯하오. 사당의 족보, 뒷담의 기왓장… 자꾸 마음에 걸리는구려.'), give: give(S, 'page', 'daenggi') };   // 트루 결말 단서가 남았음을 알림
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
    { k: 'eommeom', name: '꽃순 어멈', at: [50, 61, 10, 25] },
    { k: 'pot', name: '가마솥', at: [61, 65, 13, 23] },
    { k: 'table', name: '소반', at: [75, 63, 12, 26] },
    { k: 'jar', name: '장독', at: [33, 72, 7.5, 11] },
  ],
  gate: [
    { k: 'park', name: '박 서방', at: [47, 62, 9, 21] },
    { k: 'gateRoof', name: '대문', at: [38, 53, 24, 9] },   // 박 서방 뒤로 보이는 닫힌 대문
    { k: 'puddle', name: '물웅덩이', at: [20, 84, 60, 15] },
  ],
  well: [
    { k: 'well', name: '우물', at: [47, 58, 39, 29] },
    { k: 'bucket', name: '두레박', at: [40.5, 68, 7, 13], hideOpen: true },   // 뚜껑을 연 그림에선 기대 세운 돌판에 가려 안 보임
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
// 이미 다 살펴본 자리 (물건을 가져갔거나 증언을 들음) → 화면에서 빛나지 않게. 박 서방은 뚜껑 부탁이 남아 있어 빼 둠
const spotDone = (S, k) => ({ inner: !!S.items.jokbo, desk: !!S.items.honseo, tile: S.t2, well: reached(S, 'page'),
  dolsoe: !!S.asked.dolsoe, eommeom: !!S.asked.eommeom })[k] || false;
/* 열린 문 → 고택 지도 (img/map.webp) 위 장소 자리. at: 지도 기준 % [left, top, width, height]
   누르면 채팅에 goLine 을 보낸 것과 똑같이 처리됨 (사당 머뭇거림, 우물·사랑채 막힘도 그대로) */
const MAP_SPOTS = {
  byeol:  [4, 13, 32, 28],    // 왼쪽 위 연못 낀 별당
  shrine: [39, 6, 22, 25],    // 위 가운데 돌계단 위 사당
  wall:   [65, 8, 34, 12],    // 오른쪽 위 기와 떨어진 뒷담
  sarang: [64, 22, 35, 42],   // 오른쪽 큰 사랑채
  well:   [41, 42, 17, 14],   // 마당 가운데 우물
  kitchen:[2, 41, 35, 30],    // 왼쪽 굴뚝·장독 부엌
  gate:   [40, 66, 20, 26],   // 아래 가운데 대문
  haeng:  [60, 70, 39, 20],   // 대문 옆 길게 늘어선 행랑채
};
const goLine = (k) => `${PLACES[k].name}${PLACES[k].ro} 가 주세요`;
const viewable = (S) => !!SPOTS[S.at] && S.stage !== 'locked' && S.stage !== 'done';
// 대문간 박 서방에게 우물 뚜껑을 부탁 (채팅·그림 짚기 둘 다). 박 서방을 따라 우물가로 옮겨 감
// LID_ASK: main.js 가 이 줄 바로 앞에 닫힌→열린 우물 그림을 끼움 (lidFade)
const LID_ASK = '박 서방에게 청했소. 박 서방이 "예, 예이, 아씨!" 하고 허둥지둥 앞장서 우물가로 가더니, 끙 소리를 내며 우물 돌 뚜껑을 밀어 열었소.';
function openLid(S) {
  S.lid = true; S.at = 'well'; startHaze(S, 2, 'well');
  return [LID_ASK, '열린 틈으로 차디찬 물비린내가 훅 끼쳐 오는구려. …어디선가 맡아 본 냄새요.', '…싫소. 저 안은 들여다보고 싶지 않소. 가지 말라 하셨소.'];
}
// 돌쇠에게 우물 뚜껑을 청하면: 애기씨를 보고 떨며 사과만 함 (우물 일을 알기 때문). 뚜껑은 박 서방 몫
const DOLSOE_LID = ['돌쇠에게 우물 뚜껑을 밀어 달라 청했소. 돌쇠가 고개를 번쩍 들었다가, 날 보더니 그대로 얼어붙는구려.',
  '돌쇠가 떨리는 목소리로 겨우 입을 여오. "……아씨… 죄송해요… ……아씨…. 정말 죄송해요……"',   // '돌쇠가'로 시작해야 main.js 가 이 줄에 '돌쇠의 말' 머리표를 붙임
  '그러고는 무릎을 꿇은 채 덜덜 떨기만 하오. 우물 쪽은 쳐다보지도 못하는구려. …뚜껑은 박 서방에게 청해 봐야겠소.'];
// 그림 속 한 곳을 짚으면 애기씨가 그 자리를 살펴보고 말함. 넋을 놓았을 땐(dazed) 대답 없음 → 말로 깨워야 함
function inspect(S, k) {
  if (S.haze > 0) return { lines: [], dazed: true };
  const found = () => { const r = search(S); return { lines: r.line.split('\n'), give: r.give }; };   // 채팅 "찾아 줘"와 같은 결과
  switch (k) {
    case 'board': return { lines: ['현판을 올려다보았소. "영모당(永慕堂)"… 길이 그리워한다는 뜻이오.'] };
    case 'new': return { lines: ['가운데 홀로 세워진 새 위패요. 이름 자리가 하얗게 비어 있소.', '…이상하오. 눈을 뗄 수가 없구려.'] };
    case 'rows': return { lines: ['조상님 위패가 줄지어 있소. 들이친 빗물에 먹 글씨가 조금씩 번졌구려.'] };
    case 'inner': return found();
    case 'dolsoe':   // 우물 뚜껑을 보고 왔거나 줄을 구한 뒤라면 돌쇠에게도 청해 봄 (박 서방과 같은 조건)
      if (S.stage === 'truth' && !S.lid && (S.lidSeen || S.items.rope)) return { lines: DOLSOE_LID };
      return { lines: [testimony(S, 'dolsoe')] };
    case 'haengDoor': return { lines: ['행랑방 문이오. 안엔 낡은 거적 한 장뿐이오. 돌쇠가 여기서 지내는 게요.'] };
    case 'stones': return { lines: ['돌담 아래 돌이 몇 개 빠져 있소. 누가 자꾸 디디고 넘은 자국 같기도 하고…'] };
    case 'eommeom': return { lines: [testimony(S, 'eommeom')] };
    case 'pot': return { lines: ['가마솥에선 밥이 끓고 있소. 아무도 먹지 않는 밥을, 어멈은 매일 짓는다 하오.'] };
    case 'table': return { lines: ['소반 위에 밥그릇 하나, 수저 한 벌이 놓여 있소.', '…이건 늘 내 몫이던 자리요.'] };
    case 'jar': return { lines: ['장독이오. 뚜껑 위에 빗물이 찰랑찰랑 고였구려.'] };
    case 'park':   // 우물 뚜껑을 보고 왔거나 줄을 구한 뒤라면 박 서방에게 열어 달라 청함
      if (S.stage === 'truth' && !S.lid && (S.lidSeen || S.items.rope)) return { lines: openLid(S) };
      return { lines: [testimony(S, 'park')] };
    case 'gateRoof': return { lines: ['대문이오. 밤새 굳게 잠겨 있었다 하오. 문고리에 빗물이 줄줄 흐르는구려.'] };
    case 'puddle': return { lines: ['물웅덩이에 박 서방의 등불이 흔들리며 비치는구려.'] };
    case 'well': return found();
    case 'bucket': return { lines: [reached(S, 'page') ? '두레박에 이어 맨 줄이 아직 젖어 있소.'
      : S.items.rope ? '두레박이오. 사랑채에서 가져온 줄을 이으면 우물 바닥까지 닿겠소.' : '두레박이오. 줄이 중간에서 끊어져 있구려. 이래서는 물을 길을 수 없소.'] };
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

// 마지막 빈칸들의 답은 창틈 쪽지에 있음: 쪽지를 못 주웠거나 안 비춰 봤으면 쪽지 대신 창틈·등잔으로 이끎
const noteRead = (S) => S.items.note && S.lit;
const findNote = (S) => !S.items.note ? '…창틈을 살펴보시오. 문살 틈에 무언가 끼워져 있을지도 모르오. 거기에 답이 있을 게요.' : '창틈에서 주운 쪽지, 불에 비춰 보았소? 숨은 글씨에 답이 있을 게요.';
const viaNote = (S, line) => noteRead(S) ? line : findNote(S);
const missingClues = (S) => [!S.t1 && '사당의 족보', !S.t2 && '뒷담의 기왓장'].filter(Boolean);   // 트루 결말 단서 중 아직 못 찾은 것
function hint(S) {
  const key = phase(S), list = HINTS[key], lv = S.hintLv[key] || 0;
  S.hintLv[key] = lv + 1; S.hints++;
  if (key === 'page2' && !noteRead(S) && lv < list.length - 1) return findNote(S);   // 서명 힌트는 쪽지를 읽은 뒤에 (마지막 힌트는 그대로 답)
  if (key === 'page-suni' && lv >= list.length - 1) { const m = missingClues(S);   // 이미 찾은 단서는 다시 짚지 않음
    return `…순이일까. 그 아이가 저 우물에…? 그런데 ${m.length > 1 ? '사당의 족보와 뒷담의 기왓장이' : m[0] === '사당의 족보' ? '사당의 족보가' : '뒷담의 기왓장이'} 자꾸 마음에 걸리오. 이 집엔 지운 것이 더 있는 듯하오.`; }
  return list[Math.min(lv, list.length - 1)];
}

/* 플레이어 쪽에서 일어난 일에 연화가 반응 */
function onEvent(S, name) {
  switch (name) {
    case 'lit': S.lit = true;
      return ['무어라 쓰여 있소? …"▒당 현판 그대로"라. 앞 글자가 번져서 읽을 수가 없구려.', '▒당이라… 어느 집채를 가리키는지 모르겠소. 이 집에 현판 걸린 곳이 한둘이 아니라.', '짚이는 곳이 있거든 나를 보내 주시오. 가서 현판을 읽어 드리리다.'];
    case 'unlock': S.stage = 'open';
      return ['놋쇠 자물쇠가 풀렸소! 바깥쪽 것도 함께 철컥 풀렸구려.', '…어찌 그리 놀라시오? 나 여기 있소, 문 바로 앞에.', '그런데 이상하오. 문이 열리자마자 그 책장이 저절로 넘어가는 소리가 났소.', '문이 열렸으니 이제 당신도 나를 따라 나설 수 있겠구려. 어디로 가 보리까?'];
    case 'lockFail': return ['자물쇠가 꿈쩍도 않소. 글자가 틀린 게요.'];
    case 'dOk': S.dSolved = true;
      return ['시각을 맞춰 보니… 해시 전에 잠들었다던 이가, 해시에 사랑채로 갔구려.', '책에서 거짓을 말한 이를 짚어 보시오.'];
    case 'dBad': return ['앞뒤가 맞지 않소. 들은 말을 다시 떠올려 보시오.'];
    case 'truth': S.stage = 'truth';
      return ['꽃순 어멈이… 거짓을 말했구려. 어멈이 아버님께 무언가를 알린 게요.', '책의 글자가 스스로 고쳐 쓰이고 있소. 동화 같던 글이… 차갑게 바뀌었소.', '우물을 돌로 덮었다니… 찢긴 장이 거기 있다면, 줄부터 구해야겠소.'];
    case 'wrongLiar': return ['그이는 거짓을 말하지 않았소. 내가 직접 들었는걸.'];
    case 'rubbed': S.t1 = true; startHaze(S, 3, 'jokbo');
      return ['…집안의 수치? 막내딸이?', '아니오. 우리 집에 그런 딸은 없소. 그건… 내가 아니오.', '…비가, 비가 너무 많이 오는구려.'];
    case 'matchOk': give(S, 'rope');
      return ['맞소. 혼서지, 아버님의 일기, 그리고… 내 댕기 끝자락.', '일기 맨 끝장에 이렇게 적혀 있소. "내 손이 그 아이를 놓쳤다. 줄은 끊어졌고, 나는 등롱을 껐다."', '일기 밑에 끊겨 나간 두레박 줄 한 토막이 감겨 있었소. 이것을 이으면 우물에 닿겠소.'];
    case 'matchBad': return ['…맞지 않는 것 같소. 다시 보시오.'];
    case 'end':   // 빈칸에 '연화': 족보 탁본·순이 쪽지를 다 찾았을 때만 책이 받아들임
      if (!(S.t1 && S.t2)) return ['…그 이름, 왜 이리 가슴이 시릴까. 그런데 책이 받아들이지 않는구려. 잉크가 번져 지워지오.',
        ((m) => `이 집엔 지운 것이 더 있는 듯하오. ${m.join(', ')}… ${m.length > 1 ? '그것들' : '그것'}부터 찾아야 이 이름을 쓸 수 있을 것 같소.`)(missingClues(S))];
      S.stage = 'page2';
      return ['…{연화}. 그래, 나였구려. 우물에 빠진 것은 나였소.', '그런데 이상하오. 책장 맨 끝에… 빈칸이 하나 더 떠올랐소.', '그날 밤 내가 누구를 만나러 가던 길이었는지. 당신은… 알고 있소?'];
    case 'suniEnd': S.stage = 'done'; S.ending = 'normal';   // 첫 결말: 애기씨의 잘못된 짐작(순이는 실은 떠났음). 책은 받아 주지 않고, 아씨의 이름도 끝내 불리지 않음
      return ['…순이. 그래, 순이였구려. 패물을 들고 달아났다던 그 아이가… 저 우물 속에 잠들어 있는 게요.', '대문으로 나간 이가 없다더니. 가엾은 것… 내가 글을 가르쳐 준 아이였는데.', '…그런데 이상하오. 빈칸의 글자가 잠깐 빛나더니 금세 흐려지는구려. 내 이름도 여전히 떠오르지 않고… 이제 책을 덮으시오.'];
    case 'notDolsoe': return ['…돌쇠는 아니오. 그이는 그 밤이 지나고도 포도청 나리 앞에서 증언했잖소.'];
    case 'wrongName': return ['…책이 그 글자를 받아들이지 않는구려. 잉크가 번져 지워지오.'];
    case 'trueEnd': S.stage = 'done'; S.ending = 'true';
      return ['…돌쇠. 그래, 돌쇠였소.', '그 밤 나는 그이를 만나러 뒷담으로 가고 있었소. 순이는 내 패물을 보따리에 싸 주었고. 어멈에게서 그 말을 들으신 아버님은 노하셨지. "머슴 놈과 달아나겠다는 게냐!"',
        '아버님은 나를 밀지 않으셨소. 붙잡으려 하셨지. 내가 뿌리쳤고, 발밑이 미끄러웠소. 순이는 멀리서 그걸 잘못 보고, 내가 떠밀렸다 믿었소. 그래서 쪽지 한 장만 기왓장 밑에 남기고, 뒷담을 넘어 이 집을 떠났지.',
        '이제 다 기억나오. 고맙소. 이제야 이 이야기가 정말로 끝이 나는구려. …책을 덮으시오.'];
    case 'wrongLover': return ['…그이가 아니오. 그 이름엔 가슴이 뛰지 않소.'];
  }
  return [];
}

// 거짓말한 이 짚기 (책·채팅 둘 다). 2장: 어멈을 짚으면 처음 한 번은 애기씨가 감싸며 막아섬
function accuse(S, who) {
  if (who !== LIAR) return { lines: onEvent(S, 'wrongLiar') };   // AI 로 안 넘김: 2장은 퍼즐 실마리를 막으려 '거짓'이 든 AI 대답을 버려서, 이 반응은 늘 대본으로 돌아옴
  if (!S.defended) { S.defended = true;
    return { lines: ['…어멈을 짚으시오? 아니오, 어멈은 날 젖 먹여 키운 사람이오. 어멈이 날 속였을 리 없소.', '…붓을 거두시오. 다시 생각해 보시오.'] }; }
  return { lines: ['…시각이 그렇게 말한다면, 할 수 없구려.', ...onEvent(S, 'truth')], event: 'truth' };
}

const noteLine = (S) => !S.items.note ? '쪽지라니요? 나는 모르는 일이오.'
  : !S.lit ? '빈 쪽지라… 불에 비춰야 보이는 글씨가 있다 들었소.'
  : S.stage === 'locked' ? '쪽지엔 "놋쇠 자물쇠 글자는 ▒당 현판 그대로"라 했지요. 끝 글자가 "당"인 현판을 찾아야 하오.'
  : '그 쪽지의 글씨… 자꾸 마음이 저리오. 누가 쓴 것일까.';

/* 길 떠나는 말: 별당 안에서 채팅으로 보내면 혼자 "다녀오리다", 함께 나서면(o.map, 자물쇠를 연 뒤) 앞장서 "이쪽이오" */
const goSay = (S, p, o) => !o.map || S.stage === 'locked' ? `${PLACES[p].name}${PLACES[p].ro} 다녀오리다…`
  : p === 'byeol' ? '별당으로 돌아가십시다. 이쪽이오…' : `${PLACES[p].name}${PLACES[p].ro === '으로' ? '은' : '는'} 이쪽이오…`;   // 받침 있으면 '으로'·'은'
/* 플레이어 채팅 → { lines, give?, event? }. o.map: 함께 다니는 말 (고택 지도에서 짚었거나, 이미 애기씨와 밖에 나와 있음) */
function reply(S, raw, o = {}) {
  const t = raw.trim().toLowerCase().replace(/주세요/g, '줘');   // 해요체 부탁("가 주세요")도 "가 줘"와 똑같이 알아들음
  if (!t) return { lines: ['…?'] };

  // 흐림: 몇 마디 동안 엉뚱한 대답. 다정하게 부르면 바로 깨어남
  if (S.haze > 0) {
    if (WAKE.test(t)) { S.haze = 0; return { lines: [WAKE_LINE] }; }
    S.haze--;
    const l = HAZE[S.hazeN++ % HAZE.length];
    return { lines: S.haze === 0 ? [l, WAKE_LINE] : [l], haze: true };   // haze: 첫 줄은 main.js 가 LLM 대사로 바꿔 끼울 수 있음
  }

  // 채팅으로 정답을 말해도 인정 (거짓말한 사람 / 이름 / 만나러 가던 이)
  if (S.stage === 'open' && /거짓|속였|속인|범인|수상|의심/.test(t)) {
    const who = /어멈|찬모|꽃순/.test(t) ? 'eommeom' : /돌쇠|머슴/.test(t) ? 'dolsoe' : /박|문지기/.test(t) ? 'park' : null;
    if (who && !S.dSolved) return { lines: ['먼저 그날 밤 일을 차례대로 짚어 봐야겠소. 책에 시각을 적는 칸이 있지 않소?'] };
    if (who) return accuse(S, who);
    if (!findPlace(t)) return { lines: [phase(S) === 'open-ask' ? '누가 거짓을 말했는지 알려면, 먼저 세 사람 말을 모두 들어 봐야겠소.'   // "수상한 사람 없어?"
      : !S.dSolved ? '그날 밤 일을 시각대로 늘어놓아 보시오. 앞뒤가 안 맞는 이가 보일 게요.' : '시각이 맞춰졌으니, 앞뒤가 안 맞는 이를 책에서 짚어 보시오.'] };
  }
  // 이름을 불러 주는 말("연화야", "너 연화지?", "연화 맞지?", "네 이름은 연화")도 정답. "연화가 누구야?" 같은 물음은 아님
  const calls = (name) => new RegExp(`${name}(야|아|씨|님|아씨)?[!?.~…]*$|${name}(씨|님|아씨)?(지|맞|구나|구려|잖|이지|였|이었|이야|야|라고|이라고)`).test(norm(t));
  if (S.stage === 'page' && /연화/.test(t) && !denies(t, '연화') && (/잠든|죽은|죽었|빠진|빠졌|였어|였구|였잖|이었|이야|잖아/.test(t) || calls('연화'))) { const ok = S.t1 && S.t2; return { lines: onEvent(S, 'end'), event: ok ? 'end' : undefined }; }
  // 첫 결말: 우물에 잠든 이는 순이 ("순이 어디 갔어?" 같은 물음은 아님 → 부르는 말은 안 받음)
  const sank = /잠든|잠들|죽은|죽었|빠진|빠졌|빠져|였어|였구|였잖|이었|이야|잖아|라고 ?(써|쓸|적)/.test(t) || /우물(에|속|안)(서)? ?(있|잠|누워|빠|가라앉)/.test(t);
  if (S.stage === 'page' && /순이/.test(t) && !denies(t, '순이') && sank) return { lines: onEvent(S, 'suniEnd'), event: 'end' };
  if (S.stage === 'page' && /돌쇠/.test(t) && !denies(t, '돌쇠') && sank) return { lines: onEvent(S, 'notDolsoe') };
  if (S.stage === 'page2' && denies(t, '돌쇠')) return { lines: ['…그이가 아니라면, 누구였단 말이오? 그 이름에 가슴이 저리는데.'] };
  if (S.stage === 'page2' && /돌쇠/.test(t) && (/만나|연모|사모|좋아|사랑|정인|보러|가던|였|이야|잖아|오라버니|오라비|도령/.test(t) || calls('돌쇠'))) return { lines: onEvent(S, 'trueEnd'), event: 'end' };
  if (S.stage === 'page2' && /머슴/.test(t) && !/돌쇠/.test(t)) return { lines: ['머슴…? 행랑채의 그이 말이오? 그 이름을 불러 주시오.'] };
  if (S.stage === 'page2' && (/▒|쇠 ?자/.test(t) || (/쪽지|편지/.test(t) && /누가|누구|쓴/.test(t))))
    return { lines: [viaNote(S, '쪽지 끝 서명은 번져 버렸소. 그래도 "…쇠 올림"이라 적혀 있던 것만은 기억나오. 이 집에 "쇠" 자로 끝나는 이름은 하나뿐이오.')] };
  // 만나러 가던 이: 다른 이름·"누구" 물음은 쪽지 끝 서명으로 이끎 (그 사람한테 가 버리지 않게)
  if (S.stage === 'page2' && !/돌쇠/.test(t) && (/만나|기다|가던|연모|사모|좋아|정인/.test(t) || (/누구|누가/.test(t) && !/넌|너는|너 |당신|그쪽|이름|정체/.test(t)) || (/박 ?서방|문지기|어멈|꽃순|순이/.test(t) && !/가 ?줘|가서|다녀/.test(t))))
    return { lines: [/박 ?서방|문지기|어멈|꽃순|순이/.test(t) ? '…그이는 아니오. 그 이름엔 가슴이 뛰지 않소. ' + viaNote(S, '쪽지 끝에 번진 이름을 떠올려 보시오.') : viaNote(S, '그걸 당신이 알려 주시오. 창틈 쪽지 끝 서명은 번졌지만… "…쇠 올림"이라 했던 것만은 기억나오.')] };
  // 마지막 장: 빈칸·죽음·"누구" 물음은 빈칸으로 이끎 (애기씨가 우물로 가 버리지 않게)
  if (S.stage === 'page' && (/누구|누가|빈칸|잠든|죽|비치|비쳐|그림자|귀신|유령|빠진|빠졌|지워|지운/.test(t) || /우물(에|속|안)(서)? ?(있|잠|누워|빠|가라앉)/.test(t)) && !/연화|댕기|쪽지|편지|너 ?누구|넌|너는|네 ?이름|당신|그쪽|정체/.test(t))   // "네가 우물에 있어"도. 댕기·쪽지·자기소개 물음은 제 대답으로
    return { lines: [S.t1 && S.t2 ? '…그걸 당신이 알려 주시오. 족보에서 지워진 그 이름이, 내 이름이 아닐까 싶소.' : '…그걸 당신이 알려 주시오. 그날 밤 이 집에서 사라진 이가 누구였는지 떠올려 보시오.'] };
  // 사람에 대해 물으면 그 사람한테 가지 않고 알려 줌
  if (/누구|어떤 ?(사람|이)|뭐 ?하는/.test(t) && !/물어|여쭤|얘기|가 ?줘|가서/.test(t)) { const p = PEOPLE.find(([re]) => re.test(t)); if (p) return talk(p[1]); }
  // 귀신·죽음을 물으면 (마지막 장 전엔 받아들이지 못함)
  if (/귀신|유령|혼령|원귀|죽었|죽은|살아 ?있/.test(t) && !PEOPLE.some(([re]) => re.test(t)) && !/아버|진사/.test(t))   // "순이 죽었어?"는 순이 이야기로
    return { lines: [reached(S, 'page2') ? '…이제는 알고 있소. 그래도 당신 목소리는 이렇게 들리는구려.' : S.stage === 'page' ? '…모르겠소. 그 생각만 하면 머리가 아득해지오.' : '…무슨 말을 그리 하오. 나는 여기 이렇게 서 있지 않소. …서 있는 게지요?'] };
  // 창백한 얼굴·젖은 머리를 말하면 (문이 열릴 때 지문과 이어짐)
  if (/창백|핏기|안색|얼굴(이)? ?(하얘|하얗|파래)|추워|춥(지|니|냐|소)|떨고 ?있|(머리|옷|몸|소매|치마)[^ ]* ?(왜 ?)?젖|(왜|너|넌|아씨) ?(이렇게 |그렇게 )?젖/.test(t))
    return { lines: [reached(S, 'page2') ? '…이제는 알 것 같소. 그 밤 우물물이 아직 마르지 않은 게지요.' : S.stage === 'page' ? '…모르겠소. 왜 이리 젖어 있는지, 생각하면 머리가 아득해지오.' : '…그렇소? 비를 오래 맞아서 그런가 보오. 그런데 언제부터 이리 젖어 있었는지… 기억이 나지 않소.'] };
  if (/지도/.test(t)) return { lines: [S.stage === 'locked' ? `지도는 없소. 갈 곳을 말해 주면 다녀오리다. ${placeList(S)}` : '열린 문을 눌러 보시오. 문지방에 고택 지도가 떨어져 있을 게요.'] };

  // 꺼리는 곳(사당·사랑채) 앞에서 무서워할 때: 달래 주면 들어감
  if (S.fear > 0 && PERSUADE.test(t) && [undefined, S.fearAt].includes(findPlace(t))) {   // "괜찮아, 부엌으로 가자"는 부엌으로
    if (o.map || WITH.test(t)) S.fearWith = true;   // 두 번 달래는 사랑채: 앞에서 한 번이라도 "같이 가자"고 했으면 함께
    if (--S.fear > 0) return { lines: ['…고맙소. 그래도 조금만, 조금만 더 말해 주시오.'] };
    const p = S.fearAt; S[p + 'Ok'] = true; S.at = p;
    // 함께 감: 지도로 짚어 가자 했거나 "같이 가 주겠소" 하고 달램 (자물쇠를 연 뒤에만 독자가 따라 나설 수 있음) → main.js 가 큰 그림을 띄움
    if (S.fearWith && S.stage !== 'locked')
      return { lines: ['…알겠소. 당신이 함께 간다 하니, 가 보리다.', goSay(S, p, { map: true }), '무엇부터 살펴보리까? 눈에 띄는 곳을 짚어 주시오.'], together: true };
    // 처음(자물쇠 전)엔 독자가 별당 안에 갇혀 있어 '곁에 있겠다'가 안 맞음
    return { lines: [p === 'shrine' && S.stage === 'locked' ? '…알겠소. 당신 말을 믿고 가 보리다.' : '…알겠소. 당신이 곁에 있다 하니, 가 보리다.', `${PLACES[p].name}${PLACES[p].ro} 다녀오리다…`, describe(S)] };   // 혼자 감 → 둘러본 것을 바로 말함
  }

  if (/영모|永慕/.test(t) && !/사당|현판/.test(t))
    return { lines: [S.stage === 'locked' ? '그 글자라면… 당신 쪽 자물쇠 고리를 그대로 돌려 맞춰 보시오.' : '사당 현판의 그 글자 말이오? 문은 이미 열렸소.'] };
  if (/현판/.test(t) && S.at === 'shrine') return { lines: ['현판엔 "영모당(永慕堂)"이라 적혀 있소. 길이 그리워한다는 뜻이오.'] };   // 이미 사당이면 설명 전체를 되풀이하지 않음
  // 독자 쪽(별당 안) 물건: 창·세책본·거울·등잔, 족보 문지르기
  if ((/족보/.test(t) && /문질|탁본|먹/.test(t)) || /문질|탁본/.test(t))
    return { lines: [S.t1 ? '탁본은 이미 떴지요. 긁힌 자리에 지워진 이름이 떠올랐소.' : S.items.jokbo ? '족보는 당신 손에 있지요. 세책본 옆 가진 물건에서 족보를 펼쳐, 서안의 먹으로 문질러 보시오.' : '족보라면 사당 감실에 있소. 먼저 가져와야겠구려.'] };
  // 1장 쪽지 (빈 쪽지 / 비춰 본 쪽지): "쪽지에 글씨가 보여"가 둘러보기로 새지 않게 먼저 봄
  if (S.stage === 'locked' && /쪽지|편지|종이/.test(t) && !findPlace(t)) return { lines: [noteLine(S)] };
  if (/창틈|창문|세책|(^|[^기])책(?!상)|거울|경대|등잔|등불|낙서|여백/.test(t) && /봐|보여|읽어|켜|살펴|뭐 ?있|어때|열어|가져|써 ?있|적혀|뭐라|낙서|여백/.test(t) && !/쪽지|종이/.test(t) && !findPlace(t))   // 물건을 살펴 달라는 말만. '일기책'은 사랑채 물건
    return { lines: ['그건 당신 쪽, 별당 안에 있소. 내 쪽에선 보이지 않으니, 당신이 살펴봐 주시오.'] };
  // 이미 가져다준 물건을 보자 하면 다시 그 장소로 가지 않고 독자 손에 있다고 알림
  const LOOK = /봐|보여|읽어|살펴|뭐라|어때|적혀|뭐(야|지|예|에요)|뭔데/;
  const held = [['jokbo', /족보/], ['diary', /일기/], ['honseo', /혼서/], ['piece', /댕기 ?조각|천 ?조각/], ['rope', /두레박 ?줄|밧줄/], ['page', /찢긴|마지막 ?장/], ['daenggi', /댕기/], ['suni', /순이.*(쪽지|편지)/], ['note', /쪽지|편지/]]
    .find(([k, re]) => S.items[k] && re.test(t));
  if (held && LOOK.test(t) && !/찾아|내려|건져/.test(t))
    return { lines: [held[0] === 'jokbo' && !S.t1 ? '족보는 당신 손에 있지요. 세책본 옆 가진 물건에서 족보를 펼쳐, 서안의 먹으로 문질러 보시오.' : '그건 이미 당신 손에 있소. 세책본을 펼쳐 살펴보시오.'] };
  if (/일기/.test(t) && !S.items.diary && LOOK.test(t) && !findPlace(t))
    return { lines: [reached(S, 'truth') ? '아버님 일기책은 사랑채 서안 위에 있을 게요.' : '아버님 일기를? 감히 그럴 수 없소.'] };
  // 2장: 누구 말이 맞는지, 그 밤 시각을 물으면 가지 않고 퍼즐로 이끎
  if (S.stage === 'open' && /어멈|꽃순|돌쇠|머슴|박 ?서방|문지기/.test(t) && /맞(아|나|니|는|을)|사실|진짜|믿|수상|거짓|의심|이상(해|하)|어긋|모순/.test(t) && !/가 ?줘|가서|물어|다녀/.test(t))
    return { lines: [phase(S) === 'open-ask' ? '누구 말이 맞는지는 세 사람 말을 다 들어 봐야 알겠소.' : !S.dSolved ? '그 밤 일을 시각대로 늘어놓아 보면, 누구 말이 앞뒤가 안 맞는지 보일 게요.' : '시각이 맞춰졌으니, 앞뒤가 안 맞는 이를 책에서 짚어 보시오.'] };
  if (S.stage === 'open' && /다 ?(들었|물어 ?봤)/.test(t) && !findPlace(t)) {
    const left = Object.values(WITNESS).filter((w) => !S.asked[w]).map((w) => SUSPECTS[w]);
    return { lines: [left.length ? `아직 ${left.join(', ')}의 말은 듣지 못했소.` : !S.dSolved ? '그럼 책에 그날 밤 일을 시각대로 적어 보시오.' : '시각이 맞춰졌으니, 앞뒤가 안 맞는 이를 책에서 짚어 보시오.'] };
  }
  if (S.stage === 'open' && /해시|자시/.test(t) && !findPlace(t))
    return { lines: [phase(S) === 'open-ask' ? '그 밤 시각은 하인들이 알 게요. 세 사람 말을 먼저 들어 보시오.' : '세책본에 시각 칸이 있지요. 들은 말을 해시와 자시로 나눠 적어 보시오.'] };
  if (/순이/.test(t) && /쪽지|편지|글씨/.test(t) && !findPlace(t))
    return { lines: [S.items.suni ? '순이의 쪽지는 당신 손에 있소. 세책본에서 펼쳐 보시오.' : reached(S, 'truth') ? '순이가 무언가 남겼다면… 우물 쪽 뒷담이 자꾸 마음에 걸리오.' : '순이가 쪽지를? 나는 모르는 일이오.'] };
  // 그곳에 누가 있는지 물으면 가지 않고 알려 줌 ("부엌에 누구 있어?")
  { const w = WITNESS[findPlace(t)];
    if (w && /누구|누가/.test(t) && !/가 ?줘|가서|다녀|물어|여쭤|얘기/.test(t)) return { lines: [PEOPLE.find(([re]) => re.test(SUSPECTS[w]))[1]] }; }
  if (/^(아씨|애기씨|저기요?|여보세요)[?!.~…]*$|들려(요)?[?!.~…]*$|들리(니|나|세요|오|십니까|시오)/.test(t)) return { lines: ['…예, 당신 목소리가 또렷이 들리오. 말씀하시오.'] };
  if (/(같이|함께) ?가/.test(t) && !findPlace(t)) return { lines: [S.stage === 'locked' ? '당신은 책 속 별당 안에, 나는 문밖에 있소. 함께 갈 순 없으니, 갈 곳을 말해 주면 내가 다녀오리다.' : '그럼 갈 곳을 말해 주시오. 함께 가 보리다.'] };   // 문이 열린 뒤엔 따라 나설 수 있음
  if (/칸|(쓰는|적는) ?(곳|데)/.test(t) && !/빈칸/.test(t) && !findPlace(t))
    return { lines: [/^page/.test(S.stage) ? '세책본 마지막 장을 펼쳐 보시오. 빈칸에 붓으로 써넣으면 되오.' : '세책본을 펼쳐 보시오. 책장 아래에 적어 넣는 칸이 있소.'] };
  // 3장: 물건 맞추기·줄 구하기를 물으면 지금 할 일로 이끎
  if (S.stage === 'truth' && /맞춰|맞췄|맞추/.test(t) && !findPlace(t))
    return { lines: [!S.items.honseo ? '맞춰 볼 물건부터 구해야겠소. 아버님 방 서안이 자꾸 마음에 걸리오.' : !S.items.rope ? '세책본을 펼치면 물건을 맞춰 놓는 칸이 있소. 거기서 맞춰 보시오.' : '이미 다 맞췄소. 이제 줄을 들고 우물로 가야 하오.'] };
  if (S.stage === 'truth' && /두레박 ?줄|밧줄|줄(을|이|은)? ?(어디|구해|구할|찾)/.test(t) && !findPlace(t))
    return { lines: [S.items.rope ? '줄은 당신 손에 있소. 우물가로 보내 주시오.' : S.items.honseo ? '줄이라… 사랑채에서 가져온 물건을 책에 맞춰 보면 실마리가 나올지도 모르오.' : '줄이라… 아버님 방에 무언가 있을 것 같소.'] };
  if (/지워|긁힌|긁혀/.test(t) && S.items.jokbo && !reached(S, 'page'))
    return { lines: [S.t1 ? '…족보에서 지워진 그 이름. 왜 이리 귀에 익을까.' : '긁힌 자리는, 세책본 옆 가진 물건에서 족보를 펼쳐, 서안의 먹으로 문질러 보면 드러날지도 모르오.'] };
  if (/괜찮(아|니|소|으세요|아요|으시오)\?|울지 ?마|혼자 ?두지|같이 ?있어|곁에 ?있/.test(t)) return talk('…고맙소. 당신 목소리가 들리니 견딜 만하오.');
  // 창호지에 그림자가 없다는 말 (마지막 장 전엔 받아들이지 못함). "아버님 그림자"는 사랑채
  if (/그림자|안 ?비쳐|비치지/.test(t) && !reached(S, 'page') && !findPlace(t) && !/아버|진사/.test(t)) return { lines: ['…내 그림자가 안 보인다고요? 등잔 불이 약해서 그렇겠지요. …그런 게지요?'] };
  if (/문 ?앞/.test(t) && /있(어|니|소|나|지)|이야|야\?/.test(t) && !findPlace(t))
    return { lines: [S.at === 'byeol' ? '그렇소. 문 바로 앞에 서 있소.' : `아니오, 나는 지금 ${PLACES[S.at].name}에 있소.`] };
  if (/혼례|혼인|권씨/.test(t) && !findPlace(t)) return talk('혼례는 이레 뒤요. 한양 권씨 댁으로… 가고 싶지 않았소.');
  if (/갇혔|갇힌|갇혀/.test(t)) return { lines: [S.stage === 'locked' ? '갇힌 건 당신이오. 나는 문밖 마루에 있소. …그런데 이상하지, 나도 이 집 담을 넘어 본 기억이 없구려.' : '문은 열렸는데… 이상하지, 나는 이 집 담을 넘어 본 기억이 없구려.'] };

  // "너가 장정인데"·"내가 장정이야": 박 서방을 부르는 말이 아님 (장정이 대문간을 뜻하는 말이라 먼저 봄)
  { const m = t.match(/(너|네|니|넌|당신|아씨|애기씨|내|나|난|제|저|전|우리)(가|는|도|이|은)? ?((바로|정말|진짜) ?)?장정( ?(인|이(?![랑한 ])|입|같|처럼|역할|할|해)|이? ?아니|[?!.~…]*$)/);
    if (m) return { lines: [/[내나난제저전우]/.test(m[1]) ? '당신이 장정이든 아니든, 그 손은 여기까지 닿지 않소. 힘쓸 일은 이 집 사람에게 청해야 하오.' : '내가 장정일 리가 있겠소. 이 가는 팔로는 장독 뚜껑 하나 들기도 벅차오.'] }; }

  const out = []; let gave;
  const target = findPlace(t) || (reached(S, 'truth') && /뚜껑|두레박|줄(을|로)? ?(이어|내려)/.test(t) && S.at !== 'gate' ? 'well' : undefined);   // "뚜껑 열어"는 우물가로
  const wantAsk = !/정리|요약/.test(t) && /물어|증언|다음 ?사람|다음은|(했|잤|봤|갔|들었|있었)대|뭐래|뭐라(고)? ?(했|하던|그래|말)|얘기|말 ?들어|여쭤/.test(t) || (!!WITNESS[target] && /만나|불러|말해|봤|본 ?거/.test(t));   // "돌쇠 만나고 싶어"   // "쪽지 뭐라고 써 있어?"는 묻기가 아님
  const wantSearch = /찾아|뒤져|조각|찢긴|마지막 ?장|건져|가져|줄(을|로)? ?(이어|내려)|두레박/.test(t);
  const wantLook = /보여|보이|봐|살펴|둘러|뭐가|뭐 ?있|어때|읽어/.test(t);   // '어떤'은 뺌: "아버지는 어떤 분?"이 둘러보기로 새지 않게
  const wantHelp = /불러|도와|부탁|청|데려|구해|장정.*찾아/.test(t);
  const wantLid = /뚜껑|들어 ?올/.test(t) || (/밀어|열어/.test(t) && !/문(을|도)? ?(좀 ?)?(열|밀)/.test(t))   // "대문 열어 줘"는 뚜껑 부탁이 아님
    || (S.stage === 'truth' && (S.lidSeen || S.items.rope) && !S.lid && target === 'gate' && wantHelp);   // 우물을 봤거나 줄을 구한 뒤 "박 서방 불러 줘"·"장정 불러"는 뚜껑 부탁
  // 사람·장소 이름이 들어 있어도 마음·사연을 묻는 말이면 가지 않고 대답 ("돌쇠 좋아했어?", "우물에서 무슨 일 있었어?")
  const goes = /가 ?(줘|자|봐|보|서|요|라|시오|주시오|겠)|가[?!.~…]*$|다녀|이동|옮겨|와 ?줘|돌아와|들러|들어가/.test(t);
  const p = PEOPLE.find(([re]) => re.test(t));
  if (target && /좋아|사랑(해|했|하)|미워|미운|싫어|용서|무슨 ?일|어떻게 ?(됐|된|되었|지내)|왜|불쌍|안됐/.test(t) && !wantAsk && !wantSearch && !wantLid && !goes) {
    return talk(p ? (p[0].test('어멈') && reached(S, 'truth') ? '…어멈을 미워할 수가 없소. 날 젖 먹여 키운 사람이오. 무슨 까닭이 있었을 게요.' : p[1])
      : target === 'well' && reached(S, 'truth') ? '…우물가 일은 떠올리려 하면 머리가 아득해지오. 가 보라 하면 다녀오리다.'
      : `${PLACES[target].name} 일은 가 봐야 알겠소. 보내 주면 다녀오리다.`);
  }
  // 사람에 대해 묻는 말("돌쇠랑 무슨 관계야?", "어멈 어때?")도 그 사람한테 가지 않고 대답 → main.js 가 LLM 대답으로 바꿈. 증언을 듣는 말(했어·봤어·말)은 그대로 찾아감
  if (p && !wantAsk && !wantSearch && !wantLid && !goes && !/(했|봤|들었|잤|갔|있었)(어|니|냐|나|소|대)|말/.test(t)
    && /\?|관계|사이|어때|어떤|알아|아는|생각|친해|친하|믿|가까|정체|성격|궁금|몇|무슨|뭐야|뭐니|누구/.test(t)) return talk(p[1]);
  if (/장정/.test(t) && !wantAsk && !wantSearch && !wantLid && !wantHelp && !goes) return talk(p[1]);   // "박 서방이 장정이네"·"장정이 어디 있어?": 부탁이 아니면 가지 않고 대답만
  if (!target && !wantAsk && !wantSearch && !wantLid && !/모르겠|막혔|힌트/.test(t) && /다른 ?곳|다른 ?데|가 ?봐|가 ?줘|가 ?주시오|다녀|이동|옮겨|어디로|어디 ?갈|갈 ?수 ?있|갈 ?곳/.test(t))
    return { lines: [`어디로 가리까? ${placeList(S)}`], pick: true };   // pick: main.js 가 이 말 뒤에 갈 곳 단추(placeList 순서)를 띄움

  if (target && S.fear && target !== S.fearAt) S.fear = 0;   // 다른 곳으로 가자 하면 무서움은 접어 둠
  // 1장: 사당엔 새 위패(이름 빈 자리)가 있어 처음엔 머뭇거림 → 한 번 달래야 감
  if (target === 'shrine' && S.at !== 'shrine' && !S.shrineOk) {
    if (S.fear) return { lines: [(/현판/.test(t) ? '현판을 보려면 사당에 가야 하는데… ' : '…') + '그래도 내키지 않소. 당신이 괜찮다고 말해 주면 모를까.'] };
    S.fear = 1; S.fearAt = 'shrine'; S.fearWith = !!o.map || WITH.test(t);
    return { lines: ['…사당이오?', '요 며칠 그쪽엔 발길이 내키지 않소. 새 위패가 하나 놓였다는데… 왠지 보고 싶지 않구려.'] };
  }
  if (target === 'well' && !reached(S, 'truth')) return { lines: ['우물가엔… 이상하게 발이 떨어지지 않소. 가고 싶지 않구려.'] };
  if (target === 'sarang' && S.at !== 'sarang') {
    if (!reached(S, 'truth')) return { lines: ['아버님 방엔 아무도 들이지 않으시오. 지금은 갈 까닭이 없소.'] };
    if (!S.sarangOk) {
      if (S.fear) return { lines: ['…아직은 발이 떨어지지 않소. 조금만 더 곁에 있어 주시오.'] };
      S.fear = 2; S.fearAt = 'sarang'; S.fearWith = !!o.map || WITH.test(t);   // 지도로 짚었거나 "같이 가자"로 시작했으면, 달래고 나서도 함께 감
      return { lines: ['…아버님 방에?', '아버님은 그 밤 이후 아무도 들이지 않으시오. 병풍 뒤에서… 나를 보실까 봐 무섭소.'] };
    }
  }
  if (target && target !== S.at) { S.at = target; out.push(goSay(S, target, o)); }
  else if (target) out.push(`나 지금 ${PLACES[target].name}에 있소.`);
  // 2장 "사람들한테 물어봐 줘": 사람이 없거나 이미 들은 곳이면 아직 못 들은 이에게 감
  if (wantAsk && !target && S.stage === 'open' && (!WITNESS[S.at] || S.asked[WITNESS[S.at]])) {
    const p = Object.keys(WITNESS).find((k) => !S.asked[WITNESS[k]]);
    if (p) { S.at = p; S.fear = 0; out.push(goSay(S, p, o)); }
    else if (!WITNESS[S.at]) return { lines: ['세 사람 말은 이미 다 들었소. 책에 그날 밤 일을 시각대로 적어 보시오.'] };
  }

  // 대문간 박 서방에게 우물 뚜껑을 부탁
  if (wantLid && S.at === 'gate' && S.stage === 'truth' && !S.lid) {   // 그림에서 박 서방을 짚을 때와 같은 조건: 우물을 봤거나 줄이 있어야
    out.push(...(S.lidSeen || S.items.rope ? openLid(S) : ['우물 뚜껑 말이오? 우물이 어떤지 먼저 보고 와야 박 서방에게 무얼 청할지 알겠소.']));
    return { lines: out };
  }
  if (wantLid && S.at === 'haeng' && S.stage === 'truth' && !S.lid) { out.push(...DOLSOE_LID); return { lines: out }; }
  if (wantLid && S.at === 'well' && !S.lid && !wantSearch) { S.lidSeen = true; out.push('돌 뚜껑이 꿈쩍도 않소. 장정 손이 필요하오.'); return { lines: out }; }

  // 이 장에서 이미 증언을 들은 하인에게 되물음 → 대본은 그 증언을 다시 말하고, main.js 가 AI로 하인의 대답을 전함 (2·3장만, 처음 듣는 증언과 3장 첫 반응은 늘 대본)
  const sv = WITNESS[S.at];
  if (wantAsk && !wantSearch && sv && (S.stage === 'open' || S.stage === 'truth') && S.told?.[sv] === (S.stage === 'truth' ? 'truth' : 'open')) {
    if (out[out.length - 1] === `나 지금 ${PLACES[S.at].name}에 있소.`) out.pop();   // 이미 그 하인 앞이면 "나 지금 ○○에 있소" 없이 바로 대답
    out.push(describe(S)); return { lines: out, chat: true, talk: true, servant: sv };
  }
  if (wantSearch) { const r = search(S); out.push(...r.line.split('\n')); gave = r.give; }
  else if (wantAsk && (S.at === 'sarang' || /아버|진사/.test(t))) out.push('아버님께 감히 여쭐 수 없소. 병풍 너머에서 마른기침 소리만 나오.');
  else if (wantAsk && !WITNESS[S.at]) out.push('여기엔 물어볼 사람이 없소. 행랑채, 부엌, 대문간에 사람이 있소.');
  else if (target && !wantLook && !wantAsk && viewable(S) && o.map) out.push('무엇부터 살펴보리까? 눈에 띄는 곳을 짚어 주시오.');   // 지도로 함께 와서 그림이 뜨는 곳: 바로 다 말하지 않음
  else if (target || wantLook || wantAsk) out.push(describe(S));
  if (out.length) return { lines: out, give: gave };

  if (S.fear && /힌트|모르겠|막혔|어떻게|뭘 ?해|뭐 ?해|도와/.test(t))   // 겁내는 중엔 지금 할 일(달래기)부터
    return { lines: [`…내가 ${PLACES[S.fearAt].name} 가기를 겁내고 있지요. ${S.fearAt === 'shrine' && S.stage === 'locked' ? '괜찮다고, 왜 거기여야 하는지' : '곁에 있겠다고, 괜찮다고'} 한마디만 해 주시오. 그럼 가 보리다.`] };
  if (/(여기|거기|지금|너|넌|아씨|애기씨|당신)(는|은|가|이)? ?(지금 ?)?(어디|어딘)|^어디(야|예요|에요|요|니)?[?!.~…]*$|어디 ?(있어|있니|있소|계셔|야) ?(아씨|애기씨)/.test(t) && !/순이|아버|쓰|적|칸/.test(t))   // "열쇠 어디 있어?"는 아님
    return { lines: [S.stage === 'locked' ? '윤 진사 댁 별당이오. 당신은 문 안에, 나는 문밖 마루에 서 있소.' : o.map ? `당신과 함께 ${PLACES[S.at].name}에 있지 않소?` : `나는 지금 ${PLACES[S.at].name}에 있소. 당신은 별당 안에 있고.`] };
  if (/힌트|모르겠|막혔|어떻게(?! ?(됐|된|되었))|뭘 ?해|뭐 ?해|도와|정리|요약/.test(t)) { const fresh = S.stage !== 'done' && (S.hintLv[phase(S)] || 0) < HINTS[phase(S)].length; return { lines: [hint(S)], hint: fresh }; }   // hint: 새 힌트일 때만 main.js 가 로비 상단 횟수를 올림 (같은 문장 반복은 안 셈)
  if (/빗장|자물쇠|열쇠|문 ?열|문을|비밀 ?번호|비번|암호|번호|고리/.test(t) || (S.stage === 'locked' && /글자/.test(t)))
    return { lines: [S.stage === 'locked' ? '문 안팎에 똑같은 놋쇠 글자 자물쇠가 걸려 있소. 당신 쪽 것을 풀면 이쪽도 풀리오. 글자를 알아야 하는데… 그 책에 무슨 단서가 없소?' : '문은 이미 열렸소.'] };
  if (/나가|나갈|탈출|출구|집에/.test(t)) return { lines: ['이 이야기가 끝나야 나갈 수 있을 게요. 찢긴 마지막 장을 채워야 하오.'] };
  if (/댕기/.test(t)) return { lines: [reached(S, 'page') ? '…내 댕기요. 그날 밤 맸던.' : '내가 아끼던 붉은 댕기가 있었는데, 요 며칠 보이지 않소.'] };
  if (/쪽지|편지/.test(t)) return { lines: [noteLine(S)] };
  if (/아버|진사/.test(t)) return talk(reached(S, 'truth') ? '아버님은 그 밤 이후 사랑채에서 나오지 않으시오. 기침 소리만…' : '아버님은 엄한 분이시오. 이 혼인이 집안을 살린다 하셨소.');
  if (/포도청/.test(t)) return { lines: ['포도청 나리는 아버님과 술 한잔하고 돌아갔다 하오. 제대로 살피지도 않고.'] };   // "포도청 나리는 누구야?"가 자기소개로 새지 않게 '누구'보다 먼저
  if (/누구|정체|이름|너는|넌 |당신|그쪽/.test(t))
    return { lines: [S.stage === 'page' ? (S.t1 && S.t2 ? '나는… 그 이름이 혀끝에서 맴도오. 족보에서 지워진 그 이름… 당신이 불러 주시오.' : '나는… 아직 내 이름이 떠오르지 않소. 이 집엔 지운 것이 많다 했지요. 사당의 족보, 뒷담의 기왓장…')   // 빈칸의 답을 대신 말하지 않음
      : reached(S, 'page') ? '나는… {연화}요. 창틈 쪽지 첫머리에 적힌 그 이름이 내 이름이었소. 그런데 사흘 전 밤부터의 일이 기억나지 않소.'
      : '나는 윤 진사 댁 막내요. 다들 애기씨라고만 부르니… 이상하오, 내 이름이 도무지 떠오르지 않소.'] };
  if (/왜|무슨 ?일|순이|사라|기억|사건|패물/.test(t))
    return talk(S.t2 ? '순이는 그날 밤 우물가에서 무언가를 보았소. 그런데… 순이는 어디로 갔을까.'   // 순이가 본 것은 뒷담 쪽지(t2)를 찾은 뒤에야 앎
      : reached(S, 'truth') ? '그 밤 이 집에서 사라진 이는 순이뿐이오. 우물을 돌로 덮었다니… 순이는 어디로 갔을까.'
      : '몸종 순이가 사흘 전 밤에 사라졌소. 패물을 훔쳤다 하는데… 순이는 그럴 아이가 아니오.');
  if (/안녕|반가|처음/.test(t)) return talk('이 밤에 인사라니, 반갑구려.');
  if (/고마|감사/.test(t)) return talk('고맙기는. 오히려 내가 고맙소.');
  if (/미안/.test(t)) return talk('미안할 것 없소. 당신 덕에 여기까지 왔소.');
  if (/무서|겁나|겁이/.test(t)) return talk('나도 무섭소. 그래도 당신 목소리가 들려 견디는 게요.');
  if (/연화/.test(t)) return { lines: [S.stage === 'page' ? (S.t1 && S.t2 ? '…그 이름. 다시 한 번, 또렷이 불러 주시오.' : '…그 이름, 왜 이리 가슴이 시릴까. 그런데 아직 그 이름을 뒷받침할 것이 없소. 사당의 족보, 뒷담의 기왓장을 살펴보시오.')
    : S.t1 ? '…그 이름. 족보에서 지워진 그 이름이 왜 이리 귀에 익을까.' : '연화…? 어디서 들은 듯한데, 잘 모르겠소.'] };
  const fb = FALLBACK(S);
  return { lines: [fb[S.miss++ % fb.length]], chat: true };   // chat: 못 알아들은 말 → main.js 가 LLM 대답으로 바꿀 수 있음
}

if (typeof module !== 'undefined') module.exports = { PLACES, SPOTS, MAP_SPOTS, goLine, inspect, viewable, spotDone, accuse, LOCK, LOCK_RINGS, SUSPECTS, LIAR, D_CARDS, EVIDENCE, ITEMS, BOOK, OPENING,
  newState, reply, onEvent, phase, nameLv, checkLock, checkName, checkSuni, checkLover, checkTimes, checkMatch };
