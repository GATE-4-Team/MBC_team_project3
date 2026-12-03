/* 소설 속 아씨(연화) — 대본형 AI
   플레이어의 말을 의도(이동, 묻기, 찾기, 힌트…)로 바꿔 진행 상황에 맞게 대답함.
   정답 판정은 전부 여기 코드에서 함 (AI가 정답을 흘리지 않게).
   단계: locked(빗장) → open(증언) → truth(우물) → page(결말 빈칸) → done */

const PLACES = {
  byeol:  { name: '별당 앞', ro: '으로', icon: '🏠', words: ['별당', '돌아와', '여기로'] },
  shrine: { name: '사당',    ro: '으로', icon: '🕯️', words: ['사당', '현판', '위패'] },
  haeng:  { name: '행랑채',  ro: '로',   icon: '🛖', words: ['행랑', '돌쇠', '머슴'] },
  kitchen:{ name: '부엌',    ro: '으로', icon: '🍚', words: ['부엌', '어멈', '찬모', '끝순'] },
  gate:   { name: '대문간',  ro: '으로', icon: '🚪', words: ['대문', '문지기', '박 서방', '박서방'] },
  well:   { name: '우물가',  ro: '로',   icon: '🪣', words: ['우물'] },
};
const LOCK = ['영', '모', '당'];                         // 사당 현판 永慕堂
const LOCK_RINGS = [['월', '영', '송', '해', '청', '무'], ['하', '운', '모', '죽', '월', '정'], ['정', '각', '루', '당', '헌', '재']];
const SUSPECTS = { dolsoe: '머슴 돌쇠', eommeom: '찬모 끝순 어멈', park: '문지기 박 서방' };
const LIAR = 'eommeom';
const NAMES = ['연화', '연화아씨', '아씨', '윤연화'];
const STAGES = ['locked', 'open', 'truth', 'page', 'done'];

/* 플레이어가 보는 세책본 (단계별로 책장이 바뀜) */
const BOOK = {
  locked: { title: '제1장 — 비 오는 밤',
    text: '사흘째 비가 내렸다. 하녀 순이가 사라진 뒤로, 윤 진사 댁 사람들은 누구도 우물가에 가지 않았다.\n그날 밤, 별당에 낯선 이가 갇혔다. 빗장은 밖에서 걸려 있었다.',
    margin: ['빗장 자물쇠 글자는 사당 현판 그대로. — 먼저 빌려 본 이', '마지막 장은 내가 찢었소. 더 읽지 마시오.'] },
  open: { title: '제2장 — 세 사람의 말',
    text: '포도청에서 사람이 왔을 때, 하인들은 이렇게 말했다.\n머슴 돌쇠: "해시쯤 순이가 부엌에서 나오는 걸 봤습지요."\n찬모 끝순 어멈: "그날 밤 순이는 부엌에 오지 않았소. 일찍 잠들었지."\n문지기 박 서방: "대문은 밤새 잠겨 있었고, 아무도 나가지 않았소."',
    margin: ['셋 중 하나는 거짓을 말했다.'] },
  truth: { title: '제2장 — (글자가 스스로 고쳐 쓰였다)',
    text: '찬모 끝순 어멈은 거짓을 말했다. 그날 해시, 어멈은 순이를 우물로 보냈다.\n그리고 자시, 우물가에서 무언가 무거운 것이 물에 빠지는 소리가 났다.\n순이는 그 길로 달아나 돌아오지 않았다.',
    margin: ['마지막 장은 우물 속에.'] },
  page: { title: '제3장 — 결말 (찢긴 조각)',
    text: '…붉은 댕기를 맨 채, 물속은 고요했다.\n우물에 잠든 이는 ______ 였다.\n그날 밤 이후, 그이는 거울에도, 창호지에도 비치지 않았다.',
    margin: ['빈칸을 채우면 이야기가 끝난다.'] },
};

const OPENING = [
  '…거기 누구 있소? 별당 안에서 인기척이 나는구려.',
  '나는 이 댁 막내 연화라 하오. 못 보던 이인데… 어찌 잠긴 별당 안에 계시오?',
  '빗장이 밖에서 걸려 있소. 나는 집안 어디든 다닐 수 있으니, 함께 방도를 찾아봅시다. 무엇이든 말해 보시오.',
];

