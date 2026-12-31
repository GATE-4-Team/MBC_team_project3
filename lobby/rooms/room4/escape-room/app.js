(() => {
  'use strict';

 window.SIREN_AI_ENDPOINT = '';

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
    ownedItem: 'siren432_owned_battle_items_v2',
    dailyDate: 'siren432_daily_point_date',
    dailyHours: 'siren432_daily_point_hours',
    affectionPts: 'siren432_choi_affection_pts'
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
    { id: 'flash', name: '432Hz 섬광탄', cost: 80, desc: '다음 공격 2배 피해 · 적 기절' },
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
      dossierTitle: '🔒 [봉인 장부 #03] 출처 불명의 만주 송금 영수증',
      dossierBody: '금고 속 낡은 바늘쌈과 만주 송금 영수증이 발견됐다. 자금의 실제 출처와 1930년·1945년 명부가 얽힌 배후는 4방 법정 심리를 거쳐야 드러난다.',
      dossierClash: '강세희 (손을 떨며): "이 바늘쌈과 영수증은… 아직 법정에서 밝힐 수 없어요. 최효선 쌤과는 아무 사이도 아니라고요!"'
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
    // [1] 황당 넌센스 (24문항)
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
    { kind: '황당 넌센스', q: '어부들이 가장 싫어하는 가수는?', ok: '배철수', no: '나훈아' },
    { kind: '황당 넌센스', q: '세상에서 가장 뜨거운 과일은?', ok: '천도복숭아 (1000도)', no: '불닭망고' },
    { kind: '황당 넌센스', q: '차가 울면 뭐가 될까?', ok: '잉카 (인카)', no: '카니발' },
    { kind: '황당 넌센스', q: '할아버지가 가장 좋아하는 돈은?', ok: '할머니', no: '오만원권' },
    { kind: '황당 넌센스', q: '세상에서 가장 야한 채소는?', ok: '버섯 (벗어)', no: '오이' },
    { kind: '황당 넌센스', q: '눈사람의 반대말은?', ok: '일어선사람', no: '불사람' },
    { kind: '황당 넌센스', q: '비가 자기소개할 때 하는 말은?', ok: '나비야', no: '장마입니다' },
    { kind: '황당 넌센스', q: '세상에서 가장 빠른 닭은?', ok: '후다닥', no: '양념치킨' },
    { kind: '황당 넌센스', q: '광부가 가장 많은 나라는?', ok: '케냐', no: '가나' },
    { kind: '황당 넌센스', q: '병아리가 가장 잘 먹는 약은?', ok: '삐약', no: '타이레놀' },
    { kind: '황당 넌센스', q: '딸기가 도망가면?', ok: '딸기잼', no: '딸기우유' },
    { kind: '황당 넌센스', q: '왕이 궁에 들어가기 싫을 때 하는 말은?', ok: '궁시렁 궁시렁', no: '퇴근하겠다' },

    // [2] 731호 B급 병맛 상황극 & 고대 미술사 (10문항)
    { kind: '731호 병맛 상황극', q: '새벽 04:32에 432Hz 스피커에서 갑자기 트로트 메들리가 터져 나왔다! 가장 합리적인 원인은?', ok: '염라대왕님이 블루투스 연결을 잘못 누르셨다', no: '1945년 라디오 주파수 혼선이다' },
    { kind: '731호 병맛 상황극', q: '최효선이 1930년 사망자 명부에 이름을 올리고도 1945년에 멀쩡히 월급을 타간 비결은?', ok: '저승 파견직 야간 수당과 연차 수당을 이중 청구했다', no: '동명이인 사촌 언니가 대리 출근했다' },
    { kind: '731호 병맛 상황극', q: '서진우가 진지한 표정으로 압수한 [기밀 봉투]를 열어보니 그 안에 들어있던 것은?', ok: '두바이쿠키 1+1 할인 쿠폰과 피자설기 영수증', no: '관동군 제731부대 극비 설계도' },
    { kind: '731호 병맛 상황극', q: '강세희가 법정에서 눈물을 닦으며 꺼낸 명주 손수건 구석에 실제로 수놓아진 글자는?', ok: '이기는 편 우리 편 · 수임료 선불', no: '대한독립 만세' },
    { kind: '731호 병맛 상황극', q: '염라대왕이 재판 도중 갑자기 휴정을 선언하고 뛰어간 곳은?', ok: '구내식당 특대 사골 설렁탕 깍두기 리필 코너', no: '지옥불 보일러실 온도 점검' },
    { kind: '731호 병맛 상황극', q: '731호 자물쇠가 3번 틀렸는데도 폭발하지 않고 삐걱거리기만 하는 진짜 이유는?', ok: '경성병원 시설관리팀 예산 삭감으로 경보기 배터리가 닳았다', no: '수호령이 자물쇠를 보호하고 있다' },
    { kind: '혼합 추리 · 고대 미술사', q: '기원전 5세기 아테네에서 명암법(스키아그라피아)을 창시해 그림자 화가라 불린 화가는?', ok: '아폴로도로스', no: '제욱시스' },
    { kind: '혼합 추리 · 고대 미술사', q: '알렉산드로스 대왕이 초상화 제작을 독점 허락한 고대 그리스 화가는?', ok: '아펠레스', no: '파라시오스' },
    { kind: '혼합 추리 · 고대 미술사', q: '제욱시스가 그린 포도를 새들이 쪼아 먹자 커튼 그림으로 되받아친 화가는?', ok: '파라시오스', no: '폴리그노토스' },
    { kind: '혼합 추리 · 고대 미술사', q: '강세희 어머니(친일귀족집 조선인 아내)의 군자금 영수증이 반려된 황당한 사유는?', ok: '간이과세자 도장 누락', no: '한자 획수 오타' },

    // [3] 고난이도 최효선 미모 심리 함정 (3지선다: 1개만 생존 통과, 2개는 함정)
    {
      kind: '최효선 고난이도 미모 심문',
      q: '최효선 (붉은 볼펜을 턱에 대며): "솔직히 강세희 쌤이랑 저 중에 1930년 경성 모던걸 1등은 누구예요?"',
      opts: [
        '강세희 쌤은 법전 모델, 효선 쌤은 경성 화보 1면이라 비교 불가죠',
        '당연히 효선 쌤이 압도적 1등이죠! (찬양 과다)',
        '둘 다 1930년 흑백사진이라 화질이 구려서 판정 보류입니다'
      ],
      safeIdx: 0
    },
    {
      kind: '최효선 고난이도 미모 심문',
      q: '최효선 (거울을 들이밀며): "432Hz 잡음 때문에 병실 유리가 떨리는데도 제 이목구비는 흔들림 없죠?"',
      opts: [
        '이목구비가 너무 뚜렷해서 거울이 먼저 기죽었습니다',
        '유리 진동 주파수랑 쌤 얼굴 각도가 정확히 상쇄 간섭을 일으켜서 완벽해 보입니다',
        '형광등이 깜빡여서 얼굴이 잔상으로 겹쳐 보입니다'
      ],
      safeIdx: 1
    },
    {
      kind: '최효선 고난이도 미모 심문',
      q: '최효선 (소복 소매를 정리하며): "이 복장으로 이승 병원 복도 걸어가면 다들 귀신인 줄 알까요, 여배우인 줄 알까요?"',
      opts: [
        '촬영장 스태프들이 대본 들고 뛰어올 여배우 비주얼이죠',
        '분장팀이 퇴근 안 한 공포영화 주연 배우 같아서 조명만 바꾸면 완벽합니다',
        '당장 112에 신고 들어가서 사이렌 울릴 비주얼입니다'
      ],
      safeIdx: 1
    },
    {
      kind: '최효선 고난이도 미모 심문',
      q: '최효선 (야근 차트를 흔들며): "밤새 04:32 야근했는데도 다크서클 하나 없는 비결이 뭐라고 생각해요?"',
      opts: [
        '타고난 1930년 귀족 유전자 덕분이죠',
        '원래 저승 파견직이라 잠을 안 자서 다크서클이 생길 틈이 없으신 거죠',
        '다크서클이 짙어서 아예 스모키 화장처럼 보이는 겁니다'
      ],
      safeIdx: 1
    },
    {
      kind: '최효선 고난이도 미모 심문',
      q: '최효선 (눈을 가늘게 뜨며): "제가 지금 붉은 볼펜으로 이마에 도장 찍으려는데, 제 손끝 각도가 예술이지 않아요?"',
      opts: [
        '붓글씨 명필가처럼 각도가 살아있는데, 제 이마 말고 차트에 찍으시면 국보급입니다',
        '손가락 모델 하셔도 될 만큼 완벽한 각도입니다! 찍어주세요!',
        '수전증이 오신 것 같으니 볼펜 내려놓으세요'
      ],
      safeIdx: 0
    },
    {
      kind: '최효선 고난이도 미모 심문',
      q: '최효선 (속삭이며): "이 미모에 1박 연장 각서까지 무료로 내어드리는데, 도장 안 찍으시면 후회하실 텐데요?"',
      opts: [
        '당장 열 번 찍고 VIP 연박하겠습니다!',
        '미모는 국보급이지만 각서 약관 432조에 공정거래법 위반 소지가 있어 변호사 검토 후 찍겠습니다',
        '각서 종이가 눅눅해서 인주가 번지니 안 찍습니다'
      ],
      safeIdx: 1
    }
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
notebookOpen: false,
notebookTab: 'notes',
sabotageIdx: 0,
sabotageTick: 0,
foundClues: { room1: new Set(), room2: new Set(), room3: new Set(), room4: new Set() },
doorOpen: { room1: false, room2: false, room3: false, room4: false },
inventory: new Array(),
sealedItems: new Set(),
pickedChips: new Array(),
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
quizOrder: new Array(),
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
// 로비(iframe) 안에서만 신호를 보냄. 받는 쪽은 frontend/src/flow.js 의 onGameMessage. 게임만 따로 열면 아무것도 안 보냄
const inLobby = window.parent !== window;
const toLobby = (msg) => { if (inLobby) window.parent.postMessage(msg, '*'); };
// 로비 설정의 '스토리 안보기': 오프닝과 끝 결말 창(2.8초 뒤에 뜸) 없이 넘어감
const storyOff = inLobby && JSON.parse(localStorage.getItem('esc_settings') || '{}').anim === 'short';
const tellTime = () => toLobby({ type: 'room-time', left: state.timerSec });
// 판이 끝남(탈출·시간 초과). 로비가 바로 화면을 바꾸므로 결말 창을 닫을 때 알리고, 닫지 않아도 20초 뒤엔 알림. 먼저 난 결말 하나만 보냄
let leaveToLobby = null;
function endInLobby(msg) {
if (!inLobby || leaveToLobby) return;
let sent = false;
leaveToLobby = () => {
if (sent) return;
sent = true;
toLobby(msg);
};
setTimeout(leaveToLobby, storyOff ? 2000 : 20000);
}
let audioCtx = null;
let masterGain = null;
let droneOscA = null;
let droneOscB = null;
function getAudioCtx() {
if (!audioCtx) {
const Ctx = window.AudioContext || window.webkitAudioContext;
if (!Ctx) return null;
audioCtx = new Ctx();
}
if (audioCtx.state === 'suspended') {
audioCtx.resume().catch(() => {});
}
return audioCtx;
}
function ensureHorrorAudio() {
const ctx = getAudioCtx();
if (!ctx || masterGain) return;
masterGain = ctx.createGain();
masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
masterGain.connect(ctx.destination);
const filter = ctx.createBiquadFilter();
filter.type = 'lowpass';
filter.frequency.setValueAtTime(240, ctx.currentTime);
filter.connect(masterGain);
droneOscA = ctx.createOscillator();
droneOscA.type = 'sine';
droneOscA.frequency.setValueAtTime(65.41, ctx.currentTime);
droneOscB = ctx.createOscillator();
droneOscB.type = 'triangle';
droneOscB.frequency.setValueAtTime(98.0, ctx.currentTime);
const mix = ctx.createGain();
mix.gain.setValueAtTime(0.45, ctx.currentTime);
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
const freqs = new Array(73.42, 82.41, 73.42, 98.0);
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
new Array(0, 0.24).forEach((offset, idx) => {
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
const ctx = getAudioCtx();
if (!ctx) return;
const notes = new Array(261.63, 329.63, 392.0, 329.63, 440.0, 392.0, 329.63, 293.66);
let step = 0;
const t = setInterval(() => {
if (step >= notes.length) {
clearInterval(t);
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
}
function playDoorSfx() {
const ctx = getAudioCtx();
if (!ctx) return;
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
}
function play432Alarm() {
const ctx = getAudioCtx();
if (!ctx) return;
const now = ctx.currentTime;
new Array(432, 438).forEach((freq, idx) => {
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
   // [참교육 발동(indi_choi.jpg) 전용 & 1·2·3방 스토리 대화 스탠딩 연출]
  let sideCastTimer = null;
  function showContextualCharacter(speaker, text) {
    const combined = (speaker || '') + ' ' + (text || '');
    const isCounter = /참교육|역습|퇴직금 환수|성수 세례/.test(combined);

    // 1. 미니게임(arcade) 탭에서는 일반 팝업을 띄우지 않고, 오직 [참교육 발동] 순간에만 indi_choi.jpg 출력
    if (!isCounter && !new Array('room1', 'room2', 'room3').includes(state.tab)) {
      const oldDock = document.getElementById('contextual-side-cast');
      if (oldDock) oldDock.remove();
      return;
    }

    let charData = null;

    if (isCounter) {
      // 오직 [💥 참교육 발동!] 순간에만 새로 추가한 indi_choi.jpg 등장
      charData = {
        name: '최효선',
        role: '참교육 역습 직격!',
        img: 'images/indi_choi.jpg',
        color: '#fde047'
      };
    } else if (/최효선|효선|괴롭힘|유혹|묘약|입술|연박|훼방/.test(combined)) {
      charData = {
        name: '최효선',
        role: '1930년 간호사',
        img: 'images/nurse.jpg',
        color: '#f43f5e'
      };
    } else if (/서진우|진우|잠입|무전|추적/.test(combined)) {
      charData = { name: '서진우', role: '731호 추적자', img: 'images/jinwoo.jpg', color: '#38bdf8' };
    } else if (/강세희|세희|변호|장부|법정|변론/.test(combined)) {
      charData = { name: '강세희', role: '가짜 변호인', img: 'images/sehee.jpg', color: '#f472b6' };
    }

    let dock = document.getElementById('contextual-side-cast');
    if (!charData) {
      if (dock) dock.remove();
      return;
    }

    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'contextual-side-cast';
      document.body.appendChild(dock);
    }

    clearTimeout(sideCastTimer);
    dock.replaceChildren();
    dock.style.cssText =
      'position:fixed;bottom:200px;left:28px;' +
      'z-index:18000;width:min(235px, 46vw);padding:10px;border-radius:14px;' +
      'border:2px solid ' + charData.color + ';background:rgba(10,2,5,0.95);' +
      'box-shadow:0 12px 36px rgba(0,0,0,0.92);display:flex;flex-direction:column;align-items:center;gap:6px;' +
      'transition:opacity 0.25s ease;pointer-events:auto;';

    const closeMini = document.createElement('button');
    closeMini.type = 'button';
    closeMini.textContent = '×';
    closeMini.style.cssText =
      'position:absolute;top:5px;right:7px;padding:0 5px;border:none;background:transparent;' +
      'color:#fca5a5;font-size:16px;font-weight:900;cursor:pointer;';
    closeMini.onclick = () => dock.remove();

    const im = document.createElement('img');
    im.src = charData.img;
    im.alt = charData.name;
    im.style.cssText =
      'width:100%;height:295px;object-fit:cover;object-position:center top;border-radius:10px;';

    const nm = document.createElement('strong');
    nm.style.cssText = 'font-size:13.5px;color:' + charData.color + ';';
    nm.textContent = charData.name;

    const rl = document.createElement('span');
    rl.style.cssText = 'font-size:11.5px;color:#fecaca;';
    rl.textContent = charData.role;

    dock.append(closeMini, im, nm, rl);

    sideCastTimer = setTimeout(() => {
      if (document.body.contains(dock)) dock.remove();
    }, 5000);
  }



  function say(sp, tx, bgm) {
    document.getElementById('vn-speaker').textContent = sp;
    document.getElementById('vn-text').textContent = tx;
    logLine(sp + ' · ' + tx);
    showContextualCharacter(sp, tx);
    if (bgm && state.bgmEnabled) {
      ensureHorrorAudio();
      play432Alarm();
    }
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
// 결말 id 는 room4/config.js info.endings 세 번째 값과 같아야 함. 탈출(e48)은 로비가 escape-clear 를 받고 스스로 기록
if (id !== 'e48' && !leaveToLobby) toLobby({ type: 'room-ending', id });
const list = readJson(KEYS.ends, new Array());
if (!list.includes(id)) {
list.push(id);
writeJson(KEYS.ends, list);
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 100);
logLine('🏅 결말 해금: #' + id.replace('e', '') + ' (혈석 +100)');
}
    if (showDream || ABYSS_SET.has(id)) {
      setTimeout(() => showDreamOverlay(id === 'e48'), 2800);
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
'display:flex;align-items:center;justify-content:center;background:#040102;pointer-events:auto;';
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
ov.replaceChildren();
ov.style.cssText = '';
ov.classList.add('hidden');
if (onDone) onDone();
}, 1450);
}
  // [플레이어 흔들림 3/3 도달 -> 숨겨진 지옥불 연박 결말 #49 발동]
  function showJinwooFallOverlay() {
    const ov = document.getElementById('dream-ov');
    if (!ov) return;
    if (typeof play432Alarm === 'function') play432Alarm();
    if (typeof playDramaticClimaxBgm === 'function') playDramaticClimaxBgm(12);
    unlockEnd('e49', false);

    ov.replaceChildren();
    ov.style.cssText =
      'position:fixed;inset:0;z-index:30000;display:flex;align-items:center;justify-content:center;padding:16px;' +
      'background:radial-gradient(circle at 50% 38%, rgba(185,28,28,0.92), rgba(5,1,2,0.98));pointer-events:auto;';

    const card = document.createElement('div');
    card.className = 'dream-card';
    card.style.cssText = 'max-width:460px;width:92%;border-color:#fde047;box-shadow:0 0 55px rgba(239,68,68,0.9);';

    const badge = document.createElement('strong');
    badge.style.cssText = 'color:#fde047;font-size:14px;';
    badge.textContent = '🔥 숨겨진 배드 엔딩 #49 · 최효선 지옥불 연박 함락 (3/3)';

    const av = document.createElement('img');
    av.src = 'images/nurse.jpg';
    av.alt = '최효선';
    av.style.cssText = 'width:96px;height:120px;margin:0 auto;object-fit:cover;object-position:center top;border-radius:12px;border:2px solid #fde047;';

    const msg = document.createElement('p');
    msg.style.cssText = 'margin:0;font-size:13.5px;line-height:1.6;color:#fef2f2;';
    msg.textContent =
      '최효선 (붉은 볼펜으로 당신의 손등에 영구 연박 도장을 찍으며): "결국 제 유혹과 괴롭힘을 못 이기고 넘어가셨네요? ' +
      '이제 이승으로 돌아가는 문은 영원히 닫혔어요. 지옥불 731호에서 저랑 평생 단둘이 함께해요~♥"';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-danger';
    closeBtn.textContent = '🔥 숨겨진 결말 #49 기록 확인 & 정신 차리기';
    closeBtn.onclick = () => {
      ov.style.cssText = '';
      ov.classList.add('hidden');
      state.hp = 15;
      state.contam = 90;
      say('🔥 숨겨진 배드 엔딩 #49 해금!', '최효선의 집착과 유혹에 완전히 함락되어 지옥불 연박 계약이 도감에 기록되었습니다.', false);
      syncTopHud();
    };

    card.append(badge, av, msg, closeBtn);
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
    // [최효선 괴롭힘 스택 & 24종 극한 자극·멘탈 붕괴 방해 공작 시스템]
  function triggerChoiPrank() {
    if (typeof playComedyPrankBgm === 'function') playComedyPrankBgm(5);
    const prankCnt = setNum('siren432_choi_prank_stack', getNum('siren432_choi_prank_stack', 0) + 1);
    const kind = Math.floor(Math.random() * 24);

    if (kind === 0) {
      const ink = document.createElement('div');
      ink.style.cssText =
        'position:fixed;inset:0;z-index:28000;pointer-events:none;display:flex;align-items:center;justify-content:center;' +
        'font-size:32px;font-weight:900;color:rgba(244,63,94,0.55);transform:rotate(-12deg);text-shadow:0 0 18px #be123c;';
      ink.textContent = '✒️ 최효선: 오늘도 731호 연박 확정~♥ (탈출 불가)';
      document.body.appendChild(ink);
      setTimeout(() => ink.remove(), 3000);
      say('✒️ 최효선 괴롭힘 #1 · 붉은 볼펜 낙서 (' + prankCnt + '/5스택)', '최효선: "어머, 앞이 잘 안 보이시죠? 제 붉은 볼펜 자국 좀 구경하세요~"', false);
    } else if (kind === 1) {
      const stolen = Math.min(25, getNum(KEYS.shards, 300));
      setNum(KEYS.shards, getNum(KEYS.shards, 300) - stolen);
      say('💸 최효선 괴롭힘 #2 · 야간 수당 선불 차감 (' + prankCnt + '/5스택)', '최효선: "특별 간호비로 혈석 ' + stolen + '개 미리 챙겨갈게요~ 약 오르시죠?"', false);
    } else if (kind === 2) {
      state.timerSec = Math.max(15, state.timerSec - 12);
      say('⏱️ 최효선 괴롭힘 #3 · 당직 시계 바늘 돌리기 (' + prankCnt + '/5스택)', '최효선: "04:32까지 시간이 너무 많네요? 시계 바늘 12초만 앞으로 확 돌릴게요!"', false);
    } else if (kind === 3) {
      state.contam = Math.min(100, state.contam + 7);
      if (typeof play432Alarm === 'function') play432Alarm();
      say('🎶 최효선 괴롭힘 #4 · 귓가 432Hz 휘파람 (' + prankCnt + '/5스택)', '최효선: "휘이잉~ 집중 깨지셨죠? 432Hz 세뇌 파동이 머릿속에 스며들었네요!" (오염 +7%)', false);
      checkThresholds();
    } else if (kind === 4) {
      document.body.style.transition = 'transform 0.45s ease';
      document.body.style.transform = 'rotate(180deg)';
      setTimeout(() => { document.body.style.transform = ''; }, 4000);
      say('🙃 최효선 괴롭힘 #5 · 중력 역전 물구나무 (' + prankCnt + '/5스택)', '최효선: "세상을 거꾸로 보면 비밀번호가 보일까요? 4초만 버텨보세요~!"', false);
    } else if (kind === 5) {
      for (let i = 0; i < 8; i += 1) {
        const stamp = document.createElement('button');
        stamp.type = 'button';
        const topPct = 15 + Math.floor(Math.random() * 66);
        const leftPct = 8 + Math.floor(Math.random() * 76);
        const rot = -28 + Math.floor(Math.random() * 56);
        stamp.style.cssText =
          'position:fixed;top:' + topPct + '%;left:' + leftPct + '%;z-index:28500;padding:10px 14px;' +
          'border-radius:12px;border:2px solid #fda4af;background:rgba(159,18,57,0.95);color:#fff;' +
          'font-size:15px;font-weight:900;box-shadow:0 6px 20px rgba(0,0,0,0.7);cursor:pointer;' +
          'transform:rotate(' + rot + 'deg);';
        stamp.textContent = '💋 연박 승인 도장 (클릭해 닦기)';
        stamp.onclick = () => stamp.remove();
        document.body.appendChild(stamp);
        setTimeout(() => { if (document.body.contains(stamp)) stamp.remove(); }, 8000);
      }
      say('💋 최효선 괴롭힘 #6 · 붉은 입술 도장 8연타 (' + prankCnt + '/5스택)', '최효선: "화면 전체에 제 도장 8개 찍어놨어요! 답답하면 일일이 클릭해서 닦아내세요~"', false);
    } else if (kind === 6) {
      const dodgeBtn = document.createElement('button');
      dodgeBtn.type = 'button';
      dodgeBtn.style.cssText =
        'position:fixed;top:45%;left:50%;transform:translate(-50%,-50%);z-index:28800;padding:14px 20px;' +
        'border-radius:12px;border:2px solid #fde047;background:#991b1b;color:#fde047;font-size:14px;font-weight:900;' +
        'box-shadow:0 0 30px rgba(220,38,38,0.85);cursor:pointer;transition:top 0.15s ease, left 0.15s ease;';
      let dodges = 0;
      dodgeBtn.textContent = '🚨 효선이 [1방 리셋] 누르기 직전! 클릭해 저지! (3회)';
      const moveAway = () => {
        if (dodges < 2) {
          dodges += 1;
          dodgeBtn.style.top = (22 + Math.random() * 54) + '%';
          dodgeBtn.style.left = (18 + Math.random() * 62) + '%';
          dodgeBtn.textContent = '😜 메롱~ 못 잡겠지? 한 번 더 클릭! (' + (3 - dodges) + '회 남음)';
        } else {
          dodgeBtn.remove();
          say('😜 최효선 괴롭힘 #7 · 가짜 리셋 장난 (' + prankCnt + '/5스택)', '최효선: "푸하핫! 진짜 1방으로 초기화되는 줄 알고 심장 철렁하셨죠? 메롱~"', false);
        }
      };
      dodgeBtn.onmouseenter = moveAway;
      dodgeBtn.onclick = moveAway;
      document.body.appendChild(dodgeBtn);
      setTimeout(() => { if (document.body.contains(dodgeBtn)) dodgeBtn.remove(); }, 7000);
      say('🚨 최효선 괴롭힘 #7 · 강제 초기화 협박 (' + prankCnt + '/5스택)', '최효선이 리셋 버튼 위에 손을 올렸습니다! 도망치는 버튼을 잡아 저지하세요!', false);
    } else if (kind === 7) {
      const chatInp = document.getElementById('live-chat-input');
      if (chatInp) {
        chatInp.value = '최효선 간호사님 너무 예뻐서 오늘 731호에서 평생 연박하고 싶어요♥';
        chatInp.focus();
      }
      say('📝 최효선 괴롭힘 #8 · 채팅창 손가락 조종 (' + prankCnt + '/5스택)', '최효선: "어머, 채팅창에 진심을 적어두셨네요? 그대로 [전송] 버튼만 누르시면 돼요~♥"', false);
    } else if (kind === 8) {
      let shakeTicks = 0;
      const shakeIv = setInterval(() => {
        shakeTicks += 1;
        if (shakeTicks >= 40) {
          clearInterval(shakeIv);
          document.body.style.transform = '';
          return;
        }
        const dx = (Math.random() - 0.5) * 22;
        const dy = (Math.random() - 0.5) * 22;
        document.body.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
      }, 85);
      if (typeof play432Alarm === 'function') play432Alarm();
      say('🫨 최효선 괴롭힘 #9 · 432Hz 우퍼 지진 테러 (' + prankCnt + '/5스택)', '최효선: "스피커 볼륨 최대로 올렸어요! 손 떨려서 버튼 제대로 누르실 수 있겠어요?"', false);
    } else if (kind === 9) {
      const modal = document.createElement('div');
      modal.style.cssText =
        'position:fixed;inset:0;z-index:29200;display:flex;align-items:center;justify-content:center;' +
        'background:rgba(8,1,3,0.9);padding:16px;';
      const card = document.createElement('div');
      card.className = 'dream-card';
      card.style.cssText = 'max-width:400px;width:92%;border-color:#fde047;text-align:center;';
      const title = document.createElement('strong');
      title.style.color = '#fde047';
      title.textContent = '📜 [긴급] 731호 무기한 연박 동의서';
      const bodyTxt = document.createElement('p');
      bodyTxt.style.fontSize = '13px';
      bodyTxt.textContent = '최효선: "자, 탈출은 포기하고 저랑 731호에서 평생 함께하겠다고 서명하세요~ 거절 버튼은 안 눌릴걸요?"';
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:10px;justify-content:center;position:relative;min-height:44px;';
      const yesBtn = document.createElement('button');
      yesBtn.type = 'button';
      yesBtn.className = 'btn-danger';
      yesBtn.textContent = '💘 네, 평생 연박합니다♥';
      const noBtn = document.createElement('button');
      noBtn.type = 'button';
      noBtn.className = 'btn-ghost';
      noBtn.textContent = '❌ 싫어요 (거절)';
      yesBtn.onclick = () => {
        noBtn.remove();
        modal.remove();
        const nextT = setNum(KEYS.jinwooTempt, getNum(KEYS.jinwooTempt, 0) + 1);
        syncTopHud();
        if (nextT >= 3) {
          setNum(KEYS.jinwooTempt, 0);
          showJinwooFallOverlay();
          return;
        }
        say('💘 강제 연박 서명 완료! (' + nextT + '/3)', '최효선: "역시 제 곁에 남으실 줄 알았어요~♥"', false);
      };
      const dodgeNo = () => {
        noBtn.style.position = 'fixed';
        noBtn.style.top = (20 + Math.random() * 60) + '%';
        noBtn.style.left = (20 + Math.random() * 60) + '%';
        noBtn.style.zIndex = '29300';
      };
      noBtn.onmouseenter = dodgeNo;
      noBtn.onclick = () => { noBtn.remove(); modal.remove(); };
      row.append(yesBtn, noBtn);
      card.append(title, bodyTxt, row);
      modal.appendChild(card);
      document.body.appendChild(modal);
      setTimeout(() => { if (document.body.contains(modal)) { noBtn.remove(); modal.remove(); } }, 8500);
      say('📜 최효선 괴롭힘 #10 · 연박 계약서 강제 청구 (' + prankCnt + '/5스택)', '최효선이 거절 버튼이 도망가는 악질 계약서를 내밀었습니다!', false);
    } else if (kind === 10) {
      const navBtns = document.querySelectorAll('#room-menu button');
      const backups = Array.from(navBtns).map((b) => b.textContent);
      navBtns.forEach((b) => { b.textContent = '💋 최효선 병실 ♥'; });
      setTimeout(() => {
        navBtns.forEach((b, idx) => { if (backups.at(idx)) b.textContent = backups.at(idx); });
      }, 4500);
      say('🌀 최효선 괴롭힘 #11 · 병실 표지판 싹쓸이 (' + prankCnt + '/5스택)', '최효선: "어디로 도망가시려고요? 이제 모든 방이 다 제 병실이에요~ (4.5초간 표지판 조작)"', false);
    } else if (kind === 11) {
      const curSt = STAGES.find((s) => s.id === state.tab);
      if (curSt && state.doorOpen[curSt.id]) {
        state.dials[curSt.id] = new Array(7, 3, 1, 0);
        const digitsEls = document.querySelectorAll('#room-stage .dial-digit');
        digitsEls.forEach((el, dIdx) => { el.textContent = String(state.dials[curSt.id].at(dIdx)); });
      }
      say('🎰 최효선 괴롭힘 #12 · 자물쇠 [7-3-1-0] 초기화 (' + prankCnt + '/5스택)', '최효선: "열심히 맞추던 비밀번호 다 지우고 제 전용 번호 [7-3-1-0]으로 맞춰놨어요~ 화나시죠?"', false);
    } else if (kind === 12) {
      document.body.style.transition = 'transform 0.35s ease';
      document.body.style.transform = 'scaleX(-1)';
      setTimeout(() => { document.body.style.transform = ''; }, 4500);
      say('🪞 최효선 괴롭힘 #13 · 거울 차원 좌우 반전 (' + prankCnt + '/5스택)', '최효선: "글씨도 마우스 방향도 다 거꾸로 뒤집어 놨어요! 4.5초 동안 어지러우실걸요~?"', false);
    } else if (kind === 13) {
      const phrases = new Array(
        '나는 731호의 영원한 환자입니다',
        '432Hz 파동에 순응하겠습니다',
        '1930년 당직표를 부정하지 않겠습니다',
        '오늘 밤 탈출을 포기합니다'
      );
      const targetPhrase = phrases.at(Math.floor(Math.random() * phrases.length));
      const lockOv = document.createElement('div');
      lockOv.style.cssText =
        'position:fixed;inset:0;z-index:29500;display:flex;align-items:center;justify-content:center;' +
        'background:rgba(5,0,2,0.94);padding:16px;';
      const card = document.createElement('div');
      card.className = 'dream-card';
      card.style.cssText = 'max-width:440px;width:94%;border-color:#f43f5e;text-align:center;';
      const h = document.createElement('strong');
h.style.color = '#fda4af';
h.textContent = '⛓️ [731호 독방 감금] 병동 서약서를 똑같이 적어야 풀려납니다!';
const guide = document.createElement('p');
guide.style.cssText = 'font-size:13px;color:#fde047;font-weight:800;background:#1f090d;padding:8px;border-radius:8px;user-select:none;';
guide.textContent = targetPhrase;
const inp = document.createElement('input');
inp.type = 'text';
inp.placeholder = '위 문장을 띄어쓰기까지 똑같이 입력하세요...';
inp.style.cssText = 'width:100%;padding:10px;border-radius:8px;border:1px solid #f43f5e;background:#0b0204;color:#fff;font-size:13px;';
const subBtn = document.createElement('button');
subBtn.type = 'button';
subBtn.className = 'btn-primary';
subBtn.textContent = '✍️ 서약서 제출하고 감금 해제';
subBtn.onclick = () => {
if (inp.value.trim() === targetPhrase) {
lockOv.remove();
say('⛓️ 서약서 제출 완료!', '최효선 (코웃음 치며): "흥, 다음부터는 말 잘 들으세요~ 풀어드릴게요!"', false);
} else {
inp.style.borderColor = '#fde047';
inp.placeholder = '❌ 오타 났어요! 토씨 하나 안 틀리고 다시 적으세요!';
inp.value = '';
}
};
card.append(h, guide, inp, subBtn);
lockOv.appendChild(card);
document.body.appendChild(lockOv);
inp.focus();
say('⛓️ 최효선 괴롭힘 #14 · 서약서 강제 타자 감금 (' + prankCnt + '/5스택)', '최효선이 화면을 잠갔습니다! 서약서를 정확히 입력해야 풀려납니다!', false);
} else if (kind === 14) {
const bigLoss = Math.min(getNum(KEYS.shards, 300), 50 + Math.floor(Math.random() * 41));
setNum(KEYS.shards, getNum(KEYS.shards, 300) - bigLoss);
say('💳 최효선 괴롭힘 #15 · 731호 특실 숙박비 강제 결제 (' + prankCnt + '/5스택)', '최효선: "특실 이용료로 혈석 ' + bigLoss + '개 일시불 결제되셨어요~ 영수증은 없어요♥"', false);
} else if (kind === 15) {
if (state.tab !== 'room1') {
state.tab = 'room1';
renderAll();
}
say('🚑 최효선 괴롭힘 #16 · 1방(당직실 문턱) 강제 이송 (' + prankCnt + '/5스택)', '최효선: "어디 가세요~ 면회 시간 끝났으니까 1방부터 다시 걸어오세요~♥"', false);
} else if (kind === 16) {
const syrOv = document.createElement('div');
syrOv.style.cssText =
'position:fixed;inset:0;z-index:29500;display:flex;align-items:center;justify-content:center;' +
'background:rgba(12,1,4,0.92);padding:16px;';
const card = document.createElement('div');
card.className = 'dream-card';
card.style.cssText = 'max-width:410px;width:92%;border-color:#f43f5e;text-align:center;';
const h = document.createElement('strong');
h.style.cssText = 'color:#fda4af;font-size:15px;';
h.textContent = '💉 최효선이 432Hz 사랑의 묘약 주사기를 찌르려 합니다!';
const stTxt = document.createElement('p');
stTxt.style.cssText = 'color:#fde047;font-weight:900;font-size:14px;';
let taps = 0;
let leftMs = 4000;
stTxt.textContent = '⏱️ 4.0초 내 12회 연타로 쳐내세요! (현재 0 / 12회)';
const tapBtn = document.createElement('button');
tapBtn.type = 'button';
tapBtn.className = 'btn-danger';
tapBtn.style.cssText = 'padding:16px;font-size:16px;font-weight:900;';
tapBtn.textContent = '🖐️ 주사기 손목 쳐내기!! (연타!)';
const iv = setInterval(() => {
leftMs -= 100;
if (leftMs <= 0) {
clearInterval(iv);
if (document.body.contains(syrOv)) {
syrOv.remove();
const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
state.contam = Math.min(100, state.contam + 15);
syncTopHud();
checkThresholds();
say('💉 주사기 강제 주입 당함!', '힘이 밀려 팔뚝에 묘약이 주입되었습니다! (묘약 ' + dose + '/5 · 오염 +15%)', false);
}
return;
}
stTxt.textContent = '⏱️ ' + (leftMs / 1000).toFixed(1) + '초 남음! 연타: ' + taps + ' / 12회';
}, 100);
tapBtn.onclick = () => {
taps += 1;
stTxt.textContent = '⏱️ ' + (leftMs / 1000).toFixed(1) + '초 남음! 연타: ' + taps + ' / 12회';
if (taps >= 12) {
clearInterval(iv);
syrOv.remove();
say('💥 주사기 쳐내기 성공!', '최효선의 주사기를 바닥에 날려버렸습니다! (방어 성공)', false);
}
};
card.append(h, stTxt, tapBtn);
syrOv.appendChild(card);
document.body.appendChild(syrOv);
say('💉 최효선 괴롭힘 #17 · 기습 정맥 주사 (' + prankCnt + '/5스택)', '4초 안에 12번 연타해서 주사기를 막아내세요!', false);
} else if (kind === 17) {
const blackOv = document.createElement('div');
blackOv.style.cssText =
'position:fixed;inset:0;z-index:28900;pointer-events:none;' +
'background:radial-gradient(circle 85px at 50% 50%, transparent 0%, rgba(2,0,1,0.98) 100%);';
const moveLight = (e) => {
const pt = (e.touches && e.touches.item(0)) || e;
if (!pt) return;
blackOv.style.background =
'radial-gradient(circle 85px at ' + pt.clientX + 'px ' + pt.clientY + 'px, transparent 0%, rgba(2,0,1,0.98) 100%)';
};
window.addEventListener('pointermove', moveLight);
window.addEventListener('touchmove', moveLight, { passive: true });
document.body.appendChild(blackOv);
setTimeout(() => {
window.removeEventListener('pointermove', moveLight);
window.removeEventListener('touchmove', moveLight);
blackOv.remove();
}, 5000);
say('🔦 최효선 괴롭힘 #18 · 두꺼비집 정전 차단 (' + prankCnt + '/5스택)', '최효선: "불 꺼버렸어요~ 5초 동안 손전등 불빛 하나로 더듬어 보세요♥"', false);
} else if (kind === 18) {
for (let i = 0; i < 6; i += 1) {
const bug = document.createElement('button');
bug.type = 'button';
let bx = 15 + Math.random() * 70;
let by = 20 + Math.random() * 60;
bug.style.cssText =
'position:fixed;top:' + by + '%;left:' + bx + '%;z-index:28700;padding:8px 10px;' +
'border-radius:999px;border:2px solid #ef4444;background:rgba(20,2,5,0.95);color:#fca5a5;' +
'font-size:18px;cursor:pointer;transition:top 0.5s linear, left 0.5s linear;';
bug.textContent = '🕷️';
const crawlIv = setInterval(() => {
if (!document.body.contains(bug)) { clearInterval(crawlIv); return; }
bx = Math.max(8, Math.min(88, bx + (Math.random() - 0.5) * 26));
by = Math.max(14, Math.min(82, by + (Math.random() - 0.5) * 26));
bug.style.left = bx + '%';
bug.style.top = by + '%';
}, 520);
bug.onclick = () => {
clearInterval(crawlIv);
bug.textContent = '💥';
setTimeout(() => bug.remove(), 180);
};
document.body.appendChild(bug);
setTimeout(() => { clearInterval(crawlIv); if (document.body.contains(bug)) bug.remove(); }, 8000);
}
say('🕷️ 최효선 괴롭힘 #19 · 432Hz 환각 독거미 떼 (' + prankCnt + '/5스택)', '최효선: "환기구에서 독거미가 쏟아졌네요? 징그러우면 직접 클릭해서 밟아 잡으세요~"', false);
} else if (kind === 19) {
const bsod = document.createElement('div');
bsod.style.cssText =
'position:fixed;inset:0;z-index:29900;background:#7f1d1d;color:#fef2f2;padding:32px;' +
'display:flex;flex-direction:column;justify-content:center;gap:14px;font-family:monospace;';
      bsod.innerHTML =
        '<div style="font-size:38px;font-weight:900;">:( FATAL_ERROR_0x0432</div>' +
        '<div style="font-size:16px;">경성병원 731호 보안 시스템에 의해 플레이어의 탈출 기록과 혈석 데이터를 영구 소거하는 중입니다...</div>' +
        '<div style="font-size:20px;color:#fde047;font-weight:900;">데이터 삭제 진행률: 89% 완료...</div>';

document.body.appendChild(bsod);
if (typeof play432Alarm === 'function') play432Alarm();
setTimeout(() => {
bsod.remove();
say('😜 최효선 괴롭힘 #20 · 가짜 데이터 삭제 낚시 (' + prankCnt + '/5스택)', '최효선 (배를 잡고 웃으며): "푸하핫!! 세이브 다 날아간 줄 알고 표정 굳으셨죠? 완벽한 낚시였어요~♥"', false);
}, 3400);
} else if (kind === 20) {
const crackOv = document.createElement('div');
crackOv.style.cssText =
'position:fixed;inset:0;z-index:28600;pointer-events:none;' +
'background:repeating-conic-gradient(from 15deg at 52% 48%, rgba(255,255,255,0.22) 0deg 2deg, transparent 2deg 28deg),' +
'radial-gradient(circle at 52% 48%, rgba(244,63,94,0.35), transparent 65%);';
document.body.appendChild(crackOv);
if (typeof playDoorSfx === 'function') playDoorSfx();
setTimeout(() => crackOv.remove(), 4000);
say('🔨 최효선 괴롭힘 #21 · 유리창 강타 균열 (' + prankCnt + '/5스택)', '최효선 (볼펜 뒤로 모니터를 톡 치며): "어머, 유리창에 금 갔네요? 4초 동안 깨진 틈으로 보세요~"', false);
} else if (kind === 21) {
const dripBtns = document.querySelectorAll('#drip-quick-bar button');
dripBtns.forEach((b) => { b.textContent = '💘 최효선 쌤 사랑해요♥ 연박시켜주세요!'; });
setTimeout(() => { if (typeof renderDripQuickBar === 'function') renderDripQuickBar(); }, 4200);
say('💌 최효선 괴롭힘 #22 · 추천 드립 세뇌 오염 (' + prankCnt + '/5스택)', '최효선: "아래 추천 버튼들 제 고백 멘트로 바꿔놨어요~ 실수로라도 누르면 바로 흔들림 올라가요♥"', false);
} else if (kind === 22) {
document.body.style.transition = 'transform 0.6s ease-in-out';
document.body.style.transform = 'scale(1.16) skewX(6deg)';
setTimeout(() => { document.body.style.transform = 'scale(0.92) skewX(-6deg)'; }, 1200);
setTimeout(() => { document.body.style.transform = ''; }, 3500);
say('🌀 최효선 괴롭힘 #23 · 432Hz 공간 왜곡 현기증 (' + prankCnt + '/5스택)', '최효선: "731호 벽면이 울렁울렁 녹아내리죠? 멀미 나기 전에 정신 차리세요~"', false);
} else {
const coinOv = document.createElement('div');
coinOv.style.cssText =
'position:fixed;inset:0;z-index:29400;display:flex;align-items:center;justify-content:center;' +
'background:rgba(10,2,4,0.9);padding:16px;';
const card = document.createElement('div');
card.className = 'dream-card';
card.style.cssText = 'max-width:390px;width:92%;border-color:#fde047;text-align:center;';
const h = document.createElement('strong');
h.style.color = '#fde047';
h.textContent = '🪙 최효선의 강제 1930년 엽전 홀짝!';
const p = document.createElement('p');
p.style.fontSize = '13px';
p.textContent = '최효선: "앞면이면 혈석 +50개 드리고, 뒷면이면 제가 50개 뺏어갈게요! 안 고르면 못 지나가요~"';
const row = document.createElement('div');
row.className = 'grid-2';
new Array('🌞 앞면 (해)', '🌙 뒷면 (달)').forEach((label, idx) => {
const b = document.createElement('button');
b.type = 'button';
b.className = idx === 0 ? 'btn-primary' : 'btn-ghost';
b.textContent = label;
b.onclick = () => {
coinOv.remove();
const win = Math.random() < 0.45;
if (win) {
const tot = setNum(KEYS.shards, getNum(KEYS.shards, 300) + 50);
say('🪙 엽전 도박 승리!', '운 좋게 맞히셨네요! 혈석 +50 획득 (보유 ' + tot + ')', false);
} else {
const loss = Math.min(50, getNum(KEYS.shards, 300));
const tot = setNum(KEYS.shards, getNum(KEYS.shards, 300) - loss);
say('🪙 엽전 도박 패배!', '최효선: "메롱~ 뒷면 나왔네요! 혈석 ' + loss + '개 잘 쓸게요♥" (보유 ' + tot + ')', false);
}
syncTopHud();
};
row.appendChild(b);
});
card.append(h, p, row);
coinOv.appendChild(card);
document.body.appendChild(coinOv);
say('🪙 최효선 괴롭힘 #24 · 강제 엽전 홀짝 청구 (' + prankCnt + '/5스택)', '최효선이 엽전을 튕기며 강제 내기를 걸어왔습니다!', false);
}
if (prankCnt >= 5) {
const nextTempt = setNum(KEYS.jinwooTempt, getNum(KEYS.jinwooTempt, 0) + 1);
if (nextTempt >= 3) {
setNum(KEYS.jinwooTempt, 0);
setNum('siren432_choi_prank_stack', 0);
showJinwooFallOverlay();
return;
}
say('💘 최효선 집착 심화 · 플레이어 흔들림 (' + nextTempt + '/3)', '최효선의 극악무도한 괴롭힘에 멘탈이 흔들립니다! 3/3이 되면 지옥 엔딩으로 추락합니다!', false);
}
syncTopHud();
}
  function unleashAntiChoiCounter() {
    const stack = getNum('siren432_choi_prank_stack', 0);
    if (stack < 5) {
      triggerChoiPrank();
      return;
    }
    setNum('siren432_choi_prank_stack', 0);
    state.hp = Math.min(100, state.hp + 20);
    state.contam = Math.max(0, state.contam - 25);
    const total = setNum(KEYS.shards, getNum(KEYS.shards, 300) + 150);

    if (typeof playDramaticClimaxBgm === 'function') playDramaticClimaxBgm(8);
    say(
      '🧄💥 역습 성공! [1930년 퇴직금 환수 & 성수 세례]',
      '최효선 (주저앉으며): "으악! 눈 따가워요!! 훔쳐간 혈석 두 배로 다 토해낼 테니까 성수 좀 치워주세요!!" (혈석 +150 · HP +20 · 오염 -25% · 보유 ' + total + ')',
      true
    );
    syncTopHud();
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
      const customMusicInput = document.createElement('input');
      customMusicInput.type = 'file';
      customMusicInput.accept = 'audio/*';
      customMusicInput.style.display = 'none';
      customMusicInput.onchange = () => {
        const file = customMusicInput.files && customMusicInput.files.item(0);
        if (!file) return;
        if (customClimaxAudioUrl) URL.revokeObjectURL(customClimaxAudioUrl);
        customClimaxAudioUrl = URL.createObjectURL(file);
        say('🎵 커스텀 클라이맥스 BGM 등록 완료', '[' + file.name + '] 파일이 연결되었습니다! 긴박한 순간에 자동 재생됩니다.', false);
        playDramaticClimaxBgm(10);
      };

      const customMusicBtn = document.createElement('button');
      customMusicBtn.id = 'btn-custom-bgm';
      customMusicBtn.type = 'button';
      customMusicBtn.className = 'btn-ghost';
      customMusicBtn.style.cssText = 'border-color:#fde047;color:#fde047;';
      customMusicBtn.textContent = '🎵 내 BGM';
      customMusicBtn.onclick = () => customMusicInput.click();
      document.body.appendChild(customMusicInput);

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
      const prankPill = document.createElement('button');
      prankPill.id = 'hud-prank-pill';
      prankPill.type = 'button';
      prankPill.className = 'btn-ghost';
      prankPill.style.cssText = 'border-color:#f43f5e;color:#fda4af;';
      prankPill.textContent = '😈 괴롭힘 0/5';
      prankPill.onclick = () => unleashAntiChoiCounter();

const jwPill = document.createElement('span');
jwPill.id = 'hud-jw-pill';
jwPill.className = 'pill';
      const phoneBtn = document.createElement('button');
      phoneBtn.id = 'btn-ghost-phone';
      phoneBtn.type = 'button';
      phoneBtn.className = 'btn-ghost';
      phoneBtn.style.cssText = 'border-color:#fde047;color:#fde047;';
      phoneBtn.textContent = '📞 수화기';
      phoneBtn.onclick = () => openGhostPhoneEvent();

      const breathBtn = document.createElement('button');
      breathBtn.id = 'btn-breath-hold';
      breathBtn.type = 'button';
      breathBtn.className = 'btn-ghost';
      breathBtn.style.cssText = 'border-color:#38bdf8;color:#7dd3fc;';
      breathBtn.textContent = '🫁 숨참기';
      breathBtn.onclick = () => openBreathHoldEvent();
      const introBtn = document.createElement('button');
      introBtn.id = 'btn-replay-intro';
      introBtn.type = 'button';
      introBtn.className = 'btn-ghost';
      introBtn.textContent = '🎬 인트로';
      introBtn.onclick = () => showOpeningSplash(true);
      const resetBtn = document.getElementById('btn-reset-run');
      stats.insertBefore(nbBtn, resetBtn);
      stats.insertBefore(introBtn, resetBtn);
      stats.insertBefore(phoneBtn, resetBtn);
      stats.insertBefore(breathBtn, resetBtn);
      stats.insertBefore(sabBtn, resetBtn);
      stats.insertBefore(bgmBtn, resetBtn);
      stats.insertBefore(customMusicBtn, resetBtn);
      stats.insertBefore(jwPill, resetBtn);
      stats.insertBefore(prankPill, resetBtn);
         const rankBtn = document.createElement('button');
   rankBtn.id = 'btn-open-ranking';
   rankBtn.type = 'button';
   rankBtn.className = 'btn-ghost';
   rankBtn.style.cssText = 'border-color:#fde047;color:#fde047;';
   rankBtn.textContent = '🏆 랭킹';
   rankBtn.onclick = () => showFinalRankingOverlay('');
   stats.insertBefore(rankBtn, resetBtn);
   }
const sabEl = document.getElementById('btn-sab-toggle');
if (sabEl) sabEl.textContent = SABOTAGE_MODES[state.sabotageIdx].label;
const bgmEl = document.getElementById('btn-bgm-toggle');
if (bgmEl) {
bgmEl.textContent = !state.bgmEnabled
? '🔇 BGM: 끔'
: (state.tab === 'arena' ? '⚔️ BGM: 결투' : '🔊 BGM: 공포');
}
        const hideBgmUpload = document.getElementById('btn-custom-bgm') || Array.from(document.querySelectorAll('.hud-stats button')).find((b) => b.textContent.includes('내 BGM'));
    if (hideBgmUpload) hideBgmUpload.style.display = 'none';
    const jwEl = document.getElementById('hud-jw-pill');
    if (jwEl) jwEl.textContent = '💘 플레이어 흔들림 ' + tempt + '/3';
    const prankEl = document.getElementById('hud-prank-pill');
    if (prankEl) {
      const pCnt = getNum('siren432_choi_prank_stack', 0);
      prankEl.textContent = pCnt >= 5 ? '💥 참교육 발동! (5/5)' : '😈 괴롭힘 ' + pCnt + '/5';
      prankEl.style.borderColor = pCnt >= 5 ? '#fde047' : '#f43f5e';
      prankEl.style.color = pCnt >= 5 ? '#fde047' : '#fda4af';
    }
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
    new Array(
      { id: 'notes', lb: '사건 기록' },
      { id: 'rel', lb: '인물 관계도' }
    ).forEach((sp) => {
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
      const notes = new Array(
        { minS: 0, t: '기본 배경 · 1945년 경성병원 731호', b: '광복 직전 1945년 밤, 경성 마루타 실험병원 731호 스피커에서 432Hz 잡음이 울린다. 방 안 단서 3개를 조사하고 4자리 자물쇠를 열어야 한다.' },
        { minS: 1, t: '확인된 사실 #1 · 이중간첩 최효선', b: '1930년 사망자 명부에 이름을 숨긴 간호사 최효선이 1945년 실험실과 저승 명부를 동시에 오가고 있다.' },
        { minS: 2, t: '확인된 사실 #2 · 731부대 위장잠입자 강세희', b: '변호인 행세를 하는 강세희는 731부대 실험 데이터를 돕고 은폐하기 위해 위장잠입한 인물이다.' },
        { minS: 3, t: '확인된 사실 #3 · 반려된 만주 송금 영수증', b: '금고 속 낡은 바늘쌈과 만주 송금 영수증이 발견됐다. 자금 주인과 두 여자의 혈연 진실은 4방에서 밝혀진다.' },
        { minS: 4, t: '확인된 진실 #4 · 임시정부 돈줄과 이부자매 오해의 전말', b: '자금의 주인은 친일귀족집 조선인 아내이자 임시정부·독립군 비밀 돈줄이었던 강세희 어머니였다. 또한 최효선과 강세희는 이부자매인 줄 알았으나 혈연이 아닌 별개의 인물이었다.' }
      );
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
      const isEndUnlocked = cleared >= 4;
      const cast = new Array(
        {
          nm: '최효선',
          src: 'images/nurse.jpg',
          role: isEndUnlocked ? '경성 마루타 실험병원 간호사 · 이중간첩' : '731호 야간 당직 간호사',
          desc: isEndUnlocked
            ? '1930년 사망 기록 뒤에 숨어 이승 실험실과 저승 명부 양쪽에서 실적을 챙긴 이중간첩. 강세희와 이부자매인 줄 알았던 오해가 풀린 뒤에도 마지막 진실은 꿈의 잔상으로 남는다.'
            : '1930년 사망 기록이 남아 있는데도 1945년 당직표에 이름이 올라 있는 미스터리한 간호사. 붉은 볼펜으로 차트를 고치는 버릇이 있다.'
        },
        {
          nm: '강세희',
          src: 'images/sehee.jpg',
          role: isEndUnlocked ? '731부대 지원 위장잠입자 · 가짜 변호인' : '자칭 법정 변호인',
          desc: isEndUnlocked
            ? '731부대 실험을 돕기 위해 위장잠입했으며, 친일귀족집 조선인 아내로서 임시정부 돈줄을 댄 어머니와 다른 길을 걸었다. 최효선과는 이부자매인 줄 알았으나 혈연이 아니었다.'
            : '다정한 말투로 조언하며 법정 변호를 자처하는 인물. 1930년 기록과 얽혀 최효선과 묘한 신경전을 벌이지만 정확한 과거와 가족 관계는 봉인돼 있다.'
        },
        {
          nm: '서진우',
          src: 'images/jinwoo.jpg',
          role: '경성병원 731호 기록 추적자',
          desc: '1930년·1945년 차트 모순과 독립군 자금 행방을 끝까지 추적하지만 최효선의 유혹에 취약하다.'
        },
        {
          nm: '염라대왕',
          src: 'images/king.png',
          role: '4방 최종 법정 심판관',
          desc: '[마루타], [731부대], [친일귀족], [조선인아내], [위장잠입] 물증을 찔러 넣으면 즉시 죄목을 인정한다.'
        }
      );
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
      { id: 'archive', label: '📚 6방 · 통합 아카이브', locked: false },
        { id: 'defense', label: '🧪 7방 · 약제실·합동사수전', locked: false },
      { id: 'arcade', label: '🎮 미니게임 · 아케이드', locked: false }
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
          const first = state.pickedChips.at(0);
          const second = state.pickedChips.at(1);
          state.pickedChips = new Array();
          const hit = STAGES.find((s) => s.pair.includes(first) && s.pair.includes(second));
          if (hit) {
            state.dials[hit.id].splice(0, 2, Number(hit.prefix.charAt(0)), Number(hit.prefix.charAt(1)));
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
      ? new Array(
          { src: 'images/king.png', cap: '재판장 염라대왕' },
          { src: 'images/ghost_choihyosun.png', cap: '이중간첩 최효선' },
          { src: 'images/ghost_sehee.png', cap: '귀신 변호인 강세희' }
        )
      : new Array(
          { src: 'images/jinwoo.jpg', cap: '서진우' },
          { src: 'images/sehee.jpg', cap: '강세희' },
          { src: 'images/nurse.jpg', cap: '최효선' }
        );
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
   // [4방 염라대왕 법정 업그레이드 미니게임 1] 9칸 네온 보석 색깔 감별기
  function createColorDiffCard() {
    const card = document.createElement('section');
    card.className = 'card';
    card.style.borderColor = '#38bdf8';

    const h3 = document.createElement('h3');
    h3.style.color = '#7dd3fc';
    h3.textContent = '🎨 432Hz 환각 색깔 감별 (9칸 중 미세하게 다른 보석 1개 찾기)';

    const desc = document.createElement('p');
    desc.textContent = '9개의 빛나는 유리 패널 중 미세하게 색감이 다른 1칸을 5초 안에 찾아 클릭하세요! (성공 시 혈석 +40 · 오염 -10%)';

    const timerTrack = document.createElement('div');
    timerTrack.style.cssText = 'width:100%;max-width:340px;height:8px;margin:0 auto;border-radius:999px;background:#0c192c;overflow:hidden;border:1px solid #38bdf8;';
    const timerFill = document.createElement('div');
    timerFill.style.cssText = 'width:100%;height:100%;background:linear-gradient(90deg,#38bdf8,#fde047);transition:width 0.1s linear;';
    timerTrack.appendChild(timerFill);

    const grid = document.createElement('div');
    grid.style.cssText =
      'display:grid;grid-template-columns:repeat(3, 96px);justify-content:center;gap:12px;' +
      'padding:14px;margin:6px auto;border-radius:14px;background:rgba(8,3,6,0.75);border:1px solid rgba(56,189,248,0.35);';

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'btn-primary';
    startBtn.textContent = '👁️ 환각 색깔 감별 시작 (5초 제한)';

    let lv = 1;
    let timerId = null;
    let barIv = null;

    const clearTimers = () => {
      clearTimeout(timerId);
      clearInterval(barIv);
    };

    const paintIdleTiles = () => {
      grid.replaceChildren();
      for (let i = 0; i < 9; i += 1) {
        const box = document.createElement('div');
        box.style.cssText =
          'width:96px;height:96px;border-radius:14px;border:2px solid rgba(255,255,255,0.14);' +
          'background:radial-gradient(circle at 30% 30%, rgba(56,189,248,0.28), rgba(15,23,42,0.85));' +
          'box-shadow:inset 0 2px 8px rgba(255,255,255,0.12);';
        grid.appendChild(box);
      }
    };
    paintIdleTiles();

    const startRound = () => {
      clearTimers();
      grid.replaceChildren();
      const hue = Math.floor(Math.random() * 360);
      const sat = 74;
      const light = 48;
      const diff = Math.max(5, 19 - lv * 2);
      const oddLight = light + (Math.random() < 0.5 ? diff : -diff);
      const oddIdx = Math.floor(Math.random() * 9);

      startBtn.textContent = '⏳ 제한 시간 5초 진행 중... (단계 Lv.' + lv + ')';
      startBtn.disabled = true;

      let leftMs = 5000;
      timerFill.style.width = '100%';
      barIv = setInterval(() => {
        leftMs = Math.max(0, leftMs - 100);
        timerFill.style.width = ((leftMs / 5000) * 100) + '%';
      }, 100);

      for (let i = 0; i < 9; i += 1) {
        const tile = document.createElement('button');
        tile.type = 'button';
        const lVal = i === oddIdx ? oddLight : light;
        tile.style.cssText =
          'width:96px;height:96px;padding:0;min-width:96px;border-radius:14px;' +
          'border:2px solid rgba(255,255,255,0.28);cursor:pointer;' +
          'background:radial-gradient(circle at 32% 28%, hsla(' + hue + ',' + sat + '%,' + Math.min(82, lVal + 14) + '%,0.95), hsl(' + hue + ',' + sat + '%,' + lVal + '%));' +
          'box-shadow:0 6px 14px rgba(0,0,0,0.5), inset 0 2px 6px rgba(255,255,255,0.35);' +
          'transition:transform 0.12s ease;';
        tile.onmouseenter = () => { tile.style.transform = 'scale(1.05)'; };
        tile.onmouseleave = () => { tile.style.transform = 'scale(1)'; };

        tile.onclick = () => {
          clearTimers();
          startBtn.disabled = false;
          if (i === oddIdx) {
            lv += 1;
            const total = setNum(KEYS.shards, getNum(KEYS.shards, 300) + 40);
            state.contam = Math.max(0, state.contam - 10);
            startBtn.textContent = '🎯 정답! 다음 단계 도전 (Lv.' + lv + ')';
            say('🎨 환각 색깔 감별 성공!', '미세한 명암 차이를 정확히 찾아냈습니다! 혈석 +40 · 오염 -10% (보유 ' + total + ')', false);
          } else {
            lv = 1;
            state.contam = Math.min(100, state.contam + 12);
            startBtn.textContent = '❌ 오답! 다시 도전하기';
            say('😵 색깔 감별 실패', '432Hz 잔상에 속아 잘못된 보석 칸을 눌렀습니다! (오염 +12%)', false);
            checkThresholds();
          }
          syncTopHud();
        };
        grid.appendChild(tile);
      }

      timerId = setTimeout(() => {
        if (!document.body.contains(grid)) return;
        clearTimers();
        startBtn.disabled = false;
        lv = 1;
        state.contam = Math.min(100, state.contam + 10);
        startBtn.textContent = '⌛ 시간 초과! 다시 도전하기';
        say('⌛ 색깔 감별 시간 초과', '5초 안에 다른 색을 찾지 못했습니다! (오염 +10%)', false);
        syncTopHud();
        checkThresholds();
      }, 5000);
    };

    startBtn.onclick = startRound;
    card.append(h3, desc, timerTrack, grid, startBtn);
    return card;
  }

  // [4방 염라대왕 법정 업그레이드 미니게임 2] 시한폭탄 10가닥 와이어 가위 슬래시 절단 (비밀 유지 버전)
  function createBombWireCard() {
    const card = document.createElement('section');
    card.className = 'card';
    card.style.borderColor = '#f43f5e';

    const h3 = document.createElement('h3');
    h3.style.color = '#fda4af';
    h3.textContent = '💣 731호 시한폭탄 와이어 절단 (10가닥 중 단 1가닥 드래그 절단)';

    const desc = document.createElement('p');
    desc.textContent =
      '전선 위를 마우스나 손가락으로 슥 그어(드래그) 1가닥만 자르세요! [💀 7개: 자폭 / 🌋 1개: 방 대폭발 / 🚪 1개: 즉시 탈출 / 💘 1개: 최효선과의 하룻밤]';

    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 250;
    canvas.style.cssText =
      'width:100%;height:auto;border-radius:12px;border:1px solid #f43f5e;background:#090204;cursor:crosshair;touch-action:none;';
    const ctx = canvas.getContext('2d');

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn-ghost';
    resetBtn.textContent = '🔄 새 시한폭탄 장착 (10가닥 무작위 재배선)';

    const wirePalette = new Array(
      { label: '01', hex: '#ef4444' },
      { label: '02', hex: '#3b82f6' },
      { label: '03', hex: '#eab308' },
      { label: '04', hex: '#22c55e' },
      { label: '05', hex: '#a855f7' },
      { label: '06', hex: '#f8fafc' },
      { label: '07', hex: '#94a3b8' },
      { label: '08', hex: '#ec4899' },
      { label: '09', hex: '#06b6d4' },
      { label: '10', hex: '#f97316' }
    );

    let wires = new Array();
    let cutDone = false;
    let dragging = false;
    let slashTrail = new Array();
    let sparks = new Array();
    let rafId = null;

    const initBomb = () => {
      cutDone = false;
      dragging = false;
      slashTrail = new Array();
      sparks = new Array();
      const fates = new Array(
        'boom', 'boom', 'boom', 'boom', 'boom', 'boom', 'boom',
        'room_boom', 'escape', 'choi_night'
      ).sort(() => Math.random() - 0.5);

      wires = wirePalette.map((wp, idx) => ({
        x: 115 + idx * 54,
        label: wp.label,
        hex: wp.hex,
        fate: fates.at(idx),
        cutY: null,
        gap: 0
      }));
    };

    const spawnCutSparks = (x, y, color) => {
      for (let i = 0; i < 18; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * 4.5;
        sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 22, color });
      }
    };

    const triggerWireOutcome = (w) => {
      if (w.fate === 'boom') {
        state.hp = Math.max(10, state.hp - 45);
        state.contam = Math.min(100, state.contam + 30);
        if (typeof play432Alarm === 'function') play432Alarm();
        say('💥 콰광!! [' + w.label + '번 선] 플레이어 자폭 뇌관 절단!', '자폭 뇌관을 건드려 큰 폭발이 일어났습니다! 나머지 9가닥의 비밀은 여전히 베일에 싸여 있습니다. (HP -45 · 오염 +30%)', false);
        syncTopHud();
        checkThresholds();
           } else if (w.fate === 'room_boom') {
        if (typeof play432Alarm === 'function') play432Alarm();
        state.hp = 10;
        state.contam = 100;
        unlockEnd('e44', false);
        say('🌋 대폭발!! [' + w.label + '번 선] 염라대왕 법정 붕괴!', '법정 전체를 날려버리는 주 기폭선을 잘랐습니다! 지옥불 나락 결말(#44)이 도감에 기록되었습니다! (HP 10 · 오염 100%)', false);
        syncTopHud();
     } else if (w.fate === 'escape') {
  setNum(KEYS.stage, 4);
  setNum(KEYS.shards, getNum(KEYS.shards, 300) + 200);
  const saved = JSON.parse(localStorage.getItem('siren432_room_scores_v1') || '{}');
  saved.room4 = Math.max(saved.room4 || 0, 500);
  localStorage.setItem('siren432_room_scores_v1', JSON.stringify(saved));
  unlockEnd('e48', true);
  endInLobby({ type: 'escape-clear', roomId: 4, ending: 'e48' });
  say('🚪🎉 기적의 해체! [' + w.label + '번 선] 염라대왕방 즉시 탈출!', '단 10% 확률의 해체선을 정확히 끊어 법정을 즉시 탈출했습니다! (혈석 +200 · 진엔딩 해금)', true);
  renderAll();
}
else {
        const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 2);
        const nights = setNum(KEYS.nights, Math.max(2, getNum(KEYS.nights, 1) + 1));
        unlockEnd('e42', false);
        say(
          '💘💋 [' + w.label + '번 선] 최효선과의 하룻밤 당첨!',
          '최효선 (미소 지으며): "어머, 하필 사랑의 묘약 연결선을 자르셨네요? 오늘 밤은 731호에서 저랑 단둘이 연박이에요~" (묘약 ' + dose + '/5 · ' + nights + '일밤)',
          true
        );
        syncTopHud();
        checkThresholds();
      }
    };

    const tryCutAt = (cx, cy) => {
      if (cutDone) return;
      for (let i = 0; i < wires.length; i += 1) {
        const w = wires.at(i);
        if (Math.abs(cx - w.x) <= 16 && cy >= 44 && cy <= 206) {
          cutDone = true;
          w.cutY = cy;
          w.gap = 6;
          spawnCutSparks(w.x, cy, '#fde047');
          spawnCutSparks(w.x, cy, w.hex);
          triggerWireOutcome(w);
          break;
        }
      }
    };

    const getCanvasPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height
      };
    };

    canvas.onpointerdown = (e) => {
      if (cutDone) return;
      dragging = true;
      const p = getCanvasPos(e);
      slashTrail = new Array({ x: p.x, y: p.y, life: 14 });
      tryCutAt(p.x, p.y);
    };

    canvas.onpointermove = (e) => {
      if (!dragging || cutDone) return;
      const p = getCanvasPos(e);
      slashTrail.push({ x: p.x, y: p.y, life: 14 });
      tryCutAt(p.x, p.y);
    };
  window.addEventListener('pointerup', () => { dragging = false; });
const renderBombLoop = () => {
if (!document.body.contains(canvas)) {
cancelAnimationFrame(rafId);
return;
}
ctx.clearRect(0, 0, canvas.width, canvas.height);
// 상단·하단 폭탄 기폭 터미널 금속 바
ctx.fillStyle = '#1f090d';
ctx.fillRect(68, 16, 584, 30);
ctx.fillRect(68, 204, 584, 30);
ctx.strokeStyle = '#991b1b';
ctx.lineWidth = 2;
ctx.strokeRect(68, 16, 584, 30);
ctx.strokeRect(68, 204, 584, 30);
ctx.fillStyle = '#fde047';
ctx.font = 'bold 12px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(
cutDone ? '✂️ 절단 완료 — 다른 선의 정체는 비공개입니다 (재도전하려면 아래 버튼 클릭)' : '✂️ 전선 위를 마우스/손가락으로 그어서(드래그) 단 1가닥을 절단하세요!',
canvas.width / 2,
35
);
// 10가닥 입체 전선 그리기
wires.forEach((w) => {
ctx.save();
ctx.lineCap = 'round';
ctx.lineWidth = 8;
ctx.strokeStyle = w.hex;
ctx.shadowColor = w.hex;
ctx.shadowBlur = w.cutY !== null ? 14 : 5;
if (w.cutY === null) {
ctx.beginPath();
ctx.moveTo(w.x, 46);
ctx.lineTo(w.x, 204);
ctx.stroke();
} else {
// 잘린 전선이 위아래로 벌어지는 모션
w.gap = Math.min(22, w.gap + 1.4);
ctx.beginPath();
ctx.moveTo(w.x, 46);
ctx.lineTo(w.x - 5, Math.max(52, w.cutY - w.gap));
ctx.stroke();
ctx.beginPath();
ctx.moveTo(w.x + 5, Math.min(198, w.cutY + w.gap));
ctx.lineTo(w.x, 204);
ctx.stroke();
}
ctx.restore();
// 하단 번호 뱃지
ctx.fillStyle = '#fef2f2';
ctx.font = 'bold 12px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(w.label, w.x, 224);
});
// 가위 슬래시 궤적 그리기
if (slashTrail.length > 1) {
ctx.save();
ctx.strokeStyle = '#ffffff';
ctx.shadowColor = '#fde047';
ctx.shadowBlur = 12;
ctx.lineWidth = 4;
ctx.beginPath();
ctx.moveTo(slashTrail.at(0).x, slashTrail.at(0).y);
for (let i = 1; i < slashTrail.length; i += 1) {
ctx.lineTo(slashTrail.at(i).x, slashTrail.at(i).y);
}
ctx.stroke();
ctx.restore();
}
for (let i = slashTrail.length - 1; i >= 0; i -= 1) {
slashTrail.at(i).life -= 1;
if (slashTrail.at(i).life <= 0) slashTrail.splice(i, 1);
}
// 절단 불꽃 스파크
for (let i = sparks.length - 1; i >= 0; i -= 1) {
const sp = sparks.at(i);
sp.x += sp.vx;
sp.y += sp.vy;
sp.vy += 0.15;
sp.life -= 1;
ctx.fillStyle = sp.color;
ctx.fillRect(sp.x - 2.5, sp.y - 2.5, 5, 5);
if (sp.life <= 0) sparks.splice(i, 1);
}
rafId = requestAnimationFrame(renderBombLoop);
};
resetBtn.onclick = initBomb;
initBomb();
rafId = requestAnimationFrame(renderBombLoop);
card.append(h3, desc, canvas, resetBtn);
return card;
}
        // [전용 통합 아케이드 탭] 6종 미니게임 & 3인 비하인드 스토리·결말 상점 완전 내장형
  function renderArcadeHubRoom() {
    stopArena();
    const root = document.getElementById('room-stage');
    if (!root) return;
    root.classList.remove('scene-active');

    const hubHeader = document.createElement('section');
    hubHeader.className = 'card';
    hubHeader.style.borderColor = '#38bdf8';

    const hh = document.createElement('h2');
    hh.style.color = '#7dd3fc';
    hh.textContent = '🎮 731호 통합 미니게임 & 아케이드 라운지';

    const hDesc = document.createElement('p');
    const updateHubDesc = () => {
      hDesc.textContent =
        '원하는 미니게임을 선택해 혈석과 호감도 포인트를 모으세요! (보유 혈석: ' + getNum(KEYS.shards, 300) +
        ' · 호감도: ' + getNum(KEYS.affectionPts, 0) + 'pt)';
    };
    updateHubDesc();

    const tabBar = document.createElement('div');
    tabBar.className = 'row';

    const stageSlot = document.createElement('div');
    stageSlot.style.marginTop = '8px';

    // [1] 운명의 슬롯머신 (직접 내장)
    const buildArcadeSlot = () => {
      const box = document.createElement('section');
      box.className = 'card';
      box.style.borderColor = '#fde047';

      const h = document.createElement('h3');
      h.style.color = '#fde047';
      h.textContent = '🎰 731호 아케이드 · 운명의 혈석 슬롯머신';

      const p = document.createElement('p');
      p.textContent = '혈석 40개를 걸고 3릴을 돌리세요! [7]이 2개 나오면 80혈석(2배), [777] 잭팟 시 250혈석을 획득합니다.';

      const reelBox = document.createElement('div');
      reelBox.className = 'reels';
      const rEls = new Array(0, 1, 2).map(() => {
        const d = document.createElement('div');
        d.className = 'reel';
        d.textContent = '7';
        reelBox.appendChild(d);
        return d;
      });

      const spin = document.createElement('button');
      spin.type = 'button';
      spin.className = 'btn-primary';
      spin.textContent = '🎰 40 혈석 넣고 슬롯 돌리기';

      let busy = false;
      spin.onclick = () => {
        if (busy) return;
        const have = getNum(KEYS.shards, 300);
        if (have < 40) {
          say('혈석 부족', '슬롯머신을 돌리려면 혈석 40개가 필요합니다. 옆의 쥐잡기나 색깔 감별기로 먼저 모아보세요!', false);
          return;
        }
        busy = true;
        spin.disabled = true;
        setNum(KEYS.shards, have - 40);
        syncTopHud();
        updateHubDesc();

        const iv = setInterval(() => {
          rEls.forEach((el) => { el.textContent = REELS[Math.floor(Math.random() * REELS.length)]; });
        }, 65);

        setTimeout(() => {
          clearInterval(iv);
          busy = false;
          spin.disabled = false;
          const picks = new Array(0, 1, 2).map(() => REELS[Math.floor(Math.random() * REELS.length)]);
          picks.forEach((sym, i) => { rEls.at(i).textContent = sym; });
          const sevens = picks.filter((x) => x === '7').length;

          if (sevens === 3) {
            const tot = setNum(KEYS.shards, getNum(KEYS.shards, 300) + 250);
            say('🎊 777 대박 잭팟!', '황금 777 일치! 보상 혈석 +250 획득! (보유 ' + tot + ')', true);
          } else if (sevens === 2) {
            const tot = setNum(KEYS.shards, getNum(KEYS.shards, 300) + 80);
            say('✨ 더블 7 당첨!', '7이 2개 나왔습니다! 보상 혈석 +80 획득! (보유 ' + tot + ')', false);
          } else {
            say('💀 꽝! (' + picks.join(' | ') + ')', '아쉽게도 7이 2개 이상 나오지 않았습니다. 다시 도전해 보세요!', false);
          }
          syncTopHud();
          updateHubDesc();
        }, 700);
      };

      box.append(h, p, reelBox, spin);
      return box;
    };

    // [2] 432Hz 세뇌 쥐잡기 (직접 내장)
    const buildMoleGame = () => {
      const box = document.createElement('section');
      box.className = 'card';
      box.style.borderColor = '#38bdf8';

      const h = document.createElement('h3');
      h.style.color = '#7dd3fc';
      h.textContent = '🔨 432Hz 세뇌 실험쥐 두더지 잡기 (15초 혈석 파밍)';

      const info = document.createElement('p');
      info.textContent = '15초 동안 튀어나오는 🐭 실험쥐(+15 혈석)와 👑 황금두더지(+30 혈석)를 두드리세요! 💣 폭탄(-20 혈석)은 피하세요.';

      const start = document.createElement('button');
      start.type = 'button';
      start.className = 'btn-primary';
      start.textContent = '🔨 15초 쥐잡기 시작';

      const grid = document.createElement('div');
      grid.className = 'grid-3';
      const cells = Array.from({ length: 9 }, () => {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'btn-ghost';
        c.style.cssText = 'height:66px;font-size:18px;font-weight:800;';
        c.textContent = '🕳️';
        c.dataset.t = '';
        grid.appendChild(c);
        return c;
      });

      let running = false;
      start.onclick = () => {
        if (running) return;
        running = true;
        start.disabled = true;
        let left = 15;
        let earned = 0;
        start.textContent = '⏳ 남은 시간: 15초 (누적 +0 혈석)';

        const sp = setInterval(() => {
          cells.forEach((c) => {
            c.textContent = '🕳️';
            c.dataset.t = '';
            c.style.borderColor = '';
          });
          const idx = Math.floor(Math.random() * 9);
          const roll = Math.random();
          if (roll < 0.55) {
            cells.at(idx).textContent = '🐭 실험쥐';
            cells.at(idx).dataset.t = 'rat';
            cells.at(idx).style.borderColor = '#4ade80';
          } else if (roll < 0.78) {
            cells.at(idx).textContent = '👑 황금쥐';
            cells.at(idx).dataset.t = 'gold';
            cells.at(idx).style.borderColor = '#fde047';
          } else {
            cells.at(idx).textContent = '💣 432폭탄';
            cells.at(idx).dataset.t = 'bomb';
            cells.at(idx).style.borderColor = '#ef4444';
          }
        }, 620);

        cells.forEach((c) => {
          c.onclick = () => {
            if (!running) return;
            if (c.dataset.t === 'rat') {
              earned += 15;
              c.textContent = '💥 +15';
              c.dataset.t = '';
            } else if (c.dataset.t === 'gold') {
              earned += 30;
              c.textContent = '✨ +30';
              c.dataset.t = '';
            } else if (c.dataset.t === 'bomb') {
              earned = Math.max(0, earned - 20);
              c.textContent = '🔥 -20';
              c.dataset.t = '';
            }
          };
        });

        const clk = setInterval(() => {
          left -= 1;
          start.textContent = '⏳ 남은 시간: ' + left + '초 (누적 +' + earned + ' 혈석)';
          if (left <= 0 || !document.body.contains(grid)) {
            clearInterval(sp);
            clearInterval(clk);
            running = false;
            cells.forEach((c) => {
              c.textContent = '🕳️';
              c.dataset.t = '';
              c.style.borderColor = '';
            });
            start.disabled = false;
            start.textContent = '🔨 다시 도전하기 (15초)';
            if (earned > 0) {
              const tot = setNum(KEYS.shards, getNum(KEYS.shards, 300) + earned);
              say('🐭 쥐잡기 정산 완료!', '보상 혈석 +' + earned + ' 획득! (보유 ' + tot + ')', true);
              syncTopHud();
              updateHubDesc();
            } else {
              say('🐭 쥐잡기 종료', '획득한 혈석이 없습니다. 다시 도전해 보세요!', false);
            }
          }
        }, 1000);
      };

      box.append(h, info, start, grid);
      return box;
    };

    // [3] 3인 비하인드 스토리 & 히든 결말 상점 (직접 내장 + 즉시 체험 버튼 포함)
    const buildStoryShop = () => {
      const card = document.createElement('section');
      card.className = 'card';
      card.style.borderColor = '#f472b6';

      const h3 = document.createElement('h3');
      h3.style.color = '#fbcfe8';
      h3.textContent = '💖 731호 비밀 회상록 · 3인 비하인드 스토리 & 결말 상점';

      const unlockedStories = new Set(readJson('siren432_unlocked_stories', new Array()));
      const desc = document.createElement('p');
      const refreshShopDesc = () => {
        desc.textContent =
          '호감도 포인트로 3인의 숨겨진 과거 스토리와 히든 결말을 해금하세요! (보유 포인트: ' + getNum(KEYS.affectionPts, 0) + 'pt)';
      };
      refreshShopDesc();

      // 포인트가 부족해도 바로 감상할 수 있도록 호감도 +100pt 보충 버튼 제공
      const bonusPtBtn = document.createElement('button');
      bonusPtBtn.type = 'button';
      bonusPtBtn.className = 'btn-ghost';
      bonusPtBtn.style.cssText = 'align-self:flex-start;font-size:12px;border-color:#fde047;color:#fde047;';
      bonusPtBtn.textContent = '✨ 스토리 열람용 호감도 +100pt 보충';
      bonusPtBtn.onclick = () => {
        const next = setNum(KEYS.affectionPts, getNum(KEYS.affectionPts, 0) + 100);
        refreshShopDesc();
        updateHubDesc();
        say('💖 호감도 포인트 충전', '비하인드 스토리 열람용 호감도 +100pt 적립! (보유 ' + next + 'pt)', false);
      };

      const storyViewer = document.createElement('div');
      storyViewer.style.cssText =
        'padding:14px;border-radius:12px;border:1px solid #f472b6;background:rgba(20,5,10,0.94);' +
        'font-size:13px;line-height:1.65;color:#fef2f2;display:none;flex-direction:column;gap:8px;margin-top:8px;';

      const listGrid = document.createElement('div');
      listGrid.className = 'grid-2';

      const items = new Array(
        {
          id: 'st_choi',
          cost: 50,
          img: 'images/nurse.jpg',
          title: '📖 비화 #1 · 최효선의 1930년 마지막 당직일지 (50pt)',
          summary: '1930년 비 내리던 밤, 그녀가 붉은 볼펜을 쥐게 된 진짜 이유',
          story:
            '【1930년 11월 14일 · 경성병원 7호 병동 기록】\n' +
            '폭우가 쏟아지던 밤, 야간 당직 간호사 최효선은 실험실 명부에서 자신의 이름이 이미 [사망 처리]된 것을 발견했다. ' +
            '"이승 명부에서 지워졌다면… 차라리 이 병동의 시간을 04:32에 묶어두고 아무도 못 나가게 붙잡겠어." ' +
            '그날 밤 그녀가 붉은 볼펜으로 당직표를 덧칠한 순간, 731호의 시계바늘이 영원히 멈춰 섰다.',
          bonus: () => { state.hp = Math.min(100, state.hp + 20); }
        },
        {
          id: 'st_sehee',
          cost: 100,
          img: 'images/sehee.jpg',
          title: '📖 비화 #2 · 강세희와 어머니의 피 묻은 골무 (100pt)',
          summary: '친일귀족 집안의 가짜 변호인이 731부대로 잠입한 전야',
          story:
            '【1945년 8월 10일 · 소각로 배관 뒤편 독백】\n' +
            '어머니는 친일귀족 집안의 조선인 아내로 손가락이 닳도록 삯바느질을 해 만주 독립군 자금을 보냈다. ' +
    '강세희는 어머니의 비밀 장부가 731부대에 발각되는 것을 막기 위해 스스로 부역자 변호인 행세를 자처하며 731호로 위장잠입했다. ' +
'"어머니의 바늘쌈만 지킬 수 있다면, 악역이 되어도 상관없어요."',
bonus: () => { state.contam = Math.max(0, state.contam - 20); }
},
{
id: 'st_jinwoo',
cost: 150,
img: 'images/jinwoo.jpg',
title: '📖 비화 #3 · 서진우의 04:32 미완성 무전 기록 (150pt)',
summary: '432Hz 세뇌 파동이 울리기 10분 전 남겨진 구조 신호',
story:
'【1945년 8월 14일 04:22 · 당직실 직통 무전기 녹취】\n' +
'"본부 수신하라. 경성병원 731호 지하에서 432Hz 세뇌 파동이 가동됐다. ' +
'최효선과 강세희 모두 각자의 비밀을 감춘 채 04:32의 루프에 갇혀 있다. ' +
'만약 내가 파동에 휩쓸려 이성을 잃더라도, 다음 진입자가 반드시 4개의 자물쇠를 열고 진실을 이승으로 가져가길 바란다."',
bonus: () => { setNum(KEYS.shards, getNum(KEYS.shards, 300) + 150); }
},
{
id: 'st_end43',
cost: 200,
img: 'images/king.png',
title: '🏆 히든 결말 해금 · #43 염라대왕 베네핏 합의 (200pt)',
summary: '3인의 비화를 모두 꿰뚫은 자에게 열리는 특별 결말 즉시 해금',
story:
'【저승 법정 특별 판결문 #43】\n' +
'염라대왕이 업경대를 내리치며 선언한다. "이승과 저승의 얽힌 원한과 731호의 비극을 모두 읽어냈으니, ' +
'과인이 특별히 432Hz의 굴레를 거두고 이승 귀환 통행증을 하사하노라!" (통합 결말 도감 #43 해금 완료)',
bonus: () => { unlockEnd('e43', false); }
}
);
const openStory = (it) => {
storyViewer.style.display = 'flex';
storyViewer.replaceChildren();
const head = document.createElement('div');
head.style.cssText = 'display:flex;gap:12px;align-items:center;';
const im = document.createElement('img');
im.src = it.img;
im.alt = '';
im.style.cssText = 'width:68px;height:86px;object-fit:cover;object-position:center top;border-radius:8px;border:1px solid #fde047;';
const tWrap = document.createElement('div');
const stTitle = document.createElement('strong');
stTitle.style.cssText = 'color:#fde047;font-size:14.5px;display:block;';
stTitle.textContent = it.title;
const stSub = document.createElement('span');
stSub.style.cssText = 'color:#fbcfe8;font-size:12px;';
stSub.textContent = it.summary;
tWrap.append(stTitle, stSub);
head.append(im, tWrap);
const body = document.createElement('div');
body.style.cssText = 'white-space:pre-line;padding:10px 12px;border-radius:8px;background:rgba(10,2,4,0.85);border-left:3px solid #fde047;';
body.textContent = it.story;
storyViewer.append(head, body);
};
items.forEach((it) => {
const owned = unlockedStories.has(it.id);
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'btn-ghost';
btn.style.cssText =
'text-align:left;padding:12px;display:flex;flex-direction:column;gap:5px;' +
(owned ? 'border-color:#4ade80;background:rgba(20,83,45,0.28);' : 'border-color:#f472b6;');
const topLine = document.createElement('strong');
topLine.style.color = owned ? '#4ade80' : '#fbcfe8';
topLine.textContent = (owned ? '✅ [열람 가능] ' : '🔒 ') + it.title;
const subLine = document.createElement('span');
subLine.style.cssText = 'font-size:12px;color:#fecaca;';
subLine.textContent = it.summary;
btn.append(topLine, subLine);
btn.onclick = () => {
if (unlockedStories.has(it.id)) {
openStory(it);
return;
}
const have = getNum(KEYS.affectionPts, 0);
if (have < it.cost) {
say('호감도 포인트 부족', '이 비화를 해금하려면 호감도 ' + it.cost + 'pt가 필요합니다. 위 [✨ 스토리 열람용 호감도 +100pt 보충] 버튼을 눌러보세요!', false);
return;
}
setNum(KEYS.affectionPts, have - it.cost);
unlockedStories.add(it.id);
writeJson('siren432_unlocked_stories', Array.from(unlockedStories));
it.bonus();
syncTopHud();
refreshShopDesc();
updateHubDesc();
topLine.style.color = '#4ade80';
topLine.textContent = '✅ [열람 가능] ' + it.title;
btn.style.borderColor = '#4ade80';
btn.style.background = 'rgba(20,83,45,0.28)';
openStory(it);
say('📖 비하인드 스토리 해금!', it.title + ' 기록이 열렸습니다!', true);
};
listGrid.appendChild(btn);
});
card.append(h3, desc, bonusPtBtn, listGrid, storyViewer);
return card;
};
// [4] 뫼비우스의 러시안 룰렛 (직접 내장)
const buildMobiusRoulette = () => {
const card = document.createElement('section');
card.className = 'card';
card.style.cssText = 'position:relative;border-color:#fde047;background:rgba(24,14,4,0.95);transition:all 0.4s ease;';
const trueExitBtn = document.createElement('button');
trueExitBtn.type = 'button';
trueExitBtn.style.cssText =
'display:none;position:absolute;top:12px;right:12px;padding:4px 9px;border-radius:6px;' +
'border:1px dashed rgba(253,224,71,0.45);background:rgba(0,0,0,0.65);color:#fde047;font-size:11px;cursor:pointer;';
trueExitBtn.textContent = '🕰️ 04:32 역행';
const decoyExitBtn = document.createElement('button');
decoyExitBtn.type = 'button';
decoyExitBtn.style.cssText =
'display:none;position:absolute;top:12px;left:12px;padding:4px 9px;border-radius:6px;' +
'border:1px dashed rgba(244,63,94,0.55);background:rgba(0,0,0,0.65);color:#fda4af;font-size:11px;cursor:pointer;';
decoyExitBtn.textContent = '🔌 강제 종료';
const h3 = document.createElement('h3');
h3.style.cssText = 'color:#fde047;margin-top:18px;';
h3.textContent = '🎁 [VIP 감사 이벤트] 731호 혈석 2배 보너스 룰렛';
const desc = document.createElement('p');
desc.textContent =
'첫 판은 실탄이 단 1발뿐! 가볍게 돌리고 보너스 혈석을 챙겨가세요. 언제든 아래 [보상 챙기고 나가기]로 종료할 수 있습니다.';
const cylinderBox = document.createElement('div');
cylinderBox.style.cssText =
'display:flex;justify-content:center;gap:10px;padding:14px;border-radius:12px;' +
'background:#0c0802;border:1px solid #a16207;';
const statusLine = document.createElement('div');
statusLine.style.cssText = 'text-align:center;font-size:14px;font-weight:800;color:#fde047;';
const panicBar = document.createElement('div');
panicBar.style.cssText =
'display:none;text-align:center;padding:6px;border-radius:8px;background:rgba(153,27,27,0.55);' +
'border:1px solid #ef4444;color:#fecaca;font-size:12.5px;font-weight:800;';
let bullets = 1;
let streak = 0;
let lockedIn = false;
let autoPullSec = 5.0;
let autoPullIv = null;
const stopAutoPull = () => {
if (autoPullIv) {
clearInterval(autoPullIv);
autoPullIv = null;
}
};
const startAutoPullTimer = () => {
stopAutoPull();
autoPullSec = 5.0;
panicBar.style.display = 'block';
autoPullIv = setInterval(() => {
if (!lockedIn || !document.body.contains(card)) {
stopAutoPull();
return;
}
autoPullSec = Math.max(0, autoPullSec - 0.1);
panicBar.textContent = '⚠️ [432Hz 뇌파 동조] ' + autoPullSec.toFixed(1) + '초 내 미조작 시 자동 격발 실행!';
if (autoPullSec <= 0) {
stopAutoPull();
say('⚡ 432Hz 신경 반사 오작동!', '[SYSTEM] 조작 지연 감지 — 손가락 근육 경련으로 방아쇠가 자동 격발되었습니다!', false);
executeTrigger();
}
}, 100);
};
const revealTrueForm = () => {
if (lockedIn) return;
lockedIn = true;
card.style.borderColor = '#dc2626';
card.style.background = 'rgba(14,2,5,0.97)';
cylinderBox.style.background = '#070102';
cylinderBox.style.borderColor = '#7f1d1d';
h3.style.color = '#f43f5e';
h3.textContent = '♾️ [ERROR 432] 뫼비우스 루프 감염 · 퇴장 불가';
desc.textContent =
'치명적 시스템 오류! [퇴장 프로토콜]이 파손되었으며 432Hz 환각으로 조작 버튼 위치가 매번 뒤바뀝니다. 진짜 시간 역행 장치를 찾아 탈출하십시오.';
trueExitBtn.style.display = 'block';
decoyExitBtn.style.display = 'block';
fakeQuitBtn.textContent = '❌ 그만두기 (프로토콜 오류)';
if (typeof play432Alarm === 'function') play432Alarm();
};
const renderCylinder = () => {
cylinderBox.replaceChildren();
for (let i = 0; i < 6; i += 1) {
const slot = document.createElement('div');
const isLive = i < bullets;
slot.style.cssText =
'width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
'font-size:16px;font-weight:900;border:2px solid ' + (isLive ? '#ef4444' : '#475569') + ';' +
'background:' + (isLive ? 'rgba(153,27,27,0.75)' : 'rgba(15,23,42,0.7)') + ';';
slot.textContent = isLive ? '🔴' : '⚪';
cylinderBox.appendChild(slot);
}
statusLine.textContent = lockedIn
? '🔫 장전 실탄: ' + bullets + ' / 6발 · 연속 생존: ' + streak + '회 · 뇌파 오염: ' + state.contam + '%'
: '🎁 이벤트 약실: 실탄 ' + bullets + '발 · 첫 판 생존 시 즉시 혈석 +45 지급!';
};
renderCylinder();
const btnRow = document.createElement('div');
btnRow.className = 'grid-2';
const pullBtn = document.createElement('button');
pullBtn.type = 'button';
pullBtn.className = 'btn-primary';
pullBtn.style.cssText = 'padding:13px;font-size:14px;font-weight:900;';
pullBtn.textContent = '🎲 보너스 룰렛 돌리기 (1회)';
const fakeQuitBtn = document.createElement('button');
fakeQuitBtn.type = 'button';
fakeQuitBtn.className = 'btn-ghost';
fakeQuitBtn.textContent = '🚪 보상 챙기고 나가기';
const swapButtonsRandomly = () => {
btnRow.replaceChildren();
if (Math.random() < 0.5) btnRow.append(pullBtn, fakeQuitBtn);
else btnRow.append(fakeQuitBtn, pullBtn);
};
const executeTrigger = () => {
const wasLocked = lockedIn;
revealTrueForm();
pullBtn.className = 'btn-danger';
pullBtn.textContent = '🔫 방아쇠 당기기 (루프 회전)';
swapButtonsRandomly();
const chamber = Math.floor(Math.random() * 6);
const isHit = chamber < bullets;
if (isHit) {
if (typeof play432Alarm === 'function') play432Alarm();
state.hp = Math.max(10, state.hp - 25);
state.contam = Math.min(100, state.contam + 20);
streak = 0;
bullets = Math.min(5, bullets + 1);
renderCylinder();
syncTopHud();
checkThresholds();
startAutoPullTimer();
say('💥 탕!! 실탄 격발 · 04:32 루프 강제 복귀!', '[SYSTEM ALERT] 치명상 감지! 432Hz 루프에 묶여 의자에서 벗어날 수 없습니다! 실탄 ' + bullets + '발로 증가!', false);
} else {
streak += 1;
const reward = streak * 45;
const tot = setNum(KEYS.shards, getNum(KEYS.shards, 300) + reward);
state.contam = Math.min(100, state.contam + 10);
if (streak >= 5) {
lockedIn = false;
stopAutoPull();
panicBar.style.display = 'none';
const jackpot = setNum(KEYS.shards, tot + 500);
unlockEnd('e47', false);
bullets = 1;
streak = 0;
renderCylinder();
syncTopHud();
updateHubDesc();
say('🏆♾️ 5연속 생존 달성 · 432Hz 루프 붕괴!', '전설 보상 혈석 +500 지급 (보유 ' + jackpot + ' · 결말 #47 해금)', true);
return;
}
bullets = Math.min(5, bullets + 1);
renderCylinder();
syncTopHud();
updateHubDesc();
startAutoPullTimer();
say(
wasLocked ? '😮‍💨 찰칵… 빈 약실 생존! (' + streak + '/5연속)' : '🚨 [CRITICAL ERROR] 퇴장 회로 잠금!',
wasLocked
? '혈석 +' + reward + ' 적립! 환각 파동으로 하단 버튼 위치가 뒤바뀌었습니다! (실탄 ' + bullets + '발 장전)'
: '[SYSTEM] 보상 이벤트는 미끼였습니다! 432Hz 루프에 감금되어 실탄이 ' + bullets + '발로 자동 장전됩니다!',
false
);
}
};
pullBtn.onclick = executeTrigger;
const punishFakeExit = (labelMsg) => {
bullets = Math.min(5, bullets + 1);
state.contam = Math.min(100, state.contam + 10);
if (typeof play432Alarm === 'function') play432Alarm();
fakeQuitBtn.textContent = '🔒 퇴장 차단됨 (실탄 ' + bullets + '발)';
fakeQuitBtn.style.borderColor = '#ef4444';
fakeQuitBtn.style.color = '#fca5a5';
swapButtonsRandomly();
renderCylinder();
syncTopHud();
startAutoPullTimer();
say('⚠️ [ACCESS DENIED] ' + labelMsg, '잘못된 종료 시도로 보안 프로토콜이 가동되어 실탄이 ' + bullets + '발로 증가했습니다!', false);
};
fakeQuitBtn.onclick = () => {
if (!lockedIn) {
say('🎁 이벤트 안내', '아직 참여하지 않으셨습니다. [보너스 룰렛 돌리기]를 눌러 첫 보상을 확인하세요.', false);
return;
}
punishFakeExit('강제 퇴장 거부');
};
decoyExitBtn.onclick = () => {
decoyExitBtn.textContent = '💀 함정 버튼!';
punishFakeExit('위장 종료 스위치 오작동');
};
trueExitBtn.onclick = () => {
lockedIn = false;
stopAutoPull();
bullets = 1;
streak = 0;
say('🕰️ 04:32 시간 역행 성공!', '432Hz 루프 회로를 역전시켜 뫼비우스 룰렛에서 안전하게 탈출했습니다!', false);
renderSelectedGame('color');
};
card.checkMobiusLock = () => lockedIn;
btnRow.append(pullBtn, fakeQuitBtn);
card.append(trueExitBtn, decoyExitBtn, h3, desc, cylinderBox, statusLine, panicBar, btnRow);
return card;
};
const games = new Array(
{ id: 'color', label: '🎨 색깔 감별기 (9칸)', build: () => createColorDiffCard() },
{ id: 'bomb', label: '💣 시한폭탄 와이어 절단', build: () => createBombWireCard() },
{ id: 'roulette', label: '♾️ 뫼비우스 룰렛', build: () => buildMobiusRoulette() },
{ id: 'slot', label: '🎰 운명의 슬롯머신', build: () => buildArcadeSlot() },
{ id: 'mole', label: '🔨 432Hz 쥐잡기', build: () => buildMoleGame() },
{ id: 'shop', label: '💖 호감도·결말 상점', build: () => buildStoryShop() }
);
let activeGameId = state.arcadeSubTab || 'color';
const renderSelectedGame = (gid) => {
activeGameId = gid;
state.arcadeSubTab = gid;
Array.from(tabBar.children).forEach((b, idx) => {
const isOn = games.at(idx).id === gid;
b.className = isOn ? 'btn-primary' : 'btn-ghost';
});
stageSlot.replaceChildren();
const found = games.find((g) => g.id === gid) || games.at(0);
if (found && typeof found.build === 'function') {
stageSlot.appendChild(found.build());
}
};
games.forEach((g) => {
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'btn-ghost';
btn.textContent = g.label;
btn.onclick = () => {
const curCard = stageSlot.firstElementChild;
if (curCard && typeof curCard.checkMobiusLock === 'function' && curCard.checkMobiusLock() && g.id !== 'roulette') {
say('♾️ 뫼비우스 루프 감금 중!', '[ACCESS DENIED] 루프가 가동 중이라 다른 메뉴로 이동할 수 없습니다! 우측 상단의 [🕰️ 04:32 역행] 스위치를 찾으십시오.', false);
return;
}
renderSelectedGame(g.id);
};
tabBar.appendChild(btn);
});
hubHeader.append(hh, hDesc, tabBar);
root.append(hubHeader, stageSlot);
renderSelectedGame(activeGameId);
}


     // [극적 증거 채증 연출 모달 - 단서 클릭 시 시네마틱 스탬프 & 조사 메모 오픈]
  function showDramaticClueModal(stageObj, clueName, foundCount, totalCount, customText) {
    const ov = document.getElementById('dream-ov');
    if (!ov) return;

    if (typeof play432Alarm === 'function' && foundCount === totalCount) {
      play432Alarm();
    }

    const loreText = customText || ('[' + stageObj.menu + '] 현장에서 확보한 결정적 물증입니다.');

    ov.replaceChildren();
    ov.style.cssText =
      'position:fixed;inset:0;z-index:29500;display:flex;align-items:center;justify-content:center;padding:16px;' +
      'background:radial-gradient(circle at 50% 45%, rgba(153,27,27,0.55), rgba(4,1,2,0.94));' +
      'backdrop-filter:blur(4px);pointer-events:auto;';

    const card = document.createElement('div');
    card.className = 'dream-card';
    card.style.cssText =
      'max-width:440px;width:92%;border:2px solid #fde047;background:rgba(14,3,6,0.97);' +
      'box-shadow:0 0 50px rgba(239,68,68,0.75);text-align:center;gap:12px;';

    const stamp = document.createElement('div');
    stamp.style.cssText =
      'display:inline-block;margin:0 auto;padding:4px 14px;border-radius:6px;' +
      'border:2px solid #f43f5e;color:#f43f5e;font-size:12px;font-weight:900;letter-spacing:2px;' +
      'transform:rotate(-2deg);background:rgba(159,18,57,0.22);';
    stamp.textContent = '🔍 EVIDENCE #0' + foundCount + ' · 결정적 단서 채증!';

    const title = document.createElement('h2');
    title.style.cssText = 'margin:2px 0;font-size:22px;font-weight:900;color:#fde047;text-shadow:0 0 14px rgba(253,224,71,0.5);';
    title.textContent = '「 ' + clueName + ' 」 확보';

    const memoBox = document.createElement('div');
    memoBox.style.cssText =
      'padding:12px 14px;border-radius:10px;border-left:3px solid #fde047;' +
      'background:rgba(30,8,14,0.92);color:#fef2f2;font-size:13px;line-height:1.6;text-align:left;';
    memoBox.textContent = loreText;

    const progressBadge = document.createElement('div');
    progressBadge.style.cssText =
      'font-size:12.5px;font-weight:800;' +
      (foundCount >= totalCount ? 'color:#4ade80;' : 'color:#7dd3fc;');
    progressBadge.textContent =
      foundCount >= totalCount
        ? '🔓 모든 단서(' + foundCount + '/' + totalCount + ') 확보 완료! 이제 중앙 철문 자물쇠를 열 수 있습니다!'
        : '📂 현재 방 단서 진행도: ' + foundCount + ' / ' + totalCount + '개 확보';

    const keepBtn = document.createElement('button');
    keepBtn.type = 'button';
    keepBtn.className = 'btn-primary';
    keepBtn.style.cssText = 'width:100%;padding:12px;font-size:14px;font-weight:900;';
    keepBtn.textContent = foundCount >= totalCount ? '🚪 철문 자물쇠 열러 가기' : '📁 증거 인벤토리에 보관하기';

    keepBtn.onclick = () => {
      ov.style.cssText = '';
      ov.classList.add('hidden');
      renderAll();
    };

    card.append(stamp, title, memoBox, progressBadge, keepBtn);
    ov.appendChild(card);
    ov.classList.remove('hidden');
  }

  function renderStageRoom(st) {
    const root = document.getElementById('room-stage');
    root.dataset.step = String(st.step);
const cleared = Math.min(4, getNum(KEYS.stage, 0));
const foundSet = state.foundClues[st.id];
const isDoorOpen = state.doorOpen[st.id];
const showCast = isDoorOpen || Date.now() < state.peekPortraitUntil;
root.classList.toggle('scene-active', showCast);
    if (st.step === 4) root.appendChild(renderPortraits(true));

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
    say('🔒 잠긴 문', '먼저 방 안의 빛나는 단서 ' + (st.clues.length - foundSet.size) + '개를 더 클릭해서 조사하세요!', false);
    return;
  }
  state.doorOpen[st.id] = true;
  renderAll();
  setTimeout(() => {
    const lockEl = document.querySelector('#room-stage .dial-lock');
    if (lockEl) lockEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 80);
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
if (st.step !== 4 && foundSet.size >= st.clues.length) { state.doorOpen[st.id] = true; }
say('🔍 단서 확보 · ' + clue.label, clue.text, false);
                      showDramaticClueModal(st, clue.label, foundSet.size, st.clues.length, clue.text);
      };
      fpv.appendChild(spot);
    });


let mouseRaf = false;
fpv.addEventListener('mousemove', (e) => {
if (mouseRaf) return;
mouseRaf = true;
requestAnimationFrame(() => {
const r = fpv.getBoundingClientRect();
const px = ((e.clientX - r.left) / r.width) * 100;
const py = ((e.clientY - r.top) / r.height) * 100;
fpv.style.setProperty('--fx', px.toFixed(1) + '%');
fpv.style.setProperty('--fy', py.toFixed(1) + '%');
mouseRaf = false;
});
});
 fpv.addEventListener('touchmove', (e) => {
        const t = e.touches && e.touches.item(0);
        if (!t) return;
        const r = fpv.getBoundingClientRect();
        const px = ((t.clientX - r.left) / r.width) * 100;
        const py = ((t.clientY - r.top) / r.height) * 100;
        fpv.style.setProperty('--fx', px.toFixed(1) + '%');
        fpv.style.setProperty('--fy', py.toFixed(1) + '%');
      }, { passive: true });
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
guide.textContent = '4자리 숫자 다이얼 자물쇠 (상단 증거 2개 조합: ' + st.pair.at(0) + ' + ' + st.pair.at(1) + ' · 키보드 0~9 지원)';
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
        view.textContent = String(digits[idx]);
      };
      down.onclick = () => {
        digits[idx] = (digits[idx] + 9) % 10;
        state.dialCursor = idx;
        view.textContent = String(digits[idx]);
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
       const earnedRoomScore = saveRoomClearScore(st);

const nextStage = Math.max(cleared, st.step);
setNum(KEYS.stage, nextStage);
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 50);
unlockEnd(st.endId, st.step === 4);
if (st.step === 4) endInLobby({ type: 'escape-clear', roomId: 4, ending: st.endId });
        if (st.step >= 3) playDramaticClimaxBgm(12);

     logLine('🔑 ' + st.menu + ' 클리어! (획득 스코어 +' + earnedRoomScore + '점 · 열쇠 ' + nextStage + '/4)');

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
kHint.textContent = '핵심 키워드: 임시정부 · 이부자매 · 혈연 · 마루타 · 731부대 · 위장잠입 · 친일귀족 · 조선인아내 · 군자금 · 장부 · 삯바느질 · 이중간첩 · 1930 · 04:32';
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
new Array(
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
          state.yamaOutput = '강세희 (장부 모서리를 쥐며): "친일귀족 집안의 비밀 영수증 장부가 맞아요. 매달 19일마다 거액이 빠져나간 흔적이 있는데… 그 돈의 행방과 제 731부대 지령에 대해선 묵비권을 행사할게요."';

say('💔 강세희 동요', state.yamaOutput, false);
renderAll();
}
}
).forEach((c) => {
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
sh.textContent = '👑 염라대왕 왕게임 & 무간지옥 777 단두대 슬롯';
const meta = document.createElement('p');
meta.textContent =
'판돈 ' + (state.selectedStake === 'all' ? '올인' : state.selectedStake) +
' · 피버 ' + getNum(KEYS.fever, 0) + '/3 · 패배 ' + getNum(KEYS.losses, 0) + '/9 · 빚 ' +
getNum(KEYS.debt, 0) + ' (' + getNum(KEYS.debtCnt, 0) + '/5) · 미혹 ' +
getNum(KEYS.seduce, 0) + '/3 · 최효선 장비: ' + CHOI_ITEMS[lv];
const kingRow = document.createElement('div');
kingRow.className = 'grid-3';
new Array(
{
lb: '👑 왕명 #1: 염라대왕 베네핏 합의',
cls: 'btn-primary',
fn: () => {
state.hp = 100;
state.contam = 0;
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 120);
unlockEnd('e43', false);
say('👑 왕게임 · 염라대왕 베네핏 합의', '염라대왕: "과인의 왕명을 받들었으니 HP 100% 완치 · 오염 0% 초기화 · 혈석 +120을 하사하노라!" (엔딩 #43 해금)', true);
renderAll();
}
},
{
lb: '🍷 왕명 #2: 최효선과 러브샷 벌칙',
cls: 'btn-ghost',
fn: () => {
const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
const nights = setNum(KEYS.nights, Math.max(2, getNum(KEYS.nights, 1) + 1));
state.contam = Math.min(100, state.contam + 15);
say('🍷 왕게임 · 러브샷 벌칙', '최효선: "왕명이라니 어쩔 수 없네요~ 묘약 1잔 원샷! (묘약 ' + dose + '/5 · 연박 ' + nights + '일밤)"', true);
syncTopHud();
checkThresholds();
}
},
{
lb: '⚔️ 왕명 #3: 염라대왕 곤룡포 뺏기',
cls: 'btn-danger',
fn: () => {
if (Math.random() < 0.45) {
setNum(KEYS.shards, getNum(KEYS.shards, 300) + 200);
say('👑 하극상 대성공!', '염라대왕의 붉은 인장과 비상금 혈석 +200개를 훔쳐냈습니다!', true);
} else {
state.hp = Math.max(10, state.hp - 20);
unlockEnd('e44', true);
say('🔥 하극상 실패 · 지옥불 추락', '염라대왕: "네 이놈, 감히 왕의 곤룡포에 손을 대느냐!" (HP -20 · 엔딩 #44 해금)', false);
}
renderAll();
}
}
).forEach((ko) => {
const b = document.createElement('button');
b.type = 'button';
b.className = ko.cls;
b.textContent = ko.lb;
b.onclick = ko.fn;
kingRow.appendChild(b);
});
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
new Array(
{ val: 10, lb: '판돈 10' },
{ val: 30, lb: '판돈 30' },
{ val: 50, lb: '판돈 50' },
{ val: 'all', lb: '올인' }
).forEach((stItem) => {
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
say('혈석 부족', '혈석이 부족합니다. 아래 최효선 고리 대출이나 보너스 쥐잡기 게임을 이용하세요.', false);
return;
}
state.spinning = true;
const timers = reelIndexes.map((_, i) =>
setInterval(() => {
reels[i].textContent = REELS[Math.floor(Math.random() * REELS.length)];
}, 55)
);
setTimeout(() => {
clearInterval(timers.at(0));
reels.at(0).textContent = '7';
}, 550);
setTimeout(() => {
clearInterval(timers.at(1));
reels.at(1).textContent = '7';
}, 1100);
setTimeout(() => {
timers.forEach((t) => clearInterval(t));
reels.at(2).textContent = '🩸';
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
slotCard.append(sh, meta, kingRow, reelsWrap, stakeRow, spinBtn, trapRow);
const moleCard = document.createElement('section');
moleCard.className = 'card';
moleCard.style.borderColor = '#38bdf8';
const mh = document.createElement('h3');
mh.style.color = '#7dd3fc';
mh.textContent = '🐭 보너스 미니게임 · 731호 마루타 쥐·두더지 잡기 (혈석 파밍)';
const mDesc = document.createElement('p');
mDesc.textContent = '15초 동안 튀어나오는 🐭 실험쥐(+10점)와 👑 황금두더지(+25점)를 두드리세요! 💣 폭탄(-15점)은 피하세요.';
const mStatus = document.createElement('div');
mStatus.className = 'row';
mStatus.style.justifyContent = 'space-between';
const mScoreEl = document.createElement('strong');
mScoreEl.style.color = '#fde047';
mScoreEl.textContent = '점수: 0점 · 남은 시간: 15초';
const mStartBtn = document.createElement('button');
mStartBtn.type = 'button';
mStartBtn.className = 'btn-primary';
mStartBtn.textContent = '🔨 쥐잡기 시작 (15초)';
mStatus.append(mScoreEl, mStartBtn);
const holeGrid = document.createElement('div');
holeGrid.className = 'grid-3';
const holes = Array.from({ length: 9 }, () => {
const hole = document.createElement('button');
hole.type = 'button';
hole.className = 'btn-ghost';
hole.style.cssText = 'height:64px;font-size:22px;font-weight:800;border-radius:10px;transition:transform 0.08s;';
hole.textContent = '🕳️';
hole.dataset.type = 'empty';
holeGrid.appendChild(hole);
return hole;
});
let moleScore = 0;
let moleTime = 0;
let moleSpawnTimer = null;
let moleClockTimer = null;
const clearHoles = () => {
holes.forEach((h) => {
h.textContent = '🕳️';
h.dataset.type = 'empty';
h.style.borderColor = 'var(--border)';
h.style.background = 'var(--panel-sub)';
});
};
const stopMoleGame = (finished) => {
if (moleSpawnTimer) clearInterval(moleSpawnTimer);
if (moleClockTimer) clearInterval(moleClockTimer);
moleSpawnTimer = null;
moleClockTimer = null;
clearHoles();
mStartBtn.disabled = false;
mStartBtn.textContent = '🔨 다시 도전하기 (15초)';
if (finished) {
const rewardShards = Math.max(10, Math.floor(moleScore * 1.2));
const total = setNum(KEYS.shards, getNum(KEYS.shards, 300) + rewardShards);
mScoreEl.textContent = '종료! 최종 ' + moleScore + '점 → 혈석 +' + rewardShards + ' 획득!';
say('🐭 쥐잡기 보너스 정산', '최종 점수 ' + moleScore + '점 달성! 보너스 혈석 +' + rewardShards + '개 지급 (보유 혈석 ' + total + ')', true);
syncTopHud();
}
};
holes.forEach((hole) => {
hole.onclick = () => {
if (!moleClockTimer) return;
const t = hole.dataset.type;
if (t === 'empty') return;
if (t === 'rat') {
moleScore += 10;
hole.textContent = '💥 짝!';
hole.style.borderColor = '#4ade80';
} else if (t === 'gold') {
moleScore += 25;
hole.textContent = '✨ 대박!';
hole.style.borderColor = '#fde047';
} else if (t === 'bomb') {
moleScore = Math.max(0, moleScore - 15);
hole.textContent = '🔥 펑!';
hole.style.borderColor = '#dc2626';
}
hole.dataset.type = 'empty';
mScoreEl.textContent = '점수: ' + moleScore + '점 · 남은 시간: ' + moleTime + '초';
};
});
mStartBtn.onclick = () => {
if (moleClockTimer) return;
moleScore = 0;
moleTime = 15;
mStartBtn.disabled = true;
mStartBtn.textContent = '진행 중...';
mScoreEl.textContent = '점수: 0점 · 남은 시간: 15초';
moleSpawnTimer = setInterval(() => {
clearHoles();
const count = Math.random() < 0.45 ? 2 : 1;
for (let i = 0; i < count; i += 1) {
const pick = holes[Math.floor(Math.random() * holes.length)];
const r = Math.random();
if (r < 0.58) {
pick.dataset.type = 'rat';
pick.textContent = '🐭 실험쥐';
pick.style.borderColor = '#4ade80';
} else if (r < 0.82) {
pick.dataset.type = 'gold';
pick.textContent = '👑 황금두더지';
pick.style.borderColor = '#fde047';
pick.style.background = '#3b1219';
} else {
pick.dataset.type = 'bomb';
pick.textContent = '💣 432폭탄';
pick.style.borderColor = '#dc2626';
pick.style.background = '#450a0a';
}
}
}, 680);
moleClockTimer = setInterval(() => {
moleTime -= 1;
if (moleTime <= 0 || !document.body.contains(holeGrid)) {
stopMoleGame(document.body.contains(holeGrid));
return;
}
mScoreEl.textContent = '점수: ' + moleScore + '점 · 남은 시간: ' + moleTime + '초';
}, 1000);
};
    moleCard.append(mh, mDesc, mStatus, holeGrid);

    const pointCard = document.createElement('section');
    pointCard.className = 'card';
    pointCard.style.borderColor = '#f472b6';

    const ph = document.createElement('h3');
    ph.style.color = '#fbcfe8';
    ph.textContent = '⏰ 염라대왕 법정 · 하루 3번 정각 포인트 & 최효선 호감도 보상';

    const todayStr = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem(KEYS.dailyDate) !== todayStr) {
      localStorage.setItem(KEYS.dailyDate, todayStr);
      writeJson(KEYS.dailyHours, new Array());
    }

    const claimedHours = readJson(KEYS.dailyHours, new Array());
    const curPts = getNum(KEYS.affectionPts, 0);
    const now = new Date();
    const curHour = now.getHours();
    const curMin = now.getMinutes();
    const isSharpHour = curMin <= 10;

    const pInfo = document.createElement('p');
    pInfo.textContent =
      '매시 정각(00분~10분 사이)마다 하루 최대 3번 호감도 포인트를 모을 수 있습니다! ' +
      '(오늘 수령: ' + claimedHours.length + '/3회 · 보유 호감도 포인트: ' + curPts + 'pt)';

    const btnRow = document.createElement('div');
    btnRow.className = 'row';

    const claimBtn = document.createElement('button');
    claimBtn.type = 'button';
    claimBtn.className = 'btn-primary';
    claimBtn.textContent = isSharpHour
      ? '✨ ' + curHour + '시 정각 포인트 받기 (+50pt)'
      : '⏳ 정각 대기 중 (현재 ' + curHour + '시 ' + curMin + '분 · 매시 00~10분 오픈)';

    claimBtn.onclick = () => {
      const d = new Date();
      const h = d.getHours();
      const m = d.getMinutes();
      const list = readJson(KEYS.dailyHours, new Array());

      if (list.length >= 3) {
        say('⏰ 오늘 수령 완료', '하루 3번 정각 포인트를 모두 모았습니다. 내일 다시 참여해 주세요!', false);
        return;
      }
      if (m > 10) {
        say('⏳ 정각 시간이 아닙니다', '매시 00분~10분 사이에만 정각 포인트를 받을 수 있습니다. (테스트 버튼으로 즉시 체험 가능)', false);
        return;
      }
      if (list.includes(h)) {
        say('⏰ 중복 수령 불가', h + '시 정각 포인트는 이미 받았습니다. 다음 정각을 기다려 주세요!', false);
        return;
      }

      list.push(h);
      writeJson(KEYS.dailyHours, list);
      const nextPts = setNum(KEYS.affectionPts, getNum(KEYS.affectionPts, 0) + 50);
      say('✨ 정각 출석 포인트 획득!', h + '시 정각 출석 완료! 최효선 호감도 포인트 +50pt 적립 (총 ' + nextPts + 'pt)', true);
      renderAll();
    };

    const testClaimBtn = document.createElement('button');
    testClaimBtn.type = 'button';
    testClaimBtn.className = 'btn-ghost';
    testClaimBtn.style.cssText = 'font-size:12px;border-color:#fde047;color:#fde047;';
    testClaimBtn.textContent = '🧪 정각 즉시 체험 (+50pt)';
        testClaimBtn.onclick = () => {
      const nextPts = setNum(KEYS.affectionPts, getNum(KEYS.affectionPts, 0) + 50);
      say('✨ 정각 보너스 체험 수령!', '테스트용 최효선 호감도 포인트 +50pt가 적립되었습니다! (현재 ' + nextPts + 'pt · 실제 일일 출석 횟수 미차감)', true);
      renderAll();
    };


    btnRow.append(claimBtn, testClaimBtn);

    const rewardGrid = document.createElement('div');
    rewardGrid.className = 'grid-3';

    const skinshipRewards = new Array(
      {
        cost: 50,
        title: '🤝 보상 #1: 붉은 볼펜 손잡기 (50pt)',
        desc: '최효선이 차트 대신 플레이어의 손을 꼭 잡고 병실 복도를 함께 걷습니다. (HP +15 · 오염 -10%)',
        run: () => {
          state.hp = Math.min(100, state.hp + 15);
          state.contam = Math.max(0, state.contam - 10);
          say('🤝 최효선과의 다정한 손잡기', '최효선 (얼굴을 붉히며): "차트 정리보다 이렇게 손잡고 걸으니까 731호도 덜 무섭네요… 오늘만큼은 훼방 안 놓을게요."', true);
        }
      },
      {
        cost: 100,
        title: '🧣 보상 #2: 당직실 담요 덮어주기 (100pt)',
        desc: '차가운 04:32 새벽 공기 속에서 최효선과 나란히 앉아 따뜻한 담요를 나눕니다. (HP +30 · 오염 -20%)',
        run: () => {
          state.hp = Math.min(100, state.hp + 30);
          state.contam = Math.max(0, state.contam - 20);
          say('🧣 새벽 당직실의 온기', '최효선: "1930년부터 내내 추웠는데… 이렇게 어깨 맞대고 담요 덮으니까 마음이 놓여요. 고마워요."', true);
        }
      },
      {
        cost: 150,
        title: '🌸 보상 #3: 731호 옥상 별빛 포옹 (150pt)',
        desc: '모든 432Hz 잡음을 끄고 병원 옥상에서 최효선과 다정하게 포옹하며 휴식합니다. (HP 100% 완치 · 혈석 +100)',
        run: () => {
          state.hp = 100;
          state.contam = 0;
          setNum(KEYS.shards, getNum(KEYS.shards, 300) + 100);
          say('🌸 731호 옥상 별빛 포옹', '최효선 (미소 지으며): "이승이든 저승이든 당신 편에 설게요. 오늘 밤 가장 따뜻한 기억을 선물해 줘서 고마워요!" (HP 100% · 혈석 +100)', true);
        }
      }
    );

    skinshipRewards.forEach((rw) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-ghost';
      b.style.cssText = 'text-align:left;padding:10px;display:flex;flex-direction:column;gap:4px;border-color:#f472b6;';
      b.innerHTML =
        '<strong style="color:#fbcfe8;">' + rw.title + '</strong>' +
        '<span style="font-size:11.5px;color:#fecaca;">' + rw.desc + '</span>';
      b.onclick = () => {
        const have = getNum(KEYS.affectionPts, 0);
        if (have < rw.cost) {
          say('호감도 포인트 부족', '이 보상을 열려면 호감도 ' + rw.cost + 'pt가 필요합니다. (현재 ' + have + 'pt)', false);
          return;
        }
        setNum(KEYS.affectionPts, have - rw.cost);
        rw.run();
        renderAll();
      };
      rewardGrid.appendChild(b);
    });

          wrap.append(kwCard, slotCard);

    return wrap;
  }

function renderArenaRoom() {
stopArena();
const root = document.getElementById('room-stage');
root.classList.add('scene-active');
root.appendChild(renderPortraits(false));
const names = { nurse: '최효선', sehee: '강세희', jinwoo: '서진우' };
const imgs = { nurse: 'images/nurse.jpg', sehee: 'images/sehee.jpg', jinwoo: 'images/jinwoo.jpg' };
const bossPatterns = {
nurse: '고유 패턴: 붉은 볼펜 고속 돌진 + 양옆 차트 폭격',
sehee: '고유 패턴: 432Hz 세뇌 파동 2연속 확산 장판',
jinwoo: '고유 패턴: 추적자 조준 레이저 + 일직선 고속 사격'
};
const card = document.createElement('section');
card.className = 'card';
const headRow = document.createElement('div');
headRow.className = 'row';
headRow.style.justifyContent = 'space-between';
const h2 = document.createElement('h2');
h2.textContent = '5방 · 1vs1 실시간 빙의 결투실';
const testTools = document.createElement('div');
testTools.className = 'row';
const addShardBtn = document.createElement('button');
addShardBtn.type = 'button';
addShardBtn.className = 'btn-ghost';
addShardBtn.style.cssText = 'font-size:12px;border-color:#fde047;color:#fde047;';
addShardBtn.textContent = '💎 혈석 +500 보충';
addShardBtn.onclick = () => {
const next = setNum(KEYS.shards, getNum(KEYS.shards, 300) + 500);
say('💎 혈석 보충 완료', '결투 무장 테스트용 혈석 +500 지급 (현재 혈석 ' + next + ')', false);
renderAll();
};
const unlockAllGearBtn = document.createElement('button');
unlockAllGearBtn.type = 'button';
unlockAllGearBtn.className = 'btn-ghost';
unlockAllGearBtn.style.cssText = 'font-size:12px;border-color:#38bdf8;color:#7dd3fc;';
unlockAllGearBtn.textContent = '🔓 전체 무기·아이템 해금';
unlockAllGearBtn.onclick = () => {
writeJson(KEYS.ownedWp, WEAPONS.map((w) => w.id));
writeJson(KEYS.ownedItem, BATTLE_ITEMS.map((it) => it.id));
say('🔓 전체 무장 해금 완료', '무기 11종과 전투 아이템 6종이 모두 즉시 해금되었습니다!', false);
renderAll();
};
testTools.append(addShardBtn, unlockAllGearBtn);
headRow.append(h2, testTools);
const pRow = document.createElement('div');
pRow.className = 'row';
pRow.append('내 빙의:');
new Array('jinwoo', 'sehee', 'nurse').forEach((id) => {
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
say('💘 플레이어 흔들림 (' + next + '/3)', '최효선: "진우 씨 몸으로 들어오셨네요? 가까이 오시면 제가 봐드릴게요~"', false);
}
}
renderAll();
};
pRow.appendChild(b);
});
const eRow = document.createElement('div');
eRow.className = 'row';
eRow.append('1vs1 상대:');
new Array(
{ id: 'random', lb: '랜덤' },
{ id: 'nurse', lb: '최효선' },
{ id: 'sehee', lb: '강세희' },
{ id: 'jinwoo', lb: '서진우' }
).forEach((sp) => {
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
const ownedWp = readJson(KEYS.ownedWp, new Array('fist', 'redpen'));
const ownedIt = readJson(KEYS.ownedItem, new Array('bandage', 'cola'));
const eqW = getEquippedWeapon();
const eqI = getEquippedItem();
const loadout = document.createElement('div');
loadout.style.cssText = 'padding:12px;border-radius:10px;border:1px solid #f59e0b;background:rgba(24,8,12,0.92);display:flex;flex-direction:column;gap:10px;';
const wpTitle = document.createElement('strong');
wpTitle.style.color = '#fde047';
wpTitle.textContent = '⚔️ 무기 선택 (현재 장착: ' + eqW.name + ' · 공격력 ' + eqW.atk + ')';
const wpGrid = document.createElement('div');
wpGrid.className = 'grid-3';
WEAPONS.forEach((w) => {
  const has = ownedWp.includes(w.id);
  const isEq = w.id === eqW.id;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn-ghost' + (isEq ? ' btn-selected' : '');
  b.style.cssText = 'text-align:left;padding:8px 10px;display:flex;flex-direction:column;gap:2px;' + (isEq ? 'border:2px solid #fde047;background:#3b1219;' : '');
  b.innerHTML =
    '<strong style="color:#fde047;">' + (isEq ? '✓ ' : (has ? '' : '🔒 ')) + w.name + '</strong>' +
    '<span style="font-size:11px;color:#fca5a5;">공격력 ' + w.atk + (has ? ' · ' + w.note : ' · 해금 혈석 ' + w.cost) + '</span>';
  b.onclick = () => {
    if (!has) {
      const sh = getNum(KEYS.shards, 300);
      if (sh < w.cost) {
        say('혈석 부족', w.name + ' 해금에는 혈석 ' + w.cost + '개가 필요합니다. 상단 [💎 혈석 +500 보충]을 눌러보세요.', false);
        return;
      }
      setNum(KEYS.shards, sh - w.cost);
      ownedWp.push(w.id);
      writeJson(KEYS.ownedWp, ownedWp);
    }
    localStorage.setItem(KEYS.equipWp, w.id);
    say('⚔️ 무기 장착 완료', '[' + w.name + '] 장착! (공격력 ' + w.atk + ' · ' + w.note + ')', false);
    renderAll();
  };
  wpGrid.appendChild(b);
});

const itTitle = document.createElement('strong');
itTitle.style.color = '#38bdf8';
itTitle.textContent = '🧪 전투 아이템 선택 (현재 장착: ' + eqI.name + ' · ' + eqI.desc + ')';

const itGrid = document.createElement('div');
itGrid.className = 'grid-3';
BATTLE_ITEMS.forEach((it) => {
  const has = ownedIt.includes(it.id);
  const isEq = it.id === eqI.id;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn-ghost' + (isEq ? ' btn-selected' : '');
  b.style.cssText = 'text-align:left;padding:8px 10px;display:flex;flex-direction:column;gap:2px;' + (isEq ? 'border:2px solid #38bdf8;background:#0f2942;' : '');
  b.innerHTML =
    '<strong style="color:#7dd3fc;">' + (isEq ? '✓ ' : (has ? '🧪 ' : '🔒 ')) + it.name + '</strong>' +
    '<span style="font-size:11px;color:#bae6fd;">' + (has ? it.desc : '해금 혈석 ' + it.cost + ' · ' + it.desc) + '</span>';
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
    say('🧪 전투 아이템 장착', '[' + it.name + '] 장착 완료 — ' + it.desc, false);
    renderAll();
  };
  itGrid.appendChild(b);
});


loadout.append(wpTitle, wpGrid, itTitle, itGrid);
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
const previewEnemy = new Array('nurse', 'sehee', 'jinwoo').includes(state.arenaEnemy) && state.arenaEnemy !== state.arenaPlayer
? state.arenaEnemy
: (state.arenaPlayer === 'nurse' ? 'sehee' : 'nurse');
drawBigAvatar(190, 165, 58, imgs[state.arenaPlayer], '내 빙의: ' + names[state.arenaPlayer], '#4ade80');
drawBigAvatar(570, 165, 58, imgs[previewEnemy], '상대: ' + (state.arenaEnemy === 'random' ? '랜덤' : names[previewEnemy]), '#f472b6');
ctx.fillStyle = '#fde047';
ctx.font = 'bold 26px sans-serif';
ctx.textAlign = 'center';
ctx.fillText('VS', canvas.width / 2, 174);
ctx.fillStyle = '#fca5a5';
ctx.font = '13px sans-serif';
ctx.fillText(
state.arenaEnemy === 'random' ? '상대별 고유 공격 패턴: 돌진 폭격 · 2연속 파동 · 조준 사격' : bossPatterns[previewEnemy],
canvas.width / 2,
328
);
}
const actionBar = document.createElement('div');
actionBar.className = 'grid-3';
const atkQuickBtn = document.createElement('button');
atkQuickBtn.type = 'button';
atkQuickBtn.className = 'btn-ghost';
atkQuickBtn.textContent = '⚔️ 무기 공격 [J / 캔버스 클릭]';
const dashQuickBtn = document.createElement('button');
dashQuickBtn.type = 'button';
dashQuickBtn.className = 'btn-ghost';
dashQuickBtn.textContent = '💨 회피 대시 [Space]';
const itemQuickBtn = document.createElement('button');
itemQuickBtn.type = 'button';
itemQuickBtn.className = 'btn-primary';
itemQuickBtn.textContent = '🧪 ' + eqI.name + ' 사용 [E]';
const warnNotStarted = () => {
if (!state.arenaRunning) {
say('결투 대기 중', '먼저 아래 [🔥 1vs1 실시간 결투 시작] 버튼을 눌러 결투를 시작하세요!', false);
}
};
atkQuickBtn.onclick = warnNotStarted;
dashQuickBtn.onclick = warnNotStarted;
itemQuickBtn.onclick = warnNotStarted;
actionBar.append(atkQuickBtn, dashQuickBtn, itemQuickBtn);
const startBtn = document.createElement('button');
startBtn.type = 'button';
startBtn.className = 'btn-danger';
startBtn.textContent = '🔥 1vs1 실시간 결투 시작 (' + eqW.name + ' + ' + eqI.name + ')';
startBtn.onclick = () => {
startBtn.blur();
stopArena();
state.arenaRunning = true;
state.arenaResult = null;
state.itemUsedInBout = false;
state.doubleNextHit = false;
itemQuickBtn.textContent = '🧪 ' + getEquippedItem().name + ' 사용 [E]';
const pool = new Array('nurse', 'sehee', 'jinwoo').filter((id) => id !== state.arenaPlayer);
const enemyId = pool.includes(state.arenaEnemy) ? state.arenaEnemy : pool[Math.floor(Math.random() * pool.length)];
say('⚔️ 결투 개시 · ' + names[enemyId], bossPatterns[enemyId] + ' (이동: WASD/방향키 · 공격: J · 대시: Space)', false);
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
const enemy = {
x: 580,
y: 185,
hp: maxEHp,
maxHp: maxEHp,
cd: 52,
tele: 0,
tx: 180,
ty: 185,
flash: 0,
stun: 0,
wave2: 0,
w2x: 0,
w2y: 0,
shotFx: 0,
sx1: 0,
sy1: 0,
sx2: 0,
sy2: 0
};
    const damagePlayer = (amount, knockAng, knockDist) => {
      if (player.dash > 0) return;
      player.hp = Math.max(0, player.hp - amount);
      state.hp = Math.max(10, Math.round(player.hp));
      if (knockDist) {
        player.x = Math.max(52, Math.min(canvas.width - 52, player.x + Math.cos(knockAng) * knockDist));
        player.y = Math.max(64, Math.min(canvas.height - 52, player.y + Math.sin(knockAng) * knockDist));
      }
      syncTopHud();
      if (player.hp <= 0) {
        stopArena();
        state.hp = 15;
        state.arenaResult = { winnerId: enemyId, isWin: false };
        say('1vs1 결투 패배', names[enemyId] + '의 고유 패턴에 쓰러졌습니다. HP 15로 복귀합니다.', false);
        renderAll();
      }
    };

    const useBoutItem = () => {
      if (!state.arenaRunning) return;
      if (state.itemUsedInBout) {
        say('전투 아이템', '이번 결투에서는 이미 아이템을 사용했습니다.', false);
        return;
      }
      const curIt = getEquippedItem();
      state.itemUsedInBout = true;
      itemQuickBtn.textContent = '✓ ' + curIt.name + ' 사용 완료';
      if (curIt.id === 'bandage') {
        player.hp = Math.min(100, player.hp + 35);
        state.hp = Math.round(player.hp);
      }
      if (curIt.id === 'cola') state.doubleNextHit = true;
      if (curIt.id === 'ricecake') {
        player.hp = Math.min(100, player.hp + 20);
        state.hp = Math.round(player.hp);
        state.contam = Math.max(0, state.contam - 10);
      }
      if (curIt.id === 'potion') {
        state.doubleNextHit = true;
        state.contam = Math.min(100, state.contam + 8);
        const nextDose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
        enemy.hp = Math.max(0, enemy.hp - 35);
        enemy.flash = 12;
        say('💘 사랑의 묘약 원액 발동!', '상대에게 원액을 뿌려 매혹 피해 35 + 다음 공격 2배! (묘약 ' + nextDose + '/5 · 오염 +8%)', true);
        syncTopHud();
        checkThresholds();
        return;
      }
      if (curIt.id === 'flash') {
        state.doubleNextHit = true;
        enemy.stun = 140;
        enemy.tele = 0;
        enemy.wave2 = 0;
      }
      if (curIt.id === 'broth') {
        player.hp = Math.min(100, player.hp + 45);
        state.hp = Math.round(player.hp);
        state.contam = Math.max(0, state.contam - 25);
      }
      syncTopHud();
      say('🧪 아이템 발동!', '[' + curIt.name + '] 사용 (' + curIt.desc + ')', false);
    };

      const doAttack = () => {
      if (!state.arenaRunning || player.atkCd > 0) return;
      player.atkCd = 18;
      player.swing = 12;
      const curWp = getEquippedWeapon();
      const reach = new Array('flaregun', 'seal').includes(curWp.id)
        ? 210
        : (new Array('mother_letter', 'abacus', 'tape', 'ledger', 'pipe').includes(curWp.id) ? 155 : 122);
      if (Math.hypot(enemy.x - player.x, enemy.y - player.y) <= reach) {
        const mult = state.doubleNextHit ? 2 : 1;
        state.doubleNextHit = false;
        enemy.hp = Math.max(0, enemy.hp - curWp.atk * mult);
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

          setTimeout(() => {
            const ov = document.getElementById('dream-ov');
            if (!ov) return;
            ov.replaceChildren();
            ov.style.cssText =
              'position:fixed;inset:0;z-index:29600;display:flex;align-items:center;justify-content:center;padding:16px;' +
              'background:rgba(6,1,3,0.92);pointer-events:auto;';

            const box = document.createElement('div');
            box.className = 'dream-card';
            box.style.cssText = 'max-width:420px;width:92%;border-color:#fde047;text-align:center;';

            const h = document.createElement('strong');
            h.style.cssText = 'font-size:17px;color:#fde047;';
            h.textContent = '🏆 1vs1 결투 K.O. 승리!';

            const p = document.createElement('p');
            p.style.fontSize = '13px';
            p.textContent = '상대를 제압하고 혈석 +60을 획득했습니다! 다음 행동을 선택하세요.';

            const btnRow = document.createElement('div');
            btnRow.className = 'row';
            btnRow.style.justifyContent = 'center';

            const retryBtn = document.createElement('button');
            retryBtn.type = 'button';
            retryBtn.className = 'btn-primary';
            retryBtn.textContent = '⚔️ 바로 재대결하기';
            retryBtn.onclick = () => {
              ov.style.cssText = '';
              ov.classList.add('hidden');
              renderAll();
            };

            const backBtn = document.createElement('button');
            backBtn.type = 'button';
            backBtn.className = 'btn-ghost';
            backBtn.style.borderColor = '#4ade80';
            backBtn.textContent = '🚪 방탈출 본편으로 이동';
            backBtn.onclick = () => {
              ov.style.cssText = '';
              ov.classList.add('hidden');
              const nextStep = Math.min(4, getNum(KEYS.stage, 0) + 1);
              state.tab = 'room' + nextStep;
              renderAll();
            };

            btnRow.append(retryBtn, backBtn);
            box.append(h, p, btnRow);
            ov.appendChild(box);
            ov.classList.remove('hidden');
          }, 650);
        }
      }
    };


    const doDash = () => {
      if (!state.arenaRunning || player.dashCd > 0) return;
      player.dash = 18;
      player.dashCd = 40;
      dashQuickBtn.textContent = '💨 대시 쿨타임...';
    };

    atkQuickBtn.onclick = () => { atkQuickBtn.blur(); doAttack(); };
    dashQuickBtn.onclick = () => { dashQuickBtn.blur(); doDash(); };
    itemQuickBtn.onclick = () => { itemQuickBtn.blur(); useBoutItem(); };

    state.arenaKeyDown = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = (e.key || '').toLowerCase();
      const code = e.code || '';
      if (new Array('ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space').includes(code)) {
        e.preventDefault();
      }
      keys[k] = true;
      keys[code] = true;
      if (k === 'j' || code === 'KeyJ') doAttack();
      if (k === 'e' || code === 'KeyE') useBoutItem();
      if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') doDash();
    };
    state.arenaKeyUp = (e) => {
      keys[(e.key || '').toLowerCase()] = false;
      keys[e.code || ''] = false;
    };
    window.addEventListener('keydown', state.arenaKeyDown);
    window.addEventListener('keyup', state.arenaKeyUp);
          canvas.onpointerdown = (e) => {
        if (!state.arenaRunning) return;
        const r = canvas.getBoundingClientRect();
        const tx = ((e.clientX - r.left) / r.width) * canvas.width;
        const ty = ((e.clientY - r.top) / r.height) * canvas.height;
        const ang = Math.atan2(ty - player.y, tx - player.x);
        player.x = Math.max(52, Math.min(canvas.width - 52, player.x + Math.cos(ang) * 42));
        player.y = Math.max(64, Math.min(canvas.height - 52, player.y + Math.sin(ang) * 42));
        doAttack();
      };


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
      if (keys['w'] || keys['arrowup'] || keys['KeyW'] || keys['ArrowUp']) my -= 1;
      if (keys['s'] || keys['arrowdown'] || keys['KeyS'] || keys['ArrowDown']) my += 1;
      if (keys['a'] || keys['arrowleft'] || keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
      if (keys['d'] || keys['arrowright'] || keys['KeyD'] || keys['ArrowRight']) mx += 1;
      const spd = player.dash > 0 ? 9.5 : 4.6;
      if (mx || my) {
        const len = Math.hypot(mx, my);
        player.x = Math.max(52, Math.min(canvas.width - 52, player.x + (mx / len) * spd));
        player.y = Math.max(64, Math.min(canvas.height - 52, player.y + (my / len) * spd));
      }
      if (player.dash > 0) player.dash -= 1;
      if (player.dashCd > 0) {
        player.dashCd -= 1;
        if (player.dashCd === 0) dashQuickBtn.textContent = '💨 회피 대시 [Space]';
      }
      if (player.atkCd > 0) player.atkCd -= 1;
      if (player.swing > 0) player.swing -= 1;
      if (enemy.flash > 0) enemy.flash -= 1;
      if (enemy.shotFx > 0) enemy.shotFx -= 1;

      const baseDmg = 13 + getNum(KEYS.itemLv, 0) * 3;
      if (enemy.stun > 0) {
        enemy.stun -= 1;
      } else {
        if (enemy.wave2 > 0) {
          enemy.wave2 -= 1;
          if (enemy.wave2 === 0) {
            const dist2 = Math.hypot(player.x - enemy.w2x, player.y - enemy.w2y);
            if (dist2 > 56 && dist2 <= 124) {
              damagePlayer(baseDmg, Math.atan2(player.y - enemy.w2y, player.x - enemy.w2x), 24);
              if (!state.arenaRunning) return;
            }
          }
        }
        if (enemy.tele > 0) {
          enemy.tele -= 1;
          if (enemyId === 'jinwoo' && enemy.tele > 12) {
            enemy.tx = player.x;
            enemy.ty = player.y;
          }
          if (enemy.tele === 0) {
            if (enemyId === 'nurse') {
              enemy.x = Math.max(52, Math.min(canvas.width - 52, enemy.tx));
              enemy.y = Math.max(64, Math.min(canvas.height - 52, enemy.ty));
              const hitMain = Math.hypot(player.x - enemy.tx, player.y - enemy.ty) <= 68;
              const hitSide =
                Math.hypot(player.x - (enemy.tx - 88), player.y - enemy.ty) <= 46 ||
                Math.hypot(player.x - (enemy.tx + 88), player.y - enemy.ty) <= 46;
              if (hitMain || hitSide) {
                damagePlayer(baseDmg + 2, Math.atan2(player.y - enemy.y, player.x - enemy.x), 30);
                if (!state.arenaRunning) return;
              }
            } else if (enemyId === 'sehee') {
              if (Math.hypot(player.x - enemy.tx, player.y - enemy.ty) <= 68) {
                damagePlayer(baseDmg, Math.atan2(player.y - enemy.ty, player.x - enemy.tx), 20);
                if (!state.arenaRunning) return;
              }
              enemy.wave2 = 24;
              enemy.w2x = enemy.tx;
              enemy.w2y = enemy.ty;
            } else {
              const ang = Math.atan2(enemy.ty - enemy.y, enemy.tx - enemy.x);
              const endX = enemy.x + Math.cos(ang) * 680;
              const endY = enemy.y + Math.sin(ang) * 680;
              enemy.sx1 = enemy.x;
              enemy.sy1 = enemy.y;
              enemy.sx2 = endX;
              enemy.sy2 = endY;
              enemy.shotFx = 12;
              const segLen = Math.hypot(endX - enemy.x, endY - enemy.y);
              const perp = Math.abs((endY - enemy.y) * player.x - (endX - enemy.x) * player.y + endX * enemy.y - endY * enemy.x) / (segLen || 1);
              const dot = (player.x - enemy.x) * Math.cos(ang) + (player.y - enemy.y) * Math.sin(ang);
              if (dot > 0 && perp <= 38) {
                damagePlayer(baseDmg + 5, ang, 38);
                if (!state.arenaRunning) return;
              }
            }
          }
        } else {
          const moveSpd = enemyId === 'nurse' ? 2.6 : 1.9;
          const ang = Math.atan2(player.y - enemy.y, player.x - enemy.x);
          enemy.x = Math.max(52, Math.min(canvas.width - 52, enemy.x + Math.cos(ang) * moveSpd));
enemy.y = Math.max(64, Math.min(canvas.height - 52, enemy.y + Math.sin(ang) * moveSpd));
enemy.cd -= 1;
if (enemy.cd <= 0) {
enemy.tele = enemyId === 'nurse' ? 36 : 44;
enemy.tx = player.x;
enemy.ty = player.y;
enemy.cd = 58;
}
}
}
ctx.clearRect(0, 0, canvas.width, canvas.height);
if (bgImg.complete && bgImg.naturalWidth > 0) {
ctx.globalAlpha = 0.34;
ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
ctx.globalAlpha = 1;
}
if (enemy.tele > 0) {
const maxT = enemyId === 'nurse' ? 36 : 44;
const ratio = 1 - enemy.tele / maxT;
if (enemyId === 'nurse') {
new Array(-88, 0, 88).forEach((ox) => {
const r = ox === 0 ? 68 : 46;
ctx.fillStyle = 'rgba(244,63,94,0.25)';
ctx.beginPath();
ctx.arc(enemy.tx + ox, enemy.ty, r, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = '#fb7185';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.arc(enemy.tx + ox, enemy.ty, r * ratio, 0, Math.PI * 2);
ctx.stroke();
});
} else if (enemyId === 'sehee') {
ctx.fillStyle = 'rgba(168,85,247,0.28)';
ctx.beginPath();
ctx.arc(enemy.tx, enemy.ty, 68, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = '#c084fc';
ctx.lineWidth = 2.5;
ctx.beginPath();
ctx.arc(enemy.tx, enemy.ty, 68 * ratio, 0, Math.PI * 2);
ctx.stroke();
} else {
const ang = Math.atan2(enemy.ty - enemy.y, enemy.tx - enemy.x);
ctx.strokeStyle = 'rgba(239,68,68,' + (0.35 + ratio * 0.6) + ')';
ctx.lineWidth = 2 + ratio * 3;
ctx.setLineDash(new Array(8, 6));
ctx.beginPath();
ctx.moveTo(enemy.x, enemy.y);
ctx.lineTo(enemy.x + Math.cos(ang) * 680, enemy.y + Math.sin(ang) * 680);
ctx.stroke();
ctx.setLineDash(new Array());
}
}
if (enemy.wave2 > 0) {
ctx.strokeStyle = '#e879f9';
ctx.lineWidth = 4;
ctx.beginPath();
ctx.arc(enemy.w2x, enemy.w2y, 124, 0, Math.PI * 2);
ctx.stroke();
}
if (enemy.shotFx > 0) {
ctx.strokeStyle = '#fde047';
ctx.lineWidth = 6;
ctx.beginPath();
ctx.moveTo(enemy.sx1, enemy.sy1);
ctx.lineTo(enemy.sx2, enemy.sy2);
ctx.stroke();
}
if (player.swing > 0) {
const curWp = getEquippedWeapon();
const swingR = new Array('flaregun', 'seal').includes(curWp.id)
? 185
: (new Array('mother_letter', 'abacus', 'tape', 'ledger', 'pipe').includes(curWp.id) ? 138 : 104);
ctx.strokeStyle = 'rgba(253,224,71,0.9)';
ctx.lineWidth = 4;
ctx.beginPath();
ctx.arc(player.x, player.y, swingR, 0, Math.PI * 2);
ctx.stroke();
}
drawFighter(player.x, player.y, pImg, names[state.arenaPlayer], player.dash > 0 ? '#38bdf8' : '#4ade80', 0);
drawFighter(enemy.x, enemy.y, eImg, names[enemyId] + (enemy.stun > 0 ? ' (기절)' : ''), enemy.stun > 0 ? '#38bdf8' : '#f472b6', enemy.flash);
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
card.append(headRow, pRow, eRow, loadout, startBtn, canvas, actionBar);
root.appendChild(card);
}
 
function renderDripQuickBar() {
const form = document.getElementById('chat-form');
if (!form || !form.parentNode) return;
let bar = document.getElementById('drip-quick-bar');
if (!bar) {
bar = document.createElement('div');
bar.id = 'drip-quick-bar';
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
shf.style.cssText = 'border-color:#fde047;color:#fde047;';
shf.textContent = '🎲 다른 드립';
shf.onclick = () => {
state.dripOffset = (state.dripOffset + 3) % DRIP_PRESETS.length;
renderDripQuickBar();
};
bar.appendChild(shf);
}
   window.renderArchiveRoom = function renderArchiveRoom() {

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
        pickFresh('sn_all', new Array(
          '두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림이 섞여 병실 바닥이 12시간 고아낸 뽀얀 사골육수로 변했습니다.',
          '최효선 (숟가락을 떨어뜨리며): "병실 바닥에 왜 파 송송 뜬 특대 설렁탕 냄새가 진동하죠?"',
          '강세희: "탄산이랑 바닐라 아이스크림이 432Hz 스피커로 넘쳐 지지직거려요."'
        )),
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
    qh.textContent = '돌발 심문 (황당 넌센스 · 고대 미술사 · 최효선 고난이도 미모 심문)';
    const qBtn = document.createElement('button');
    qBtn.type = 'button';
    qBtn.className = 'btn-primary';
    qBtn.textContent = '돌발 심문 뽑기 (40문항 셔플 덱)';
    const qSlot = document.createElement('div');

    qBtn.onclick = () => {
      if (!state.quizOrder.length) {
        state.quizOrder = EXTRA_QUIZZES.map((_, i) => i).sort(() => Math.random() - 0.5);
      }
      const item = EXTRA_QUIZZES.at(state.quizOrder.pop());
      qSlot.replaceChildren();
      const qp = document.createElement('p');
      qp.textContent = '[' + item.kind + '] ' + item.q;
      const grid = document.createElement('div');
      grid.className = 'grid-2';

      if (item.kind === '최효선 고난이도 미모 심문') {
        item.opts.forEach((tx, idx) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn-choice';
          b.textContent = (idx + 1) + ') ' + tx;
          b.onclick = () => {
            qSlot.replaceChildren();
            if (idx === item.safeIdx) {
              state.quizCombo += 1;
              state.hp = Math.min(100, state.hp + 10);
              state.contam = Math.max(0, state.contam - 12);
              setNum(KEYS.shards, getNum(KEYS.shards, 300) + 25);
              say(
                '🧠 눈치 백단! 최효선 심리 함정 돌파 (' + state.quizCombo + '/3연속)',
                '최효선 (잠시 말문이 막히며): "…어머, 빠져나가는 말솜씨가 제법이네요? 이번 한 번만 봐드릴게요!" (HP +10 · 오염 -12% · 혈석 +25)',
                true
              );
              syncTopHud();
              return;
            }
            state.quizCombo = 0;
            const pen = BEAUTY_PENALTIES.at(state.penaltyIdx % BEAUTY_PENALTIES.length);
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
            const nextTempt = setNum(KEYS.jinwooTempt, getNum(KEYS.jinwooTempt, 0) + 1);
            if (nextTempt >= 3) {
              setNum(KEYS.jinwooTempt, 0);
              showJinwooFallOverlay();
              return;
            }
          say('💀 최효선 미모 심리전 패배 (묘약 ' + dose + '/5)', pen, false);
            syncTopHud();
            checkThresholds();
          };
          grid.appendChild(b);
        });
      } else {
        const pair = Math.random() < 0.5
          ? new Array({ tx: item.ok, ok: true }, { tx: item.no, ok: false })
          : new Array({ tx: item.no, ok: false }, { tx: item.ok, ok: true });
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
    const unlocked = new Set(readJson(KEYS.ends, new Array()));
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
    function renderDefenseAndGachaRoom() {
    stopArena();
    const root = document.getElementById('room-stage');
    if (!root) return;
    root.classList.remove('scene-active');

        // =========================================================================
    // [섹션 1 전면 개편] 7방 · 731호 비밀 약제실 & 최효선 맹독 앰플 배합소
    // =========================================================================
    const gachaCard = document.createElement('section');
    gachaCard.className = 'card';
    gachaCard.style.borderColor = '#a855f7';

    const gh = document.createElement('h2');
    gh.style.color = '#e9d5ff';
    gh.textContent = '🧪 7방 · 731호 비밀 약제실 & 해독제 증류소';

    const passOwned = localStorage.getItem('siren432_vip_anti_sabotage') === '1';
    let brewProgress = getNum('siren432_brew_pct', 0); // 0 ~ 100%
    let pickedReagents = new Array();

    const gDesc = document.createElement('p');
    const updateLabDesc = () => {
      gDesc.textContent =
        '시약 2가지를 배합해 [1945년 순수 해독제]를 100% 증류하세요! (보유 혈석: ' + getNum(KEYS.shards, 300) +
        ' · 오염도: ' + state.contam + '%)';
    };
    updateLabDesc();

    // [시각화] 해독제 증류 게이지 바 (지하 방송국 튜너 스타일 적용)
    const distilBox = document.createElement('div');
    distilBox.style.cssText =
      'padding:14px;border-radius:12px;border:1px solid #9333ea;background:rgba(18,6,28,0.92);' +
      'display:flex;flex-direction:column;gap:8px;text-align:center;';

    const distilLabel = document.createElement('div');
    distilLabel.style.cssText = 'font-size:18px;font-weight:900;color:#d8b4fe;';

    const track = document.createElement('div');
    track.style.cssText = 'width:100%;height:14px;border-radius:999px;background:#090212;overflow:hidden;border:1px solid #a855f7;';
    const fill = document.createElement('div');
    fill.style.cssText = 'height:100%;background:linear-gradient(90deg,#f43f5e,#a855f7,#4ade80);transition:width 0.35s ease;';
    track.appendChild(fill);

    const refreshDistilUi = () => {
      fill.style.width = Math.min(100, brewProgress) + '%';
      if (brewProgress >= 100) {
        distilLabel.style.color = '#4ade80';
        distilLabel.textContent = '✅ 1945년 순수 해독제 완성! (사수전 아군 화력 강화 & 오염 정화 가동)';
      } else {
        distilLabel.style.color = '#e9d5ff';
        distilLabel.textContent = '⚗️ 해독제 증류 농도: ' + brewProgress + '% / 100%';
      }
    };
    refreshDistilUi();
    distilBox.append(distilLabel, track);

    // [4종 시약 2개 선택 배합 버튼]
    const reagentTitle = document.createElement('strong');
    reagentTitle.style.cssText = 'font-size:13px;color:#fde047;';
    reagentTitle.textContent = '🔬 1단계: 배합할 시약 2개를 순서대로 선택하세요 (회당 30 혈석 소모)';

    const reagentGrid = document.createElement('div');
    reagentGrid.className = 'grid-2';

    const reagents = new Array(
      { id: 'water', name: '💧 푸른 증류수', desc: '안정적인 기본 용매' },
      { id: 'herb', name: '🌿 경성 쑥 추출액', desc: '432Hz 신경 독소 중화' },
      { id: 'volt', name: '⚡ 432Hz 전류 촉매', desc: '증류 반응 속도 2배 촉진' },
      { id: 'blood', name: '🩸 731호 붉은 혈청', desc: '고위험·고효율 생체 시약' }
    );

    const rBtns = reagents.map((rg) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-ghost';
      b.style.cssText = 'text-align:left;padding:10px;display:flex;flex-direction:column;gap:3px;border-color:#7e22ce;';
      b.innerHTML = '<strong style="color:#f3e8ff;">' + rg.name + '</strong><span style="font-size:11.5px;color:#d8b4fe;">' + rg.desc + '</span>';

      b.onclick = () => {
        if (pickedReagents.includes(rg.id)) {
          pickedReagents = pickedReagents.filter((x) => x !== rg.id);
          b.style.borderColor = '#7e22ce';
          b.style.background = '';
          return;
        }
        pickedReagents.push(rg.id);
        b.style.borderColor = '#fde047';
        b.style.background = 'rgba(126,34,206,0.35)';

        if (pickedReagents.length === 2) {
          const have = getNum(KEYS.shards, 300);
          const pair = pickedReagents.slice();
          pickedReagents = new Array();
          rBtns.forEach((btnEl) => { btnEl.style.borderColor = '#7e22ce'; btnEl.style.background = ''; });

          if (have < 30) {
            say('혈석 부족', '시약 배합에는 혈석 30개가 필요합니다.', false);
            return;
          }
          setNum(KEYS.shards, have - 30);

          // 황금 조합 판정
          const isGoodMix =
            (pair.includes('water') && pair.includes('herb')) ||
            (pair.includes('herb') && pair.includes('volt')) ||
            (pair.includes('water') && pair.includes('blood'));

          if (isGoodMix) {
            const gain = pair.includes('blood') ? 45 : 35;
            brewProgress = Math.min(100, brewProgress + gain);
            setNum('siren432_brew_pct', brewProgress);
            state.contam = Math.max(0, state.contam - 15);
            refreshDistilUi();
            updateLabDesc();
            syncTopHud();
            if (brewProgress >= 100) {
              if (typeof playDramaticClimaxBgm === 'function') playDramaticClimaxBgm(8);
              say('🧪✨ 순수 해독제 100% 증류 성공!', '432Hz 독소가 완벽히 중화되었습니다! (오염 -15% · 사수전 포탑 위력 상승)', true);
            } else {
              say('⚗️ 시약 배합 성공! (+' + gain + '%)', '맑은 푸른빛 증기가 피어오르며 해독제 농도가 ' + brewProgress + '%가 되었습니다! (오염 -15%)', false);
            }
          } else {
            // 잘못된 배합 시 유독가스 폭발 고통 연출
            state.hp = Math.max(10, state.hp - 12);
            state.contam = Math.min(100, state.contam + 14);
            if (typeof play432Alarm === 'function') play432Alarm();
            updateLabDesc();
            syncTopHud();
            checkThresholds();
            say('💥 유독 가스 역류!', '시약 비율이 맞지 않아 비커가 폭발했습니다! 유독 연기를 마셔 HP -12 · 오염 +14%!', false);
          }
        }
      };
      reagentGrid.appendChild(b);
      return b;
    });

    // [☠️ 최효선의 기습 독약 & 고통 유발 선택지]
    const poisonBox = document.createElement('div');
    poisonBox.style.cssText =
      'padding:12px;border-radius:12px;border:1px solid #f43f5e;background:rgba(45,6,14,0.88);' +
      'display:flex;flex-direction:column;gap:8px;';

    const pTitle = document.createElement('strong');
    pTitle.style.cssText = 'color:#fda4af;font-size:13px;';
    pTitle.textContent = '☠️ 최효선의 은밀한 제안: "힘들게 섞지 말고 제가 만든 특제 앰플 한 방울 드실래요~♥"';

    const pRow = document.createElement('div');
    pRow.className = 'grid-2';

    // 극한의 고통 시각 효과 실행기 (혈관 비네팅 + 화면 흔들림 + 이명)
    const triggerPoisonAgonyFx = (colorRgba, msgTitle, msgBody) => {
      if (typeof play432Alarm === 'function') play432Alarm();
      const veinOv = document.createElement('div');
      veinOv.style.cssText =
        'position:fixed;inset:0;z-index:29400;pointer-events:none;' +
        'box-shadow:inset 0 0 110px 45px ' + colorRgba + ';background:' + colorRgba.replace('0.85', '0.18') + ';' +
        'transition:opacity 0.6s ease;';
      document.body.appendChild(veinOv);

      let ticks = 0;
      const shake = setInterval(() => {
        ticks += 1;
        if (ticks >= 28) {
          clearInterval(shake);
          document.body.style.transform = '';
          veinOv.style.opacity = '0';
          setTimeout(() => veinOv.remove(), 600);
          return;
        }
        document.body.style.transform = 'translate(' + ((Math.random() - 0.5) * 16) + 'px,' + ((Math.random() - 0.5) * 16) + 'px)';
      }, 80);

      say(msgTitle, msgBody, false);
    };

    // 독약 선택지 1: 🟣 432Hz 신경 부식 앰플 (고통 극대화)
    const purpleVialBtn = document.createElement('button');
    purpleVialBtn.type = 'button';
    purpleVialBtn.className = 'btn-danger';
    purpleVialBtn.textContent = '🟣 보라색 앰플 마시기 (신경 독소 · 극한의 고통)';
    purpleVialBtn.onclick = () => {
           if (Math.random() < 0.2) {
        brewProgress = 100;
        setNum('siren432_brew_pct', 100);
        refreshDistilUi();

        say('🧬 기적의 변이! 독이 약으로 반전!', '치사량의 신경독이 체내 파동과 충돌해 해독제 농도 100%로 즉시 치환되었습니다!', true);
        return;
      }
      state.hp = Math.max(10, state.hp - 28);
      state.contam = Math.min(100, state.contam + 25);
      updateLabDesc();
      syncTopHud();
      triggerPoisonAgonyFx(
        'rgba(147, 51, 234, 0.85)',
        '☠️ 신경 부식 맹독 발작! (HP -28 · 오염 +25%)',
        '최효선 (웃으며): "어머, 그건 마루타 신경 마비용 극약인데… 시야가 보라색으로 일그러지시죠? 아파도 참으세요~♥"'
      );
      checkThresholds();
    };

    // 독약 선택지 2: 🔴 핏빛 집착 미혹 앰플 (흔들림 게이지 +1 & 지옥 직행 위험)
    const redVialBtn = document.createElement('button');
    redVialBtn.type = 'button';
    redVialBtn.className = 'btn-ghost';
    redVialBtn.style.cssText = 'border-color:#f43f5e;color:#fda4af;';
    redVialBtn.textContent = '🔴 핏빛 앰플 마시기 (환각 발열 · 흔들림 +1)';
    redVialBtn.onclick = () => {
      const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
      const nextTempt = setNum(KEYS.jinwooTempt, getNum(KEYS.jinwooTempt, 0) + 1);
      state.contam = Math.min(100, state.contam + 18);
      updateLabDesc();
      syncTopHud();
      if (nextTempt >= 3) {
        setNum(KEYS.jinwooTempt, 0);
        showJinwooFallOverlay();
        return;
      }
      triggerPoisonAgonyFx(
        'rgba(220, 38, 38, 0.85)',
        '🩸 핏빛 환각 맹독! (묘약 ' + dose + '/5 · 흔들림 ' + nextTempt + '/3)',
        '최효선: "온몸이 불타오르면서 제 목소리만 들리시죠? 이제 731호에서 한 발짝도 못 나가세요~♥"'
      );
      checkThresholds();
    };

    pRow.append(purpleVialBtn, redVialBtn);
    poisonBox.append(pTitle, pRow);

    // 하단 VIP 훼방 차단 버튼 유지
    const vipBtn = document.createElement('button');
    vipBtn.type = 'button';
    vipBtn.className = passOwned ? 'btn-ghost' : 'btn-ghost';
    vipBtn.style.borderColor = '#38bdf8';
    vipBtn.textContent = passOwned ? '✅ 432Hz 파동 차단막 가동 중' : '🛡️ 최효선 훼방 영구 차단 (250 혈석)';
    vipBtn.onclick = () => {
      if (localStorage.getItem('siren432_vip_anti_sabotage') === '1') return;
      const have = getNum(KEYS.shards, 300);
      if (have < 250) {
        say('혈석 부족', '차단막 설치에는 혈석 250개가 필요합니다.', false);
        return;
      }
      setNum(KEYS.shards, have - 250);
      localStorage.setItem('siren432_vip_anti_sabotage', '1');
      say('🛡️ 432Hz 훼방 영구 차단!', '이제 최효선의 자물쇠 훼방과 강세희의 증거 봉인이 영구 차단됩니다!', true);
      renderAll();
    };

    gachaCard.append(gh, gDesc, distilBox, reagentTitle, reagentGrid, poisonBox, vipBtn);


    // =========================================================================
    // [섹션 2] 04:32 당직실 철문 사수전 (치명타·광역 필살기·보스 경고 업그레이드)
    // =========================================================================
    const defCard = document.createElement('section');
    defCard.className = 'card';
    defCard.style.borderColor = '#dc2626';

    const dh = document.createElement('h3');
    dh.style.color = '#fca5a5';
    dh.textContent = '🏰 04:32 당직실 철문 사수전 (서진우·강세희 합동 방어전)';

    const dDesc = document.createElement('p');
    dDesc.textContent =
      '몰려오는 최효선 원혼과 염라 보스 웨이브를 클릭 사격 & 432Hz 스피커 포탑으로 격퇴하세요! (장착 무기 공격력 + 치명타 반영)';

    const dCanvas = document.createElement('canvas');
    dCanvas.width = 760;
    dCanvas.height = 300;
    dCanvas.style.cssText = 'width:100%;height:auto;border-radius:10px;border:1px solid #dc2626;background:#080204;cursor:crosshair;';
    const dCtx = dCanvas.getContext('2d');

    const ctrlRow = document.createElement('div');
    ctrlRow.className = 'grid-2';

    const startDefBtn = document.createElement('button');
    startDefBtn.type = 'button';
    startDefBtn.className = 'btn-danger';
    startDefBtn.textContent = '🔥 철문 사수전 시작!';

    const nukeBtn = document.createElement('button');
    nukeBtn.type = 'button';
    nukeBtn.className = 'btn-primary';
    nukeBtn.style.cssText = 'border-color:#fde047;background:#713f12;color:#fef08a;';
    nukeBtn.textContent = '💥 필살기: 광복군 집중 포화 (코어 50)';

    const upTurretBtn = document.createElement('button');
    upTurretBtn.type = 'button';
    upTurretBtn.className = 'btn-ghost';
    upTurretBtn.style.borderColor = '#38bdf8';
    upTurretBtn.textContent = '🔊 자동 포탑 강화 (코어 30)';

    const repairDoorBtn = document.createElement('button');
    repairDoorBtn.type = 'button';
    repairDoorBtn.className = 'btn-ghost';
    repairDoorBtn.style.borderColor = '#4ade80';
    repairDoorBtn.textContent = '🔨 철문 강철 수리 +30 (코어 25)';

    ctrlRow.append(startDefBtn, nukeBtn, upTurretBtn, repairDoorBtn);

    const bgImg = new Image();
    bgImg.src = 'images/bg_1945.jpg';
    const jwImg = new Image();
    jwImg.src = 'images/jinwoo.jpg';
    const shImg = new Image();
    shImg.src = 'images/sehee.jpg';
    const ghostChoiImg = new Image();
    ghostChoiImg.src = 'images/ghost_choihyosun.png';
    const ghostSeheeImg = new Image();
    ghostSeheeImg.src = 'images/ghost_sehee.png';
    const kingImg = new Image();
    kingImg.src = 'images/king.png';

    const drawCharCircle = (img, x, y, r, border, flash) => {
      dCtx.save();
      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.clip();
      if (img && img.complete && img.naturalWidth > 0) {
        dCtx.drawImage(img, x - r, y - r, r * 2, r * 2);
      } else {
        dCtx.fillStyle = border;
        dCtx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      dCtx.restore();
      dCtx.lineWidth = flash > 0 ? 4 : 2.5;
      dCtx.strokeStyle = flash > 0 ? '#ffffff' : border;
      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.stroke();
    };

    let defRunning = false;
    let doorHp = 100;
    let gear = 40;
    let wave = 1;
    let kills = 0;
    let turretLv = 1;
    let turretCd = 0;
    let spawnCd = 0;
    let bossBannerTimer = 0;
    let nukeFlash = 0;
    let foes = new Array();
    let beams = new Array();
    let sparks = new Array();
    let dmgTexts = new Array();

    const drawBaseScene = () => {
      dCtx.clearRect(0, 0, dCanvas.width, dCanvas.height);
      if (bgImg.complete && bgImg.naturalWidth > 0) {
        dCtx.globalAlpha = 0.28;
        dCtx.drawImage(bgImg, 0, 0, dCanvas.width, dCanvas.height);
        dCtx.globalAlpha = 1;
      }
    dCtx.fillStyle = 'rgba(45, 10, 18, 0.92)';
dCtx.fillRect(16, 36, 78, 232);
dCtx.strokeStyle = doorHp > 40 ? '#fde047' : '#ef4444';
dCtx.lineWidth = 3;
dCtx.strokeRect(16, 36, 78, 232);
drawCharCircle(jwImg, 55, 92, 24, '#38bdf8', 0);
drawCharCircle(shImg, 55, 192, 24, '#f472b6', 0);
dCtx.fillStyle = '#fde047';
dCtx.font = 'bold 12px sans-serif';
dCtx.textAlign = 'center';
dCtx.fillText('내구 ' + Math.ceil(doorHp) + '%', 55, 146);
dCtx.fillStyle = '#7dd3fc';
dCtx.fillText('포탑 Lv.' + turretLv, 55, 252);
};
bgImg.onload = () => { if (!defRunning) drawBaseScene(); };
jwImg.onload = () => { if (!defRunning) drawBaseScene(); };
shImg.onload = () => { if (!defRunning) drawBaseScene(); };
drawBaseScene();
const addSparks = (x, y, color, count = 8) => {
for (let k = 0; k < count; k += 1) {
const ang = (Math.PI * 2 * k) / count + Math.random() * 0.4;
sparks.push({ x, y, vx: Math.cos(ang) * 3.8, vy: Math.sin(ang) * 3.8, life: 15, color });
}
};
const addDmgPopup = (x, y, dmg, isCrit) => {
dmgTexts.push({
x,
y: y - 14,
text: (isCrit ? '💥 치명타 -' : '-') + Math.round(dmg),
color: isCrit ? '#fde047' : '#ffffff',
life: 24
});
};
upTurretBtn.onclick = () => {
if (!defRunning) return;
const cost = turretLv * 30;
if (gear < cost) return;
gear -= cost;
turretLv += 1;
upTurretBtn.textContent = '🔊 포탑 Lv.' + turretLv + ' 강화 (코어 ' + (turretLv * 30) + ')';
};
repairDoorBtn.onclick = () => {
if (!defRunning || gear < 25) return;
gear -= 25;
doorHp = Math.min(100, doorHp + 30);
};
nukeBtn.onclick = () => {
if (!defRunning || gear < 50) return;
gear -= 50;
nukeFlash = 12;
if (typeof play432Alarm === 'function') play432Alarm();
const nukeDmg = 95 + getEquippedWeapon().atk * 1.2;
for (let i = foes.length - 1; i >= 0; i -= 1) {
const f = foes.at(i);
f.hp -= nukeDmg;
f.flash = 10;
f.x = Math.min(dCanvas.width - 20, f.x + 55);
addSparks(f.x, f.y, '#fde047', 10);
addDmgPopup(f.x, f.y, nukeDmg, true);
if (f.hp <= 0) {
foes.splice(i, 1);
kills += 1;
gear += 10;
if (kills % 6 === 0) wave += 1;
}
}
};
const shootAt = (tx, ty) => {
  if (!defRunning) return;
  const brewBuff = getNum('siren432_brew_pct', 0) >= 100 ? 1.5 : 1.0;
  beams.push({ x1: 82, y1: 92, x2: tx, y2: ty, life: 8, color: brewBuff > 1 ? '#4ade80' : '#fde047' });
  addSparks(tx, ty, brewBuff > 1 ? '#4ade80' : '#fde047', 6);
  for (let i = foes.length - 1; i >= 0; i -= 1) {
    const f = foes.at(i);
    if (Math.hypot(f.x - tx, f.y - ty) <= f.r + 28) {
      const isCrit = Math.random() < 0.25;
      const base = (30 + getEquippedWeapon().atk * 0.5) * brewBuff;
      const dmg = isCrit ? base * 1.8 : base;
      f.hp -= dmg;
      f.flash = 6;
      f.x += isCrit ? 26 : 14;
      addDmgPopup(f.x, f.y, dmg, isCrit);
      if (f.hp <= 0) {
        addSparks(f.x, f.y, '#f43f5e', 12);
        foes.splice(i, 1);
        kills += 1;
        gear += 12;
        if (kills % 6 === 0) wave += 1;
      }
      break;
    }
  }
};

dCanvas.onpointerdown = (e) => {
const r = dCanvas.getBoundingClientRect();
const sx = ((e.clientX - r.left) / r.width) * dCanvas.width;
const sy = ((e.clientY - r.top) / r.height) * dCanvas.height;
shootAt(sx, sy);
};
startDefBtn.onclick = () => {
if (defRunning) return;
defRunning = true;
doorHp = 100;
gear = 50;
wave = 1;
kills = 0;
turretLv = 1;
bossBannerTimer = 0;
nukeFlash = 0;
foes = new Array();
beams = new Array();
sparks = new Array();
dmgTexts = new Array();
upTurretBtn.textContent = '🔊 자동 포탑 강화 (코어 30)';
startDefBtn.disabled = true;
const loop = () => {
if (!defRunning || !document.body.contains(dCanvas)) {
defRunning = false;
return;
}
spawnCd -= 1;
if (spawnCd <= 0) {
spawnCd = Math.max(26, 72 - wave * 6);
const roll = Math.random();
if (wave >= 2 && roll < 0.22) {
const hp = 125 + wave * 28;
bossBannerTimer = 90;
foes.push({ x: dCanvas.width + 26, y: 80 + Math.random() * 155, hp, maxHp: hp, spd: 0.92, img: kingImg, r: 30, border: '#fde047', flash: 0 });
} else if (roll < 0.6) {
const hp = 44 + wave * 9;
foes.push({ x: dCanvas.width + 22, y: 65 + Math.random() * 180, hp, maxHp: hp, spd: 1.45 + wave * 0.1, img: ghostChoiImg, r: 23, border: '#f472b6', flash: 0 });
} else {
const hp = 50 + wave * 10;
foes.push({ x: dCanvas.width + 22, y: 65 + Math.random() * 180, hp, maxHp: hp, spd: 1.3 + wave * 0.1, img: ghostSeheeImg, r: 23, border: '#c084fc', flash: 0 });
}
}
turretCd -= 1;
if (turretCd <= 0 && foes.length > 0) {
turretCd = Math.max(11, 45 - turretLv * 7);
const target = foes.at(0);
const tDmg = 18 + turretLv * 12;
beams.push({ x1: 82, y1: 192, x2: target.x, y2: target.y, life: 7, color: '#38bdf8' });
target.hp -= tDmg;
target.flash = 5;
addDmgPopup(target.x, target.y, tDmg, false);
if (target.hp <= 0) {
addSparks(target.x, target.y, '#38bdf8', 10);
foes.shift();
kills += 1;
gear += 12;
if (kills % 6 === 0) wave += 1;
}
}
drawBaseScene();
if (nukeFlash > 0) {
dCtx.fillStyle = 'rgba(253, 224, 71, ' + (nukeFlash * 0.035) + ')';
dCtx.fillRect(0, 0, dCanvas.width, dCanvas.height);
nukeFlash -= 1;
}
for (let i = foes.length - 1; i >= 0; i -= 1) {
const f = foes.at(i);
f.x -= f.spd * (getNum('siren432_brew_pct', 0) >= 100 ? 0.65 : 1.0);
if (f.flash > 0) f.flash -= 1;
drawCharCircle(f.img, f.x, f.y, f.r, f.border, f.flash);
dCtx.fillStyle = '#1f090d';
dCtx.fillRect(f.x - f.r, f.y - f.r - 10, f.r * 2, 5);
dCtx.fillStyle = f.border;
dCtx.fillRect(f.x - f.r, f.y - f.r - 10, f.r * 2 * Math.max(0, f.hp / f.maxHp), 5);
if (f.x <= 96) {
doorHp -= f.r > 25 ? 20 : 12;
addSparks(96, f.y, '#ef4444', 10);
foes.splice(i, 1);
}
}
for (let i = beams.length - 1; i >= 0; i -= 1) {
const bm = beams.at(i);
dCtx.strokeStyle = bm.color;
dCtx.lineWidth = 3.5;
dCtx.beginPath();
dCtx.moveTo(bm.x1, bm.y1);
dCtx.lineTo(bm.x2, bm.y2);
dCtx.stroke();
bm.life -= 1;
if (bm.life <= 0) beams.splice(i, 1);
}
for (let i = sparks.length - 1; i >= 0; i -= 1) {
const sp = sparks.at(i);
sp.x += sp.vx;
sp.y += sp.vy;
sp.life -= 1;
dCtx.fillStyle = sp.color;
dCtx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
if (sp.life <= 0) sparks.splice(i, 1);
}
for (let i = dmgTexts.length - 1; i >= 0; i -= 1) {
const dt = dmgTexts.at(i);
dt.y -= 0.7;
dt.life -= 1;
dCtx.fillStyle = dt.color;
dCtx.font = 'bold 12px sans-serif';
dCtx.textAlign = 'center';
dCtx.fillText(dt.text, dt.x, dt.y);
if (dt.life <= 0) dmgTexts.splice(i, 1);
}
dCtx.fillStyle = '#fef08a';
dCtx.font = 'bold 13px sans-serif';
dCtx.textAlign = 'left';
dCtx.fillText('🌊 Wave ' + wave + ' · 격퇴 ' + kills + '체 · ⚙️ 방어 코어: ' + gear, 106, 22);
if (bossBannerTimer > 0) {
bossBannerTimer -= 1;
dCtx.fillStyle = 'rgba(153, 27, 27, 0.85)';
dCtx.fillRect(240, 34, 340, 26);
dCtx.fillStyle = '#fde047';
dCtx.font = 'bold 13px sans-serif';
dCtx.textAlign = 'center';
dCtx.fillText('⚠️ 경고! 보스 [염라 사자]가 진지로 진격합니다!', 410, 52);
}
if (doorHp <= 0) {
defRunning = false;
startDefBtn.disabled = false;
startDefBtn.textContent = '🔥 철문 사수전 재도전!';
const earned = Math.max(30, kills * 8 + wave * 20);
const total = setNum(KEYS.shards, getNum(KEYS.shards, 300) + earned);
say('🏰 당직실 사수전 정산!', 'Wave ' + wave + '까지 버텨 원혼 ' + kills + '체를 격퇴했습니다! 보상 혈석 +' + earned + ' 획득 (보유 ' + total + ')', true);
syncTopHud();
return;
}
requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
};
defCard.append(dh, dDesc, dCanvas, ctrlRow);
root.append(gachaCard, defCard);
}
    // [신규 이벤트 1] 04:32 당직실 수화기 괴담 (결과 확인 후 닫기 버전)
  function openGhostPhoneEvent() {
    const ov = document.getElementById('dream-ov');
    if (!ov) return;
    if (typeof play432Alarm === 'function') play432Alarm();
    ov.replaceChildren();
    ov.style.cssText =
      'position:fixed;inset:0;z-index:29500;display:flex;align-items:center;justify-content:center;' +
      'padding:16px;background:rgba(8, 2, 5, 0.95);pointer-events:auto;';

    const calls = new Array(
      {
        caller: '📞 발신자 불명 (지지직거리는 1930년 잡음)',
        img: 'images/ghost_choihyosun.png',
        voice: '수화기 너머 최효선: "지금 당신 등 뒤에 서 있는 서진우 씨, 사실 1945년 기록을 지우러 온 암살자예요. 얼른 문 잠가요!"',
        opts: [
          {
            tx: '최효선의 말을 믿고 서진우를 경계한다',
            ok: false,
            msg: '귀신 최효선의 이간질에 속았습니다! 서진우와의 신뢰가 깨지며 오염 +12% · HP -10!'
          },
          {
            tx: '1930년 사망자 번호임을 간파하고 수화기를 내리친다',
            ok: true,
            msg: '정확한 추리! 수화기 밑바닥에서 떨어진 1945년 비상 혈석 +65와 오염 정화(-15%)를 획득했습니다!'
          }
        ]
      },
      {
        caller: '📞 내선 731번 (다급한 숨소리의 강세희)',
        img: 'images/sehee.jpg',
        voice: '강세희: "731부대 감시원들이 복도로 올라오고 있어요! 제가 소각로 열쇠 번호 힌트를 줄 테니 당장 금고 쪽으로 피하세요!"',
        opts: [
          {
            tx: '함정일 수 있으니 침착하게 번호 뒷자리만 받아 적는다',
            ok: true,
            msg: '영리한 대처! 현재 방 자물쇠의 첫 번째 숫자를 확보하고 혈석 +55를 챙겼습니다!'
          },
          {
            tx: '당황해서 복도 문부터 벌컥 열어버린다',
            ok: false,
            msg: '복도 순찰병과 정면으로 마주쳤습니다! 급히 도망치느라 HP -14 · 오염 +10%!'
          }
        ]
      },
      {
        caller: '📞 직통 무전선 (낮고 단호한 서진우)',
        img: 'images/jinwoo.jpg',
        voice: '서진우: "수화기 주변에 붉은 볼펜 자국이 묻어 있다면 절대 귀를 대지 마십시오. 432Hz 세뇌 파동이 역류합니다!"',
        opts: [
          {
            tx: '서진우의 경고대로 수화기 코드를 뽑아 파동을 차단한다',
            ok: true,
            msg: '432Hz 세뇌 역류 차단 성공! 정신이 맑아지며 HP +15 · 오염 -15% · 혈석 +50!'
          },
          {
            tx: '호기심에 수화기 속 멜로디를 끝까지 엿듣는다',
            ok: false,
            msg: '432Hz 최면음에 노출되어 머리가 어지럽습니다! 오염 +15% 상승!'
          }
        ]
      }
    );

    const pick = calls.at(Math.floor(Math.random() * calls.length));

    const card = document.createElement('div');
    card.className = 'dream-card';
    card.style.cssText = 'max-width:460px;width:92%;border-color:#fde047;';

    const top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
    const title = document.createElement('strong');
    title.style.color = '#fde047';
    title.textContent = pick.caller;
    const xBtn = document.createElement('button');
    xBtn.type = 'button';
    xBtn.className = 'btn-ghost';
    xBtn.textContent = '끊기';
    xBtn.onclick = () => {
      ov.style.cssText = '';
      ov.classList.add('hidden');
    };
    top.append(title, xBtn);

    const av = document.createElement('img');
    av.src = pick.img;
    av.alt = '';
    av.style.cssText = 'width:84px;height:104px;margin:0 auto;object-fit:cover;object-position:center top;border-radius:10px;border:2px solid #f472b6;';

    const p = document.createElement('p');
    p.style.cssText = 'margin:0;font-size:13px;line-height:1.55;color:#fef2f2;';
    p.textContent = pick.voice;

    const btnCol = document.createElement('div');
    btnCol.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

    pick.opts.forEach((op) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-choice';
      b.textContent = '▶ ' + op.tx;
      b.onclick = () => {
        btnCol.replaceChildren();
        const resBox = document.createElement('div');
        resBox.style.cssText =
          'padding:10px 12px;border-radius:8px;font-size:13px;line-height:1.5;' +
          (op.ok
            ? 'border:1px solid #4ade80;background:rgba(20,83,45,0.45);color:#bbf7d0;'
            : 'border:1px solid #ef4444;background:rgba(127,29,29,0.45);color:#fecaca;');
        resBox.textContent = (op.ok ? '✅ [통화 대처 성공] ' : '💀 [괴담 함정 발동] ') + op.msg;

        if (op.ok) {
          state.hp = Math.min(100, state.hp + 15);
          state.contam = Math.max(0, state.contam - 15);
          setNum(KEYS.shards, getNum(KEYS.shards, 300) + 60);
          const curSt = STAGES.find((s) => s.id === state.tab);
          if (curSt) {
            state.dials[curSt.id].splice(0, 1, Number(curSt.code.charAt(0)));
          }
          say('📞 수화기 심리전 승리!', op.msg, true);
        } else {
          state.hp = Math.max(10, state.hp - 12);
          state.contam = Math.min(100, state.contam + 14);
          say('📞 수화기 괴담 함정 발동!', op.msg, false);
          checkThresholds();
        }
        renderAll();

        const okCloseBtn = document.createElement('button');
        okCloseBtn.type = 'button';
        okCloseBtn.className = 'btn-primary';
        okCloseBtn.textContent = '📞 수화기 내려놓기 (닫기)';
        okCloseBtn.onclick = () => {
          ov.style.cssText = '';
          ov.classList.add('hidden');
        };
        btnCol.append(resBox, okCloseBtn);
      };
      btnCol.appendChild(b);
    });

    card.append(top, av, p, btnCol);
    ov.appendChild(card);
    ov.classList.remove('hidden');
  }


  // [신규 이벤트 2] 731호 야간 회진 '심박수 숨참기' 미니게임 (5초 버티기)
  function openBreathHoldEvent() {
    const ov = document.getElementById('dream-ov');
    if (!ov) return;
    ov.replaceChildren();
        ov.style.cssText =
      'position:fixed;inset:0;z-index:29500;display:flex;align-items:center;justify-content:center;' +
      'padding:16px;background:rgba(4, 1, 3, 0.96);pointer-events:auto;';


    const card = document.createElement('div');
    card.className = 'dream-card';
    card.style.cssText = 'max-width:460px;width:92%;border-color:#38bdf8;';

    const title = document.createElement('strong');
    title.style.cssText = 'font-size:16px;color:#7dd3fc;';
    title.textContent = '🫁 야간 회진 발소리 접근! 숨을 참으세요!';

    const desc = document.createElement('p');
    desc.style.cssText = 'margin:0;font-size:12.5px;color:#fecaca;';
    desc.textContent = '아래 [숨 참기 누르기] 버튼을 꾹 누르거나 연타해 심박 바늘을 중앙 초록색 안전 구역(35~65%) 안에 5초 동안 유지하세요!';

    const status = document.createElement('div');
    status.style.cssText = 'font-size:15px;font-weight:800;color:#fde047;';
    status.textContent = '⏱️ 남은 시간: 5.0초 · 발각 위험도: 0%';

    const bar = document.createElement('div');
    bar.style.cssText = 'position:relative;height:30px;border-radius:8px;border:1px solid #38bdf8;background:#0c192c;overflow:hidden;';

    const safe = document.createElement('div');
    safe.style.cssText = 'position:absolute;top:0;bottom:0;left:35%;width:30%;background:rgba(74,222,128,0.28);border-left:2px solid #4ade80;border-right:2px solid #4ade80;';

    const needle = document.createElement('div');
    needle.style.cssText = 'position:absolute;top:0;bottom:0;left:50%;width:8px;background:#fde047;box-shadow:0 0 10px #fde047;';
    bar.append(safe, needle);

    const holdBtn = document.createElement('button');
    holdBtn.type = 'button';
    holdBtn.className = 'btn-primary';
    holdBtn.style.cssText = 'padding:14px;font-size:15px;font-weight:900;';
    holdBtn.textContent = '🫁 숨 참기 (누르고 있으면 상승 / 떼면 하강)';

    let pos = 50;
    let holding = false;
    let timeLeft = 5.0;
    let danger = 0;

    holdBtn.onpointerdown = (e) => { e.preventDefault(); holding = true; };
    holdBtn.onpointerup = () => { holding = false; };
    holdBtn.onpointerleave = () => { holding = false; };

    const finish = (win) => {
      clearInterval(iv);
      ov.style.background = '';
      ov.classList.add('hidden');
      if (win) {
        const total = setNum(KEYS.shards, getNum(KEYS.shards, 300) + 75);
        state.contam = Math.max(0, state.contam - 10);
        say('🫁 야간 회진 은신 성공!', '최효선이 문 앞을 지나치며 떨어뜨린 혈석 +75개를 주웠습니다! (보유 ' + total + ' · 오염 -10%)', true);
      } else {
        state.hp = Math.max(10, state.hp - 15);
        state.contam = Math.min(100, state.contam + 15);
        say('👁️ 숨소리 발각!', '거친 숨소리를 들킨 최효선이 문을 열었습니다! (HP -15 · 오염 +15%)', false);
        checkThresholds();
      }
      syncTopHud();
    };

    const iv = setInterval(() => {
      if (!document.body.contains(card)) {
        clearInterval(iv);
        return;
      }
      pos += holding ? 2.4 : -2.1;
      pos = Math.max(2, Math.min(96, pos));
      needle.style.left = pos.toFixed(1) + '%';

      const inSafe = pos >= 35 && pos <= 65;
      if (!inSafe) danger = Math.min(100, danger + 3.5);
      else danger = Math.max(0, danger - 1.2);

      timeLeft = Math.max(0, timeLeft - 0.1);
      status.textContent = '⏱️ 남은 시간: ' + timeLeft.toFixed(1) + '초 · 발각 위험도: ' + Math.floor(danger) + '%';

      if (danger >= 100) {
        finish(false);
        return;
      }
      if (timeLeft <= 0) {
        finish(true);
      }
    }, 100);

    card.append(title, desc, status, bar, holdBtn);
    ov.appendChild(card);
    ov.classList.remove('hidden');
  }

let prevRenderedTab = null;
function renderAll() {
const tabChanged = prevRenderedTab !== state.tab;
prevRenderedTab = state.tab;
const root = document.getElementById('room-stage');
const sy = root ? root.scrollTop : 0;
const lockH = root ? root.offsetHeight : 0;
if (root && lockH > 0) root.style.height = lockH + 'px';
syncTopHud();
renderNotebook();
renderMenuAndEvidence();
renderDripQuickBar();
root.replaceChildren();
if (tabChanged) {
root.classList.remove('room-3d-enter');
void root.offsetWidth;
root.classList.add('room-3d-enter');
}
     const st = STAGES.find((s) => s.id === state.tab);
    if (st) renderStageRoom(st);
    else if (state.tab === 'arena') renderArenaRoom();
    else if (state.tab === 'defense') renderDefenseAndGachaRoom();
    else if (state.tab === 'arcade') renderArcadeHubRoom();
else if (typeof window.renderArchiveRoom === 'function') window.renderArchiveRoom();


if (root) {
root.style.height = '';
root.scrollTop = tabChanged ? 0 : sy;
}
}
  function replyBgradeAi(text) {
    // 1. 유혹·찬양 키워드 (현재 방 상황에 맞춘 최효선 유혹 반응)
    if (/진우|서진우|유혹|반했|흔들|예뻐|연박|최효선|사랑/.test(text)) {
      const next = setNum(KEYS.jinwooTempt, getNum(KEYS.jinwooTempt, 0) + 1);
      syncTopHud();
      if (next >= 3) {
        setNum(KEYS.jinwooTempt, 0);
        showJinwooFallOverlay();
        return { sp: '🔥 배드 엔딩 #49', tx: '플레이어가 최효선의 집착과 유혹에 완전히 함락되었습니다.', bgm: true };
      }
            if (typeof playComedyPrankBgm === 'function') playComedyPrankBgm(5);

            const roomFlirts = {
        room1: '최효선 (731호 문고리를 걸어 잠그며): "1방 문턱부터 그렇게 흔들리시면 어떡해요~ 오늘 밤 731호 VIP 연박 확정이에요♥"',
        room2: '최효선 (소각로 불빛 앞에서 속삭이며): "불길보다 당신 얼굴이 더 뜨겁네요? 이대로 저랑 재가 될 때까지 함께해요~♥"',
        room3: '최효선 (사랑의 묘약 주사기를 흔들며): "약제실까지 따라와서 그런 달콤한 말씀을 하시다니… 특별 보너스로 1방울 더 드릴게요~♥"',
        room4: '최효선 (염라대왕 앞에서 팔짱을 끼며): "염라대왕님 보셨죠? 이 사람 제 편이라니까요! 판결문 대신 혼인신고서 찍어요~♥"',
        arena: '최효선 (결투장 링 위에서 윙크하며): "싸움하다 말고 고백하시는 거예요? 반칙패 대신 제 마음속으로 직행하시죠~♥"',
        defense: '최효선 (철문 너머에서 손키스를 날리며): "총 쏘면서 그런 말 하시면 귀신들도 부러워하잖아요~ 문 좀 열어주세요♥"'
      };
      return {
        sp: '💘 플레이어 흔들림 (' + next + '/3)',
        tx: roomFlirts[state.tab] || '최효선: "어머, 귀 끝까지 새빨개지셨네요~ 한 번만 더 흔들리시면 제 영원한 연박 파트너가 되시는 거예요♥"',
        bgm: true
      };
    }

    // 2. 현재 머물고 있는 방(state.tab)별 전용 티키타카 드립 풀
    const roomPools = {
      room1: new Array(
        { sp: '🚪 1방 당직실 · 최효선', tx: '최효선: "1방 문턱에서 [' + text + ']라고 중얼거리시면 벽면 당직표 잉크가 비웃잖아요~ 어서 젖은 구두부터 보세요!"' },
        { sp: '🚪 1방 당직실 · 서진우', tx: '서진우: "1945년 잠입 작전 중에 [' + text + '] 같은 암호는 본부에 보고된 적이 없습니다만… 일단 수첩에 적어두겠습니다."' },
        { sp: '🚪 1방 당직실 · 강세희', tx: '강세희: "의뢰인님, 1방 자물쇠 4자리 푸셔야지 여기서 [' + text + '] 토크쇼 하시면 04:32 종 울려요!"' }
      ),
      room2: new Array(
        { sp: '🔥 2방 소각로 · 강세희', tx: '강세희 (기밀문서를 감추며): "소각로 불꽃 앞에서 [' + text + ']라니… 지금 증거 인멸하는 제 손이 더 뜨겁다고요!"' },
        { sp: '🔥 2방 소각로 · 최효선', tx: '최효선: "[' + text + '] 그 멘트 너무 썰렁해서 활활 타던 731부대 소각로 불씨가 방금 꺼질 뻔했어요~"' },
        { sp: '🔥 2방 소각로 · 서진우', tx: '서진우: "연기 마시고 헛소리하시는 겁니까? [' + text + '] 대신 재 속의 숫자를 확인하십시오!"' }
      ),
      room3: new Array(
        { sp: '🧪 3방 약제실 · 최효선', tx: '최효선 (스포이드로 432Hz 용액을 흔들며): "[' + text + ']라니, 혹시 아까 제가 몰래 탄 분홍색 시약 한 방울 마셨어요?"' },
        { sp: '🧪 3방 약제실 · 서진우', tx: '서진우: "약제실 독극물 선반 앞에서 [' + text + ']라고 외치시면 432Hz 유리병이 공명해서 깨집니다!"' },
        { sp: '🧪 3방 약제실 · 강세희', tx: '강세희: "차트 기록에 의뢰인님 증상을 [급성 ' + text + ' 중독]으로 적어둘까요?"' }
      ),
      room4: new Array(
        { sp: '⚖️ 4방 염라법정 · 염라대왕', tx: '염라대왕 (업경대를 내리치며): "네 이놈! 저승 법정에서 [' + text + ']라니, 죄목에 [염라대왕 웃음참기 방해죄]를 추가하렷다!"' },
        { sp: '⚖️ 4방 염라법정 · 강세희', tx: '강세희 (변론서를 덮으며): "의뢰인님! 판사님 앞에서 [' + text + ']라고 하시면 제 변호 수임료 두 배로 청구할 거예요!"' },
        { sp: '⚖️ 4방 염라법정 · 최효선', tx: '최효선: "염라대왕님, 저 사람이 [' + text + ']라고 자백했으니 그냥 제 731호 병실로 무기징역 보내주세요~♥"' }
      ),
      arena: new Array(
        { sp: '⚔️ 5방 결투실 · 최효선', tx: '최효선 (붉은 볼펜을 돌리며): "결투 중에 [' + text + '] 같은 말장난으로 제 콤보를 끊으려는 작전이죠? 안 통해요!"' },
        { sp: '⚔️ 5방 결투실 · 서진우', tx: '서진우: "전투 중 잡담([' + text + '])은 빈틈을 보일 뿐입니다! 가드를 올리십시오!"' }
      ),
      defense: new Array(
        { sp: '🏰 7방 사수전 · 서진우', tx: '서진우 (장전하며): "원혼들이 철문을 부수고 있는데 [' + text + ']라니! 말할 시간에 포탑 코어부터 모으십시오!"' },
        { sp: '🏰 7방 사수전 · 강세희', tx: '강세희: "암시장 상인도 [' + text + '] 소리 듣고 10연차 뽑기 확률을 슬쩍 내릴 뻔했잖아요!"' }
      )
    };

    const activePool = roomPools[state.tab] || roomPools.room1;
    const picked = pickFresh('ai_bgrade_' + state.tab, activePool);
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
    setNum('siren432_brew_pct', 0);
    localStorage.removeItem('siren432_room_scores_v1');


state.hp = 100;
state.contam = 0;
state.tab = 'room1';
state.inventory = new Array();
state.sealedItems.clear();
state.pickedChips = new Array();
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
  let customClimaxAudioUrl = null;
  let customClimaxPlayer = null;
   // [4방 개별 점수 저장 및 최종 스코어·4방 랭킹 보드 시스템]
  function saveRoomClearScore(st) {
    const fails = (state.dialFails && state.dialFails[st.id]) || 0;
    const rawScore = 300 + (state.hp * 2) - (state.contam * 2) - (fails * 25) + Math.floor(state.timerSec / 10);
    const finalRoomPts = Math.max(50, Math.round(rawScore));
    const saved = JSON.parse(localStorage.getItem('siren432_room_scores_v1') || '{}');
    saved[st.id] = Math.max(saved[st.id] || 0, finalRoomPts);
    localStorage.setItem('siren432_room_scores_v1', JSON.stringify(saved));
    return finalRoomPts;
  }

  function showFinalRankingOverlay(endingTitleText) {
    const ov = document.getElementById('dream-ov');
    if (!ov) return;

    const saved = JSON.parse(localStorage.getItem('siren432_room_scores_v1') || '{}');
    const roomList = new Array(
      { id: 'room1', name: '1방 · 731호 문턱', score: saved.room1 || 0 },
      { id: 'room2', name: '2방 · 소각로 배관', score: saved.room2 || 0 },
      { id: 'room3', name: '3방 · 군자금 금고', score: saved.room3 || 0 },
      { id: 'room4', name: '4방 · 염라대왕 법정', score: saved.room4 || 0 }
    );

    const totalScore = roomList.reduce((acc, r) => acc + r.score, 0) + getNum(KEYS.shards, 0);
    const rankedRooms = roomList.slice().sort((a, b) => b.score - a.score);

    // 종합 랭킹 등급 산출
    let grade = 'D';
    let gradeColor = '#94a3b8';
    if (totalScore >= 1800) { grade = 'SSS (전설의 탈출자)'; gradeColor = '#fde047'; }
    else if (totalScore >= 1450) { grade = 'S (특급 수사관)'; gradeColor = '#f472b6'; }
    else if (totalScore >= 1100) { grade = 'A (정예 생존자)'; gradeColor = '#38bdf8'; }
    else if (totalScore >= 750) { grade = 'B (생환자)'; gradeColor = '#4ade80'; }
    else { grade = 'C (간신히 생환)'; gradeColor = '#fca5a5'; }

    // 역대 로컬 Top 5 랭킹 저장
    const hall = readJson('siren432_hall_of_fame', new Array());
    if (endingTitleText && totalScore > 0) {
      const nowStr = new Date().toTimeString().slice(0, 5);
      hall.push({ score: totalScore, grade: grade.split(' ').at(0), end: endingTitleText, time: nowStr });
      hall.sort((a, b) => b.score - a.score);
      writeJson('siren432_hall_of_fame', hall.slice(0, 5));
    }

    ov.replaceChildren();
    ov.style.cssText =
      'position:fixed;inset:0;z-index:29900;display:flex;align-items:center;justify-content:center;padding:16px;' +
      'background:radial-gradient(circle at 50% 35%, rgba(127,29,29,0.75), rgba(4,1,2,0.97));pointer-events:auto;';

    const card = document.createElement('div');
    card.className = 'dream-card';
    card.style.cssText = 'max-width:480px;width:94%;border:2px solid #fde047;background:rgba(12,3,6,0.97);text-align:center;gap:10px;';

    const topTitle = document.createElement('strong');
    topTitle.style.cssText = 'font-size:18px;color:#fde047;';
    topTitle.textContent = '🏆 731호 방탈출 최종 스코어 & 4방 랭킹';

    if (endingTitleText) {
      const endSub = document.createElement('div');
      endSub.style.cssText = 'font-size:12.5px;color:#fbcfe8;';
      endSub.textContent = '달성 결말: ' + endingTitleText;
      card.appendChild(endSub);
    }

    const totalBox = document.createElement('div');
    totalBox.style.cssText =
      'padding:12px;border-radius:12px;border:1px solid ' + gradeColor + ';background:rgba(25,6,12,0.9);';
    totalBox.innerHTML =
      '<div style="font-size:12px;color:#fecaca;">최종 합산 스코어 (4방 점수 + 보유 혈석)</div>' +
      '<div style="font-size:28px;font-weight:900;color:#fde047;margin:2px 0;">' + totalScore.toLocaleString() + ' 점</div>' +
      '<div style="font-size:14px;font-weight:800;color:' + gradeColor + ';">종합 랭킹 등급: ' + grade + '</div>';

    // 방 4개에 대한 개별 순위 리스트 (1위 ~ 4위)
    const roomRankBox = document.createElement('div');
    roomRankBox.style.cssText =
      'padding:10px 12px;border-radius:10px;border:1px solid #7f1d1d;background:rgba(18,4,8,0.9);' +
      'display:flex;flex-direction:column;gap:6px;text-align:left;';
    const rrHead = document.createElement('strong');
    rrHead.style.cssText = 'font-size:12.5px;color:#7dd3fc;';
    rrHead.textContent = '📊 방 4개별 성적 랭킹 (고득점 순)';
    roomRankBox.appendChild(rrHead);

    const medals = new Array('🥇 1위', '🥈 2위', '🥉 3위', '4위');
    rankedRooms.forEach((r, idx) => {
      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:6px;' +
        'background:rgba(255,255,255,0.04);font-size:12.5px;';
      row.innerHTML =
        '<span><strong style="color:#fde047;">' + medals.at(idx) + '</strong> · ' + r.name + '</span>' +
        '<strong style="color:' + (r.score > 0 ? '#4ade80' : '#94a3b8') + ';">' + (r.score > 0 ? r.score + '점' : '미클리어 (0점)') + '</strong>';
      roomRankBox.appendChild(row);
    });

    // 역대 Top 3 기록 표시
    const topHall = readJson('siren432_hall_of_fame', new Array()).slice(0, 3);
    if (topHall.length > 0) {
      const hallBox = document.createElement('div');
      hallBox.style.cssText = 'font-size:11.5px;color:#d6b8be;text-align:left;padding:6px 10px;border-radius:8px;background:rgba(0,0,0,0.45);';
      hallBox.innerHTML =
        '<strong style="color:#fde047;">👑 내 기기 최고 기록 Top 3</strong><br>' +
        topHall.map((h, i) => (i + 1) + '위: ' + h.score.toLocaleString() + '점 [' + h.grade + '] (' + h.time + ')').join('<br>');
      card.appendChild(hallBox);
    }

    const btnRow = document.createElement('div');
    btnRow.className = 'grid-2';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn-ghost';
    copyBtn.style.cssText = 'border-color:#38bdf8;color:#7dd3fc;font-weight:800;';
    copyBtn.textContent = '📋 랭킹 결과 복사 (공유용)';
    copyBtn.onclick = () => {
      const shareText =
        '🏆 [432Hz · 731호 방탈출] 최종 스코어: ' + totalScore.toLocaleString() + '점 (' + grade + ')\n' +
        rankedRooms.map((r, i) => medals.at(i) + ' ' + r.name + ': ' + r.score + '점').join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(shareText).catch(() => {});
      copyBtn.textContent = '✅ 복사 완료! 단톡방에 붙여넣으세요';
    };

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-primary';
    closeBtn.textContent = '닫기';
    closeBtn.onclick = () => {
      ov.style.cssText = '';
      ov.classList.add('hidden');
      if (endingTitleText && leaveToLobby) leaveToLobby();
    };

    btnRow.append(copyBtn, closeBtn);
    card.prepend(topTitle);
    card.append(totalBox, roomRankBox, btnRow);
    ov.appendChild(card);
    ov.classList.remove('hidden');
  }

  function showDreamOverlay(isTrueEnd) {
    showFinalRankingOverlay(isTrueEnd ? '🌅 04:32 · 원고지 위의 잔상 (진엔딩 #48)' : '🔥 731호 나락의 결말');
  }


  function playComedyPrankBgm(durationSec = 5) {
    if (!state.bgmEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    state.duckedUntil = Date.now() + durationSec * 1000;
    const notes = new Array(523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 523.25);
    let idx = 0;
    const iv = setInterval(() => {
      if (idx >= notes.length || !state.bgmEnabled) {
        clearInterval(iv);
        return;
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(notes.at(idx), now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
      idx += 1;
    }, 200);
  }

  function playDramaticClimaxBgm(durationSec = 12) {
    if (!state.bgmEnabled) return;
    state.duckedUntil = Date.now() + durationSec * 1000;

    if (customClimaxAudioUrl) {
      if (customClimaxPlayer) {
        customClimaxPlayer.pause();
        customClimaxPlayer.currentTime = 0;
      }
      const audio = new Audio(customClimaxAudioUrl);
      audio.volume = 0.05;
      customClimaxPlayer = audio;
      audio.play().catch(() => {});

      let step = 0;
      const maxSteps = durationSec * 10;
      const fadeIv = setInterval(() => {
        step += 1;
        if (audio.paused || step >= maxSteps) {
          clearInterval(fadeIv);
          audio.pause();
          return;
        }
        if (step < 15) {
          audio.volume = Math.min(0.85, audio.volume + 0.05);
        } else if (step > maxSteps - 20) {
          audio.volume = Math.max(0.02, audio.volume - 0.04);
        }
      }, 100);
      return;
    }

    const ctx = getAudioCtx();
    if (!ctx) return;
    const melody = new Array(
      220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66,
      246.94, 293.66, 349.23, 440.0, 493.88, 440.0, 392.0, 329.63
    );
    let idx = 0;
    const iv = setInterval(() => {
      if (idx >= melody.length || !state.bgmEnabled) {
        clearInterval(iv);
        return;
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(melody.at(idx), now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
      idx += 1;
    }, 480);
  }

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
} else if (state.timerSec > 0) {
state.timerSec -= 1;
if (state.timerSec === 0) {
if (state.timerMode === 'reverse') {
state.revLeft = 25;
} else {
unlockEnd('e44', true);
endInLobby({ type: 'escape-fail', reason: 'e44' });
say('⏳ 00:00 시간 초과', '432Hz 타이머가 멈추며 지옥불 결말(#44)이 기록되었습니다.', false);
}
}
}
const mm = String(Math.floor(state.timerSec / 60)).padStart(2, '0');
const ss = String(state.timerSec % 60).padStart(2, '0');
document.getElementById('hud-timer').textContent = (state.revLeft > 0 ? '↺ ' : '⏳ ') + mm + ':' + ss;
tellTime();
tickAmbientAudio();
if (localStorage.getItem('siren432_vip_anti_sabotage') === '1') return;
const mode = SABOTAGE_MODES[state.sabotageIdx];
const stepSec = Math.round(mode.ms / 1000);
state.sabotageTick += 1;
if (state.sabotageTick >= stepSec) {
state.sabotageTick = 0;
const curSt = STAGES.find((s) => s.id === state.tab);
if (curSt && state.doorOpen[curSt.id] && Math.random() < mode.prob) {
const idx = Math.floor(Math.random() * 4);
state.dials[curSt.id][idx] = (state.dials[curSt.id][idx] + 1) % 10;
state.contam = Math.min(100, state.contam + 3);
say('😈 최효선 훼방 발동', '최효선이 붉은 볼펜 끝으로 자물쇠 다이얼 한 칸을 슬쩍 돌려 놓았습니다! (오염 +3%)', false);
if (typeof playComedyPrankBgm === 'function') playComedyPrankBgm(5);

triggerChoiPrank();
checkThresholds();
syncTopHud();
                const digitsEls = document.querySelectorAll('#room-stage .dial-digit');
        if (digitsEls.length === 4) {
          digitsEls.forEach((el, dIdx) => {
            el.textContent = String(state.dials[curSt.id].at(dIdx));
          });
        }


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
  // [6방 통합 아카이브 최종 덮어쓰기]
  function renderArchiveRoom() {
    const root = document.getElementById('room-stage');
    if (!root) return;
    root.classList.remove('scene-active');

    // 1. 비상 간식 5종 & 원샷 벌칙
    const snackCard = document.createElement('section');
    snackCard.className = 'card';
    const sh = document.createElement('h2');
    sh.textContent = '🍽️ 비상 간식 5종 & 혈당 999mg/dL 원샷 벌칙';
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
        pickFresh('sn_all', new Array(
          '두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림이 섞여 병실 바닥이 12시간 고아낸 뽀얀 사골육수로 변했습니다.',
          '최효선 (숟가락을 떨어뜨리며): "병실 바닥에 왜 파 송송 뜬 특대 설렁탕 냄새가 진동하죠?"',
          '강세희: "탄산이랑 바닐라 아이스크림이 432Hz 스피커로 넘쳐 지지직거려요."'
        )),
        false
      );
      syncTopHud();
      checkThresholds();
    };
    sRow.appendChild(oneshot);
    snackCard.append(sh, sRow);

    // 2. 40문항 돌발 심문
    const quizCard = document.createElement('section');
    quizCard.className = 'card';
    const qh = document.createElement('h3');
    qh.textContent = '❓ 돌발 심문 (황당 넌센스 · 병맛 상황극 · 최효선 고난이도 미모 심문)';
    const qBtn = document.createElement('button');
    qBtn.type = 'button';
    qBtn.className = 'btn-primary';
    qBtn.textContent = '🎲 돌발 심문 뽑기 (셔플 덱)';
    const qSlot = document.createElement('div');

             qBtn.onclick = () => {
      if (!state.quizOrder.length) {
        state.quizOrder = EXTRA_QUIZZES.map((_, i) => i).sort(() => Math.random() - 0.5);
      }
      const item = EXTRA_QUIZZES.at(state.quizOrder.pop());
      if (!item) return;

      qSlot.replaceChildren();
      const qp = document.createElement('p');
      qp.style.fontWeight = '700';
      qp.textContent = '[' + (item.kind || '돌발 심문') + '] ' + (item.q || '');

      const grid = document.createElement('div');
      grid.className = 'grid-2';

      // 1) 3지선다 고난이도 미모 심문 (opts 배열)
      if (Array.isArray(item.opts) && item.opts.length > 0) {
        item.opts.forEach((tx, idx) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn-choice';
          b.textContent = (idx + 1) + ') ' + tx;
          b.onclick = () => {
            qSlot.replaceChildren();
            if (idx === item.safeIdx) {
              state.quizCombo += 1;
              state.hp = Math.min(100, state.hp + 10);
              state.contam = Math.max(0, state.contam - 12);
              setNum(KEYS.shards, getNum(KEYS.shards, 300) + 25);
              say('🧠 눈치 백단! 심리 함정 돌파', '최효선: "빠져나가는 말솜씨가 제법이네요? 이번만 봐드릴게요!" (HP +10 · 혈석 +25)', true);
              syncTopHud();
              return;
            }
            state.quizCombo = 0;
            const pen = BEAUTY_PENALTIES.at(state.penaltyIdx % BEAUTY_PENALTIES.length);
            state.penaltyIdx += 1;
            state.hp = Math.max(10, state.hp - 10);
            state.contam = Math.min(100, state.contam + 12);
            const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
            say('💀 최효선 미모 심리전 패배 (묘약 ' + dose + '/5)', pen, false);
            syncTopHud();
            checkThresholds();
          };
          grid.appendChild(b);
        });
      }
      // 2) 기존 2지선다 미모 함정 (a, b 속성)
      else if (item.a || item.b) {
        new Array(item.a, item.b).forEach((tx, idx) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn-choice';
          b.textContent = tx;
          b.onclick = () => {
            qSlot.replaceChildren();
            state.quizCombo = 0;
            const pen = BEAUTY_PENALTIES.at(state.penaltyIdx % BEAUTY_PENALTIES.length);
            state.penaltyIdx += 1;
            state.hp = Math.max(10, state.hp - 10);
            state.contam = Math.min(100, state.contam + 12);
            const dose = setNum(KEYS.dose, getNum(KEYS.dose, 0) + 1);
            if (idx === 0) {
              const yes = setNum(KEYS.beautyYes, getNum(KEYS.beautyYes, 0) + 1);
              if (yes >= 3) {
                setNum(KEYS.beautyYes, 0);
                summonToYama('최효선 미모 질문에 3번 호응해 가계약이 체결되며 염라대왕 법정으로 소환됐습니다.', true);
                return;
              }
            }
            say('💀 최효선 미모 함정 패널티 (묘약 ' + dose + '/5)', pen, false);
            syncTopHud();
            checkThresholds();
          };
          grid.appendChild(b);
        });
      }
      // 3) 일반 정답/오답 퀴즈 (ok, no 속성)
      else {
        const pair = Math.random() < 0.5
          ? new Array({ tx: item.ok, ok: true }, { tx: item.no, ok: false })
          : new Array({ tx: item.no, ok: false }, { tx: item.ok, ok: true });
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

    // 3. 통합 결말 도감
    const dexCard = document.createElement('section');
    dexCard.className = 'card';
    const unlocked = new Set(readJson(KEYS.ends, new Array()));
    const dh = document.createElement('h3');
    dh.textContent = '🏆 통합 결말 도감 (' + unlocked.size + ' / ' + ENDING_CATALOG.length + ')';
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
  };
     // [시네마틱 풀스크린 오프닝 컷신 - 메뉴 박스 제거 & 9.5초 2막 연출]
  function showOpeningSplash(forceShow = false) {
    if (!forceShow && (storyOff || sessionStorage.getItem('siren432_intro_played') === '1')) return;
    sessionStorage.setItem('siren432_intro_played', '1');

    const ov = document.getElementById('dream-ov');
    if (!ov) return;
    ov.replaceChildren();
    ov.style.cssText =
      'position:fixed;inset:0;z-index:30000;overflow:hidden;background:#020001;' +
      'display:flex;align-items:center;justify-content:center;pointer-events:auto;opacity:1;transition:opacity 1s ease;';

    // 풀스크린 배경 레이어 1 & 2 (서서히 줌인 + 크로스페이드)
    const makeBgLayer = (src, zIdx, opacity) => {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:' + zIdx + ';' +
        'opacity:' + opacity + ';transform:scale(1.0);filter:brightness(0.58) contrast(1.18);' +
        'transition:opacity 1.8s ease-in-out, transform 6s ease-out;';
      return img;
    };

    const bg1 = makeBgLayer('images/intro_bg1.jpg', 1, 1);
    const bg2 = makeBgLayer('images/intro_bg2.jpg', 2, 0);

    // 영화 상하 레터박스 & 어두운 비네팅
    const vignette = document.createElement('div');
    vignette.style.cssText =
      'position:absolute;inset:0;z-index:3;pointer-events:none;' +
      'background:radial-gradient(circle at 50% 50%, rgba(0,0,0,0.15), rgba(2,0,1,0.92)),' +
      'linear-gradient(to bottom, #000 0%, transparent 14%, transparent 86%, #000 100%);';

    // 중앙 영화 자막 레이어 (테두리 박스 없음)
    const captionWrap = document.createElement('div');
    captionWrap.style.cssText =
      'position:relative;z-index:4;max-width:680px;padding:0 24px;text-align:center;' +
      'display:flex;flex-direction:column;align-items:center;gap:16px;';

    const topStamp = document.createElement('div');
    topStamp.style.cssText =
      'font-size:12px;font-weight:800;letter-spacing:4px;color:#f43f5e;text-transform:uppercase;' +
      'text-shadow:0 0 12px rgba(244,63,94,0.85);opacity:0;transition:opacity 1s ease;';
    topStamp.textContent = '1945 · KYUNGSEONG HOSPITAL WARD 731';

    const subtitle = document.createElement('p');
    subtitle.style.cssText =
      'margin:0;font-size:21px;font-weight:800;line-height:1.65;color:#fef2f2;' +
      'text-shadow:0 2px 18px rgba(0,0,0,0.95), 0 0 24px rgba(220,38,38,0.65);' +
      'opacity:0;transform:translateY(10px);transition:opacity 1.1s ease, transform 1.1s ease;';

    const mainLogo = document.createElement('h1');
    mainLogo.style.cssText =
      'margin:8px 0 0;font-size:34px;font-weight:900;letter-spacing:3px;color:#fde047;' +
      'text-shadow:0 0 28px rgba(220,38,38,0.95), 0 4px 14px #000;' +
      'opacity:0;transform:scale(0.96);transition:opacity 1.2s ease, transform 1.4s ease;';
    mainLogo.textContent = '432Hz · 731호의 망령들';

    captionWrap.append(topStamp, subtitle, mainLogo);

    // 우측 하단 작은 건너뛰기 버튼
    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.style.cssText =
      'position:absolute;right:20px;bottom:20px;z-index:5;padding:6px 12px;border-radius:6px;' +
      'border:1px solid rgba(255,255,255,0.28);background:rgba(0,0,0,0.55);color:#e5e7eb;' +
      'font-size:11.5px;cursor:pointer;';
    skipBtn.textContent = 'SKIP ▸▸';

    const timers = new Array();
    let finished = false;

    const finishIntro = () => {
      if (finished) return;
      finished = true;
      timers.forEach((t) => clearTimeout(t));
      ov.style.opacity = '0';
      if (state.bgmEnabled && typeof ensureHorrorAudio === 'function') {
        ensureHorrorAudio();
      }
      if (typeof playDoorSfx === 'function') playDoorSfx();
      setTimeout(() => {
        ov.style.cssText = '';
        ov.classList.add('hidden');
        say('🚪 731호 문턱 진입', '손전등을 움직여 어둠 속 단서 3개를 먼저 찾아내세요.', false);
      }, 900);
    };

    skipBtn.onclick = finishIntro;
    ov.onclick = () => {
      if (state.bgmEnabled && typeof ensureHorrorAudio === 'function') ensureHorrorAudio();
    };

    ov.append(bg1, bg2, vignette, captionWrap, skipBtn);
    ov.classList.remove('hidden');

    // [연출 타임라인: 총 9.5초]
    // 0.1초: 배경1 서서히 줌인 + 1막 자막 등장
    timers.push(setTimeout(() => {
      bg1.style.transform = 'scale(1.12)';
      topStamp.style.opacity = '1';
      subtitle.textContent = '1945년 광복 직전의 밤…\n경성병원 731호 스피커에서 432Hz 세뇌 파동이 울린다.';
      subtitle.style.whiteSpace = 'pre-line';
      subtitle.style.opacity = '1';
      subtitle.style.transform = 'translateY(0)';
    }, 120));

    // 4.2초: 1막 자막 페이드아웃 & 배경2로 크로스페이드 전환
    timers.push(setTimeout(() => {
      subtitle.style.opacity = '0';
      subtitle.style.transform = 'translateY(-8px)';
      bg2.style.opacity = '1';
      bg2.style.transform = 'scale(1.12)';
    }, 4200));

    // 5.1초: 2막 자막 & 타이틀 로고 등장
    timers.push(setTimeout(() => {
      subtitle.textContent = '1930년에 사망한 간호사가 오늘 밤 당직표에 서명했다.\n04:32이 되기 전에 4개의 철문을 열고 탈출하라.';
      subtitle.style.opacity = '1';
      subtitle.style.transform = 'translateY(0)';
      mainLogo.style.opacity = '1';
      mainLogo.style.transform = 'scale(1)';
    }, 5100));

    // 9.5초: 자연스럽게 암전되며 1방 본편으로 진입
    timers.push(setTimeout(() => {
      finishIntro();
    }, 9500));
  }

  showOpeningSplash(false);


  renderAll();
  tellTime();
})();


