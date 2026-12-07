/* 3번 방 후일담 (참 결말 뒤) — 대본과 진행 순서. 화면은 story.js 의 r3Epilogue, 뼈대는 epilogue-draft.md
   로비(index.html)와 node 테스트(epilogue.test.js)가 함께 씀. 줄 = [말하는 이, 대사] ('' 는 지문)
   나중에 AI 가 대사·선택지를 만들어도 이 순서·끝 갈래·마지막 한 줄은 그대로 둠 (AI 가 실패하면 이 대본으로 진행) */
const EPI_STEPS = [
  { id: 'return', scene: 'desk',
    lines: [['', '(아침. 비 갠 골목, 헌책방 문에 달린 방울이 운다.)'],
      ['헌책방 주인', '어서 오시오. …그 책이구려. 값은 안 받는다 했는데, 무르러 오셨소?'],
      ['', '(책을 펼쳐 마지막 장을 보이자, 주인의 손끝이 멈춘다.)'],
      ['헌책방 주인', '이 장은… 없던 장이오. 끝났구려. 정말로 끝이 났어.']],
    choices: [{ text: '어젯밤, 이 책 속에 있었어요.' }, { text: '마지막 장이 저절로 생겼어요.' }, { text: '이 책, 어디서 난 거예요?' }] },
  { id: 'amum', scene: 'desk',
    lines: [['헌책방 주인', '내 할머니의 할머니가 그 댁 찬모였소. 아씨를 젖 먹여 키운 이였지.'],
      ['헌책방 주인', '그 밤, 순이가 싸던 보따리를 보고 사랑채로 달려간 게 그이였소. 아씨를 붙잡아 두려던 것이… 아씨를 잃게 했지.'],
      ['헌책방 주인', '평생 그 말만은 못 하고, 책에서도 그 장을 찢어 버렸다 하오.']],
    choices: [{ text: '그분 때문에 아씨가…', kind: 'blame' }, { text: '아씨를 지키려던 거잖아요.', kind: 'forgive' }, { text: '왜 끝까지 말하지 못했을까요?', kind: 'ask' }] },
  { id: 'ledger', scene: 'ledger',
    first: {   // 2단계에서 고른 마음에 따라 첫마디가 달라짐
      blame: [['헌책방 주인', '…그렇소. 할머니도 늘 그리 말했다 하오. 내 탓이다, 내 탓이다.']],
      forgive: [['헌책방 주인', '…그 말을, 할머니가 한 번이라도 들었더라면 좋았을 것을.']],
      ask: [['헌책방 주인', '입 밖에 내면 정말 일어난 일이 될까 봐, 그랬다 하오.']] },
    lines: [['', '(주인이 계산대 밑에서 낡은 대여 장부를 꺼내 펼친다.)'],
      ['', '(비어 있던 자리마다, 옅어지다 사라졌던 이름들이 다시 떠오른다.)'],
      ['헌책방 주인', '이 책을 빌려 갔다가 끝을 보지 못한 이들이오. 다들… 이제야 책장을 덮었구려.'],
      ['', '(맨 아래 한 줄만은 여전히 비어 있다.)']],
    reveal: 1,   // lines[1] 을 말할 때 장부의 빈자리에 이름이 떠오름
    choices: [{ text: '남은 빈 줄은요?' }, { text: '이분들은 이제 어떻게 되는 거예요?' }] },
  { id: 'blank', scene: 'ledger',
    lines: [['헌책방 주인', '그 줄은 당신 자리요. 이 책을 끝낸 이의 자리.'],
      ['', '(주인이 먹을 갈아 붓을 내민다.)'],
      ['헌책방 주인', '쓰든 비워 두든, 당신 마음이오.']],
    choices: [{ text: '제 이름을 쓸게요.', end: 'name' }, { text: '비워 둘게요.', end: 'empty' }, { text: '‘연화’라고 쓸게요.', end: 'yeonhwa' }] },
];
// 끝 갈래: 마지막 줄은 고정 (AI 가 바꾸지 않음)
const EPI_ENDS = {
  name: { scene: 'ledger', lines: [['', '(붓끝이 닿자, 내 이름이 번지지 않고 또렷이 남는다.)'],
    ['', '(덮어 둔 책이 저 혼자 한 장 넘어간다. 아까는 없던 빈 장이다.)'], ['헌책방 주인', '…다음 장은, 당신 차례요.']] },
  empty: { scene: 'desk', lines: [['', '(붓을 내려놓는다. 빈 줄은 빈 채로 남는다.)'], ['헌책방 주인', '그럼 다음 손님 몫으로 두지요.'],
    ['', '(주인이 책을 볕 드는 진열장에 꽂는다.)'], ['헌책방 주인', '이 책은 이제 슬픈 책이 아니오.']] },
  yeonhwa: { scene: 'morning', lines: [['', '(장부 맨 아래에 ‘연화’ 두 글자를 쓴다. 먹이 번지지 않는다.)'],
    ['', '(열린 문으로 바람이 들고, 골목 끝에서 붉은 댕기 하나가 하늘로 날아오른다.)'], ['연화', '…고맙소.']] },
};

const epiNew = () => ({ step: 0, kind: null, end: null });
// 지금 보여 줄 것: 장면, 줄, 선택지 문장, (이름이 떠오르는 줄 번호), 끝났는지
function epiView(st) {
  if (st.end) return { scene: EPI_ENDS[st.end].scene, lines: EPI_ENDS[st.end].lines, choices: [], reveal: -1, done: true };
  const s = EPI_STEPS[st.step], first = (s.first && s.first[st.kind]) || [];
  return { scene: s.scene, lines: [...first, ...s.lines], choices: s.choices.map((c) => c.text), reveal: s.reveal == null ? -1 : first.length + s.reveal, done: false };
}
// i 번째 선택지를 고름 → 다음 상태 (잘못된 번호거나 끝났으면 그대로)
function epiChoose(st, i) {
  const c = !st.end && EPI_STEPS[st.step] && EPI_STEPS[st.step].choices[i];
  if (!c) return st;
  return { step: c.end ? st.step : st.step + 1, kind: c.kind || st.kind, end: c.end || null };
}

if (typeof module !== 'undefined') module.exports = { EPI_STEPS, EPI_ENDS, epiNew, epiView, epiChoose };