const HINTS = {
  locked: [
    '문이 잠겨 있으니 열 방도부터 찾아야겠소. 그 책에 무어라도 적혀 있지 않소?',
    '세책본 여백엔 먼저 빌려 본 이들이 낙서를 남기곤 하오. 나는 집안 어디든 갈 수 있으니 말만 하시오.',
    '사당으로 보내 주시오. 현판 글자를 읽어 드리리다.',
  ],
  open: [
    '책에 하인들 말이 적혀 있지요? 내가 직접 가서 다시 물어보리다.',
    '행랑채, 부엌, 대문간을 차례로 보내 주시오. 책과 다른 말을 하는 이가 있을 게요.',
    '끝순 어멈의 말이 책과 다르오. 책에서 거짓을 말한 이를 짚어 보시오.',
  ],
  truth: [
    '순이는 그날 밤 우물로 갔소. 찢긴 마지막 장도… 어쩌면 거기에.',
    '나를 우물가로 보내 주시오. 이제는… 갈 수 있을 것 같소.',
    '우물가에서 찢긴 장을 찾아 달라고 하시오.',
  ],
  page: [
    '거울에도, 창호지에도 비치지 않는 이… 누구일까.',
    '당신, 아까 문 너머로 내 그림자를 본 적 있소?',
    '…빈칸에 내 이름을 쓰시오. 연화.',
  ],
  done: ['고맙소.'],
};

const FALLBACK = [
  '무슨 말씀인지 잘 모르겠소. 갈 곳을 말해 주면 다녀오리다. 사당, 행랑채, 부엌, 대문간, 우물가가 있소.',
  '미안하오, 빗소리에 잘 안 들리오. "거기 뭐가 보여?" 하고 물어봐 주시오.',
  '막혔거든 "힌트"라고 하시오.',
];

function newState() { return { stage: 'locked', at: 'byeol', asked: {}, hintLv: {}, hints: 0, miss: 0 }; }

const norm = (s) => s.replace(/\s/g, '');
const checkLock = (chars) => chars.join('') === LOCK.join('');
const checkName = (input) => NAMES.includes(norm(input));
const findPlace = (t) => Object.keys(PLACES).find((k) => PLACES[k].words.some((w) => t.includes(w)));
const reached = (S, st) => STAGES.indexOf(S.stage) >= STAGES.indexOf(st);

function describe(S) {
  switch (S.at) {
    case 'byeol': return S.stage === 'locked'
      ? '별당 문 앞이오. 빗장에 글자 자물쇠가 걸려 있소. 세 줄짜리 글자 고리를 돌려 맞추는 것이구려.'
      : '별당 마루요. 당신이 보이오. …비가 들이쳐 마루가 흠뻑 젖었구려.';
    case 'shrine': return '조상님 위패를 모신 사당이오. 문 위 현판엔 "영모당(永慕堂)", 길이 그리워한다는 뜻이오.'
      + ' …이상하오. 위패 하나가 새로 놓였는데, 이름 자리가 비어 있소.';
    case 'haeng': return S.stage === 'locked' ? '행랑채요. 머슴 돌쇠가 웅크리고 앉아 있소. 날 보더니 고개를 홱 돌리는구려.' : testimony(S, 'dolsoe');
    case 'kitchen': return S.stage === 'locked' ? '부엌이오. 끝순 어멈이 아궁이 앞에서 혼잣말을 하고 있소.' : testimony(S, 'eommeom');
    case 'gate': return S.stage === 'locked' ? '대문간이오. 박 서방이 빗속에서 대문을 지키고 있소.' : testimony(S, 'park');
    case 'well': return S.stage === 'page' || S.stage === 'done'
      ? '물이 너무 맑소. 바닥까지 다 보일 것만 같은데… 아니, 보고 싶지 않소.'
      : '우물가요. 두레박 줄이 끊어져 있소. 물 위에 종이 조각이… 그리고 붉은 것이 떠 있구려.';
  }
}

