(() => {
  'use strict';

  window.SIREN_AI_ENDPOINT = window.SIREN_AI_ENDPOINT || 'http://127.0.0.1:8787/chat';

  const KEYS = {
    stage: 'siren432_escape_stage',
    ends: 'siren432_archive_40',
    shards: 'siren432_blood_shards',
    dose: 'siren432_love_potion_dose',
    nights: 'siren432_curse_nights',
    debt: 'siren432_choi_debt',
    debtCnt: 'siren432_choi_debt_cnt',
    itemLv: 'siren432_choi_item_lv',
    losses: 'siren432_rigged_losses',
    seduce: 'siren432_choi_seduce_cnt',
    fever: 'siren432_fake_fever',
    beautyYes: 'siren432_beauty_yes_count',
    jinwooTempt: 'siren432_jinwoo_tempt_cnt',
    equipWp: 'siren432_equipped_weapon',
    equipItem: 'siren432_equipped_battle_item',
    ownedWp: 'siren432_owned_weapons_v2',
    ownedItem: 'siren432_owned_battle_items_v2'
  };

  const WEAPONS = [
    { id: 'fist', name: '맨손', atk: 18, cost: 0, note: '기본 타격' },
    { id: 'redpen', name: '붉은 교정 볼펜', atk: 27, cost: 0, note: '731호 차트 덧칠용' },
    { id: 'pipe', name: '녹슨 소각로 쇠파이프', atk: 31, cost: 40, note: '배관 통로 방어구' },
    { id: 'tape', name: '432Hz 녹음 릴', atk: 34, cost: 60, note: '공명 파동 추가 피해' },
    { id: 'mirror', name: '깨진 731호 거울 조각', atk: 38, cost: 90, note: '45도 각도 반사타' },
    { id: 'ledger', name: '삯바느질 군자금 장부', atk: 42, cost: 120, note: '1945년 독립군 유품' },
    { id: 'dagger', name: '1930년 은장도', atk: 46, cost: 150, note: '경성 시대의 단도' },
    { id: 'mother_letter', name: '어머니의 친필 독립 자금 밀서', atk: 48, cost: 160, note: '친일귀족집 조선인 아내가 만주 독립군에 보낸 유품' },
    { id: 'abacus', name: '황동 저승 주판', atk: 50, cost: 180, note: '복리 이자 역산 타격' },
    { id: 'seal', name: '염라대왕 붉은 인장', atk: 54, cost: 200, note: '이중간첩 무력화' },
    { id: 'flaregun', name: '광복군 신호 권총', atk: 62, cost: 260, note: '최종 결전 화기' }
  ];

  const BATTLE_ITEMS = [
    { id: 'bandage', name: '붕대 롤', cost: 0, desc: 'HP +35 회복' },
    { id: 'cola', name: '얼음 콜라', cost: 0, desc: '다음 공격 2배 피해' },
    { id: 'ricecake', name: '피자설기 방패', cost: 40, desc: 'HP +20 · 오염 -10%' },
    { id: 'potion', name: '사랑의 묘약 원액', cost: 60, desc: '다음 공격 2배 피해 · 오염 +8%' },
    { id: 'flash', name: '432Hz 섬광탄', cost: 80, desc: '다음 공격 2배 피해' },
    { id: 'broth', name: '특대 사골 육수', cost: 100, desc: 'HP +45 · 오염 -25%' }
  ];

  const STAGES = [
    {
      id: 'room1',
      step: 1,
      menu: '1방 · 731호 문턱',
      bgFile: 'images/bg.jpg',
      doorName: '731호 철문',
      code: '1930',
      pair: ['젖은 구두', '벽면 당직표'],
      prefix: '19',
      goal: '젖은 구두 자국과 붉은 덧칠의 주인을 찾아 소각로 열쇠를 얻으세요.',
      hint: '1930년 사망자 명부와 1945년 당직표의 연도를 조합하세요.',
      endId: 'e1',
      moveLine: '철문이 삐걱거리며 열렸다. 젖은 구두 자국을 따라 지하 배관 통로로 내려간다.',
      clues: [
        { label: '젖은 구두', x: 20, y: 72, text: '구두 앞코가 병실 안쪽을 향해 있고, 안창에 [NO.05] 환자 번호가 적혀 있다.' },
        { label: '벽면 당직표', x: 26, y: 34, text: '1930년 사망자 최효선의 서명이 1945년 칸에 또렷이 찍혀 있다.' },
        { label: '붉은 볼펜', x: 78, y: 46, text: '문 손잡이 안내문을 붉은 잉크로 덧칠한 흔적과 아직 마르지 않은 펜촉.' }
      ],
      dossierTitle: '🩸 [기밀 실험일지 #01] 경성 마루타 실험병원 731호',
      dossierBody: '1945년 경성병원 7호 병동은 432Hz 신경 파동과 약물을 시험하던 마루타 실험실이었다. 간호사 최효선은 1930년 사망자 명부에 이름을 숨긴 채 이승 실험실과 저승 명부를 오가는 이중간첩으로 암약했다.',
      dossierClash: '서진우: "여긴 치료 병동이 아닙니다. 432Hz 스피커로 피실험자 기억을 지우던 경성 마루타 실험실입니다!"'
    },
    {
      id: 'room2',
      step: 2,
      menu: '2방 · 소각로 배관',
      bgFile: 'images/bg_1930.jpg',
      doorName: '배관 비밀문',
      code: '1945',
      pair: ['소각로 밸브', '실적 분배표'],
      prefix: '19',
      goal: '배관 속 항소 포기 각서 뭉치에서 공범을 짚어 금고 열쇠를 얻으세요.',
      hint: '항소 포기 각서와 실적 분배표가 작성된 광복 직전 연도입니다.',
      endId: 'e2',
      moveLine: '재가 날리는 사다리를 기어오르자 붉은 봉인이 붙은 금고 문이 드러난다.',
      clues: [
        { label: '소각로 밸브', x: 19, y: 40, text: '타다 남은 종이 뭉치 사이로 1945년 항소 포기 각서 귀퉁이가 보인다.' },
        { label: '찢어진 손수건', x: 77, y: 30, text: '법정에서 눈물을 닦던 변호인 강세희의 자수와 같은 붉은 명주실밥이다.' },
        { label: '실적 분배표', x: 79, y: 74, text: '최효선과 강세희가 사건 건당 수당을 반씩 나눈 메모가 남아 있다.' }
      ],
      dossierTitle: '🕷️ [기밀 지령서 #02] 위장잠입자 강세희와 731부대',
      dossierBody: '다정한 변호인 행세를 하는 강세희의 진짜 목적은 731부대 실험 병동을 돕고 마루타 차트를 은폐하기 위한 위장잠입이었다. 소각로 배관의 항소 포기 각서들은 실험 희생자들의 입을 막기 위해 강세희가 모은 것이다.',
      dossierClash: '최효선 (비웃으며): "강세희 쌤, 731부대 돕겠다고 위장잠입한 거 대왕님 앞에서 다 불어 버릴까요?"'
    },
    {
      id: 'room3',
      step: 3,
      menu: '3방 · 군자금 금고',
      bgFile: 'images/bg_1945.jpg',
      doorName: '금고 철문',
      code: '0432',
      pair: ['만주 송금표', '붉은 봉인'],
      prefix: '04',
      goal: '금고 속 피 묻은 삯바느질 장부의 정체를 밝혀 법정 통행증을 얻으세요.',
      hint: '스피커 주파수 432Hz와 새벽 시각 04:32를 네 자리 숫자로 맞추세요.',
      endId: 'e3',
      moveLine: '장부를 품에 안고 붉은 등불이 늘어선 염라대왕 법정 계단을 오른다.',
      clues: [
        { label: '낡은 바늘쌈', x: 22, y: 66, text: '친일귀족집 조선인 아내인 강세희 어머니가 밤새 삯바느질을 하던 핏자국 밴 골무.' },
        { label: '만주 송금표', x: 24, y: 30, text: '광복 전날까지 만주 독립군 연락책으로 넘어간 비밀 군자금 내역서.' },
        { label: '붉은 봉인', x: 78, y: 52, text: '간이과세자 도장 누락이라는 억지 사유로 반려된 장부. 뒷면에 04:32 각인이 찍혀 있다.' }
      ],
      dossierTitle: '💔 [기밀 장부 #03] 친일귀족집 조선인 아내와 독립군 돈줄',
      dossierBody: '금고 속 삯바느질 장부의 주인은 친일귀족 가문에 시집간 조선인 아내, 즉 강세희의 어머니다. 어머니는 친일귀족 집안 자금을 몰래 빼돌려 만주 독립군 비밀 돈줄로 보내며, 731부대를 돕는 딸과 정반대의 길을 걸었다.',
      dossierClash: '강세희 (눈물을 흘리며): "어머니는 친일귀족 집안 안방에서 목숨 걸고 독립군 돈줄을 대셨는데… 저는 731부대 지령을 받았어요!"'
    },
    {
      id: 'room4',
      step: 4,
      menu: '4방 · 염라대왕 법정',
      bgFile: 'images/bg_1945.jpg',
      doorName: '최종 대질석',
      code: '0432',
      pair: ['저승 출근부', '432Hz 릴'],
      prefix: '04',
      goal: '최종 대질 자물쇠를 열고 이중 장부를 불태워 출구를 여세요.',
      hint: '저승 출근부와 432Hz 녹음 릴에 공통으로 찍힌 네 자리 코드입니다.',
      endId: 'e48',
      moveLine: '이중 장부가 재로 흩어졌다. 새벽 안개가 스미는 출구 문이 열린다.',
      clues: [
        { label: '저승 출근부', x: 21, y: 36, text: '최효선이 이승 경성병원 간호사와 저승 명부 파견 서기를 겸직한 기록.' },
        { label: '공모 인장', x: 79, y: 38, text: '항소 포기 각서와 군자금 금고 봉인에 찍힌 동일한 이빨 빠진 붉은 인장.' },
        { label: '432Hz 릴', x: 77, y: 74, text: '테이프 뒷면에 04:32 고정 시각과 731호 연쇄 실종자 4명의 이름이 적혀 있다.' }
      ],
      dossierTitle: '⚖️ [최종 대질 조서 #04] 이중간첩 · 731부대 · 어머니의 돈줄',
      dossierBody: '이중간첩 최효선은 강세희의 731부대 위장잠입을 약점으로 잡고, 어머니의 독립군 군자금 장부까지 가로채 저승 실적으로 올리려 했다. 법정 키워드 변론에 [마루타], [731부대], [친일귀족], [조선인아내], [위장잠입]을 찔러 넣으면 판세가 뒤집힌다.',
      dossierClash: '염라대왕 (호통치며): "경성 마루타 실험병원의 망령들과 731부대 위장잠입자까지 한자리에 모였구나!"'
    }
  ];

  const CHOI_ITEMS = [
    'Lv.0 낡은 붉은 볼펜',
    'Lv.1 밑장 뺀 저승 화투패',
    'Lv.2 황금 이자 주판 (복리 432%)',
    'Lv.3 귀신 변호인 공모 인장',
    'Lv.4 무간지옥 영구 귀속 사슬'
  ];

  const SNACK_MENU = [
    {
      id: 'dubai',
      label: '🍪 두바이쿠키',
      words: ['두바이', '쿠키', '카다이프', '피스타치오'],
      hp: -10,
      contam: 15,
      lines: [
        '최효선 (바삭 씹으며): "카다이프 면 부스러기가 1930년 사망자 명부 날짜 칸을 다 가려 버렸네요? 어쩔 수 없이 연박!"',
        '강세희 (손수건으로 입가 닦으며): "어머니 군자금 봉투 위에 피스타치오 크림이 묻어서 간이과세자 도장처럼 번졌어요…"',
        '서진우: "731호 환기구에서 고소한 버터 냄새가 진동해서 공포 분위기가 완전히 깨졌습니다."'
      ]
    },
    {
      id: 'mochi',
      label: '🍡 과일찹쌀떡',
      words: ['찹쌀떡', '딸기', '귤', '모찌'],
      hp: -12,
      contam: 18,
      lines: [
        '서진우 (문고리를 당기며): "녹아내린 과일찹쌀떡이 731호 열쇠 구멍을 시멘트처럼 봉인했습니다!"',
        '최효선 (혀를 차며): "떡 하나 삼키려다 말문이 막히셨죠? 이 틈에 항소 포기 각서 도장 꾹 찍어 드릴게요."',
        '강세희: "딸기 과즙이 붉은 볼펜 잉크랑 색깔이 똑같아서 염라대왕님도 구분 못 하실 거예요."'
      ]
    },
    {
      id: 'seolgi',
      label: '🍕 피자설기',
      words: ['피자설기', '설기', '치즈', '떡'],
      hp: -14,
      contam: 20,
      lines: [
        '최효선 (치즈를 길게 늘이며): "동생 붕대 속에 숨긴 군자금 장부가 피자설기 모짜렐라로 붙어 안 떼져요!"',
        '염라대왕 (명부를 들며): "이승 떡과 서양 치즈가 합쳐진 이 괴식은 어느 지옥 관할이냐!"',
        '강세희: "옥수수랑 페퍼로니 냄새 때문에 432Hz 스피커가 구내식당 방송처럼 지지직거려요."'
      ]
    },
    {
      id: 'cola',
      label: '🥤 얼음 콜라',
      words: ['콜라', '탄산', '사이다', '얼음'],
      hp: -8,
      contam: 14,
      lines: [
        '강세희 (코를 막으며): "탄산 거품이 432Hz 스피커 안으로 역류해서 뽕짝 반주가 2배속으로 튀어 나와요!"',
        '최효선: "얼음 녹은 콜라를 명부에 쏟으시면 1930년 기록이 아메리카노 색깔로 번지잖아요~"',
        '서진우: "트림 참으면서 추리하려니 1945년 추적자 체면이 말이 아닙니다."'
      ]
    },
    {
      id: 'icecream',
      label: '🍨 바닐라 아이스크림',
      words: ['아이스크림', '바닐라', '소프트', '빙수'],
      hp: -9,
      contam: 16,
      lines: [
        '최효선 (숟가락을 빼앗으며): "차가운 거 드시고 혀 얼면 염라대왕님 앞에서 변론 한마디 못 하실 텐데요?"',
        '강세희: "녹은 바닐라 아이스크림이 바닥 핏자국이랑 섞여서 크림 스튜처럼 변해 버렸어요."',
        '서진우: "이 냉기 때문에 731호 온도계가 영하로 떨어져 귀신보다 제가 먼저 동상 걸리겠습니다."'
      ]
    }
  ];

  const EXTRA_QUIZZES = [
    { kind: '황당 넌센스', q: '콩쥐의 밑 빠진 독을 고쳐주러 나타난 존재는?', ok: '독수리 오형제 (독 수리)', no: '울고 있는 두꺼비' },
    { kind: '황당 넌센스', q: '전쟁이 터졌을 때 가장 먼저 놀라서 도망가는 나무는?', ok: '전나무 (전쟁 났어 나무야)', no: '소나무' },
    { kind: '황당 넌센스', q: '왕이 넘어지면 뭐가 될까?', ok: '킹콩', no: '왕밤빵' },
    { kind: '황당 넌센스', q: '세상에서 가장 지루한 중학교는?', ok: '로딩중', no: '방학중' },
    { kind: '황당 넌센스', q: '아몬드가 죽으면 뭐라고 부를까?', ok: '다이아몬드', no: '아몬드브리즈' },
    { kind: '황당 넌센스', q: '소가 계단을 올라가면 뭐가 될까?', ok: '소오름', no: '한우등심' },
    { kind: '황당 넌센스', q: '바나나가 웃으면?', ok: '바나나킥', no: '바나나우유' },
    { kind: '황당 넌센스', q: '신사가 자기소개를 할 때 하는 말은?', ok: '신사임당', no: '신사동입니다' },
    { kind: '황당 넌센스', q: '오리가 얼면 뭐가 될까?', ok: '언덕', no: '오리훈제' },
    { kind: '황당 넌센스', q: '세상에서 가장 가난한 왕은?', ok: '최저임금', no: '거지왕' },
    { kind: '황당 넌센스', q: '칼이 정색하면 뭐라고 부를까?', ok: '검정색', no: '식칼' },
    { kind: '황당 넌센스', q: '세상에서 가장 억울한 도형은?', ok: '원통', no: '삼각형' },
    { kind: '혼합 추리 · 고대 미술사', q: '기원전 5세기 아테네에서 명암법(스키아그라피아)을 창시해 그림자 화가라 불린 화가는?', ok: '아폴로도로스', no: '제욱시스' },
    { kind: '혼합 추리 · 고대 미술사', q: '알렉산드로스 대왕이 초상화 제작을 독점 허락한 고대 그리스 화가는?', ok: '아펠레스', no: '파라시오스' },
    { kind: '혼합 추리 · 고대 미술사', q: '제욱시스가 그린 포도를 새들이 쪼아 먹자 커튼 그림으로 되받아친 화가는?', ok: '파라시오스', no: '폴리그노토스' },
    { kind: '혼합 추리 · 고대 미술사', q: '강세희 어머니(친일귀족집 조선인 아내)의 군자금 영수증이 반려된 황당한 사유는?', ok: '간이과세자 도장 누락', no: '한자 획수 오타' },
    { kind: '최효선 미모 함정', q: '최효선: "거울이 45도 기울어졌는데도 제 옆선이 국보급 아닌가요?"', a: '각도 무시하고 국보급 미모죠', b: '거울 유리가 휘어진 겁니다' },
    { kind: '최효선 미모 함정', q: '최효선: "1930년 흑백 증명사진이랑 지금 소복 중에 언제가 더 예뻐요?"', a: '흑백이든 소복이든 지금이 압도적', b: '인화지가 낡아 둘 다 흐릿해요' },
    { kind: '최효선 미모 함정', q: '최효선: "731호 형광등이 깜빡여도 제 얼굴만 자체 발광하죠?"', a: '병실 조명 다 꺼도 눈부십니다', b: '안정기 수명이 다 된 겁니다' },
    { kind: '최효선 미모 함정', q: '최효선: "수액 줄이 엉켜도 제 손가락 각도는 화보 컷 아닌가요?"', a: '링거 줄까지 런웨이 소품 같습니다', b: '간호 사실습 재수강 각입니다' },
    { kind: '최효선 미모 함정', q: '최효선: "이 미모로 1박 연장 각서 내미는데 안 찍고 배겨요?"', a: '도장 열 번 찍고 연박하겠습니다', b: '소비자보호원에 신고하겠습니다' }
];
const BEAUTY_PENALTIES = [
'칭찬 과다 판정! 최효선이 쑥스럽다며 사골 깍두기 국물로 세수를 시켰습니다. (HP -9 · 오염 +11% · 묘약 +1)',
'솔직함 과다 판정! 최효선이 삐져서 흑백사진 포토샵 복원비로 혈석 12개를 뜯어 갔습니다. (HP -11 · 오염 +13% · 묘약 +1)',
'심장 과부하 판정! 432Hz 스피커에서 뽕짝 반주가 터지며 연박 1일밤이 강제 적립됐습니다. (HP -8 · 오염 +12% · 묘약 +1)',
'주접 감점 판정! 강세희가 옆에서 법전으로 책상을 내리치며 벌금 영수증을 끊었습니다. (HP -10 · 오염 +10% · 묘약 +1)',
'눈치 없음 판정! 최효선이 붉은 볼펜으로 이마에 [재심 대상] 도장을 꾹 찍었습니다. (HP -12 · 오염 +14% · 묘약 +1)'
];
const YAMA_RULES = [
{
words: ['마루타', '실험병원', '경성병원', '생체실험', '병동'],
shards: 40,
replies: [
'염라대왕: "[{w}] 경성 마루타 실험병원의 죄목을 직시했다! 최효선의 실험 차트 증거 채택. 혈석 +40"',
'서진우: "731호 실험실 기록이 법정 공식 증거로 채택됐습니다! 혈석 +40"'
]
},
{
words: ['731부대', '731', '위장잠입', '잠입', '은폐'],
shards: 45,
replies: [
'염라대왕: "[{w}] 강세희가 731부대를 돕기 위해 위장잠입한 지령서가 확인됐다! 변호인 자격 정지 · 혈석 +45"',
'최효선 (비웃으며): "어머 강세희 쌤, 위장잠입 들통나서 변호인 배지 떼이셨네요? 혈석 +45"'
]
},
{
words: ['친일귀족', '귀족', '조선인아내', '아내', '친일'],
shards: 50,
replies: [
'염라대왕: "[{w}] 친일귀족집 조선인 아내로서 몰래 독립군 돈줄을 댄 어머니의 희생은 참작하되, 딸의 죄는 가리지 않겠다! 혈석 +50"',
'강세희 (고개를 떨구며): "어머니 이름까지 꺼내시면… 더는 731부대를 감쌀 수 없어요. 혈석 +50"'
]
},
{
words: ['동생', '엄마', '어머니', '독립', '군자금', '돈줄', '만주', '상해', '가방', '장부', '삯바느질'],
shards: 35,
replies: [
'염라대왕: "[{w}] 기록이 1945년 군자금 명부와 일치한다. 정상 참작 혈석 +35!"',
'강세희: "어머니가 삯바느질로 모은 장부까지 아시다니 이번엔 변호 논리가 막히네요. 혈석 +35"'
]
},
{
words: ['강세희', '공범', '이중간첩', '겸직', '파견', '서기', '1930', '04:32', '432', '영수증', '인장'],
shards: 28,
replies: [
'염라대왕: "현장 물증 [{w}] 감정 통과! 최효선·강세희의 이중 장부를 대조하라. 혈석 +28"',
'귀신 최효선: "1930년 퇴직 후 야근 대체 휴무로 잠깐 뛰었을 뿐이라니까요! 혈석 +28"'
]
},
{
words: ['사골', '설렁탕', '두바이', '피자설기', '콜라', '아이스크림', '억울', '무죄', '선처'],
shards: 10,
replies: [
'염라대왕: "[{w}] 호소만으론 약하다. [마루타·731부대·친일귀족·조선인아내·위장잠입]을 찔러라! 혈석 +10"'
]
}
];
const DRIP_PRESETS = [
'731호 바닥에서 사골 국밥 냄새 나는데 특대 한 그릇 추가요',
'최효선 쌤 1930년 퇴직금 이자 432%로 정산해 드릴까요?',
'염라대왕님 지금 점심시간이라 재판 휴정하시죠 알빠노~',
'강세희 쌤 731부대 위장잠입 알바 시급 최저임금은 받으세요?',
'서진우 씨 귀 빨개진 거 보니까 오늘 야근 확정 각이네요',
'두바이쿠키랑 피자설기 섞으면 432Hz 스피커 고쳐지나요?',
'이 병실 와이파이 안 터져서 귀신도 데이터 로밍 쓰나요?',
'오늘 탈출 못 하면 04:32 야식 당번은 최효선 쌤이 쏘기!',
'중꺾마 정신으로 자물쇠 0000부터 9999까지 다 돌려볼게요'
];
const NAMED_ENDS = {
e1: '731호 문턱 붉은 지문 해독',
e2: '302호 소각로 각서 공범 색출',
e3: '1945년 독립군 군자금 장부 확보',
e39: '혈당 999mg/dL 사골육수 변이',
e42: '사랑의 묘약 과다 · 최효선 연박',
e43: '염라대왕 베네핏 합의 (HP 100%)',
e44: '지옥불 추락 결말',
e45: '변호인 강세희의 완벽한 배신',
e46: '무간지옥(아비지옥) 영구 귀속',
e47: '무간지옥 연회실 영구 포로',
e48: '4단계 비극 탈출 · 작가지망생 꿈 잔상',
e49: '1945년 추적자 서진우의 함락'
};
const ENDING_CATALOG = Array.from({ length: 49 }, (_, i) => {
const id = 'e' + (i + 1);
return {
id,
num: i + 1,
title: NAMED_ENDS[id] || ('731호 평행 기록 #' + (i + 1))
};
});
const ABYSS_SET = new Set(['e44', 'e45', 'e46', 'e47']);
const REELS = ['7', '👁️', '🩸', '💀', '🕯️'];
const SABOTAGE_MODES = [
{ label: '😈 훼방: 보통', ms: 14000, prob: 0.45 },
{ label: '😈 훼방: 집요', ms: 8000, prob: 0.72 },
{ label: '😈 훼방: 잠잠', ms: 26000, prob: 0.15 }
];
const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));
const setNum = (k, v) => {
const n = Math.max(0, Math.floor(v));
localStorage.setItem(k, String(n));
return n;
};
const readJson = (k, fb) => {
try {
const p = JSON.parse(localStorage.getItem(k) || 'null');
return Array.isArray(p) ? p : fb.slice();
} catch {
return fb.slice();
}
};
const writeJson = (k, arr) => localStorage.setItem(k, JSON.stringify(arr));
const state = {
tab: 'room1',
hp: 100,
contam: 0,
timerSec: 510,
timerMode: 'reverse',
ticks: 0,
revLeft: 0,
bgmEnabled: true,
duckedUntil: 0,
arenaBeatStep: 0,
notebookOpen: sessionStorage.getItem('siren432_nb_seen') !== '1',
notebookTab: 'notes',
sabotageIdx: 0,
sabotageTick: 0,
foundClues: { room1: new Set(), room2: new Set(), room3: new Set(), room4: new Set() },
doorOpen: { room1: false, room2: false, room3: false, room4: false },
inventory: new Array(0),
sealedItems: new Set(),
pickedChips: new Array(0),
dials: {
room1: new Array(4).fill(0),
room2: new Array(4).fill(0),
room3: new Array(4).fill(0),
room4: new Array(4).fill(0)
},
dialCursor: 0,
dialFails: { room1: 0, room2: 0, room3: 0, room4: 0 },
peekPortraitUntil: 0,
selectedStake: 30,
spinning: false,
yamaOutput: '키워드 변론을 제출하거나 단두대 레버를 당기세요.',
arenaPlayer: 'jinwoo',
arenaEnemy: 'random',
arenaRunning: false,
arenaResult: null,
doubleNextHit: false,
itemUsedInBout: false,
quizOrder: new Array(0),
quizCombo: 0,
penaltyIdx: 0,
snackCount: 0,
dripOffset: 0,
lastPick: {},
rafId: 0,
arenaKeyDown: null,
arenaKeyUp: null
};
sessionStorage.setItem('siren432_nb_seen', '1');
 let audioCtx = null;
  let masterGain = null;
  let droneOscA = null;
  let droneOscB = null;

  function ensureHorrorAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;

    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, audioCtx.currentTime);
    filter.connect(masterGain);

    droneOscA = audioCtx.createOscillator();
    droneOscA.type = 'sine';
    droneOscA.frequency.setValueAtTime(65.41, audioCtx.currentTime);

    droneOscB = audioCtx.createOscillator();
    droneOscB.type = 'triangle';
    droneOscB.frequency.setValueAtTime(98.0, audioCtx.currentTime);

    const mix = audioCtx.createGain();
    mix.gain.setValueAtTime(0.45, audioCtx.currentTime);

    droneOscA.connect(mix);
    droneOscB.connect(mix);
    mix.connect(filter);
    droneOscA.start();
    droneOscB.start();
  }

  function tickAmbientAudio() {
    if (!audioCtx || !masterGain || !state.bgmEnabled) return;
    const now = audioCtx.currentTime;
    const isDucked = Date.now() < state.duckedUntil;
    const inArena = state.tab === 'arena';

    if (inArena) {
      masterGain.gain.setTargetAtTime(0.004, now, 0.2);
      if (isDucked) return;
      const freqs = [73.42, 82.41, 73.42, 98.0];
      const f = freqs[state.arenaBeatStep % freqs.length];
      state.arenaBeatStep += 1;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.62, now + 0.22);
      gain.gain.setValueAtTime(0.042, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      return;
    }

    masterGain.gain.setTargetAtTime(isDucked ? 0.002 : 0.04, now, 0.25);
    const stage = Math.max(0, Math.min(4, getNum(KEYS.stage, 0)));
    if (droneOscA && droneOscB) {
      droneOscA.frequency.setTargetAtTime(65.41 + stage * 2.2, now, 0.5);
      droneOscB.frequency.setTargetAtTime(98.0 + stage * 3.1, now, 0.5);
    }

    if (isDucked || state.ticks % 3 !== 0) return;
    const offsets = [0, 0.24];
    offsets.forEach((offset, idx) => {
      const beat = audioCtx.createOscillator();
      const beatGain = audioCtx.createGain();
      beat.type = 'sine';
      beat.frequency.setValueAtTime(idx === 0 ? 54 : 46, now + offset);
      beat.frequency.exponentialRampToValueAtTime(28, now + offset + 0.16);
      beatGain.gain.setValueAtTime(idx === 0 ? 0.05 : 0.035, now + offset);
      beatGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      beat.connect(beatGain).connect(audioCtx.destination);
      beat.start(now + offset);
      beat.stop(now + offset + 0.19);
    });
  }

  function playBgradeJingle() {
    state.duckedUntil = Date.now() + 1800;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [261.63, 329.63, 392.0, 329.63, 440.0, 392.0, 329.63, 293.66];
      let step = 0;
      const t = setInterval(() => {
        if (step >= notes.length) {
          clearInterval(t);
          setTimeout(() => ctx.close().catch(() => {}), 250);
          return;
        }
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = step % 2 === 0 ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(notes[step], now);
        gain.gain.setValueAtTime(0.036, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
        step += 1;
      }, 175);
    } catch {}
  }

  function playDoorSfx() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      const bolt = ctx.createOscillator();
      const bg = ctx.createGain();
      bolt.type = 'triangle';
      bolt.frequency.setValueAtTime(260, now);
      bolt.frequency.exponentialRampToValueAtTime(75, now + 0.18);
      bg.gain.setValueAtTime(0.14, now);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      bolt.connect(bg).connect(ctx.destination);
      bolt.start(now);
      bolt.stop(now + 0.21);

      const rumble = ctx.createOscillator();
      const rg = ctx.createGain();
      rumble.type = 'sawtooth';
      rumble.frequency.setValueAtTime(68, now + 0.16);
      rumble.frequency.linearRampToValueAtTime(46, now + 1.15);
      rg.gain.setValueAtTime(0.07, now + 0.16);
      rg.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      rumble.connect(rg).connect(ctx.destination);
      rumble.start(now + 0.16);
      rumble.stop(now + 1.22);
      setTimeout(() => ctx.close().catch(() => {}), 1400);
    } catch {}
  }

  function play432Alarm() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      const freqs = [432, 438];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.setValueAtTime(freq * 0.94, now + 0.28);
        osc.frequency.setValueAtTime(freq, now + 0.52);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.96);
      });
      setTimeout(() => ctx.close().catch(() => {}), 1100);
    } catch {}
  }

  function pickFresh(key, arr) {
    let i = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && i === state.lastPick[key]) i = (i + 1) % arr.length;
    state.lastPick[key] = i;
    return arr[i];
  }

  function logLine(msg) {
    const ul = document.getElementById('event-log');
    if (!ul) return;
    const li = document.createElement('li');
    li.textContent = msg;
    ul.prepend(li);
  }

  function say(sp, tx, withBgradeBgm) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    let line = tx;
    if (withBgradeBgm) {
      playBgradeJingle();
      if (!line.includes('♪ 딴따다단')) {
        line += ' [♪ 딴따다단~ 뜬금 병맛 BGM 송출 중]';
      }
    }
    if (a) a.textContent = sp;
    if (b) b.textContent = line;
  }

  function stopArena() {
    state.arenaRunning = false;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    if (state.arenaKeyDown) {
      window.removeEventListener('keydown', state.arenaKeyDown);
      state.arenaKeyDown = null;
    }
    if (state.arenaKeyUp) {
      window.removeEventListener('keyup', state.arenaKeyUp);
      state.arenaKeyUp = null;
    }
  }

  function getEquippedWeapon() {
    const id = localStorage.getItem(KEYS.equipWp) || 'redpen';
    return WEAPONS.find((w) => w.id === id) || WEAPONS[0];
  }

  function getEquippedItem() {
    const id = localStorage.getItem(KEYS.equipItem) || 'bandage';
    return BATTLE_ITEMS.find((it) => it.id === id) || BATTLE_ITEMS[0];
  }

  function unlockEnd(id, showDream) {
    const list = readJson(KEYS.ends, new Array(0));
    if (!list.includes(id)) {
      list.push(id);
      writeJson(KEYS.ends, list);
      setNum(KEYS.shards, getNum(KEYS.shards, 300) + 100);
      logLine('🏅 결말 해금: #' + id.replace('e', '') + ' (혈석 +100)');
    }
    if (showDream || ABYSS_SET.has(id)) {
      setTimeout(() => showDreamOverlay(id === 'e48'), 650);
    }
  }

  function show3DDoorTransition(fromName, toName, bgFile, line, onDone) {
    const ov = document.getElementById('transition-ov');
    if (!ov) {
      if (onDone) onDone();
      return;
    }
    playDoorSfx();
    ov.replaceChildren();
    ov.style.cssText =
      'position:fixed;inset:0;z-index:29000;perspective:1300px;overflow:hidden;' +
      'display:flex;align-items:center;justify-content:center;background:#040102;';

    const bg = document.createElement('div');
    bg.style.cssText =
      "position:absolute;inset:-6%;background:url('" + (bgFile || 'images/bg.jpg') + "') center/cover no-repeat;" +
      'transform:translateZ(-240px) scale(1.2);filter:brightness(0.45);transition:transform 1.3s ease,filter 1.3s ease;';

    const left = document.createElement('div');
    left.style.cssText =
      'position:absolute;top:0;bottom:0;left:0;width:50.5%;background:#16060a;border:2px solid #991b1b;' +
      'transform-origin:left center;transition:transform 1.05s cubic-bezier(0.22,0.9,0.28,1);z-index:3;';

    const right = document.createElement('div');
    right.style.cssText =
      'position:absolute;top:0;bottom:0;right:0;width:50.5%;background:#16060a;border:2px solid #991b1b;' +
      'transform-origin:right center;transition:transform 1.05s cubic-bezier(0.22,0.9,0.28,1);z-index:3;';

    const walker = document.createElement('div');
    walker.style.cssText =
      'position:relative;z-index:4;display:flex;flex-direction:column;align-items:center;gap:8px;' +
      'padding:14px 18px;border-radius:12px;border:1px solid #fde047;background:rgba(12,4,6,0.88);text-align:center;';

    const av = document.createElement('img');
    av.src = 'images/jinwoo.jpg';
    av.alt = '이동';
    av.style.cssText = 'width:92px;aspect-ratio:3/4;object-fit:cover;object-position:center top;border-radius:8px;border:1px solid #fde047;';
const route = document.createElement('strong');
route.style.color = '#fde047';
route.textContent = fromName + '  ━━▶  ' + toName;
const p = document.createElement('p');
p.style.cssText = 'margin:0;max-width:420px;font-size:12.5px;color:#fecaca;';
p.textContent = line;
walker.append(av, route, p);
ov.append(bg, left, right, walker);
ov.classList.remove('hidden');
requestAnimationFrame(() => {
left.style.transform = 'rotateY(84deg)';
right.style.transform = 'rotateY(-84deg)';
bg.style.transform = 'translateZ(30px) scale(1)';
bg.style.filter = 'brightness(0.95)';
});
setTimeout(() => {
ov.classList.add('hidden');
if (onDone) onDone();
}, 1450);
}
function showDreamOverlay(isTragicClear) {
const ov = document.getElementById('dream-ov');
if (!ov) return;
ov.replaceChildren();
const sil = document.createElement('img');
sil.src = 'images/ghost_choihyosun.png';
sil.alt = '최효선 실루엣';
sil.className = 'dream-sil';
const card = document.createElement('div');
card.className = 'dream-card';
const tag = document.createElement('strong');
tag.style.color = isTragicClear ? '#fca5a5' : '#f472b6';
tag.textContent = isTragicClear
? '비극 엔딩 · 문은 열렸지만 아무도 돌아오지 못했다'
: '04:32 · 731호 당직실';
const mainText = document.createElement('p');
mainText.style.margin = '0';
mainText.textContent = isTragicClear
? '4개의 문을 모두 열었지만 1945년 군자금 장부는 재로 흩어졌고, 강세희와 서진우의 이름은 04:32 사망자 명부에서 끝내 지워지지 않았다.'
: '식은땀에 젖어 눈을 뜬 최효선이 베개 밑 붉은 볼펜 명부를 내려다본다.';
const writerHook = document.createElement('p');
writerHook.style.cssText =
'margin:0;padding:10px;border-radius:8px;border:1px dashed #f472b6;background:rgba(45,10,22,0.7);font-size:12.5px;color:#fbcfe8;';
writerHook.textContent =
'[잠긴 찐엔딩 잔상 · 해금 불가] 원룸 책상 위에서 엎드려 잠든 작가지망생 최효선이 식은 커피 옆 공모전 탈락 원고지를 덮으며 중얼거린다. "…경성 마루타 병원이랑 731부대랑 염라대왕까지, 방금 다 내가 꾼 꿈이었네."';
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'btn-primary';
btn.textContent = '원고지를 덮는다';
btn.onclick = () => ov.classList.add('hidden');
card.append(tag, mainText, writerHook, btn);
ov.append(sil, card);
ov.classList.remove('hidden');
}
function showJinwooFallOverlay() {
const ov = document.getElementById('dream-ov');
if (!ov) return;
unlockEnd('e49', false);
ov.replaceChildren();
const card = document.createElement('div');
card.className = 'dream-card';
const row = document.createElement('div');
row.style.cssText = 'display:flex;justify-content:center;gap:12px;';
const pics = ['images/jinwoo.jpg', 'images/nurse.jpg'];
pics.forEach((src) => {
const im = document.createElement('img');
im.src = src;
im.alt = '';
im.style.cssText = 'width:88px;aspect-ratio:3/4;object-fit:cover;object-position:center top;border-radius:8px;border:1px solid #f472b6;';
row.appendChild(im);
});
const tag = document.createElement('strong');
tag.style.color = '#f472b6';
tag.textContent = '💋 [배드 엔딩 #49] 1945년 추적자 서진우의 함락';
const p = document.createElement('p');
p.style.margin = '0';
p.textContent =
'고지식하던 추적자 서진우가 최효선의 세 번째 유혹에 끝내 무너졌다. 압수했던 1945년 군자금 장부는 붉은 볼펜으로 덮였고, 두 사람은 04:32 당직실에 나란히 남았다.';
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'btn-primary';
btn.textContent = '당직실 문을 닫는다';
btn.onclick = () => ov.classList.add('hidden');
card.append(row, tag, p, btn);
ov.appendChild(card);
ov.classList.remove('hidden');
}
function summonToYama(reason, withBgradeBgm) {
const cur = getNum(KEYS.stage, 0);
if (cur < 3) setNum(KEYS.stage, 3);
state.tab = 'room4';
const resisted = getNum(KEYS.seduce, 0) === 0 && getNum(KEYS.beautyYes, 0) === 0;
if (resisted) {
state.doorOpen.room4 = true;
say('⚡ 강제 소환 · 유혹 저항 확인', reason + ' 최효선 유혹에 한 번도 넘어가지 않아 손전등 탐색을 건너뛰고 대질석 자물쇠가 바로 열렸습니다!', withBgradeBgm);
} else {
state.doorOpen.room4 = false;
say('⚖️ 4방 · 염라대왕 법정 강제 이송', reason + ' (유혹 흔적이 남아 있어 단서 3개를 직접 조사해야 자물쇠가 열립니다)', withBgradeBgm);
}
renderAll();
}
function checkThresholds() {
if (state.contam >= 100) {
state.contam = 50;
summonToYama('432Hz 오염도가 100%에 도달해 염라대왕 법정으로 강제 이송됐습니다. (오염 50% 재조정)', false);
return;
}
const dose = getNum(KEYS.dose, 0);
if (dose >= 5) {
setNum(KEYS.dose, 0);
summonToYama('사랑의 묘약을 5번 복용해 효력이 완성되며 염라대왕 법정으로 끌려갔습니다.', false);
}
}
function syncTopHud() {
const cleared = Math.min(4, getNum(KEYS.stage, 0));
const wp = getEquippedWeapon();
const nights = Math.max(1, getNum(KEYS.nights, 1));
const tempt = Math.min(3, getNum(KEYS.jinwooTempt, 0));
document.getElementById('hud-hp').textContent = 'HP ' + state.hp + '/100';
document.getElementById('hud-contam').textContent = '오염 ' + state.contam + '%';
document.getElementById('hud-shards').textContent = '혈석 ' + getNum(KEYS.shards, 300);
document.getElementById('hud-dose').textContent = '묘약 ' + getNum(KEYS.dose, 0) + '/5 (' + nights + '일밤)';
document.getElementById('hud-keys').textContent = '열쇠 ' + cleared + '/4';
document.getElementById('hud-equip').textContent = '장착: ' + wp.name;
const stats = document.querySelector('.top-hud .hud-stats');
if (stats && !document.getElementById('btn-nb-toggle')) {
const nbBtn = document.createElement('button');
nbBtn.id = 'btn-nb-toggle';
nbBtn.type = 'button';
nbBtn.className = 'btn-ghost';
nbBtn.textContent = '사건 수첩';
nbBtn.onclick = () => {
state.notebookOpen = !state.notebookOpen;
renderNotebook();
};
const sabBtn = document.createElement('button');
sabBtn.id = 'btn-sab-toggle';
sabBtn.type = 'button';
sabBtn.className = 'btn-ghost';
sabBtn.onclick = () => {
state.sabotageIdx = (state.sabotageIdx + 1) % SABOTAGE_MODES.length;
sabBtn.textContent = SABOTAGE_MODES[state.sabotageIdx].label;
};
const bgmBtn = document.createElement('button');
bgmBtn.id = 'btn-bgm-toggle';
bgmBtn.type = 'button';
bgmBtn.className = 'btn-ghost';
bgmBtn.onclick = () => {
state.bgmEnabled = !state.bgmEnabled;
if (state.bgmEnabled) {
ensureHorrorAudio();
} else if (audioCtx && masterGain) {
masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.15);
}
syncTopHud();
};
const jwPill = document.createElement('span');
jwPill.id = 'hud-jw-pill';
jwPill.className = 'pill';
const resetBtn = document.getElementById('btn-reset-run');
stats.insertBefore(nbBtn, resetBtn);
stats.insertBefore(sabBtn, resetBtn);
stats.insertBefore(bgmBtn, resetBtn);
stats.insertBefore(jwPill, resetBtn);
}
const sabEl = document.getElementById('btn-sab-toggle');
if (sabEl) sabEl.textContent = SABOTAGE_MODES[state.sabotageIdx].label;
const bgmEl = document.getElementById('btn-bgm-toggle');
if (bgmEl) {
bgmEl.textContent = !state.bgmEnabled
? '🔇 BGM: 끔'
: (state.tab === 'arena' ? '⚔️ BGM: 결투' : '🔊 BGM: 공포');
}
const jwEl = document.getElementById('hud-jw-pill');
if (jwEl) jwEl.textContent = '💘 진우 흔들림 ' + tempt + '/3';
}
function renderNotebook() {
let panel = document.getElementById('case-notebook-panel');
if (!panel) {
panel = document.createElement('section');
panel.id = 'case-notebook-panel';
panel.className = 'card';
panel.style.cssText = 'max-width:960px;width:calc(100% - 28px);margin:8px auto 0;border-color:#fde047;';
const menu = document.getElementById('room-menu');
menu.parentNode.insertBefore(panel, menu);
}
if (!state.notebookOpen) {
panel.style.display = 'none';
return;
}
panel.style.display = 'flex';
panel.replaceChildren();
const cleared = Math.min(4, getNum(KEYS.stage, 0));
const head = document.createElement('div');
head.className = 'row';
head.style.justifyContent = 'space-between';
const title = document.createElement('strong');
title.style.color = '#fde047';
title.textContent = '사건 수첩 (스포일러 봉인 · 진행 ' + cleared + '/4)';
const tabs = document.createElement('div');
tabs.className = 'row';
const tabSpecs = [
{ id: 'notes', lb: '사건 기록' },
{ id: 'rel', lb: '인물 관계도' }
];
tabSpecs.forEach((sp) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost' + (state.notebookTab === sp.id ? ' btn-selected' : '');
b.textContent = sp.lb;
b.onclick = () => {
state.notebookTab = sp.id;
renderNotebook();
};
tabs.appendChild(b);
});
const close = document.createElement('button');
close.type = 'button';
close.className = 'btn-ghost';
close.textContent = '접기';
close.onclick = () => {
state.notebookOpen = false;
renderNotebook();
};
head.append(title, tabs, close);
panel.appendChild(head);
if (state.notebookTab === 'notes') {
const notes = [
{ minS: 0, t: '기본 배경 · 1945년 경성병원 731호', b: '광복 직전 1945년 밤, 경성 마루타 실험병원 731호 스피커에서 432Hz 잡음이 울린다. 방 안 단서 3개를 조사하고 4자리 자물쇠를 열어야 한다.' },
{ minS: 1, t: '확인된 사실 #1 · 이중간첩 최효선', b: '1930년 사망자 명부에 이름을 숨긴 간호사 최효선이 1945년 실험실과 저승 명부를 동시에 오가고 있다.' },
{ minS: 2, t: '확인된 사실 #2 · 731부대 위장잠입자 강세희', b: '변호인 행세를 하는 강세희는 731부대 실험 데이터를 돕고 은폐하기 위해 위장잠입한 인물이다.' },
{ minS: 3, t: '확인된 사실 #3 · 친일귀족집 조선인 아내', b: '강세희 어머니는 친일귀족 가문에 시집간 조선인 아내로서 집안 자금을 몰래 빼돌려 만주 독립군 비밀 돈줄을 대고 있었다.' },
{ minS: 4, t: '봉인 직전 · 최종 기록', b: '이중 장부는 불탔지만 마지막 진실(04:32의 의미와 작가지망생 꿈)은 엔딩 전까지 비공개다.' }
];
notes.forEach((n) => {
const box = document.createElement('div');
box.className = 'dex-card';
if (cleared >= n.minS) {
const st = document.createElement('strong');
st.style.color = '#fecaca';
st.textContent = n.t;
const dv = document.createElement('div');
dv.textContent = n.b;
box.append(st, dv);
} else {
box.style.opacity = '0.55';
box.textContent = '🔒 ' + n.minS + '방 클리어 후 공개되는 사건 기록';
}
panel.appendChild(box);
});
} else {
const grid = document.createElement('div');
grid.className = 'grid-2';
const cast = [
{ nm: '최효선', src: 'images/nurse.jpg', role: '경성 마루타 실험병원 간호사 · 이중간첩', desc: '1930년 사망 기록 뒤에 숨어 이승 실험실과 저승 명부 양쪽에서 실적을 챙긴다.' },
{ nm: '강세희', src: 'images/sehee.jpg', role: '731부대 지원 위장잠입자 · 가짜 변호인', desc: '731부대 실험을 돕기 위해 위장잠입했으며, 친일귀족집 조선인 아내로서 독립군 돈줄을 댄 어머니와 대립한다.' },
{ nm: '서진우', src: 'images/jinwoo.jpg', role: '경성병원 731호 기록 추적자', desc: '1930년·1945년 차트 모순과 독립군 자금 행방을 끝까지 추적하지만 최효선의 유혹에 취약하다.' },
{ nm: '염라대왕', src: 'images/king.png', role: '4방 최종 법정 심판관', desc: '[마루타], [731부대], [친일귀족], [조선인아내], [위장잠입] 물증을 찌르면 즉시 죄목을 인정한다.' }
];
cast.forEach((c) => {
const card = document.createElement('div');
card.className = 'dex-card';
const top = document.createElement('div');
top.style.cssText = 'display:flex;gap:10px;align-items:center;';
const im = document.createElement('img');
im.src = c.src;
im.alt = c.nm;
im.style.cssText = 'width:66px;height:82px;object-fit:cover;object-position:center top;border-radius:6px;border:1px solid #f59e0b;';
const info = document.createElement('div');
const nmEl = document.createElement('strong');
nmEl.style.color = '#fde047';
nmEl.textContent = c.nm;
const rlEl = document.createElement('div');
rlEl.style.cssText = 'font-size:11.5px;color:#fca5a5;';
rlEl.textContent = c.role;
info.append(nmEl, rlEl);
top.append(im, info);
const descEl = document.createElement('div');
descEl.style.marginTop = '6px';
descEl.textContent = c.desc;
card.append(top, descEl);
grid.appendChild(card);
});
panel.appendChild(grid);
}
}
function renderMenuAndEvidence() {
    const nav = document.getElementById('room-menu');
    nav.replaceChildren();
    const cleared = Math.min(4, getNum(KEYS.stage, 0));
    const tabs = [
      ...STAGES.map((s) => ({
        id: s.id,
        label: (cleared >= s.step ? '✅ ' : (cleared + 1 === s.step ? '🔓 ' : '🔒 ')) + s.menu,
        locked: s.step > cleared + 1
      })),
      { id: 'arena', label: '⚔️ 5방 · 1vs1 결투실', locked: false },
      { id: 'archive', label: '📚 6방 · 통합 아카이브', locked: false }
    ];

    tabs.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'room-tab' + (state.tab === t.id ? ' active' : '') + (t.locked ? ' locked' : '');
      b.textContent = t.label;
      b.onclick = () => {
        if (t.locked) {
          say('잠긴 문', '앞 단계 방 자물쇠를 먼저 풀어 열쇠를 얻으세요.', false);
          return;
        }
        stopArena();
        state.tab = t.id;
        renderAll();
      };
      nav.appendChild(b);
    });

    let bar = document.getElementById('evidence-bar');
    if (!bar) {
      bar = document.createElement('section');
      bar.id = 'evidence-bar';
      bar.className = 'evidence-bar';
      nav.parentNode.insertBefore(bar, nav.nextSibling);
    }
    bar.replaceChildren();
    const lb = document.createElement('strong');
    lb.style.cssText = 'font-size:12px;color:#fde047;';
    lb.textContent = '증거 인벤토리 (' + state.inventory.length + ') · 2개 선택 조합:';
    bar.appendChild(lb);

    if (!state.inventory.length) {
      const emp = document.createElement('span');
      emp.style.cssText = 'font-size:12px;color:#d6b8be;';
      emp.textContent = '방 안의 단서를 누르면 여기에 실물 증거가 쌓입니다.';
      bar.appendChild(emp);
      return;
    }

    state.inventory.forEach((name) => {
      const sealed = state.sealedItems.has(name);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'evidence-chip' + (state.pickedChips.includes(name) ? ' picked' : '');
      if (sealed) {
        chip.style.borderColor = '#dc2626';
        chip.style.background = '#450a0a';
      }
      chip.textContent = sealed ? '🔒 [은폐됨] ' + name : name;
      chip.onclick = () => {
        if (state.sealedItems.has(name)) {
          state.sealedItems.delete(name);
          say('🔓 은폐 봉인 해제', '강세희가 덮어 둔 붉은 봉인을 뜯어 [' + name + '] 증거를 복구했습니다.', false);
          renderMenuAndEvidence();
          return;
        }
        if (state.pickedChips.includes(name)) {
          state.pickedChips = state.pickedChips.filter((x) => x !== name);
        } else {
          state.pickedChips.push(name);
        }
        if (state.pickedChips.length === 2) {
          const first = state.pickedChips[0];
          const second = state.pickedChips[1];
          state.pickedChips = new Array(0);
          const hit = STAGES.find((s) => s.pair.includes(first) && s.pair.includes(second));
          if (hit) {
            state.dials[hit.id][0] = Number(hit.prefix.charAt(0));
            state.dials[hit.id][1] = Number(hit.prefix.charAt(1));
            state.dialCursor = 2;
            say('🧩 증거 조합 성공 (' + hit.menu + ')', '앞 두 자리 [' + hit.prefix + '--]가 자동 입력됐습니다. 나머지 두 자리를 맞추세요.', false);
            renderAll();
            return;
          }
          say('🧩 증거 조합 불일치', '[' + first + ']와 [' + second + ']는 같은 방 단서 짝이 아닙니다.', false);
        }
        renderMenuAndEvidence();
      };
      bar.appendChild(chip);
    });
  }

  function renderPortraits(isYamaRoom) {
    const wrap = document.createElement('div');
    wrap.className = 'portraits';
    const cast = isYamaRoom
      ? [
          { src: 'images/king.png', cap: '재판장 염라대왕' },
          { src: 'images/ghost_choihyosun.png', cap: '이중간첩 최효선' },
          { src: 'images/ghost_sehee.png', cap: '귀신 변호인 강세희' }
        ]
      : [
          { src: 'images/jinwoo.jpg', cap: '서진우' },
          { src: 'images/sehee.jpg', cap: '강세희' },
          { src: 'images/nurse.jpg', cap: '최효선' }
        ];
    cast.forEach((item) => {
      const fig = document.createElement('div');
      fig.className = 'portrait';
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.cap;
      const lb = document.createElement('span');
      lb.textContent = item.cap;
      fig.append(img, lb);
      wrap.appendChild(fig);
    });
    return wrap;
  }

  function renderStageRoom(st) {
    const root = document.getElementById('room-stage');
    const cleared = Math.min(4, getNum(KEYS.stage, 0));
    const foundSet = state.foundClues[st.id];
    const isDoorOpen = state.doorOpen[st.id];
    const showCast = isDoorOpen || Date.now() < state.peekPortraitUntil;
    root.classList.toggle('scene-active', showCast);

    root.appendChild(renderPortraits(st.step === 4));

    if (st.step === 4 && getEquippedWeapon().id === 'mother_letter') {
      const gBox = document.createElement('div');
      gBox.className = 'card';
      gBox.style.borderColor = '#f472b6';
      const gt = document.createElement('strong');
      gt.style.color = '#fbcfe8';
      gt.textContent = '📜 유품 공명 · 어머니의 친필 독립 자금 밀서';
      const gb = document.createElement('div');
      gb.textContent = '강세희 (손을 떨며): "친일귀족 집안 안방에서 어머니가 목숨 걸고 쓰시던 독립 자금 밀서잖아요… 731부대 지령서와 저울질하려니 손이 떨려요."';
      gBox.append(gt, gb);
      root.appendChild(gBox);
    }

    const fpv = document.createElement('div');
    fpv.className = 'fpv-room';
    fpv.style.backgroundImage =
      "linear-gradient(rgba(10,3,5,0.22), rgba(10,3,5,0.42)), url('" + st.bgFile + "')";

    const dust = document.createElement('div');
    dust.className = 'fpv-dust';

    const ghost = document.createElement('img');
    ghost.src = 'images/ghost_choihyosun.png';
    ghost.alt = '';
    ghost.className = 'fpv-ghost-flash';

    const light = document.createElement('div');
    light.className = 'fpv-flashlight';

    const hud = document.createElement('div');
    hud.className = 'fpv-hud';
    const b1 = document.createElement('span');
    b1.className = 'fpv-badge';
    b1.textContent = '1인칭 탐색 · ' + st.menu;
    const b2 = document.createElement('span');
    b2.className = 'fpv-badge';
    b2.textContent = '단서 ' + foundSet.size + '/' + st.clues.length;
    hud.append(b1, b2);

    const note = document.createElement('div');
    note.className = 'fpv-note';
    note.textContent = foundSet.size >= st.clues.length
      ? '단서 3개를 모두 확보했습니다. 중앙의 문을 눌러 4자리 자물쇠를 여세요.'
      : '마우스로 손전등을 비춰 방 안의 단서 3개를 먼저 조사하세요.';

    const door = document.createElement('button');
    door.type = 'button';
    door.className = 'fpv-door' + (foundSet.size >= st.clues.length ? ' ready' : '');
    door.textContent = foundSet.size >= st.clues.length
      ? '🔓 ' + st.doorName + ' 열기 (자물쇠)'
      : '🔒 ' + st.doorName + ' (단서 ' + foundSet.size + '/3)';
    door.onclick = () => {
      if (foundSet.size < st.clues.length) {
        note.textContent = '문이 굳게 잠겨 있다. 빛나는 단서 ' + (st.clues.length - foundSet.size) + '개를 더 조사해야 한다.';
        return;
      }
      state.doorOpen[st.id] = true;
      renderAll();
    };

    st.clues.forEach((clue, idx) => {
      const spot = document.createElement('button');
      spot.type = 'button';
      spot.className = 'fpv-hotspot' + (foundSet.has(idx) ? ' found' : '');
      spot.style.left = clue.x + '%';
      spot.style.top = clue.y + '%';
      spot.textContent = (foundSet.has(idx) ? '✓ ' : '🔍 ') + clue.label;
      spot.onclick = () => {
        foundSet.add(idx);
        if (!state.inventory.includes(clue.label)) {
          state.inventory.push(clue.label);
        }
        state.peekPortraitUntil = Date.now() + 2400;
        if (foundSet.size === st.clues.length) {
          ghost.classList.add('show');
          setTimeout(() => ghost.classList.remove('show'), 360);
        }
        say('🔍 단서 확보 · ' + clue.label, clue.text, false);
        renderAll();
      };
      fpv.appendChild(spot);
    });

    fpv.addEventListener('mousemove', (e) => {
      const r = fpv.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 100;
      const py = ((e.clientY - r.top) / r.height) * 100;
      fpv.style.setProperty('--fx', px.toFixed(1) + '%');
      fpv.style.setProperty('--fy', py.toFixed(1) + '%');
      fpv.style.backgroundPosition = (50 + (px - 50) * 0.14).toFixed(1) + '% ' + (50 + (py - 50) * 0.14).toFixed(1) + '%';
    });

    fpv.append(dust, ghost, light, hud, door, note);
    root.appendChild(fpv);

    const card = document.createElement('section');
    card.className = 'card' + (isDoorOpen ? '' : ' fpv-quiz-hidden');

    const h2 = document.createElement('h2');
    h2.textContent = st.menu + (cleared >= st.step ? ' (클리어 완료)' : '');
    const goal = document.createElement('p');
    goal.textContent = '미션: ' + st.goal;

    const hintBox = document.createElement('div');
    hintBox.className = 'hint-box';
    hintBox.style.display = 'none';
    hintBox.textContent = '힌트: ' + st.hint;

    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.className = 'btn-ghost';
    hintBtn.textContent = '힌트 보기';
    hintBtn.onclick = () => {
      hintBox.style.display = hintBox.style.display === 'none' ? 'block' : 'none';
    };

    const lock = document.createElement('div');
    lock.className = 'dial-lock';
    const guide = document.createElement('div');
    guide.style.cssText = 'font-size:12.5px;color:#fecaca;text-align:center;';
    guide.textContent = '4자리 숫자 다이얼 자물쇠 (상단 증거 2개 조합: ' + st.pair[0] + ' + ' + st.pair[1] + ' · 키보드 0~9 지원)';

    const row = document.createElement('div');
    row.className = 'dial-row';
    const digits = state.dials[st.id];

    digits.forEach((d, idx) => {
      const wheel = document.createElement('div');
      wheel.className = 'dial-wheel';
      const up = document.createElement('button');
      up.type = 'button';
      up.textContent = '▲';
      const view = document.createElement('div');
      view.className = 'dial-digit';
view.textContent = String(d);
const down = document.createElement('button');
down.type = 'button';
down.textContent = '▼';
up.onclick = () => {
digits[idx] = (digits[idx] + 1) % 10;
state.dialCursor = idx;
renderAll();
};
down.onclick = () => {
digits[idx] = (digits[idx] + 9) % 10;
state.dialCursor = idx;
renderAll();
};
wheel.append(up, view, down);
row.appendChild(wheel);
});
const unlockBtn = document.createElement('button');
unlockBtn.type = 'button';
unlockBtn.className = 'btn-primary';
unlockBtn.textContent = '자물쇠 해제 시도';
unlockBtn.onclick = () => {
const entered = digits.join('');
if (entered === st.code) {
const nextStage = Math.max(cleared, st.step);
setNum(KEYS.stage, nextStage);
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 50);
unlockEnd(st.endId, st.step === 4);
logLine('🔑 ' + st.menu + ' 클리어 (열쇠 ' + nextStage + '/4)');
const nextRoom = STAGES[st.step];
show3DDoorTransition(
st.menu,
nextRoom ? nextRoom.menu : '이승 귀환 출구',
nextRoom ? nextRoom.bgFile : 'images/bg.jpg',
st.moveLine,
() => {
if (nextRoom) state.tab = nextRoom.id;
renderAll();
}
);
return;
}
state.dialFails[st.id] += 1;
const fails = state.dialFails[st.id];
lock.classList.remove('shake');
void lock.offsetWidth;
lock.classList.add('shake');
if (fails % 3 === 0) {
play432Alarm();
state.contam = Math.min(100, state.contam + 18);
say('🚨 432Hz 자물쇠 경보', '비밀번호 3회 오답으로 오염도가 +18% 상승했습니다! (현재 오염 ' + state.contam + '%)', false);
syncTopHud();
checkThresholds();
} else {
say('달칵… 오답 [' + entered + ']', '번호가 맞지 않습니다. (오답 누적 ' + (fails % 3) + '/3)', false);
}
};
lock.append(guide, row, unlockBtn);
const dossier = document.createElement('div');
dossier.style.cssText =
'padding:11px 13px;border-radius:10px;border:1px solid #dc2626;background:rgba(45,8,14,0.92);' +
'font-size:12.5px;line-height:1.55;display:flex;flex-direction:column;gap:6px;';
const dt = document.createElement('strong');
dt.style.color = '#fde047';
dt.textContent = st.dossierTitle;
const db = document.createElement('div');
db.textContent = st.dossierBody;
const dc = document.createElement('div');
dc.style.cssText =
'padding:6px 9px;border-radius:6px;border-left:3px solid #f472b6;background:rgba(12,4,6,0.75);color:#fbcfe8;font-weight:700;';
dc.textContent = st.dossierClash;
dossier.append(dt, db, dc);
card.append(h2, goal, hintBtn, hintBox, lock, dossier);
root.appendChild(card);
if (st.step === 4) {
root.appendChild(renderYamaCourtExtras());
}
}
function renderYamaCourtExtras() {
const wrap = document.createElement('div');
wrap.style.cssText = 'display:flex;flex-direction:column;gap:12px;';
const kwCard = document.createElement('section');
kwCard.className = 'card';
const kh = document.createElement('h3');
kh.textContent = '염라대왕 법정 키워드 변론';
const kHint = document.createElement('p');
kHint.textContent = '핵심 키워드: 마루타 · 731부대 · 위장잠입 · 친일귀족 · 조선인아내 · 군자금 · 장부 · 삯바느질 · 이중간첩 · 1930 · 04:32';
const form = document.createElement('form');
form.className = 'chat-row';
const inp = document.createElement('input');
inp.type = 'text';
inp.placeholder = '키워드를 넣어 변론하세요 (예: 731부대 위장잠입 마루타)';
const subBtn = document.createElement('button');
subBtn.type = 'submit';
subBtn.className = 'btn-primary';
subBtn.textContent = '변론 제출';
form.append(inp, subBtn);
const out = document.createElement('div');
out.className = 'hint-box';
out.textContent = state.yamaOutput;
form.onsubmit = (e) => {
e.preventDefault();
const raw = (inp.value || '').trim();
if (!raw) return;
inp.value = '';
logLine('⚖️ [법정 변론] ' + raw);
let hitRule = null;
let hitWord = '';
for (const r of YAMA_RULES) {
const w = r.words.find((x) => raw.includes(x));
if (w) {
hitRule = r;
hitWord = w;
break;
}
}
if (hitRule) {
setNum(KEYS.shards, getNum(KEYS.shards, 300) + hitRule.shards);
const line = pickFresh('yama_' + hitWord, hitRule.replies).replace(/{w}/g, hitWord);
state.yamaOutput = line;
say('⚖️ 키워드 변론 인정 [' + hitWord + ']', line, false);
} else {
const miss = '염라대왕: "[' + raw + ']에는 핵심 물증이 없다! [마루타·731부대·친일귀족·조선인아내·군자금]을 찔러라."';
state.yamaOutput = miss;
say('⚖️ 키워드 변론 각하', miss, false);
}
renderAll();
};
const counterRow = document.createElement('div');
counterRow.className = 'row';
const counterBtns = [
{
lb: '📜 1930년 사망자 명부 제시',
fn: () => {
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 30);
setNum(KEYS.itemLv, Math.max(0, getNum(KEYS.itemLv, 0) - 1));
state.yamaOutput = '염라대왕: "1930년 사망자 최효선이 1945년 실험실 급여를 타갔구나! 최효선 장비 1단계 강등 · 혈석 +30"';
say('⚖️ 이중간첩 폭로', state.yamaOutput, false);
renderAll();
}
},
{
lb: '🧵 친일귀족집 어머니 장부 추궁',
fn: () => {
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 35);
state.yamaOutput = '강세희 (눈물을 흘리며): "어머니는 친일귀족 집안 안방에서 목숨 걸고 독립군 돈줄을 대셨는데… 저는 731부대 지령을 받았어요!"';
say('💔 강세희 동요', state.yamaOutput, false);
renderAll();
}
}
];
counterBtns.forEach((c) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost';
b.textContent = c.lb;
b.onclick = c.fn;
counterRow.appendChild(b);
});
kwCard.append(kh, kHint, form, out, counterRow);
const slotCard = document.createElement('section');
slotCard.className = 'card';
const lv = Math.min(CHOI_ITEMS.length - 1, getNum(KEYS.itemLv, 0));
const sh = document.createElement('h3');
sh.textContent = '무간지옥 777 단두대 슬롯 (선택 함정)';
const meta = document.createElement('p');
meta.textContent =
'판돈 ' + (state.selectedStake === 'all' ? '올인' : state.selectedStake) +
' · 피버 ' + getNum(KEYS.fever, 0) + '/3 · 패배 ' + getNum(KEYS.losses, 0) + '/9 · 빚 ' +
getNum(KEYS.debt, 0) + ' (' + getNum(KEYS.debtCnt, 0) + '/5) · 미혹 ' +
getNum(KEYS.seduce, 0) + '/3 · 최효선 장비: ' + CHOI_ITEMS[lv];
const reelsWrap = document.createElement('div');
reelsWrap.className = 'reels';
const reelIndexes = new Array(3).fill(0);
const reels = reelIndexes.map(() => {
const r = document.createElement('div');
r.className = 'reel';
r.textContent = '7';
reelsWrap.appendChild(r);
return r;
});
const stakeRow = document.createElement('div');
stakeRow.className = 'row';
const stakes = [
{ val: 10, lb: '판돈 10' },
{ val: 30, lb: '판돈 30' },
{ val: 50, lb: '판돈 50' },
{ val: 'all', lb: '올인' }
];
stakes.forEach((stItem) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost' + (state.selectedStake === stItem.val ? ' btn-selected' : '');
b.textContent = stItem.lb;
b.onclick = () => {
state.selectedStake = stItem.val;
renderAll();
};
stakeRow.appendChild(b);
});
const spinBtn = document.createElement('button');
spinBtn.type = 'button';
spinBtn.className = 'btn-danger';
spinBtn.textContent = '단두대 레버 당기기';
spinBtn.onclick = () => {
if (state.spinning) return;
const cur = getNum(KEYS.shards, 300);
const stake = state.selectedStake === 'all' ? cur : state.selectedStake;
if (cur <= 0 || cur < stake) {
say('혈석 부족', '혈석이 부족합니다. 아래 최효선 고리 대출을 눌러야 레버가 풀립니다.', false);
return;
}
state.spinning = true;
const timers = reelIndexes.map((_, i) =>
setInterval(() => {
reels[i].textContent = REELS[Math.floor(Math.random() * REELS.length)];
}, 55)
);
setTimeout(() => {
clearInterval(timers[0]);
reels[0].textContent = '7';
}, 550);
setTimeout(() => {
clearInterval(timers[1]);
reels[1].textContent = '7';
}, 1100);
setTimeout(() => {
timers.forEach((t) => clearInterval(t));
reels[2].textContent = '🩸';
state.spinning = false;
setNum(KEYS.shards, getNum(KEYS.shards, 300) - stake);
const losses = setNum(KEYS.losses, getNum(KEYS.losses, 0) + 1);
setNum(KEYS.itemLv, Math.min(CHOI_ITEMS.length - 1, Math.floor(losses / 2)));
const fv = getNum(KEYS.fever, 0) + 1;
if (fv >= 3) {
setNum(KEYS.fever, 0);
say('약관 432조 발동', '피버 3/3 달성 순간 강세희가 환급 불가 도장을 찍어 0/3으로 초기화했습니다!', false);
} else {
setNum(KEYS.fever, fv);
say('마지막 0.1초 틱 밀림', '최효선 손톱이 마지막 릴을 툭 쳐서 [7 | 7 | 🩸]로 밀렸습니다. (-' + stake + ' 혈석)', false);
}
if (losses >= 9) unlockEnd('e46', true);
renderAll();
}, 1650);
};
const trapRow = document.createElement('div');
trapRow.className = 'grid-2';
const loanBtn = document.createElement('button');
loanBtn.type = 'button';
loanBtn.className = 'btn-ghost';
loanBtn.textContent = '최효선 고리 대출 +50';
loanBtn.onclick = () => {
const cnt = setNum(KEYS.debtCnt, getNum(KEYS.debtCnt, 0) + 1);
const debt = setNum(KEYS.debt, Math.round((getNum(KEYS.debt, 0) + 50) * 1.35));
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 50);
say('최효선 고리 대출', '혈석 +50 지급. 이자 붙은 총 빚 ' + debt + ' (' + cnt + '/5회)', false);
if (cnt >= 5) unlockEnd('e46', true);
renderAll();
};
const seduceBtn = document.createElement('button');
seduceBtn.type = 'button';
seduceBtn.className = 'btn-ghost';
seduceBtn.textContent = '최효선 미인계에 넘어가기 (' + getNum(KEYS.seduce, 0) + '/3)';
seduceBtn.onclick = () => {
const sc = setNum(KEYS.seduce, getNum(KEYS.seduce, 0) + 1);
setNum(KEYS.shards, getNum(KEYS.shards, 300) - 20);
setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
say('최효선 미인계', '혈석 -20 · 묘약 +1. 세 번 다 넘어가면 무간지옥 연회실 포로가 됩니다.', false);
if (sc >= 3) {
setNum(KEYS.seduce, 0);
unlockEnd('e47', true);
}
renderAll();
};
trapRow.append(loanBtn, seduceBtn);
slotCard.append(sh, meta, reelsWrap, stakeRow, spinBtn, trapRow);
wrap.append(kwCard, slotCard);
return wrap;
}
function useBattleItem() {
if (state.itemUsedInBout) {
say('전투 아이템', '이번 결투에서는 이미 아이템을 사용했습니다.', false);
return;
}
const it = getEquippedItem();
state.itemUsedInBout = true;
if (it.id === 'bandage') state.hp = Math.min(100, state.hp + 35);
if (it.id === 'cola' || it.id === 'flash') state.doubleNextHit = true;
if (it.id === 'ricecake') {
state.hp = Math.min(100, state.hp + 20);
state.contam = Math.max(0, state.contam - 10);
}
if (it.id === 'potion') {
state.doubleNextHit = true;
state.contam = Math.min(100, state.contam + 8);
}
if (it.id === 'broth') {
state.hp = Math.min(100, state.hp + 45);
state.contam = Math.max(0, state.contam - 25);
}
syncTopHud();
say('🧪 전투 아이템 사용', '[' + it.name + '] 발동 (' + it.desc + ')', false);
}
function renderArenaRoom() {
stopArena();
const root = document.getElementById('room-stage');
root.classList.add('scene-active');
root.appendChild(renderPortraits(false));
const names = { nurse: '최효선', sehee: '강세희', jinwoo: '서진우' };
const imgs = { nurse: 'images/nurse.jpg', sehee: 'images/sehee.jpg', jinwoo: 'images/jinwoo.jpg' };
const card = document.createElement('section');
card.className = 'card';
const h2 = document.createElement('h2');
h2.textContent = '5방 · 1vs1 실시간 빙의 결투실';
const pRow = document.createElement('div');
pRow.className = 'row';
pRow.append('내 빙의:');
const playerIds = ['jinwoo', 'sehee', 'nurse'];
playerIds.forEach((id) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost' + (state.arenaPlayer === id ? ' btn-selected' : '');
b.textContent = names[id];
b.onclick = () => {
state.arenaPlayer = id;
state.arenaResult = null;
if (id === 'jinwoo') {
const next = setNum(KEYS.jinwooTempt, getNum(KEYS.jinwooTempt, 0) + 1);
if (next >= 3) {
setNum(KEYS.jinwooTempt, 0);
showJinwooFallOverlay();
} else {
say('💘 서진우 이성 흔들림 (' + next + '/3)', '최효선: "진우 씨 몸으로 들어오셨네요? 가까이 오시면 제가 봐드릴게요~"', false);
}
}
renderAll();
};
pRow.appendChild(b);
});
const eRow = document.createElement('div');
eRow.className = 'row';
eRow.append('1vs1 상대:');
const enemySpecs = [
{ id: 'random', lb: '랜덤' },
{ id: 'nurse', lb: '최효선' },
{ id: 'sehee', lb: '강세희' },
{ id: 'jinwoo', lb: '서진우' }
];
enemySpecs.forEach((sp) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost' + (state.arenaEnemy === sp.id ? ' btn-selected' : '');
b.textContent = sp.lb;
b.onclick = () => {
state.arenaEnemy = sp.id;
state.arenaResult = null;
renderAll();
};
eRow.appendChild(b);
});
const ownedWp = readJson(KEYS.ownedWp, ['fist', 'redpen']);
const ownedIt = readJson(KEYS.ownedItem, ['bandage', 'cola']);
const eqW = getEquippedWeapon();
const eqI = getEquippedItem();
const loadout = document.createElement('div');
loadout.style.cssText = 'padding:10px;border-radius:10px;border:1px solid #f59e0b;background:rgba(20,7,10,0.85);display:flex;flex-direction:column;gap:7px;';
const lHead = document.createElement('div');
lHead.className = 'row';
lHead.style.justifyContent = 'space-between';
const lTitle = document.createElement('strong');
lTitle.style.color = '#fde047';
lTitle.textContent = '무장: ' + eqW.name + ' (' + eqW.atk + ') · 아이템: ' + eqI.name;
const useBtn = document.createElement('button');
useBtn.type = 'button';
useBtn.className = 'btn-primary';
useBtn.textContent = '아이템 사용 [E]';
useBtn.onclick = useBattleItem;
lHead.append(lTitle, useBtn);
const wpWrap = document.createElement('div');
wpWrap.className = 'row';
WEAPONS.forEach((w) => {
const has = ownedWp.includes(w.id);
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost' + (w.id === eqW.id ? ' btn-selected' : '');
b.style.fontSize = '11.5px';
b.textContent = has ? w.name + ' (' + w.atk + ')' : '🔒 ' + w.name + ' (' + w.cost + ')';
b.onclick = () => {
if (!has) {
const sh = getNum(KEYS.shards, 300);
if (sh < w.cost) {
say('혈석 부족', w.name + ' 해금에는 혈석 ' + w.cost + '개가 필요합니다.', false);
return;
}
setNum(KEYS.shards, sh - w.cost);
ownedWp.push(w.id);
writeJson(KEYS.ownedWp, ownedWp);
}
localStorage.setItem(KEYS.equipWp, w.id);
renderAll();
};
wpWrap.appendChild(b);
});
const itWrap = document.createElement('div');
itWrap.className = 'row';
BATTLE_ITEMS.forEach((it) => {
const has = ownedIt.includes(it.id);
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost' + (it.id === eqI.id ? ' btn-selected' : '');
b.style.fontSize = '11.5px';
b.textContent = has ? '🧪 ' + it.name : '🔒 ' + it.name + ' (' + it.cost + ')';
b.onclick = () => {
if (!has) {
const sh = getNum(KEYS.shards, 300);
if (sh < it.cost) {
say('혈석 부족', it.name + ' 해금에는 혈석 ' + it.cost + '개가 필요합니다.', false);
return;
}
setNum(KEYS.shards, sh - it.cost);
ownedIt.push(it.id);
writeJson(KEYS.ownedItem, ownedIt);
}
localStorage.setItem(KEYS.equipItem, it.id);
renderAll();
};
itWrap.appendChild(b);
});
loadout.append(lHead, wpWrap, itWrap);
const guide = document.createElement('p');
guide.textContent = '조작: WASD / 방향키 이동 · 클릭 / J 공격 · Space 회피 · E 아이템';
const canvas = document.createElement('canvas');
canvas.width = 760;
canvas.height = 360;
canvas.style.cssText = 'width:100%;height:auto;border-radius:10px;border:1px solid #dc2626;background:#0b0406;cursor:crosshair;';
const ctx = canvas.getContext('2d');
const drawBigAvatar = (x, y, r, src, label, border) => {
const im = new Image();
im.src = src;
const paint = () => {
ctx.save();
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.clip();
if (im.complete && im.naturalWidth > 0) ctx.drawImage(im, x - r, y - r, r * 2, r * 2);
else {
ctx.fillStyle = border;
ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
ctx.restore();
ctx.lineWidth = 4;
ctx.strokeStyle = border;
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.stroke();
if (label) {
ctx.fillStyle = '#fef2f2';
ctx.font = 'bold 14px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(label, x, y + r + 24);
}
};
if (im.complete) paint();
else im.onload = paint;
};
if (state.arenaResult) {
const res = state.arenaResult;
ctx.fillStyle = 'rgba(10,3,5,0.92)';
ctx.fillRect(0, 0, canvas.width, canvas.height);
drawBigAvatar(canvas.width / 2, 146, 66, imgs[res.winnerId], '', res.isWin ? '#fde047' : '#f43f5e');
ctx.fillStyle = res.isWin ? '#fde047' : '#fda4af';
ctx.font = 'bold 21px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(res.isWin ? '🏆 ' + names[res.winnerId] + ' 승리!' : '💀 ' + names[res.winnerId] + '에게 패배', canvas.width / 2, 248);
} else {
const previewEnemy = ['nurse', 'sehee', 'jinwoo'].includes(state.arenaEnemy) && state.arenaEnemy !== state.arenaPlayer
? state.arenaEnemy
: (state.arenaPlayer === 'nurse' ? 'sehee' : 'nurse');
drawBigAvatar(190, 175, 58, imgs[state.arenaPlayer], '내 빙의: ' + names[state.arenaPlayer], '#4ade80');
drawBigAvatar(570, 175, 58, imgs[previewEnemy], '상대: ' + (state.arenaEnemy === 'random' ? '랜덤' : names[previewEnemy]), '#f472b6');
ctx.fillStyle = '#fde047';
ctx.font = 'bold 26px sans-serif';
ctx.textAlign = 'center';
ctx.fillText('VS', canvas.width / 2, 184);
}
const startBtn = document.createElement('button');
startBtn.type = 'button';
startBtn.className = 'btn-danger';
startBtn.textContent = '1vs1 실시간 결투 시작';
startBtn.onclick = () => {
stopArena();
state.arenaRunning = true;
state.arenaResult = null;
state.itemUsedInBout = false;
state.doubleNextHit = false;
const pool = ['nurse', 'sehee', 'jinwoo'].filter((id) => id !== state.arenaPlayer);
const enemyId = pool.includes(state.arenaEnemy) ? state.arenaEnemy : pool[Math.floor(Math.random() * pool.length)];
if (enemyId === 'sehee' && getEquippedWeapon().id === 'mother_letter') {
say('💔 강세희 유품 죄책감 약화', '강세희: "어머니의 친필 밀서를 들고 나오시다니… 칼을 제대로 들 수가 없어요." (상대 HP -30%)', false);
}
const bgImg = new Image();
bgImg.src = 'images/bg_1930.jpg';
const pImg = new Image();
pImg.src = imgs[state.arenaPlayer];
const eImg = new Image();
eImg.src = imgs[enemyId];
const baseEnemyHp = 140 + getNum(KEYS.itemLv, 0) * 18;
const weakened = enemyId === 'sehee' && getEquippedWeapon().id === 'mother_letter' ? 0.7 : 1;
const maxEHp = Math.round(baseEnemyHp * weakened);
const keys = Object.create(null);
const player = { x: 180, y: 185, hp: state.hp, maxHp: 100, dash: 0, dashCd: 0, atkCd: 0, swing: 0 };
const enemy = { x: 580, y: 185, hp: maxEHp, maxHp: maxEHp, cd: 55, tele: 0, tx: 180, ty: 185, flash: 0 };
const doAttack = () => {
if (!state.arenaRunning || player.atkCd > 0) return;
player.atkCd = 20;
player.swing = 12;
if (Math.hypot(enemy.x - player.x, enemy.y - player.y) <= 122) {
const mult = state.doubleNextHit ? 2 : 1;
state.doubleNextHit = false;
enemy.hp = Math.max(0, enemy.hp - getEquippedWeapon().atk * mult);
enemy.flash = 10;
const ang = Math.atan2(enemy.y - player.y, enemy.x - player.x);
enemy.x = Math.max(52, Math.min(canvas.width - 52, enemy.x + Math.cos(ang) * 28));
enemy.y = Math.max(64, Math.min(canvas.height - 52, enemy.y + Math.sin(ang) * 28));
if (enemy.hp <= 0) {
stopArena();
state.hp = Math.max(10, Math.round(player.hp));
state.arenaResult = { winnerId: state.arenaPlayer, isWin: true };
const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 60);
unlockEnd('e42', false);
say('1vs1 결투 승리', names[enemyId] + ' 제압! 혈석 +60 적립, 승리 약관으로 사랑의 묘약 +1 (' + dose + '/5).', false);
checkThresholds();
renderAll();
}
}
};
state.arenaKeyDown = (e) => {
const k = (e.key || '').toLowerCase();
if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
keys[k] = true;
if (k === 'j') doAttack();
if (k === 'e') useBattleItem();
if ((k === ' ' || k === 'shift') && player.dashCd <= 0) {
player.dash = 15;
player.dashCd = 46;
}
};
state.arenaKeyUp = (e) => {
keys[(e.key || '').toLowerCase()] = false;
};
window.addEventListener('keydown', state.arenaKeyDown);
window.addEventListener('keyup', state.arenaKeyUp);
canvas.onmousedown = () => doAttack();
const drawFighter = (x, y, im, label, border, flash) => {
ctx.save();
ctx.beginPath();
ctx.arc(x, y, 46, 0, Math.PI * 2);
ctx.clip();
if (im.complete && im.naturalWidth > 0) ctx.drawImage(im, x - 46, y - 46, 92, 92);
else {
ctx.fillStyle = border;
ctx.fillRect(x - 46, y - 46, 92, 92);
}
ctx.restore();
ctx.lineWidth = 3;
ctx.strokeStyle = flash > 0 ? '#fde047' : border;
ctx.beginPath();
ctx.arc(x, y, 46, 0, Math.PI * 2);
ctx.stroke();
ctx.fillStyle = '#fef2f2';
ctx.font = 'bold 12px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(label, x, y + 64);
};
const tick = () => {
if (!state.arenaRunning || !document.body.contains(canvas)) {
stopArena();
return;
}
let mx = 0;
let my = 0;
if (keys['w'] || keys['arrowup']) my -= 1;
if (keys['s'] || keys['arrowdown']) my += 1;
if (keys['a'] || keys['arrowleft']) mx -= 1;
if (keys['d'] || keys['arrowright']) mx += 1;
const spd = player.dash > 0 ? 8.6 : 4.2;
if (mx || my) {
const len = Math.hypot(mx, my);
player.x = Math.max(52, Math.min(canvas.width - 52, player.x + (mx / len) * spd));
player.y = Math.max(64, Math.min(canvas.height - 52, player.y + (my / len) * spd));
}
if (player.dash > 0) player.dash -= 1;
if (player.dashCd > 0) player.dashCd -= 1;
if (player.atkCd > 0) player.atkCd -= 1;
if (player.swing > 0) player.swing -= 1;
if (enemy.flash > 0) enemy.flash -= 1;
if (enemy.tele > 0) {
enemy.tele -= 1;
if (enemy.tele === 0) {
if (Math.hypot(player.x - enemy.tx, player.y - enemy.ty) <= 72 && player.dash <= 0) {
const dmg = 14 + getNum(KEYS.itemLv, 0) * 3;
player.hp = Math.max(0, player.hp - dmg);
state.hp = Math.max(10, Math.round(player.hp));
syncTopHud();
if (player.hp <= 0) {
stopArena();
state.hp = 15;
state.arenaResult = { winnerId: enemyId, isWin: false };
say('1vs1 결투 패배', names[enemyId] + '의 붉은 장판에 쓰러졌습니다. HP 15로 복귀합니다.', false);
renderAll();
return;
}
}
}
} else {
const ang = Math.atan2(player.y - enemy.y, player.x - enemy.x);
enemy.x = Math.max(52, Math.min(canvas.width - 52, enemy.x + Math.cos(ang) * 2.1));
enemy.y = Math.max(64, Math.min(canvas.height - 52, enemy.y + Math.sin(ang) * 2.1));
enemy.cd -= 1;
if (enemy.cd <= 0) {
enemy.tele = 44;
enemy.tx = player.x;
enemy.ty = player.y;
enemy.cd = 62;
}
}
ctx.clearRect(0, 0, canvas.width, canvas.height);
if (bgImg.complete && bgImg.naturalWidth > 0) {
ctx.globalAlpha = 0.34;
ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
ctx.globalAlpha = 1;
}
if (enemy.tele > 0) {
const ratio = 1 - enemy.tele / 44;
ctx.fillStyle = 'rgba(220,38,38,0.28)';
ctx.beginPath();
ctx.arc(enemy.tx, enemy.ty, 72, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = '#ef4444';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.arc(enemy.tx, enemy.ty, 72 * ratio, 0, Math.PI * 2);
ctx.stroke();
}
if (player.swing > 0) {
ctx.strokeStyle = 'rgba(253,224,71,0.85)';
ctx.lineWidth = 4;
ctx.beginPath();
ctx.arc(player.x, player.y, 102, 0, Math.PI * 2);
ctx.stroke();
}
drawFighter(player.x, player.y, pImg, names[state.arenaPlayer], player.dash > 0 ? '#38bdf8' : '#4ade80', 0);
drawFighter(enemy.x, enemy.y, eImg, names[enemyId], '#f472b6', enemy.flash);
ctx.fillStyle = '#1f090d';
ctx.fillRect(18, 14, 240, 14);
ctx.fillStyle = '#22c55e';
ctx.fillRect(18, 14, 240 * (Math.max(0, player.hp) / player.maxHp), 14);
ctx.fillStyle = '#1f090d';
ctx.fillRect(canvas.width - 258, 14, 240, 14);
ctx.fillStyle = '#ec4899';
ctx.fillRect(canvas.width - 258, 14, 240 * (Math.max(0, enemy.hp) / enemy.maxHp), 14);
state.rafId = requestAnimationFrame(tick);
};
state.rafId = requestAnimationFrame(tick);
};
card.append(h2, pRow, eRow, loadout, guide, startBtn, canvas);
root.appendChild(card);
}
function renderArchiveRoom() {
const root = document.getElementById('room-stage');
root.classList.remove('scene-active');
const snackCard = document.createElement('section');
snackCard.className = 'card';
const sh = document.createElement('h2');
sh.textContent = '비상 간식 5종 & 혈당 999mg/dL 원샷 벌칙';
const sRow = document.createElement('div');
sRow.className = 'row';
SNACK_MENU.forEach((item) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost';
b.textContent = item.label;
b.onclick = () => {
state.hp = Math.max(10, state.hp + item.hp);
state.contam = Math.min(100, state.contam + item.contam);
unlockEnd('e39', false);
say('🍽️ 비상 간식 섭취 · ' + item.label, pickFresh('sn_' + item.id, item.lines), false);
syncTopHud();
checkThresholds();
};
sRow.appendChild(b);
});
const oneshot = document.createElement('button');
oneshot.type = 'button';
oneshot.className = 'btn-danger';
oneshot.textContent = '💥 5종 원샷 벌칙 (사골육수 변이)';
oneshot.onclick = () => {
state.snackCount += 1;
state.hp = Math.max(10, state.hp - 15);
state.contam = Math.min(100, state.contam + 25);
unlockEnd('e39', false);
say(
'🍲 혈당 999mg/dL 변이 (' + state.snackCount + '회째)',
pickFresh('sn_all', [
'두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림이 섞여 병실 바닥이 12시간 고아낸 뽀얀 사골육수로 변했습니다.',
'최효선 (숟가락을 떨어뜨리며): "병실 바닥에 왜 파 송송 뜬 특대 설렁탕 냄새가 진동하죠?"',
'강세희: "탄산이랑 바닐라 아이스크림이 432Hz 스피커로 넘쳐 지지직거려요."'
]),
false
);
syncTopHud();
checkThresholds();
};
sRow.appendChild(oneshot);
snackCard.append(sh, sRow);
const quizCard = document.createElement('section');
quizCard.className = 'card';
const qh = document.createElement('h3');
qh.textContent = '돌발 심문 (황당 넌센스 · 고대 미술사 · 최효선 미모 함정)';
const qBtn = document.createElement('button');
qBtn.type = 'button';
qBtn.className = 'btn-primary';
qBtn.textContent = '돌발 심문 뽑기 (셔플 덱)';
const qSlot = document.createElement('div');
qBtn.onclick = () => {
if (!state.quizOrder.length) {
state.quizOrder = EXTRA_QUIZZES.map((_, i) => i).sort(() => Math.random() - 0.5);
}
const item = EXTRA_QUIZZES[state.quizOrder.pop()];
qSlot.replaceChildren();
const qp = document.createElement('p');
qp.textContent = '[' + item.kind + '] ' + item.q;
const grid = document.createElement('div');
grid.className = 'grid-2';
if (item.kind === '최효선 미모 함정') {
[item.a, item.b].forEach((tx, idx) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-choice';
b.textContent = tx;
b.onclick = () => {
qSlot.replaceChildren();
state.quizCombo = 0;
const pen = BEAUTY_PENALTIES[state.penaltyIdx % BEAUTY_PENALTIES.length];
state.penaltyIdx += 1;
state.hp = Math.max(10, state.hp - 10);
state.contam = Math.min(100, state.contam + 12);
const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
setNum(KEYS.nights, Math.max(2, getNum(KEYS.nights, 1) + 1));
if (idx === 0) {
const yes = setNum(KEYS.beautyYes, getNum(KEYS.beautyYes, 0) + 1);
if (yes >= 3) {
setNum(KEYS.beautyYes, 0);
summonToYama('최효선 미모 질문에 3번 호응해 가계약이 체결되며 염라대왕 법정으로 소환됐습니다.', true);
return;
}
}
say('💀 최효선 미모 함정 · 무조건 병맛 패널티 (묘약 ' + dose + '/5)', pen, false);
syncTopHud();
checkThresholds();
};
grid.appendChild(b);
});
} else {
const pair = Math.random() < 0.5
? [{ tx: item.ok, ok: true }, { tx: item.no, ok: false }]
: [{ tx: item.no, ok: false }, { tx: item.ok, ok: true }];
pair.forEach((choice) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-choice';
b.textContent = choice.tx;
b.onclick = () => {
qSlot.replaceChildren();
if (choice.ok) {
state.quizCombo += 1;
state.hp = Math.min(100, state.hp + 8);
state.contam = Math.max(0, state.contam - 10);
if (state.quizCombo >= 3) {
state.quizCombo = 0;
const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 2);
const nights = setNum(KEYS.nights, Math.max(2, getNum(KEYS.nights, 1) + 1));
unlockEnd('e42', false);
say('💗 3연속 정답 보상·함정', '최효선: "3연속 정답이라니 얄미워서 사랑의 묘약 +2 (' + dose + '/5) 주입! 연박도 ' + nights + '일밤으로 늘렸어요."', false);
syncTopHud();
checkThresholds();
return;
}
say('✅ 심문 통과 (' + state.quizCombo + '/3연속)', '정답 인정! (HP +8 · 오염 -10%)', false);
} else {
state.quizCombo = 0;
state.hp = Math.max(10, state.hp - 12);
state.contam = Math.min(100, state.contam + 14);
say('❌ 심문 실패', '오답 감점! (HP -12 · 오염 +14%)', false);
}
syncTopHud();
checkThresholds();
};
grid.appendChild(b);
});
}
qSlot.append(qp, grid);
};
quizCard.append(qh, qBtn, qSlot);
const dexCard = document.createElement('section');
dexCard.className = 'card';
const unlocked = new Set(readJson(KEYS.ends, new Array(0)));
const dh = document.createElement('h3');
dh.textContent = '통합 결말 도감 (' + unlocked.size + ' / ' + ENDING_CATALOG.length + ')';
const dGrid = document.createElement('div');
dGrid.className = 'grid-3';
ENDING_CATALOG.forEach((e) => {
const ok = unlocked.has(e.id);
const cell = document.createElement('div');
cell.className = 'dex-card' + (ok ? ' unlocked' : '');
cell.textContent = (ok ? '✅ ' : '🔒 ') + '#' + e.num + ' ' + (ok ? e.title : '미해금 결말');
dGrid.appendChild(cell);
});
dexCard.append(dh, dGrid);
root.append(snackCard, quizCard, dexCard);
}
function renderDripQuickBar() {
const form = document.getElementById('chat-form');
if (!form || !form.parentNode) return;
let bar = document.getElementById('drip-quick-bar');
if (!bar) {
bar = document.createElement('div');
bar.id = 'drip-quick-bar';
bar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;';
form.parentNode.insertBefore(bar, form.nextSibling);
}
bar.replaceChildren();
const tag = document.createElement('span');
tag.style.cssText = 'font-size:11.5px;font-weight:700;color:#f472b6;';
tag.textContent = '병맛 드립 추천:';
bar.appendChild(tag);
for (let i = 0; i < 3; i += 1) {
const text = DRIP_PRESETS[(state.dripOffset + i) % DRIP_PRESETS.length];
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn-ghost';
b.style.cssText = 'font-size:11.5px;padding:4px 9px;';
b.textContent = text;
b.onclick = () => {
const inp = document.getElementById('live-chat-input');
if (!inp) return;
inp.value = text;
if (typeof form.requestSubmit === 'function') form.requestSubmit();
else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
};
bar.appendChild(b);
}
const shf = document.createElement('button');
shf.type = 'button';
shf.className = 'btn-ghost';
shf.style.cssText = 'font-size:11.5px;padding:4px 8px;border-color:#fde047;color:#fde047;';
shf.textContent = '🎲 다른 드립';
shf.onclick = () => {
state.dripOffset = (state.dripOffset + 3) % DRIP_PRESETS.length;
renderDripQuickBar();
};
bar.appendChild(shf);
}
function renderAll() {
syncTopHud();
renderNotebook();
renderMenuAndEvidence();
renderDripQuickBar();
const root = document.getElementById('room-stage');
root.replaceChildren();
root.classList.remove('room-3d-enter');
void root.offsetWidth;
root.classList.add('room-3d-enter');
const st = STAGES.find((s) => s.id === state.tab);
if (st) renderStageRoom(st);
else if (state.tab === 'arena') renderArenaRoom();
else renderArchiveRoom();
}
function replyBgradeAi(text) {
if (/진우|서진우|유혹|반했|흔들/.test(text)) {
const next = setNum(KEYS.jinwooTempt, getNum(KEYS.jinwooTempt, 0) + 1);
syncTopHud();
if (next >= 3) {
setNum(KEYS.jinwooTempt, 0);
showJinwooFallOverlay();
return { sp: '💋 배드 엔딩 #49', tx: '서진우가 최효선의 유혹에 완전히 넘어갔습니다.', bgm: true };
}
return {
sp: '💘 서진우 이성 흔들림 (' + next + '/3)',
tx: '최효선: "진우 씨, 귀 끝까지 빨개졌네요~ 한 번만 더 흔들리시면 제 편 되시는 거예요."',
bgm: true
};
}
const pool = [
{
sp: '🤖 731호 병맛 AI · 최효선',
tx: '"' + text + '"라니… 방금 432Hz 세뇌 스피커가 현타 와서 블루투스 페어링을 스스로 끊었습니다.'
},
{
sp: '🤖 731호 병맛 AI · 염라대왕',
tx: '염라대왕님이 명부 붓을 멈추고 "방금 [' + text + ']라고 친 사람, 특대 사골 국밥 한 그릇 먹이고 재심하라"고 하셨습니다.'
},
{
sp: '🤖 731호 병맛 AI · 강세희',
tx: '강세희: "어머 의뢰인님, [' + text + '] 그 멘트 그대로 법정에 내시면 무죄 대신 명예 개그맨 도장이 찍혀요."'
},
{
sp: '🤖 731호 병맛 AI · 서진우',
tx: '서진우 (1945년 감성이 고장 나며): "' + text + '" 때문에 경성 마루타 실험일지 여백에 제가 웃음 참는 표시를 그려 버렸습니다.'
},
{
sp: '🤖 731호 병맛 AI · 최효선',
tx: '최효선: "심각한 병실에서 [' + text + '] 같은 드립 치시면 제 1930년 사망자 체면이 뭐가 돼요… 아, 웃다가 사랑의 묘약 뚜껑 날렸네."'
}
];
const picked = pickFresh('ai_bgrade', pool);
return { sp: picked.sp, tx: picked.tx, bgm: true };
}
document.getElementById('chat-form').addEventListener('submit', async (e) => {
e.preventDefault();
const inp = document.getElementById('live-chat-input');
const text = (inp.value || '').trim();
if (!text) return;
inp.value = '';
logLine('🗣️ ' + text);
say('🤖 731호 병맛 AI 수신 중...', '432Hz 무전기로 "' + text + '" 드립을 전송하는 중...', false);
if (window.SIREN_AI_ENDPOINT) {
const controller = new AbortController();
const tid = setTimeout(() => controller.abort(), 3000);
try {
const res = await fetch(window.SIREN_AI_ENDPOINT, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
signal: controller.signal,
body: JSON.stringify({
message: text,
persona: '1945년 경성병원 731호 최효선·강세희·서진우가 병맛 드립에 유쾌하게 티키타카로 받아치는 2문장 답변'
})
});
clearTimeout(tid);
const data = await res.json();
if (data && data.reply) {
say(data.speaker || '🤖 731호 병맛 AI', data.reply, true);
return;
}
} catch {
clearTimeout(tid);
}
}
const resObj = replyBgradeAi(text);
say(resObj.sp, resObj.tx, resObj.bgm);
});
document.getElementById('btn-reset-run').addEventListener('click', () => {
stopArena();
setNum(KEYS.stage, 0);
setNum(KEYS.jinwooTempt, 0);
state.hp = 100;
state.contam = 0;
state.tab = 'room1';
state.inventory = new Array(0);
state.sealedItems.clear();
state.pickedChips = new Array(0);
state.foundClues = { room1: new Set(), room2: new Set(), room3: new Set(), room4: new Set() };
state.doorOpen = { room1: false, room2: false, room3: false, room4: false };
say('731호 당직실', '진행을 1방부터 다시 시작합니다.', false);
renderAll();
});
document.getElementById('hud-timer').addEventListener('click', () => {
state.timerMode = state.timerMode === 'reverse' ? 'ending' : 'reverse';
say('타이머 설정', '00:00 도달 동작: ' + (state.timerMode === 'reverse' ? '역행 전환' : '바로 결말'), false);
});
document.addEventListener('keydown', (e) => {
const tag = (e.target && e.target.tagName) || '';
if (tag === 'INPUT' || tag === 'TEXTAREA') return;
const st = STAGES.find((s) => s.id === state.tab);
if (!st || !state.doorOpen[st.id]) return;
if (/^[0-9]$/.test(e.key || '')) {
e.preventDefault();
state.dials[st.id][state.dialCursor % 4] = Number(e.key);
state.dialCursor = (state.dialCursor + 1) % 4;
renderAll();
} else if (e.key === 'Backspace') {
e.preventDefault();
state.dialCursor = (state.dialCursor + 3) % 4;
state.dials[st.id][state.dialCursor] = 0;
renderAll();
}
});
const unlockFirstAudio = () => {
if (state.bgmEnabled) ensureHorrorAudio();
window.removeEventListener('pointerdown', unlockFirstAudio);
window.removeEventListener('keydown', unlockFirstAudio);
};
window.addEventListener('pointerdown', unlockFirstAudio);
window.addEventListener('keydown', unlockFirstAudio);
setInterval(() => {
state.ticks += 1;
if (state.revLeft === 0 && state.ticks >= 120 && state.ticks % 150 === 0) {
state.revLeft = 18;
}
if (state.revLeft > 0) {
state.revLeft -= 1;
state.timerSec = Math.min(510, state.timerSec + 1);
} else {
state.timerSec = Math.max(0, state.timerSec - 1);
if (state.timerSec === 0) {
if (state.timerMode === 'reverse') state.revLeft = 25;
else unlockEnd('e44', true);
}
}
const mm = String(Math.floor(state.timerSec / 60)).padStart(2, '0');
const ss = String(state.timerSec % 60).padStart(2, '0');
document.getElementById('hud-timer').textContent = (state.revLeft > 0 ? '↺ ' : '⏳ ') + mm + ':' + ss;
tickAmbientAudio();
const mode = SABOTAGE_MODES[state.sabotageIdx];
const stepSec = Math.round(mode.ms / 1000);
state.sabotageTick += 1;
if (state.sabotageTick >= stepSec) {
state.sabotageTick = 0;
const st = STAGES.find((s) => s.id === state.tab);
if (st && state.doorOpen[st.id] && Math.random() < mode.prob) {
const idx = Math.floor(Math.random() * 4);
state.dials[st.id][idx] = (state.dials[st.id][idx] + 1) % 10;
state.contam = Math.min(100, state.contam + 3);
say('😈 최효선 훼방 발동', '최효선이 붉은 볼펜 끝으로 자물쇠 다이얼 한 칸을 슬쩍 돌려 놓았습니다! (오염 +3%)', false);
checkThresholds();
renderAll();
return;
}
const unsealed = state.inventory.filter((x) => !state.sealedItems.has(x));
if (unsealed.length && Math.random() < mode.prob) {
const target = unsealed[Math.floor(Math.random() * unsealed.length)];
state.sealedItems.add(target);
say('🕷️ 강세희 731부대 은폐 봉인', '강세희: "731부대 흔적은 남기면 안 돼요… [' + target + '] 증거를 붉은 봉인으로 잠갔습니다."', false);
renderMenuAndEvidence();
}
}
}, 1000);
renderAll();
})();
(() => {
  'use strict';

  const STAGE_KEY = 'siren432_escape_stage';
  const DOSE_KEY = 'siren432_love_potion_dose';
  const NIGHTS_KEY = 'siren432_curse_nights';
  const BEAUTY_YES_KEY = 'siren432_beauty_yes_count';
  const DEBT_KEY = 'siren432_choi_debt';

  const POPUP_BEAUTY_QUESTIONS = [
    {
      q: '최효선 (손전등 빛을 가로막으며): "지금 어두워서 제 얼굴만 둥둥 떠 보이죠? 1930년 경성 미인대회 진 감 아닌가요?"',
      yes: '어둠 뚫고 나오는 국보급 미모죠',
      no: '손전등 역광이라 귀신처럼 보입니다'
    },
    {
      q: '최효선 (자물쇠 위에 턱을 괴며): "단서 찾는 척하면서 사실 제 옆선 훔쳐보신 거 다 알아요. 인정하시죠?"',
      yes: '자물쇠 번호보다 옆선이 먼저 보였습니다',
      no: '자물쇠 녹슨 나사 구멍 보고 있었습니다'
    },
    {
      q: '최효선 (붉은 볼펜을 입술에 대며): "강세희 쌤이랑 저 중에 솔직히 누가 더 병실 분위기 살려요?"',
      yes: '최효선 쌤이 731호 비주얼 원탑이죠',
      no: '복도 끝 소화기가 제일 든든합니다'
    },
    {
      q: '최효선 (차트판을 부채처럼 부치며): "432Hz 잡음 속에서도 제 숨소리만 ASMR 같지 않아요?"',
      yes: '고막이 녹아내리는 꿀보이스입니다',
      no: '환풍기 베어링 갈리는 소리 같습니다'
    }
  ];

  const PRAISE_TORTURES = [
    '호응 고통 #1 · 최효선이 "칭찬 고마워요~"라며 식은 피자설기 모짜렐라 치즈를 양볼에 팩처럼 붙여 버렸습니다! (HP -7 · 오염 +9%)',
    '호응 고통 #2 · 최효선이 기분 좋다며 432Hz 확성기를 귓바퀴 바로 옆에 대고 뽕짝 후렴구를 3회 반복 재생했습니다! (HP -8 · 오염 +11%)',
    '호응 고통 #3 · 최효선이 "입에 발린 소리 하신 기념"이라며 붉은 볼펜으로 손등에 [연박 보증인] 도장을 꾹 눌러 찍었습니다! (HP -9 · 오염 +10%)',
    '호응 고통 #4 · 최효선이 웃으면서 얼음 녹은 콜라에 사골 깍두기 국물을 섞어 "미모 찬양 건배주"라며 강제로 들이붓습니다! (HP -10 · 오염 +12%)'
  ];

  let popupIdx = 0;
  let tortureIdx = 0;
  let lastSummonSig = '';

  const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));
  const setNum = (k, v) => {
    const n = Math.max(0, Math.floor(v));
    localStorage.setItem(k, String(n));
    return n;
  };

  function say(sp, tx) {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  }

  function applyHudDamage(hpLoss, ctGain) {
    const hpEl = document.getElementById('hud-hp');
    const ctEl = document.getElementById('hud-contam');
    if (hpEl) {
      const m = (hpEl.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
      const cur = m ? Number(m[1]) : 100;
      const mx = m ? Number(m[2]) : 100;
      hpEl.textContent = 'HP ' + Math.max(1, cur - hpLoss) + '/' + mx;
    }
    if (ctEl) {
      const m = (ctEl.textContent || '').match(/(\d+)/);
      const cur = m ? Number(m[1]) : 0;
      ctEl.textContent = '오염 ' + Math.min(100, cur + ctGain) + '%';
    }
  }

  function showChoiVictoryTortureBanner() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;

    applyHudDamage(15, 16);
    const nextDebt = setNum(DEBT_KEY, getNum(DEBT_KEY, 0) + 432);
    const nextNights = setNum(NIGHTS_KEY, Math.max(2, getNum(NIGHTS_KEY, 1) + 2));

    let banner = stage.querySelector('[data-choi-beauty-triumph="1"]');
    if (!banner) {
      banner = document.createElement('div');
      banner.dataset.choiBeautyTriumph = '1';
      banner.style.cssText =
        'padding:12px 14px;border-radius:10px;border:2px solid #f472b6;' +
        'background:linear-gradient(135deg,rgba(95,10,44,0.95),rgba(22,5,12,0.96));' +
        'color:#ffe4e6;font-size:12.5px;line-height:1.55;display:flex;flex-direction:column;gap:6px;';
      stage.insertBefore(banner, stage.firstChild);
    }

    banner.replaceChildren();
    const head = document.createElement('strong');
    head.style.color = '#fde047';
    head.textContent = '👑 최효선 미모 찬양 3/3 달성 · 승리 도취 징벌 발동';

    const line1 = document.createElement('div');
    line1.textContent =
      '최효선 (부채로 입을 가리며 깔깔 웃음): "어머, 세 번이나 제 미모에 넘어가셨네요? 대왕님, 이분은 무죄가 아니라 제 전속 당직 메이트로 평생 묶어 주세요!"';

    const line2 = document.createElement('div');
    line2.style.cssText =
      'padding:6px 9px;border-radius:6px;border-left:3px solid #ef4444;' +
      'background:rgba(10,2,4,0.8);color:#fecaca;font-weight:700;';
    line2.textContent =
      '고통 패널티 적용: 432Hz 뽕짝 무한 반복 + 피자설기 치즈 팩 압박으로 HP -15 · 오염 +16% · 연박 ' +
      nextNights + '일밤 연장 · 미모 찬양 세금 빚 +' + nextDebt + ' 혈석!';

    banner.append(head, line1, line2);
  }

  function spawnMidRoomBeautyPopup() {
    const stage = document.getElementById('room-stage');
    if (!stage || stage.querySelector('canvas')) return;
    if (stage.querySelector('[data-beauty-popup="1"]')) return;

    const mainCard = stage.querySelector('section.card');
    const h2Text = (mainCard?.querySelector('h2')?.textContent || '').trim();
    if (!/^[1-3]방/.test(h2Text)) return;

    const item = POPUP_BEAUTY_QUESTIONS[popupIdx % POPUP_BEAUTY_QUESTIONS.length];
    popupIdx += 1;

    const box = document.createElement('div');
    box.dataset.beautyPopup = '1';
    box.style.cssText =
      'padding:11px 13px;border-radius:10px;border:1px solid #f472b6;' +
      'background:rgba(52,8,24,0.94);color:#fce7f3;font-size:12.5px;' +
      'display:flex;flex-direction:column;gap:8px;box-shadow:0 10px 26px rgba(0,0,0,0.75);';

    const title = document.createElement('strong');
    title.style.color = '#f9a8d4';
    title.textContent = '💄 돌발 난입 · 최효선의 강제 미모 심문 (호응 ' + getNum(BEAUTY_YES_KEY, 0) + '/3)';

    const qEl = document.createElement('div');
    qEl.textContent = item.q;

    const grid = document.createElement('div');
    grid.className = 'grid-2';

    [item.yes, item.no].forEach((choiceText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-choice';
      btn.textContent = choiceText;
      btn.onclick = () => {
        box.remove();
        const dose = setNum(DOSE_KEY, getNum(DOSE_KEY, 0) + 1);
        const nights = setNum(NIGHTS_KEY, Math.max(2, getNum(NIGHTS_KEY, 1) + 1));
        const dsEl = document.getElementById('hud-dose');
        if (dsEl) dsEl.textContent = '묘약 ' + dose + '/5 (' + nights + '일밤)';

        if (idx === 0) {
          const torture = PRAISE_TORTURES[tortureIdx % PRAISE_TORTURES.length];
          tortureIdx += 1;
          applyHudDamage(8, 10);

          const yes = setNum(BEAUTY_YES_KEY, getNum(BEAUTY_YES_KEY, 0) + 1);
          if (yes >= 3) {
            setNum(BEAUTY_YES_KEY, 0);
            if (getNum(STAGE_KEY, 0) < 3) setNum(STAGE_KEY, 3);
            const yamaTab = Array.from(document.querySelectorAll('#room-menu .room-tab')).find((t) =>
              (t.textContent || '').includes('4방')
            );
            if (yamaTab) {
              yamaTab.classList.remove('locked');
              yamaTab.click();
            }
            setTimeout(showChoiVictoryTortureBanner, 90);
            say(
              '👑 최효선 미모 찬양 3/3 · 염라대왕 법정 직행',
              '최효선이 승리감에 도취해 염라대왕 법정으로 끌고 갔습니다! [♪ 딴따다단~ 뜬금 병맛 BGM 송출 중]'
            );
            return;
          }

          say('😫 미모 호응 고통 (' + yes + '/3 · 묘약 ' + dose + '/5)', torture);
          return;
        }

        applyHudDamage(11, 13);
        say(
          '💢 미모 부정 보복 (HP -11 · 오염 +13%)',
          '최효선: "지금 소화기랑 제 얼굴을 비교하셨죠? 차트에 붉은 해골 세 개 그려 드렸어요!"'
        );
      };
      grid.appendChild(btn);
    });

    box.append(title, qEl, grid);
    stage.insertBefore(box, stage.firstChild);
  }

  // 1~3방 탐색 중 22초마다 최효선 미모 질문 돌발 난입
  setInterval(spawnMidRoomBeautyPopup, 22000);

  // 6방 버튼이든 돌발 팝업이든 미모 3회 호응으로 4방 직행 시 승리감 징벌 배너 자동 출력
  setInterval(() => {
    const sp = (document.getElementById('vn-speaker')?.textContent || '').trim();
    const tx = (document.getElementById('vn-text')?.textContent || '').trim();
    const sig = sp + '|' + tx;
    if (sig === lastSummonSig) return;
    lastSummonSig = sig;

    if (tx.includes('미모 질문에 3번 호응')) {
      setTimeout(showChoiVictoryTortureBanner, 90);
    }
  }, 160);
})();
(() => {
  'use strict';

  const DEBT_KEY = 'siren432_choi_debt';
  const DEBT_CNT_KEY = 'siren432_choi_debt_cnt';
  const FEVER_KEY = 'siren432_fake_fever';
  const LOSSES_KEY = 'siren432_rigged_losses';
  const SEDUCE_KEY = 'siren432_choi_seduce_cnt';
  const ITEM_LV_KEY = 'siren432_choi_item_lv';

  const CHOI_ITEMS = [
    'Lv.0 낡은 붉은 볼펜',
    'Lv.1 밑장 뺀 저승 화투패',
    'Lv.2 황금 이자 주판 (복리 432%)',
    'Lv.3 귀신 변호인 공모 인장',
    'Lv.4 무간지옥 영구 귀속 사슬'
  ];

  const getNum = (k, fb = 0) => Math.max(0, Number(localStorage.getItem(k) || String(fb)));

  let popupTimer = 0;
  let activeIntervalMs = 0;

  function readPopupInterval() {
    const sabText = (document.getElementById('btn-sab-toggle')?.textContent || '').trim();
    if (sabText.includes('집요')) return 12000;
    if (sabText.includes('잠잠')) return 38000;
    return 22000;
  }

  function syncMidPopupCadence() {
    const nextMs = readPopupInterval();
    if (nextMs === activeIntervalMs && popupTimer) return;
    activeIntervalMs = nextMs;
    if (popupTimer) clearInterval(popupTimer);

    popupTimer = setInterval(() => {
      const stage = document.getElementById('room-stage');
      if (!stage || stage.querySelector('canvas')) return;
      if (stage.querySelector('[data-beauty-popup="1"]')) return;

      const h2Text = (stage.querySelector('section.card h2')?.textContent || '').trim();
      if (!/^[1-3]방/.test(h2Text)) return;

      const beautyDirectBtn = Array.from(document.querySelectorAll('button')).find((b) =>
        (b.textContent || '').includes('최효선 미모 질문 바로 뽑기')
      );
      if (beautyDirectBtn) beautyDirectBtn.click();
    }, nextMs);
  }

  function syncSlotDebtLine() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;

    const slotHeading = Array.from(stage.querySelectorAll('section.card h3')).find((h) =>
      (h.textContent || '').includes('무간지옥 777 단두대 슬롯')
    );
    if (!slotHeading) return;

    const meta = slotHeading.nextElementSibling;
    if (!meta || meta.tagName !== 'P') return;

    const totalDebt = getNum(DEBT_KEY, 0);
    const debtCnt = getNum(DEBT_CNT_KEY, 0);
    const fever = getNum(FEVER_KEY, 0);
    const losses = getNum(LOSSES_KEY, 0);
    const seduce = getNum(SEDUCE_KEY, 0);
    const lv = Math.min(CHOI_ITEMS.length - 1, getNum(ITEM_LV_KEY, 0));

    const stakeMatch = (meta.textContent || '').match(/판돈\s+([^\s·]+)/);
    const stakeLabel = stakeMatch ? stakeMatch[1] : '30';

    const nextText =
      '판돈 ' + stakeLabel +
      ' · 피버 ' + fever + '/3 · 패배 ' + losses + '/9 · 총 빚(고리+미모세금) ' +
      totalDebt + ' (' + debtCnt + '/5) · 미혹 ' + seduce + '/3 · 최효선 장비: ' + CHOI_ITEMS[lv];

    if (meta.textContent !== nextText) {
      meta.textContent = nextText;
    }
  }

  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('#btn-sab-toggle')) {
      setTimeout(syncMidPopupCadence, 30);
    }
  });

  setInterval(() => {
    syncMidPopupCadence();
    syncSlotDebtLine();
  }, 220);
})();
(() => {
  'use strict';

  const ENDS_KEY = 'siren432_archive_40';
  const EQUIP_WP_KEY = 'siren432_equipped_weapon';

  const EXTRA_ARCHIVE_LORE = {
    4: ['1930년 사망자 명부 여백 서명', '1방 단서 3개 전부 조사'],
    5: ['젖은 구두 안창 NO.05의 기억', '1방 자물쇠 1930 해제'],
    6: ['붉은 볼펜 잉크가 마르지 않는 밤', '최효선 훼방 1회 이상 경험'],
    7: ['302호 소각로 배관의 재와 명주실', '2방 단서 3개 전부 조사'],
    8: ['항소 포기 각서 4장의 공통 필적', '2방 자물쇠 1945 해제'],
    9: ['위장잠입 지령서 암호 해독', '강세희 은폐 봉인 해제 성공'],
    10: ['친일귀족집 안방의 핏빛 골무', '3방 단서 3개 전부 조사'],
    11: ['만주 독립군 비밀 송금 루트 복원', '3방 자물쇠 0432 해제'],
    12: ['어머니와 딸의 엇갈린 광복 전야', '어머니의 친필 밀서 장착'],
    13: ['경성병원 7호 병동 432Hz 실험 녹취', '432Hz 경보 1회 발동'],
    14: ['멈춰 선 새벽 04:32의 시계추', '타이머 역행 구간 생존'],
    15: ['저승 감사원 이중 출근부 압수', '법정 키워드 [이중간첩] 제출'],
    16: ['경성 마루타 실험일지 731호 공개', '법정 키워드 [마루타] 제출'],
    17: ['731부대 지원 위장잠입 탄핵', '법정 키워드 [731부대] 제출'],
    18: ['친일귀족집 조선인 아내의 눈물', '법정 키워드 [친일귀족] 제출'],
    19: ['이빨 빠진 붉은 공모 인장 대조', '4방 단서 3개 전부 조사'],
    20: ['소각로 쇠파이프의 녹슨 울림', '소각로 쇠파이프 해금'],
    21: ['432Hz 녹음 릴 역재생의 비밀', '432Hz 녹음 릴 해금'],
    22: ['45도 기울어진 거울 속 다른 얼굴', '깨진 거울 조각 해금'],
    23: ['1930년 경성 은장도의 서늘한 날', '1930년 은장도 해금'],
    24: ['복리 432% 황동 저승 주판 정산', '황동 저승 주판 해금'],
    25: ['광복군 신호 권총의 마지막 섬광', '광복군 신호 권총 해금'],
    26: ['두바이쿠키 카다이프 명부 봉인', '비상 간식 두바이쿠키 섭취'],
    27: ['과일찹쌀떡 열쇠구멍 시멘트 사건', '비상 간식 과일찹쌀떡 섭취'],
    28: ['피자설기 모짜렐라 장부 유착', '비상 간식 피자설기 섭취'],
    29: ['얼음 콜라 스피커 2배속 역류', '비상 간식 얼음 콜라 섭취'],
    30: ['바닐라 아이스크림 병실 한파 경보', '비상 간식 아이스크림 섭취'],
    31: ['그림자 화가 아폴로도로스의 명암', '돌발 심문 고대 미술사 정답'],
    32: ['파라시오스의 커튼 뒤에 숨은 진실', '돌발 심문 3연속 정답 달성'],
    33: ['각도 무시 국보급 미모 세금 청구', '최효선 미모 질문 1회 호응'],
    34: ['432Hz 뽕짝 Earworm 무한 반복형', '최효선 미모 질문 3회 호응'],
    35: ['1vs1 빙의 결투실 첫 제압 기록', '결투실 1회 승리'],
    36: ['특대 사골 육수 해독의 기적', '전투 아이템 사골 육수 사용'],
    37: ['유혹을 뿌리친 고독한 추적자', '유혹 0회 상태로 4방 소환'],
    38: ['원룸 책상 위 식은 커피와 원고지', '4단계 모든 관문 돌파']
  };

  const WEAPON_FX = {
    fist: { range: 96, arcR: 76, color: 'rgba(248, 250, 252, 0.85)', width: 3 },
    redpen: { range: 108, arcR: 88, color: 'rgba(244, 63, 94, 0.9)', width: 4 },
    pipe: { range: 134, arcR: 112, color: 'rgba(251, 146, 60, 0.9)', width: 5 },
    tape: { range: 148, arcR: 126, color: 'rgba(56, 189, 248, 0.9)', width: 4 },
    mirror: { range: 116, arcR: 96, color: 'rgba(224, 242, 254, 0.95)', width: 3 },
    ledger: { range: 142, arcR: 120, color: 'rgba(250, 204, 21, 0.9)', width: 5 },
    dagger: { range: 118, arcR: 98, color: 'rgba(192, 132, 252, 0.92)', width: 4 },
    mother_letter: { range: 158, arcR: 136, color: 'rgba(244, 114, 182, 0.95)', width: 5 },
    abacus: { range: 150, arcR: 128, color: 'rgba(245, 158, 11, 0.95)', width: 5 },
    seal: { range: 186, arcR: 162, color: 'rgba(239, 68, 68, 0.95)', width: 6 },
    flaregun: { range: 210, arcR: 186, color: 'rgba(253, 224, 71, 0.98)', width: 6 }
  };

  function getActiveWeaponFx() {
    const id = localStorage.getItem(EQUIP_WP_KEY) || 'redpen';
    return WEAPON_FX[id] || WEAPON_FX.redpen;
  }

  function enhanceEndingDex38() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const h3 = Array.from(stage.querySelectorAll('section.card h3')).find((el) =>
      (el.textContent || '').includes('통합 결말 도감')
    );
    if (!h3) return;
    const grid = h3.closest('section.card')?.querySelector('.grid-3');
    if (!grid || grid.dataset.dex38Applied === '1') return;
    grid.dataset.dex38Applied = '1';

    let unlocked = new Set();
    try {
      const arr = JSON.parse(localStorage.getItem(ENDS_KEY) || '[]');
      if (Array.isArray(arr)) unlocked = new Set(arr);
    } catch {}

    Array.from(grid.children).forEach((cell, idx) => {
      const num = idx + 1;
      const spec = EXTRA_ARCHIVE_LORE[num];
      if (!spec) return;
      const isOk = unlocked.has('e' + num);
      cell.title = '해금 조건: ' + spec[1];
      cell.textContent = isOk
        ? '✅ #' + num + ' ' + spec[0]
        : '🔒 #' + num + ' ' + spec[0] + ' (' + spec[1] + ')';
    });
  }

  // 결투실 무기 사거리·이펙트 안내 표시 및 캔버스 원거리/중거리 타격 보정
  let lastArenaHudWp = '';
  let lastPlayerPos = null;
  let lastEnemyPos = null;
  let extraSwingTimer = 0;

  function syncArenaWeaponSpec() {
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const canvas = stage.querySelector('canvas');
    if (!canvas) return;

    const wpId = localStorage.getItem(EQUIP_WP_KEY) || 'redpen';
    const fx = getActiveWeaponFx();

    if (wpId !== lastArenaHudWp) {
      lastArenaHudWp = wpId;
      const guide = Array.from(stage.querySelectorAll('p')).find((p) =>
        (p.textContent || '').includes('조작: WASD')
      );
      if (guide) {
        guide.textContent =
          '조작: WASD 이동 · 클릭/J 공격 · Space 회피 · E 아이템 | 현재 무기 사거리: ' +
          fx.range + 'px (이펙트 반경 ' + fx.arcR + 'px)';
      }
    }

    if (canvas.dataset.fxHooked === '1') return;
    canvas.dataset.fxHooked = '1';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const origArc = ctx.arc.bind(ctx);
    ctx.arc = function (x, y, radius, startAngle, endAngle, counterclockwise) {
      if (Math.abs(radius - 46) < 0.5) {
        if (!lastPlayerPos) lastPlayerPos = { x, y };
        else lastEnemyPos = { x, y };
      }
      if (Math.abs(radius - 102) < 0.5) {
        const curFx = getActiveWeaponFx();
        ctx.strokeStyle = curFx.color;
        ctx.lineWidth = curFx.width;
        extraSwingTimer = 10;
        return origArc(x, y, curFx.arcR, startAngle, endAngle, counterclockwise);
      }
      return origArc(x, y, radius, startAngle, endAngle, counterclockwise);
    };

    const origClear = ctx.clearRect.bind(ctx);
    ctx.clearRect = function (x, y, w, h) {
      lastPlayerPos = null;
      lastEnemyPos = null;
      if (extraSwingTimer > 0) extraSwingTimer -= 1;
      return origClear(x, y, w, h);
    };
  }

  setInterval(() => {
    enhanceEndingDex38();
    syncArenaWeaponSpec();
  }, 180);
})();
(() => {
  'use strict';

  const ENDS_KEY = 'siren432_archive_40';
  const EQUIP_WP_KEY = 'siren432_equipped_weapon';
  const OWNED_WP_KEY = 'siren432_owned_weapons_v2';
  const STAGE_KEY = 'siren432_escape_stage';
  const BEAUTY_YES_KEY = 'siren432_beauty_yes_count';

  const LONG_RANGE_SPECS = {
    pipe: { range: 134, atk: 31, color: '#fb923c' },
    ledger: { range: 142, atk: 42, color: '#facc15' },
    tape: { range: 148, atk: 34, color: '#38bdf8' },
    abacus: { range: 150, atk: 50, color: '#f59e0b' },
    mother_letter: { range: 158, atk: 48, color: '#f472b6' },
    seal: { range: 186, atk: 54, color: '#ef4444' },
    flaregun: { range: 210, atk: 62, color: '#fde047' }
  };

  const DREAM_CLUE_FRAGMENTS = {
    e4: '단서 조각 #04: 1930년 사망자 명부 용지 귀퉁이에 현대 문구점 바코드 스티커 자국이 희미하다.',
    e5: '단서 조각 #05: 구두 안창의 [NO.05] 잉크는 원룸 책상 위 다 닳은 붉은 볼펜 색과 똑같다.',
    e6: '단서 조각 #06: 복도에서 울리던 432Hz 잡음은 새벽 4시 32분 원룸 냉장고 모터 떨림과 주기가 같다.',
    e7: '단서 조각 #07: 소각로 배관의 매캐한 재 냄새는 식어 버린 드립 커피 찌꺼기 향과 겹친다.',
    e8: '단서 조각 #08: 항소 포기 각서 뒷면에는 공모전 심사평 "개연성 부족 · 탈락" 도장이 비친다.',
    e9: '단서 조각 #09: 강세희라는 이름은 원룸 책꽂이 시나리오 습작 노트의 등장인물 초안 표에 적혀 있다.',
    e10: '단서 조각 #10: 핏빛 골무는 바느질 상자가 아니라 밤새 원고를 고치다 굳은손을 주무르던 자국이다.',
    e11: '단서 조각 #11: 만주 독립군 송금 숫자 [0432]는 원룸 디지털 탁상시계가 멈춘 시각이다.',
    e12: '단서 조각 #12: 친일귀족집 조선인 아내 설정은 어젯밤까지 고쳐 쓰던 시대극 3막 시놉시스와 닮았다.',
    e14: '단서 조각 #14: 시간이 18초씩 거꾸로 감길 때마다 엎드려 자던 팔 저림이 현실 쪽에서 스며든다.',
    e15: '단서 조각 #15: 저승 감사원 출근부 양식은 작가지망생 최효선의 아르바이트 근태표 칸 수와 일치한다.',
    e16: '단서 조각 #16: 경성 마루타 실험병동 도면은 원룸 천장 벽지 얼룩의 윤곽선을 그대로 본떴다.',
    e17: '단서 조각 #17: 731부대 지령서의 한자 획순이 서툰 이유는 원고지 마감에 쫓겨 급히 휘갈겼기 때문이다.',
    e18: '단서 조각 #18: 법정의 호통 소리는 새벽 창문을 두드리는 빗소리와 구분이 가지 않는다.',
    e19: '단서 조각 #19: 이빨 빠진 붉은 인장은 책상 서랍 속 뚜껑 잃어버린 도장 인주와 맞물린다.',
    e20: '단서 조각 #20: 녹슨 쇠파이프의 금속음은 원룸 보일러 배관이 식으며 내는 소리와 닮았다.',
    e21: '단서 조각 #21: 432Hz 녹음 릴이 돌아가는 소리는 이어폰에서 흘러나오던 수면용 화이트노이즈다.',
    e22: '단서 조각 #22: 45도 기울어진 거울 속 얼굴은 밤샘 작업으로 다크서클이 짙어진 작가지망생의 표정이다.',
    e23: '단서 조각 #23: 은장도의 서늘한 감촉은 뺨을 대고 잠든 유리 책상 상판의 냉기였다.',
    e24: '단서 조각 #24: 복리 432% 주판 알 소리는 키보드 엔터키를 연타하던 손가락 리듬과 겹친다.',
    e25: '단서 조각 #25: 신호 권총의 섬광은 새벽녘 원룸 창틈으로 비친 가로등 점멸 빛이다.',
    e26: '단서 조각 #26: 두바이쿠키 부스러기는 어젯밤 편의점에서 사 온 야식 봉지 바닥에 실제로 남아 있다.',
    e27: '단서 조각 #27: 과일찹쌀떡의 쫀득한 감각은 잠결에 씹던 껌이 턱에 붙은 감각과 겹친다.',
    e28: '단서 조각 #28: 피자설기 치즈 냄새는 전자레인지에 돌려 두고 깜빡 잠든 편의점 도시락 향이다.',
    e29: '단서 조각 #29: 얼음 콜라의 탄산 소리는 김빠진 페트병 뚜껑이 느슨해진 소리였다.',
    e30: '단서 조각 #30: 병실의 한파는 새벽 기온이 떨어졌는데도 창문을 열어 둔 채 잠든 탓이다.',
    e31: '단서 조각 #31: 아폴로도로스의 명암법 메모는 미대 입시 시절 낡은 스케치북 첫 장에 적혀 있었다.',
    e32: '단서 조각 #32: 파라시오스의 커튼 일화는 공모전 도입부 에피그라프로 넣어 둔 문장이었다.',
    e33: '단서 조각 #33: "각도 무시 미모" 대사는 자존감이 바닥난 밤 스스로에게 적어 준 응원이었다.',
    e34: '단서 조각 #34: 432Hz 뽕짝 리듬은 알람으로 맞춰 둔 트로트 벨소리가 꿈속으로 새어 들어온 것이다.',
    e35: '단서 조각 #35: 1vs1 결투의 승패는 탈락 원고를 찢을지 다시 고칠지 싸우던 내면의 충돌이었다.',
    e36: '단서 조각 #36: 특대 사골 육수 냄새는 옆집에서 새벽부터 끓이던 곰탕 냄새가 환풍기로 넘어온 것이다.',
    e37: '단서 조각 #37: 유혹을 끝까지 뿌리친 기록은 타협 없이 첫 초고를 지키려던 작가의 고집과 닮았다.',
    e38: '단서 조각 #38: 모든 문이 열렸지만 원고지 마지막 장은 아직 백지다. 깨어날지, 꿈속에 남을지는 적혀 있지 않다.'
  };

  function readEnds() {
    try {
      const arr = JSON.parse(localStorage.getItem(ENDS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function grantAutoEnd(id, reason) {
    const list = readEnds();
    if (list.includes(id)) return;
    list.push(id);
    localStorage.setItem(ENDS_KEY, JSON.stringify(list));

    const clue = DREAM_CLUE_FRAGMENTS[id];
    const spEl = document.getElementById('vn-speaker');
    const txEl = document.getElementById('vn-text');
    if (spEl) spEl.textContent = '🌙 꿈의 단서 해금 · #' + id.replace('e', '') + ' (' + reason + ')';
    if (txEl && clue) txEl.textContent = clue;
  }

  // ① 결투방 원거리·중거리 실제 타격 판정 확장
  let pCoord = null;
  let eCoord = null;
  let eHpRatio = 1;
  let extraShotLine = null;
  let extraAtkCd = 0;

  function hookLongRangeArena() {
    const stage = document.getElementById('room-stage');
    const canvas = stage && stage.querySelector('canvas');
    if (!canvas || canvas.dataset.longRangeHooked === '1') return;
    canvas.dataset.longRangeHooked = '1';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const origClear = ctx.clearRect.bind(ctx);
    ctx.clearRect = function (x, y, w, h) {
      pCoord = null;
      eCoord = null;
      if (extraAtkCd > 0) extraAtkCd -= 1;
      return origClear(x, y, w, h);
    };

    const origArc = ctx.arc.bind(ctx);
    ctx.arc = function (x, y, radius, sAng, eAng, ccw) {
      if (Math.abs(radius - 46) < 0.5) {
        if (!pCoord) pCoord = { x, y };
        else eCoord = { x, y };
      }
      return origArc(x, y, radius, sAng, eAng, ccw);
    };

    const origFillRect = ctx.fillRect.bind(ctx);
    ctx.fillRect = function (x, y, w, h) {
      if (y === 14 && h === 14 && x > 400 && w <= 240) {
        eHpRatio = Math.max(0, w / 240);
        if (extraShotLine && extraShotLine.ttl > 0 && pCoord && eCoord) {
          ctx.save();
          ctx.strokeStyle = extraShotLine.color;
          ctx.lineWidth = 4;
          ctx.setLineDash([8, 5]);
          ctx.beginPath();
          ctx.moveTo(pCoord.x, pCoord.y);
          ctx.lineTo(eCoord.x, eCoord.y);
          ctx.stroke();
          ctx.restore();
          extraShotLine.ttl -= 1;
        }
      }
      return origFillRect(x, y, w, h);
    };

    const tryLongRangeHit = () => {
      if (extraAtkCd > 0 || !pCoord || !eCoord) return;
      const wpId = localStorage.getItem(EQUIP_WP_KEY) || 'redpen';
      const spec = LONG_RANGE_SPECS[wpId];
      if (!spec) return;

      const dist = Math.hypot(eCoord.x - pCoord.x, eCoord.y - pCoord.y);
      if (dist <= 122 || dist > spec.range) return;

      extraAtkCd = 20;
      extraShotLine = { color: spec.color, ttl: 10 };

      const maxHp = 140;
      const nextHp = Math.max(0, Math.round(eHpRatio * maxHp) - spec.atk);
      const txEl = document.getElementById('vn-text');
      if (txEl) {
        txEl.textContent =
          '🎯 원거리 사거리 적중 (' + Math.round(dist) + 'px / 최대 ' + spec.range + 'px) — 추가 피해 -' + spec.atk + '!';
      }
      if (nextHp <= 0) {
        const sh = Math.max(0, Number(localStorage.getItem('siren432_blood_shards') || '300')) + 60;
        localStorage.setItem('siren432_blood_shards', String(sh));
        grantAutoEnd('e35', '원거리 제압 승리');
      }
    };

    canvas.addEventListener('mousedown', tryLongRangeHit);
    window.addEventListener('keydown', (e) => {
      if ((e.key || '').toLowerCase() === 'j' && document.body.contains(canvas)) {
        tryLongRangeHit();
      }
    });
  }

  // ② #4~#38 자동 해금 감시 + 열린 결말 꿈의 단서 판독기 렌더
  function evaluateAutoEndingsAndDreamClues() {
    const stageNum = Math.max(0, Number(localStorage.getItem(STAGE_KEY) || '0'));
    const wpId = localStorage.getItem(EQUIP_WP_KEY) || 'redpen';
    const beautyYes = Math.max(0, Number(localStorage.getItem(BEAUTY_YES_KEY) || '0'));

    let ownedWp = [];
    try {
      ownedWp = JSON.parse(localStorage.getItem(OWNED_WP_KEY) || '[]');
    } catch {}

    if (stageNum >= 1) {
      grantAutoEnd('e4', '1방 기록 확인');
      grantAutoEnd('e5', '1방 자물쇠 1930 해제');
    }
    if (stageNum >= 2) {
      grantAutoEnd('e7', '2방 소각로 조사');
      grantAutoEnd('e8', '2방 자물쇠 1945 해제');
    }
    if (stageNum >= 3) {
      grantAutoEnd('e10', '3방 금고 조사');
      grantAutoEnd('e11', '3방 자물쇠 0432 해제');
    }
    if (stageNum >= 4) {
      grantAutoEnd('e19', '4방 법정 대질');
      grantAutoEnd('e38', '4단계 모든 관문 돌파');
    }

    if (wpId === 'mother_letter') grantAutoEnd('e12', '어머니의 친필 밀서 장착');
    if (ownedWp.includes('pipe')) grantAutoEnd('e20', '소각로 쇠파이프 해금');
    if (ownedWp.includes('tape')) grantAutoEnd('e21', '432Hz 녹음 릴 해금');
    if (ownedWp.includes('mirror')) grantAutoEnd('e22', '깨진 거울 조각 해금');
    if (ownedWp.includes('dagger')) grantAutoEnd('e23', '1930년 은장도 해금');
    if (ownedWp.includes('abacus')) grantAutoEnd('e24', '황동 저승 주판 해금');
    if (ownedWp.includes('flaregun')) grantAutoEnd('e25', '광복군 신호 권총 해금');
    if (beautyYes >= 1) grantAutoEnd('e33', '최효선 미모 질문 호응');

    const sp = (document.getElementById('vn-speaker')?.textContent || '').trim();
    const tx = (document.getElementById('vn-text')?.textContent || '').trim();
    if (sp.includes('훼방')) grantAutoEnd('e6', '최효선 훼방 경험');
    if (sp.includes('은폐 봉인 해제')) grantAutoEnd('e9', '강세희 은폐 봉인 해제');
    if (sp.includes('432Hz 자물쇠 경보')) grantAutoEnd('e13', '432Hz 경보 발동');
    if (sp.includes('이중간첩')) grantAutoEnd('e15', '이중간첩 폭로');
    if (tx.includes('마루타')) grantAutoEnd('e16', '마루타 실험일지 추궁');
    if (tx.includes('731부대')) grantAutoEnd('e17', '731부대 위장잠입 탄핵');
    if (tx.includes('친일귀족')) grantAutoEnd('e18', '친일귀족집 조선인 아내 추궁');
    if (sp.includes('두바이쿠키')) grantAutoEnd('e26', '두바이쿠키 섭취');
    if (sp.includes('과일찹쌀떡')) grantAutoEnd('e27', '과일찹쌀떡 섭취');
    if (sp.includes('피자설기')) grantAutoEnd('e28', '피자설기 섭취');
    if (sp.includes('얼음 콜라')) grantAutoEnd('e29', '얼음 콜라 섭취');
    if (sp.includes('바닐라 아이스크림')) grantAutoEnd('e30', '바닐라 아이스크림 섭취');
    if (sp.includes('3연속 정답')) grantAutoEnd('e32', '돌발 심문 3연속 정답');
    if (sp.includes('결투 승리')) grantAutoEnd('e35', '1vs1 결투실 승리');
    if (tx.includes('특대 사골 육수')) grantAutoEnd('e36', '전투 아이템 사골 육수 사용');

    // 6방 통합 아카이브에 '열린 결말 · 꿈의 단서 조각 모음' 박스 표시
    const stage = document.getElementById('room-stage');
    if (!stage) return;
    const dexH3 = Array.from(stage.querySelectorAll('section.card h3')).find((el) =>
      (el.textContent || '').includes('통합 결말 도감')
    );
    if (!dexH3) return;
    const dexCard = dexH3.closest('section.card');
    if (!dexCard) return;

    const unlocked = readEnds();
    const collectedClues = unlocked.map((id) => DREAM_CLUE_FRAGMENTS[id]).filter(Boolean);

    let dreamBox = dexCard.querySelector('[data-open-dream-clues="1"]');
    if (!dreamBox) {
      dreamBox = document.createElement('div');
      dreamBox.dataset.openDreamClues = '1';
      dreamBox.style.cssText =
      'margin-bottom:10px;padding:11px 13px;border-radius:10px;border:1px dashed #f472b6;' +
'background:rgba(36,8,18,0.88);color:#fbcfe8;font-size:12.5px;line-height:1.6;' +
'display:flex;flex-direction:column;gap:5px;';
dexCard.insertBefore(dreamBox, dexH3.nextSibling);
}
dreamBox.replaceChildren();
const title = document.createElement('strong');
title.style.color = '#fde047';
title.textContent =
'🌙 열린 결말 단서 수집 (' + collectedClues.length + ' / ' + Object.keys(DREAM_CLUE_FRAGMENTS).length + ') — 모든 기록이 가리키는 하나의 흔적';
dreamBox.appendChild(title);
if (!collectedClues.length) {
const emp = document.createElement('div');
emp.textContent = '아직 수집된 꿈의 단서가 없습니다. 방 탐색·법정 변론·결투·간식·심문을 진행하면 단서 조각이 하나씩 모입니다.';
dreamBox.appendChild(emp);
} else {
collectedClues.slice(-5).forEach((line) => {
const row = document.createElement('div');
row.textContent = '• ' + line;
dreamBox.appendChild(row);
});
const openEndNote = document.createElement('div');
openEndNote.style.cssText = 'margin-top:4px;color:#fda4af;font-style:italic;';
openEndNote.textContent =
'※ 단서들은 모두 "원룸 책상 위에서 잠든 작가지망생 최효선이 꾼 꿈"을 가리키지만, 원고지 마지막 장의 결말은 끝내 확정되지 않은 채 열려 있습니다.';
dreamBox.appendChild(openEndNote);
}
}
setInterval(() => {
hookLongRangeArena();
evaluateAutoEndingsAndDreamClues();
}, 220);
})();
(() => {
  'use strict';

  const ENDS_KEY = 'siren432_archive_40';
  const EQUIP_WP_KEY = 'siren432_equipped_weapon';

  const FULL_DREAM_CLUES = {
    e4: '단서 조각 #04: 1930년 사망자 명부 용지 귀퉁이에 현대 문구점 바코드 스티커 자국이 희미하다.',
    e5: '단서 조각 #05: 구두 안창의 [NO.05] 잉크는 원룸 책상 위 다 닳은 붉은 볼펜 색과 똑같다.',
    e6: '단서 조각 #06: 복도에서 울리던 432Hz 잡음은 새벽 4시 32분 원룸 냉장고 모터 떨림과 주기가 같다.',
    e7: '단서 조각 #07: 소각로 배관의 매캐한 재 냄새는 식어 버린 드립 커피 찌꺼기 향과 겹친다.',
    e8: '단서 조각 #08: 항소 포기 각서 뒷면에는 공모전 심사평 "개연성 부족 · 탈락" 도장이 비친다.',
    e9: '단서 조각 #09: 강세희라는 이름은 원룸 책꽂이 시나리오 습작 노트의 등장인물 초안 표에 적혀 있다.',
    e10: '단서 조각 #10: 핏빛 골무는 바느질 상자가 아니라 밤새 원고를 고치다 굳은손을 주무르던 자국이다.',
    e11: '단서 조각 #11: 만주 독립군 송금 숫자 [0432]는 원룸 디지털 탁상시계가 멈춘 시각이다.',
    e12: '단서 조각 #12: 친일귀족집 조선인 아내 설정은 어젯밤까지 고쳐 쓰던 시대극 3막 시놉시스와 닮았다.',
    e13: '단서 조각 #13: 432Hz 경보음은 휴대폰 알람 앱의 기본 사이렌 프리셋 파형과 완전히 일치한다.',
    e14: '단서 조각 #14: 시간이 18초씩 거꾸로 감길 때마다 엎드려 자던 팔 저림이 현실 쪽에서 스며든다.',
    e15: '단서 조각 #15: 저승 감사원 출근부 양식은 작가지망생 최효선의 아르바이트 근태표 칸 수와 일치한다.',
    e16: '단서 조각 #16: 경성 마루타 실험병동 도면은 원룸 천장 벽지 얼룩의 윤곽선을 그대로 본떴다.',
    e17: '단서 조각 #17: 731부대 지령서의 한자 획순이 서툰 이유는 원고지 마감에 쫓겨 급히 휘갈겼기 때문이다.',
    e18: '단서 조각 #18: 법정의 호통 소리는 새벽 창문을 두드리는 빗소리와 구분이 가지 않는다.',
    e19: '단서 조각 #19: 이빨 빠진 붉은 인장은 책상 서랍 속 뚜껑 잃어버린 도장 인주와 맞물린다.',
    e20: '단서 조각 #20: 녹슨 쇠파이프의 금속음은 원룸 보일러 배관이 식으며 내는 소리와 닮았다.',
    e21: '단서 조각 #21: 432Hz 녹음 릴이 돌아가는 소리는 이어폰에서 흘러나오던 수면용 화이트노이즈다.',
    e22: '단서 조각 #22: 45도 기울어진 거울 속 얼굴은 밤샘 작업으로 다크서클이 짙어진 작가지망생의 표정이다.',
    e23: '단서 조각 #23: 은장도의 서늘한 감촉은 뺨을 대고 잠든 유리 책상 상판의 냉기였다.',
    e24: '단서 조각 #24: 복리 432% 주판 알 소리는 키보드 엔터키를 연타하던 손가락 리듬과 겹친다.',
    e25: '단서 조각 #25: 신호 권총의 섬광은 새벽녘 원룸 창틈으로 비친 가로등 점멸 빛이다.',
    e26: '단서 조각 #26: 두바이쿠키 부스러기는 어젯밤 편의점에서 사 온 야식 봉지 바닥에 실제로 남아 있다.',
    e27: '단서 조각 #27: 과일찹쌀떡의 쫀득한 감각은 잠결에 씹던 껌이 턱에 붙은 감각과 겹친다.',
    e28: '단서 조각 #28: 피자설기 치즈 냄새는 전자레인지에 돌려 두고 깜빡 잠든 편의점 도시락 향이다.',
    e29: '단서 조각 #29: 얼음 콜라의 탄산 소리는 김빠진 페트병 뚜껑이 느슨해진 소리였다.',
    e30: '단서 조각 #30: 병실의 한파는 새벽 기온이 떨어졌는데도 창문을 열어 둔 채 잠든 탓이다.',
    e31: '단서 조각 #31: 아폴로도로스의 명암법 메모는 미대 입시 시절 낡은 스케치북 첫 장에 적혀 있었다.',
    e32: '단서 조각 #32: 파라시오스의 커튼 일화는 공모전 도입부 에피그라프로 넣어 둔 문장이었다.',
    e33: '단서 조각 #33: "각도 무시 미모" 대사는 자존감이 바닥난 밤 스스로에게 적어 준 응원이었다.',
    e34: '단서 조각 #34: 432Hz 뽕짝 리듬은 알람으로 맞춰 둔 트로트 벨소리가 꿈속으로 새어 들어온 것이다.',
    e35: '단서 조각 #35: 1vs1 결투의 승패는 탈락 원고를 찢을지 다시 고칠지 싸우던 내면의 충돌이었다.',
    e36: '단서 조각 #36: 특대 사골 육수 냄새는 옆집에서 새벽부터 끓이던 곰탕 냄새가 환풍기로 넘어온 것이다.',
    e37: '단서 조각 #37: 유혹을 끝까지 뿌리친 기록은 타협 없이 첫 초고를 지키려던 작가의 고집과 닮았다.',
    e38: '단서 조각 #38: 모든 문이 열렸지만 원고지 마지막 장은 아직 백지다. 깨어날지, 꿈속에 남을지는 적혀 있지 않다.'
  };

  let showAllDreamClues = false;
  let lastShotSig = '';

  // ① 장거리·중거리 무기 발사 전용 효과음
  function playRangedWeaponSfx(wpId) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (wpId === 'flaregun') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.24);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      } else if (wpId === 'seal' || wpId === 'mother_letter') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.28);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(432, now);
        osc.frequency.exponentialRampToValueAtTime(216, now + 0.22);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      }

      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.31);
      setTimeout(() => ctx.close().catch(() => {}), 420);
    } catch {}
  }

  // ② 수집한 꿈의 단서 조각 전체 보기 / 접기 토글 UI
  function syncExpandableDreamClues() {
    const dreamBox = document.querySelector('#room-stage [data-open-dream-clues="1"]');
    if (!dreamBox) return;

    let unlocked = [];
    try {
      const arr = JSON.parse(localStorage.getItem(ENDS_KEY) || '[]');
      if (Array.isArray(arr)) unlocked = arr;
    } catch {}

    const clues = unlocked.map((id) => FULL_DREAM_CLUES[id]).filter(Boolean);
    if (clues.length <= 5) return;

    const sig = (showAllDreamClues ? 'ALL:' : 'TOP5:') + clues.length;
    if (dreamBox.dataset.renderSig === sig) return;
    dreamBox.dataset.renderSig = sig;

    const titleEl = dreamBox.firstElementChild;
    dreamBox.replaceChildren();
    if (titleEl) {
      titleEl.textContent =
        '🌙 열린 결말 단서 수집 (' + clues.length + ' / ' + Object.keys(FULL_DREAM_CLUES).length + ') — 모든 기록이 가리키는 하나의 흔적';
      dreamBox.appendChild(titleEl);
    }

    const visibleList = showAllDreamClues ? clues : clues.slice(-5);
    visibleList.forEach((line) => {
      const row = document.createElement('div');
      row.textContent = '• ' + line;
      dreamBox.appendChild(row);
    });

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn-ghost';
    toggleBtn.style.cssText = 'align-self:flex-start;margin-top:4px;font-size:12px;border-color:#f472b6;color:#fbcfe8;';
    toggleBtn.textContent = showAllDreamClues
      ? '▲ 최근 5개만 보기'
      : '▼ 수집한 단서 전체 보기 (' + clues.length + '개 모두 열람)';
    toggleBtn.onclick = () => {
      showAllDreamClues = !showAllDreamClues;
      delete dreamBox.dataset.renderSig;
      syncExpandableDreamClues();
    };
    dreamBox.appendChild(toggleBtn);

    const openEndNote = document.createElement('div');
    openEndNote.style.cssText = 'margin-top:2px;color:#fda4af;font-style:italic;';
    openEndNote.textContent =
      '※ 단서들은 모두 "원룸 책상 위에서 잠든 작가지망생 최효선이 꾼 꿈"을 가리키지만, 원고지 마지막 장의 결말은 끝내 확정되지 않은 채 열려 있습니다.';
    dreamBox.appendChild(openEndNote);
  }

  setInterval(() => {
    syncExpandableDreamClues();

    const tx = (document.getElementById('vn-text')?.textContent || '').trim();
    if (tx !== lastShotSig && tx.includes('원거리 사거리 적중')) {
      lastShotSig = tx;
      playRangedWeaponSfx(localStorage.getItem(EQUIP_WP_KEY) || 'redpen');
    }
  }, 140);
})();
(() => {
  'use strict';

  const EQUIP_WP_KEY = 'siren432_equipped_weapon';

  let pPos = null;
  let ePos = null;
  let afterimage = null;
  let lastShotText = '';

  function spawnWeaponAfterimage(wpId) {
    if (!pPos || !ePos) return;
    afterimage = {
      wpId,
      x1: pPos.x,
      y1: pPos.y,
      x2: ePos.x,
      y2: ePos.y,
      ttl: 18,
      maxTtl: 18
    };
  }

  function renderAfterimage(ctx, fx) {
    const progress = 1 - fx.ttl / fx.maxTtl;
    const alpha = Math.max(0, fx.ttl / fx.maxTtl);

    ctx.save();
    ctx.globalAlpha = alpha;

    if (fx.wpId === 'flaregun') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fx.x1, fx.y1);
      ctx.lineTo(fx.x2, fx.y2);
      ctx.stroke();

      for (let i = 0; i < 8; i += 1) {
        const ang = (Math.PI * 2 * i) / 8 + progress * 1.4;
        const dist = 12 + progress * 38;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.beginPath();
        ctx.arc(fx.x2 + Math.cos(ang) * dist, fx.y2 + Math.sin(ang) * dist, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.wpId === 'seal' || fx.wpId === 'mother_letter') {
      const size = 26 + progress * 34;
      ctx.strokeStyle = fx.wpId === 'seal' ? '#ef4444' : '#f472b6';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(fx.x2 - size / 2, fx.y2 - size / 2, size, size);

      ctx.beginPath();
      ctx.moveTo(fx.x2 - size * 0.35, fx.y2 - size * 0.35);
      ctx.lineTo(fx.x2 + size * 0.35, fx.y2 + size * 0.35);
      ctx.moveTo(fx.x2 + size * 0.35, fx.y2 - size * 0.35);
      ctx.lineTo(fx.x2 - size * 0.35, fx.y2 + size * 0.35);
      ctx.stroke();
    } else {
      const r1 = 16 + progress * 44;
      const r2 = 8 + progress * 28;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fx.x2, fx.y2, r1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(fx.x2, fx.y2, r2, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function hookAfterimageLayer() {
    const stage = document.getElementById('room-stage');
    const canvas = stage && stage.querySelector('canvas');
    if (!canvas || canvas.dataset.afterimageHooked === '1') return;
    canvas.dataset.afterimageHooked = '1';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const origClear = ctx.clearRect.bind(ctx);
    ctx.clearRect = function (x, y, w, h) {
      pPos = null;
      ePos = null;
      return origClear(x, y, w, h);
    };

    const origArc = ctx.arc.bind(ctx);
    ctx.arc = function (x, y, radius, sAng, eAng, ccw) {
      if (Math.abs(radius - 46) < 0.5) {
        if (!pPos) pPos = { x, y };
        else ePos = { x, y };
      }
      return origArc(x, y, radius, sAng, eAng, ccw);
    };

    const origFillRect = ctx.fillRect.bind(ctx);
    ctx.fillRect = function (x, y, w, h) {
      origFillRect(x, y, w, h);
      if (y === 14 && h === 14 && x > 400 && w <= 240 && afterimage && afterimage.ttl > 0) {
        renderAfterimage(ctx, afterimage);
        afterimage.ttl -= 1;
      }
    };
  }

  setInterval(() => {
    hookAfterimageLayer();

    const tx = (document.getElementById('vn-text')?.textContent || '').trim();
    if (tx !== lastShotText && tx.includes('원거리 사거리 적중')) {
      lastShotText = tx;
      spawnWeaponAfterimage(localStorage.getItem(EQUIP_WP_KEY) || 'redpen');
    }
  }, 120);
})();
(() => {
  'use strict';

  const STAGE_KEY = 'siren432_escape_stage';

  function sanitizeNotebookSpoilers() {
    const panel = document.getElementById('case-notebook-panel');
    if (!panel || panel.style.display === 'none') return;

    const cleared = Math.max(0, Math.min(4, Number(localStorage.getItem(STAGE_KEY) || '0')));
    const cards = Array.from(panel.querySelectorAll('.dex-card'));

    // 1) '사건 기록' 탭: 3/4에서 어머니(친일귀족·임시정부 돈줄) 스포일러 제거 -> 4/4 이후에만 공개
    cards.forEach((card) => {
      const strong = card.querySelector('strong');
      const bodyEl = strong && strong.nextElementSibling;
      if (!strong || !bodyEl) return;

      const title = (strong.textContent || '').trim();
      if (title.includes('#3')) {
        strong.textContent = '확인된 사실 #3 · 반려된 만주 송금 영수증';
        bodyEl.textContent =
          '금고 속 낡은 바늘쌈과 만주 송금 영수증이 발견됐다. 자금의 실제 출처와 봉인 배후는 아직 안개 속에 가려져 있다.';
      }
      if (title.includes('최종 기록')) {
        if (cleared < 4) {
          strong.textContent = '🔒 4방 클리어 후 공개되는 기밀 조서';
          bodyEl.textContent = '염라대왕 법정 심리를 마친 뒤에야 자금 주인과 두 여자의 혈연 진실이 열립니다.';
        } else {
          strong.textContent = '확인된 진실 #4 · 임시정부 돈줄과 이부자매 오해의 전말';
          bodyEl.textContent =
            '금고 자금의 주인은 친일귀족집 조선인 아내이자 임시정부·독립군 비밀 돈줄이었던 강세희 어머니였다. 또한 최효선과 강세희는 얽힌 기록 탓에 이부자매인 줄 알았으나 혈연이 아닌 별개의 인물이었다.';
        }
      }
    });

    // 2) '인물 관계도' 탭: 4/4 이전에는 강세희 어머니·이부자매 관계 스포일러 숨김
    const relGrid = panel.querySelector('.grid-2');
    if (!relGrid) return;

    Array.from(relGrid.children).forEach((card) => {
      const nameEl = card.querySelector('strong');
      const descEl = card.lastElementChild;
      if (!nameEl || !descEl) return;
      const name = (nameEl.textContent || '').trim();

      if (name === '강세희') {
        descEl.textContent =
          cleared >= 4
            ? '731부대 지원 위장잠입자. 친일귀족집 조선인 아내로서 임시정부 돈줄을 댄 어머니와 다른 길을 걸었으며, 최효선과는 이부자매인 줄 알았으나 혈연이 아니었다.'
            : '731부대 실험 데이터를 돕기 위해 위장잠입한 인물. 1930년 기록과 얽혀 최효선과 묘한 관계를 보이지만 정확한 가족 관계는 봉인돼 있다.';
      }
      if (name === '최효선') {
        descEl.textContent =
          cleared >= 4
            ? '1930년 사망 기록 뒤에 숨은 이중간첩. 강세희와 이부자매인 줄 알았던 오해가 풀린 뒤에도 마지막 진실은 꿈의 잔상으로 남는다.'
            : '1930년 사망 기록 뒤에 숨어 이승 실험실과 저승 명부 양쪽에서 실적을 챙기는 이중간첩이다.';
      }
    });
  }

  setInterval(sanitizeNotebookSpoilers, 160);
})();