function testimony(S, who) {
  S.asked[who] = true;
  if (reached(S, 'truth') && who === 'eommeom') return '끝순 어멈이 날 보더니 울면서 고개를 조아리오. …어째서 날 보고 우는 걸까.';
  return {
    dolsoe: '돌쇠 말이, 그날 해시에 순이가 부엌에서 나오는 걸 봤다 하오. 손에 물동이를 들고 있었다고.',
    eommeom: '끝순 어멈 말이… 그날 해시에 자기가 순이더러 우물물을 길어 오라 시켰다 하오. 그러고는 입을 꾹 다무는구려.',
    park: '박 서방은 대문이 밤새 잠겨 있었고 아무도 나가지 않았다 하오. 책에 적힌 대로구려.',
  }[who];
}

function search(S) {
  if (S.at !== 'well') return { line: S.stage === 'truth' ? '여기엔 없소. …순이가 갔다던 곳에 있지 않을까.' : '여기엔 찾을 만한 것이 없소.' };
  if (S.stage !== 'truth') return { line: '찢긴 장은 이미 찾았소. 이제 당신 책의 빈칸을 채워야 하오.' };
  S.stage = 'page';
  return { line: '찾았소. 물 위에 떠 있던 종이… 찢긴 마지막 장이오. 그리고 이건… 내 붉은 댕기로구려. 어째서 여기에.\n글자가 반쯤 번졌소. "…그날 밤 이후, 그이는 거울에도, 창호지에도 비치지 않았다." 나머지는 당신 책에 남아 있지 않소?', give: 'page' };
}

function hint(S) {
  const list = HINTS[S.stage], lv = S.hintLv[S.stage] || 0;
  S.hintLv[S.stage] = lv + 1; S.hints++;
  return list[Math.min(lv, list.length - 1)];
}

/* 플레이어 쪽에서 일어난 일에 연화가 반응 */
function onEvent(S, name) {
  switch (name) {
    case 'unlock': S.stage = 'open';
      return ['빗장이 풀렸소!', '…어찌 그리 놀라시오? 나 여기 있소, 문 바로 앞에.', '그런데 이상하오. 문이 열리자마자 그 책장이 저절로 넘어가는 소리가 났소.'];
    case 'lockFail': return ['자물쇠가 꿈쩍도 않소. 글자가 틀린 게요.'];
    case 'truth': S.stage = 'truth';
      return ['끝순 어멈이… 거짓을 말했구려.', '책의 글자가 스스로 고쳐 쓰이고 있소. 순이는 그날 밤 우물로 갔던 게요.', '찢긴 마지막 장도 어쩌면 우물가에… 이제는 그곳에 가 볼 수 있을 것 같소.'];
    case 'wrongLiar': return ['그이는 거짓을 말하지 않았소. 내가 직접 들었는걸.'];
    case 'wrongName': return ['…책이 그 글자를 받아들이지 않는구려. 잉크가 번져 지워지오.'];
    case 'end': S.stage = 'done';
      return ['…연화. 나였구려.', '그날 밤 우물에 빠진 것은 순이가 아니라, 나였소. 순이는 그걸 보고 달아났던 게지.', '이제야 이야기가 끝이 나는구려. 고맙소, 낯선 독자여. …책을 덮으시오.'];
  }
  return [];
}

/* 플레이어 채팅 → { lines, give?, event? } */
function reply(S, raw) {
  const t = raw.trim().toLowerCase();
  if (!t) return { lines: ['…?'] };
  // 채팅으로 정답을 말해도 인정 (거짓말한 사람 / 결말의 이름)
  if (S.stage === 'open' && /거짓|속였|속인/.test(t)) {
    const who = /어멈|찬모|끝순/.test(t) ? 'eommeom' : /돌쇠|머슴/.test(t) ? 'dolsoe' : /박|문지기/.test(t) ? 'park' : null;
    if (who) return who === LIAR ? { lines: onEvent(S, 'truth'), event: 'truth' } : { lines: onEvent(S, 'wrongLiar') };
  }
  if (S.stage === 'page' && /연화|아씨|너|당신|그쪽/.test(t) && /잠든|죽은|죽었|빠진|빠졌|였어|였구|였잖|이었|이야|잖아/.test(t)) return { lines: onEvent(S, 'end'), event: 'end' };

  const out = []; let give;
  const target = findPlace(t);
  const wantAsk = /물어|증언|뭐래|뭐라고|얘기|말 ?들어|여쭤/.test(t);
  const wantSearch = /찾아|뒤져|조각|찢긴|마지막 ?장|건져/.test(t);
  const wantLook = /보여|보이|봐|살펴|둘러|뭐가|뭐 ?있|어때|어떤|읽어/.test(t);
  if (!target && !wantAsk && !wantSearch && /다른 ?곳|다른 ?데|가 ?봐|가 ?줘|가 ?주시오|다녀|이동|옮겨/.test(t))
    return { lines: ['어디로 가리까? 사당, 행랑채, 부엌, 대문간, 우물가가 있소.'] };

  if (target === 'well' && !reached(S, 'truth')) return { lines: ['우물가엔… 이상하게 발이 떨어지지 않소. 가고 싶지 않구려.'] };
  if (target && target !== S.at) { S.at = target; out.push(`${PLACES[target].icon} ${PLACES[target].name}${PLACES[target].ro} 다녀오리다…`); }
  else if (target) out.push(`나 지금 ${PLACES[target].name}에 있소.`);
  if (wantSearch) { const r = search(S); out.push(r.line); give = r.give; }
  else if (wantAsk && !['haeng', 'kitchen', 'gate'].includes(S.at)) out.push('여기엔 물어볼 사람이 없소. 행랑채, 부엌, 대문간에 사람이 있소.');
  else if (target || wantLook || wantAsk) out.push(describe(S));
  if (out.length) return { lines: out, give };

  if (/힌트|모르겠|막혔|어떻게|뭘 ?해|뭐 ?해|도와/.test(t)) return { lines: [hint(S)] };
  if (/빗장|자물쇠|문 ?열|문을/.test(t))
    return { lines: [S.stage === 'locked' ? '빗장에 글자 자물쇠가 걸려 있소. 글자를 알아야 열 수 있구려. 그 책에 무슨 단서가 없소?' : '문은 이미 열렸소.'] };
  if (/나가|탈출|출구|집에/.test(t)) return { lines: ['이 이야기가 끝나야 나갈 수 있을 게요. 찢긴 마지막 장을 채워야 하오.'] };
  if (/댕기/.test(t)) return { lines: [reached(S, 'page') ? '…내 댕기요. 그날 밤 맸던.' : '내가 아끼던 붉은 댕기가 있었는데, 요 며칠 보이지 않소.'] };
  if (/누구|정체|이름|너는|넌 |당신|그쪽/.test(t))
    return { lines: [S.stage === 'page' ? '나는… 연화요. 그런데 이상하오. 사흘 전 밤부터의 일이 기억나지 않소.'
      : '나는 윤 진사 댁 막내 연화요. 요 며칠… 아끼던 붉은 댕기를 잃어버려 속상하구려.'] };
  if (/왜|무슨 ?일|순이|사라|기억|사건/.test(t))
    return { lines: [reached(S, 'truth') ? '순이는 그날 밤 우물가에서 무언가를 보고 달아난 게요. 그런데… 무엇을 봤을까.'
      : '하녀 순이가 사흘 전 밤에 사라졌소. 집안 사람들은 쉬쉬하고, 아버님은 우물가에 얼씬도 말라 하셨소.'] };
  if (/안녕|반가|처음/.test(t)) return { lines: ['이 밤에 인사라니, 반갑구려.'] };
  if (/고마|감사/.test(t)) return { lines: ['고맙긴요.'] };
  return { lines: [FALLBACK[S.miss++ % FALLBACK.length]] };
}

if (typeof module !== 'undefined') module.exports = { PLACES, LOCK, LOCK_RINGS, SUSPECTS, LIAR, BOOK, OPENING, newState, reply, onEvent, checkLock, checkName };
