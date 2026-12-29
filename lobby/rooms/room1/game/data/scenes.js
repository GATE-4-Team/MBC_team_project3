/* 프로토콜 제로-데이 : 실제 배경 일러스트 좌표 정밀 보정 완료 버전 */
window.ROOM1_SCENES = (() => {
  function hashCode(str) {
    let h = 2166136261;
    const salted = `ZERODAY_SALT_2026::${String(str).trim().toUpperCase()}`;
    for (let i = 0; i < salted.length; i++) {
      h ^= salted.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  /* 다회차 플레이용 3가지 시드 데이터 */
  const SEEDS = [
    {
      id: 0,
      receipt1Time: '02:18',
      receipt2Time: '02:21',
      tabletPinText: '0533',
      atticPinText: '7419',
      tapeSpeed: '1.5x',
      tapeFreq: '104.7',
      dialText: '14 - 28 - 09',
      ventOrder: ['BL', 'TR', 'TL', 'BR'],
      ventOrderText: '1:좌하(BL) → 2:우상(TR) → 3:좌상(TL) → 4:우하(BR)',
      hopDigits: [4, 8, 2, 9],
      tzOffset: 3,
      tzLabel: 'UTC+6 → KST (+3h)',
      tzMugText: 'TZ: UTC+6',
      vaultPinText: '4829',
      otpText: '892410',
      clockOffsetText: '-15분 느림 (보정: +15분)',
      breakerPattern: [true, false, true, true],
      passcodeText: 'ZERO-EXIT-0419',
      f1SubCircuitText: '4-2-5-1',
      uvSymbolText: '[ 🛡️ - ⚙️ - 📡 - 💎 ]',
      f2Delta: 32,
      f2RelayOffsetText: '42',
      magicGrid: [
        { val: 17, locked: true },  { val: 0, locked: false },  { val: 1, locked: true },   { val: 8, locked: true },   { val: 0, locked: false },
        { val: 23, locked: true },  { val: 5, locked: true },   { val: 7, locked: true },   { val: 0, locked: false },  { val: 16, locked: true },
        { val: 4, locked: true },   { val: 0, locked: false },  { val: 13, locked: true },  { val: 20, locked: true },  { val: 0, locked: false },
        { val: 10, locked: true },  { val: 12, locked: true },  { val: 19, locked: true },  { val: 21, locked: true },  { val: 3, locked: true },
        { val: 0, locked: false },  { val: 18, locked: true },  { val: 25, locked: true },  { val: 0, locked: false },  { val: 9, locked: true },
      ],
      magicHint: '1행: 24, 15 / 2행: 14 / 3행: 6, 22 / 4행: 없음 / 5행: 11, 2',
      intrusionTime: '05:29:44',
      hashes: {
        tablet: hashCode('0533'),
        attic: hashCode('7419'),
        tape: hashCode('1.5X|104.7'),
        dial: hashCode('14-28-9'),
        vault: hashCode('4829'),
        otp: hashCode('892410'),
        passcode: hashCode('ZERO-EXIT-0419'),
taxiTime: '05:25:12',
      }
    },
    {
      id: 1,
      receipt1Time: '03:20',
      receipt2Time: '03:24',
      tabletPinText: '0535',
      atticPinText: '3862',
      tapeSpeed: '2.0x',
      tapeFreq: '96.3',
      dialText: '07 - 33 - 19',
      ventOrder: ['TR', 'BL', 'BR', 'TL'],
      ventOrderText: '1:우상(TR) → 2:좌하(BL) → 3:우하(BR) → 4:좌상(TL)',
      hopDigits: [7, 3, 9, 1],
      tzOffset: 2,
      tzLabel: 'UTC+7 → KST (+2h)',
      tzMugText: 'TZ: UTC+7',
      vaultPinText: '7391',
      otpText: '547192',
      clockOffsetText: '-15분 느림 (보정: +15분)',
      breakerPattern: [false, true, true, false],
      passcodeText: 'ZERO-EXIT-0827',
      f1SubCircuitText: '3-5-1-4',
      uvSymbolText: '[ 🔑 - 📡 - 💎 - 🛡️ ]',
      f2Delta: 58,
      f2RelayOffsetText: '68',
      magicGrid: [
        { val: 0, locked: false },  { val: 24, locked: true },  { val: 1, locked: true },   { val: 8, locked: true },   { val: 15, locked: true },
        { val: 23, locked: true },  { val: 0, locked: false },  { val: 7, locked: true },   { val: 14, locked: true },  { val: 16, locked: true },
        { val: 4, locked: true },   { val: 6, locked: true },   { val: 13, locked: true },  { val: 20, locked: true },  { val: 22, locked: true },
        { val: 0, locked: false },  { val: 12, locked: true },  { val: 19, locked: true },  { val: 0, locked: false },  { val: 3, locked: true },
        { val: 11, locked: true },  { val: 0, locked: false },  { val: 25, locked: true },  { val: 2, locked: true },   { val: 0, locked: false },
      ],
      magicHint: '1행: 17 / 2행: 5 / 3행: 없음 / 4행: 10, 21 / 5행: 18, 9',
      intrusionTime: '05:29:44',
      hashes: {
        tablet: hashCode('0535'),
        attic: hashCode('3862'),
        tape: hashCode('2.0X|96.3'),
        dial: hashCode('7-33-19'),
        vault: hashCode('7391'),
        otp: hashCode('547192'),
        passcode: hashCode('ZERO-EXIT-0827'),
taxiTime: '05:25:12',
      }
    },
    {
      id: 2,
      receipt1Time: '01:22',
      receipt2Time: '01:25',
      tabletPinText: '0542',
      atticPinText: '9154',
      tapeSpeed: '0.5x',
      tapeFreq: '101.9',
      dialText: '22 - 11 - 36',
      ventOrder: ['TL', 'BR', 'BL', 'TR'],
      ventOrderText: '1:좌상(TL) → 2:우하(BR) → 3:좌하(BL) → 4:우상(TR)',
      hopDigits: [6, 1, 8, 5],
      tzOffset: 4,
      tzLabel: 'UTC+5 → KST (+4h)',
      tzMugText: 'TZ: UTC+5',
      vaultPinText: '6185',
      otpText: '318604',
      clockOffsetText: '-20분 느림 (보정: +20분)',
      breakerPattern: [true, true, false, true],
      passcodeText: 'ZERO-EXIT-0913',
      f1SubCircuitText: '2-4-1-3',
      uvSymbolText: '[ ⚙️ - 🛡️ - 💎 - 🔑 ]',
      f2Delta: 75,
      f2RelayOffsetText: '85',
      magicGrid: [
        { val: 17, locked: true },  { val: 24, locked: true },  { val: 0, locked: false },  { val: 8, locked: true },   { val: 15, locked: true },
        { val: 23, locked: true },  { val: 5, locked: true },   { val: 7, locked: true },   { val: 14, locked: true },  { val: 0, locked: false },
        { val: 4, locked: true },   { val: 0, locked: false },  { val: 13, locked: true },  { val: 0, locked: false },  { val: 22, locked: true },
        { val: 10, locked: true },  { val: 12, locked: true },  { val: 19, locked: true },  { val: 21, locked: true },  { val: 0, locked: false },
        { val: 0, locked: false },  { val: 18, locked: true },  { val: 25, locked: true },  { val: 0, locked: false },  { val: 9, locked: true },
      ],
      magicHint: '1행: 1 / 2행: 16 / 3행: 6, 20 / 4행: 3 / 5행: 11, 2',
      intrusionTime: '05:29:44',
      hashes: {
        tablet: hashCode('0542'),
        attic: hashCode('9154'),
        tape: hashCode('0.5X|101.9'),
        dial: hashCode('22-11-36'),
        vault: hashCode('6185'),
        otp: hashCode('318604'),
        passcode: hashCode('ZERO-EXIT-0913'),
taxiTime: '05:25:12',
      }
    }
  ];

  const getSeed = (seedId) => SEEDS[seedId] || SEEDS[0];
  const normalizeInput = (key, rawInput) => {
    const s = String(rawInput ?? '').trim().toUpperCase();
    if (key === 'tape') {
      const [spd, freq] = s.split('|');
      const normFreq = String(Number(String(freq ?? '').trim()));
      return `${String(spd ?? '').trim()}|${normFreq === 'NaN' ? String(freq ?? '').trim() : normFreq}`;
    }
    if (key === 'dial') {
      return s.split('-').map((p) => String(Number(p.trim()))).join('-');
    }
    return s;
  };
  const verify = (seedId, key, rawInput) =>
    getSeed(seedId).hashes[key] === hashCode(normalizeInput(key, rawInput));

  return {
    SEEDS,
    getSeed,
    verify,

    memoPieces: [
      { tag: '조각 A', text: '[보안 라우팅 규칙 #1] 외부 우회 프록시를 차단하고' },
      { tag: '조각 B', text: '정식 허가된 중계 서버만 경유하도록 설정할 것.' },
      { tag: '조각 C', text: '특히 응답 지연(Ping) 수치가' },
      { tag: '조각 D', text: '50ms 미만인 고속 노드만 통과시킬 것.' }
    ],

    booksInitial: [
      { idx: 1, title: '양자 암호학 개론',  img: 'images/book_1.png' },
      { idx: 4, title: '커널 아키텍처',     img: 'images/book_4.png' },
      { idx: 2, title: '네트워크 프로토콜', img: 'images/book_2.png' },
      { idx: 3, title: '제로-데이 방어론',  img: 'images/book_3.png' },
      { idx: 5, title: '광통신 신호처리',   img: 'images/book_5.png' }
    ],

    financeHops: [
      {
        inAmount: '1차 중계 게이트웨이 선별',
        answerAcc: 'NODE-KR-01',
        options: [
          { acc: 'NODE-KR-01', amount: 'Region: KR-SEOUL | Ping: 18ms | Sig: SIG-0x9A' },
          { acc: 'NODE-PX-09', amount: 'Region: PROXY-ANON | Ping: 14ms | Sig: SIG-0x9A' },
          { acc: 'NODE-JP-04', amount: 'Region: JP-TOKYO | Ping: 92ms | Sig: SIG-0x4F' }
        ]
      },
      {
        inAmount: '2차 백본 라우터 선별',
        answerAcc: 'NODE-JP-07',
        options: [
          { acc: 'NODE-KR-03', amount: 'Region: KR-SEOUL | Ping: 24ms | Sig: SIG-0x00' },
          { acc: 'NODE-JP-07', amount: 'Region: JP-TOKYO | Ping: 31ms | Sig: SIG-0x4F' },
          { acc: 'NODE-PX-12', amount: 'Region: PROXY-ANON | Ping: 41ms | Sig: SIG-0x4F' }
        ]
      },
      {
        inAmount: '3차 보안 브릿지 선별',
        answerAcc: 'NODE-KR-08',
        options: [
          { acc: 'NODE-JP-11', amount: 'Region: JP-TOKYO | Ping: 68ms | Sig: SIG-0x9A' },
          { acc: 'NODE-KR-05', amount: 'Region: KR-SEOUL | Ping: 19ms | Sig: SIG-0x00' },
          { acc: 'NODE-KR-08', amount: 'Region: KR-SEOUL | Ping: 22ms | Sig: SIG-0x9A' }
        ]
      },
      {
        inAmount: '4차 코어 직통 터널 선별',
        answerAcc: 'NODE-JP-15',
        options: [
          { acc: 'NODE-JP-15', amount: 'Region: JP-TOKYO | Ping: 27ms | Sig: SIG-0x4F' },
          { acc: 'NODE-PX-99', amount: 'Region: PROXY-ANON | Ping: 11ms | Sig: SIG-0x9A' },
          { acc: 'NODE-KR-14', amount: 'Region: KR-SEOUL | Ping: 110ms | Sig: SIG-0x4F' }
        ]
      }
    ],

    packetDefenseStages: [
      {
        title: '1단계: 무결성 해시 서명 검증',
        cluePrompt: 'B1 심층 코어에서 추출한 [원본 서버 해시 로그] 의 암호화 규격과 일치하는 서명 채널을 선택하세요.',
        options: [
          { id: 'p1_bad1', label: '⚠️ [WIPE-SPOOF-HASH] — 비상 데이터 파기 덮어쓰기 패킷', safe: false },
          { id: 'p1_ok',   label: '🛡️ [RAW-CORE-SHA256] — 심층 코어 원본 무결성 해시 검증 채널', safe: true },
          { id: 'p1_bad2', label: '⚠️ [BYPASS-NULL-SIG] — 서명 검증 생략 고속 통과', safe: false }
        ]
      },
      {
        title: '2단계: 타임스탬프 체인 동기화',
        cluePrompt: '1F 개인금고실에서 회수해 2F 다락방 라디오로 복원한 [원형 보안 필름 릴] 에 기록된 외부 원격 접속 시각(KST)과 일치하는 체인을 선택하세요.',
        options: [
          { id: 'p2_ok',   label: '🛡️ [KST-05:29:44-CHAIN] — 한국 표준시(KST) 기준 코어 접속 타임스탬프 고정', safe: true },
          { id: 'p2_bad1', label: '⚠️ [LOCAL-TZ-DRIFT] — 오차가 보정되지 않은 단말기 로컬 시각 동기화', safe: false },
          { id: 'p2_bad2', label: '⚠️ [LOCKDOWN-LOOP] — 자동 파기 타이머 리셋 위장 루프 패킷', safe: false }
        ]
      },
      {
        title: '3단계: 보안 락다운 해제 프로토콜 송출',
        cluePrompt: 'B1 심층 코어 우측 광통신 중계 서버 랙의 외부 연동 회선과 연결해 출입문 잠금을 해제할 채널을 선택하세요.',
        options: [
          { id: 'p3_bad1', label: '⚠️ [PUBLIC-RELAY-OPEN] — 불특정 외부 공용 중계 포트로 평문 전송', safe: false },
          { id: 'p3_bad2', label: '⚠️ [SELF-WIPE-EXEC] — 영구 봉쇄와 함께 로컬 저장장치 초기화 실행', safe: false },
          { id: 'p3_ok',   label: '🛡️ [DOOR-OVERRIDE-DIRECT] — 주 출입 보안문 락다운 해제 직통 회선 개방', safe: true }
        ]
      }
    ],

    floors: {
      f1: { order: ['f1_south', 'f1_west', 'f1_north', 'f1_east'] },
      f2: { order: ['f2_south', 'f2_west', 'f2_north', 'f2_east'] },
      b1: { order: ['b1_back', 'b1_front'] }
    },

    scenes: {
      f1_south: {
        floor: 'f1',
        dir: '남쪽 (출입구)',
        badge: '1F · 남쪽 출입구',
        image: 'images/f1_south.jpg',
        fallback: 'fallback-f1-south',
        introLine: '폰 배터리가 다 나갔네… 재윤이 컴퓨터 책상(1F 북쪽) 쪽에서 휴대폰 충전기부터 찾아보자.',
        hotspots: [
          { id: 'f1_attic_hatch',     icon: '🔒', label: '천장 2F 다락방 해치', x: 15, y: 1,  w: 18, h: 12 },
          { id: 'f1_exit_door',       icon: '🚪', label: '주 출입 보안문', x: 41, y: 12, w: 21, h: 66 },
          { id: 'f1_south_blueprint', icon: '📄', label: '좌측 벽면 배선 설계도 & 메모', x: 16, y: 18, w: 22, h: 32 },
          { id: 'f1_south_binder',    icon: '🗂️', label: '우측 책장 상단 서버 백업 바인더', x: 86, y: 16, w: 12, h: 24 },
          { id: 'f1_south_shoe_note', icon: '📋', label: '우측 신발장 위 탈출 절차 메모', x: 64, y: 63, w: 9,  h: 10 },
          { id: 'south_mat',          label: '🚪 현관 발매트', x: 45, y: 88, w: 14, h: 9, action: () => window.ZDFloor1.openSouthMat() },
          { id: 'f1_south_shelf',     icon: '🪜', label: '우측 대형 책장 하단 틈새 (사다리)', x: 86, y: 68, w: 11, h: 20 },
          { id: 'f1_south_book_3',    icon: '📕', label: '신발장 하단 틈새 양장본 서적', x: 61, y: 74, w: 8,  h: 10 },
          { id: 'f1_breaker',         icon: '⚡', label: '우측 벽면 배전 차단기함', x: 70, y: 24, w: 12, h: 22 },
        ]
      },
      f1_north: {
        floor: 'f1',
        dir: '북쪽 (워크스테이션)',
        badge: '1F · 북쪽 워크스테이션',
        image: 'images/f1_north.jpg',
        chargedImage: 'images/f1_north_charged.jpg',
        fallback: 'fallback-f1-north',
        introLine: '듀얼 모니터 워크스테이션과 RGB 수랭 본체, 붉은 실이 얽힌 코르크 보드가 놓여 있다.',
        hotspots: [
          { id: 'f1_board',            icon: '🗓️', label: '붉은 실 코르크 보드', x: 15, y: 10, w: 32, h: 36 },
          { id: 'f1_desk_safe',        icon: '🔒', label: '책상 우측 하단 파형 자물쇠 칸', x: 85, y: 70, w: 11, h: 24 },
          { id: 'f1_north_books',      icon: '📚', label: '선반 위 서적과 바인더', x: 19, y: 54, w: 9,  h: 14 },
          { id: 'f1_north_shelf_book', icon: '📘', label: '선반 우측 양장본 서적', x: 27, y: 52, w: 7,  h: 15 },
          { id: 'f1_trash',            icon: '🗑️', label: '철망 쓰레기통', x: 35, y: 72, w: 10, h: 22 },
          { id: 'f1_charger',          icon: '🔌', label: '모니터 좌측 휴대폰 충전 패드', x: 51, y: 54, w: 4,  h: 10 },
          { id: 'f1_note_book',        icon: '📖', label: '책상 위 OCR 실험 노트', x: 55, y: 60, w: 6,  h: 6 },
          { id: 'f1_tablet',           icon: '🖥️', label: '듀얼 모니터 PC', x: 53, y: 34, w: 27, h: 20 },
          { id: 'f1_rgb_pc',           icon: '🖲️', label: '우측 RGB 수랭 본체', x: 84, y: 41, w: 12, h: 22 },
          { id: 'f1_drawer',           icon: '🗄️', label: '책상 좌측 상단 서랍', x: 48, y: 68, w: 16, h: 9 },
          { id: 'north_clock',         label: '🕰️ 벽면 시계', x: 61, y: 9, w: 10, h: 19, action: () => window.ZDFloor1.openNorthWallClock() },
        ]
      },
      f1_east: {
        floor: 'f1',
        dir: '동쪽 (라운지)',
        badge: '1F · 동쪽 라운지',
        image: 'images/f1_east.jpg',
        fallback: 'fallback-f1-east',
        introLine: '원형 테이블과 붉은 1인 소파가 놓인 동쪽 라운지다. 테이블 위에 영수증과 머그컵, 안경이 놓여 있다.',
        hotspots: [
          { id: 'f1_mug',          icon: '☕', label: 'GHT 머그컵', x: 55, y: 61, w: 5, h: 7 },
          { id: 'f1_glasses',      icon: '👓', label: '테이블 위 도수 안경', x: 56, y: 69, w: 5, h: 5 },
          { id: 'f1_receipts',     icon: '🧾', label: '테이블 위 영수증 2장', x: 61, y: 67, w: 6, h: 7 },
          { id: 'f1_east_panel',   icon: '🔩', label: '좌측 벽면 점검 패널 (콘센트)', x: 32, y: 71, w: 6, h: 10 },
          { id: 'f1_floor_papers', icon: '🗞️', label: '소파 쿠션 틈새 구겨진 종이', x: 77, y: 60, w: 10, h: 14 },
          { id: 'east_window',     label: '🪟 창문', x: 46, y: 14, w: 21, h: 36, action: () => window.ZDFloor1.openEastWindow() },
          { id: 'f1_east_memo2',   icon: '📄', label: '테이블 아래 구겨진 메모 조각', x: 52, y: 80, w: 7, h: 8, action: () => window.ZDFloor1.takeMemoPart('memo_part_2') },
          { id: 'f1_east_book_2',  icon: '📗', label: '좌측 벽 선반 양장본 서적', x: 16, y: 18, w: 16, h: 24 },
          { id: 'f1_worldmap',     icon: '✉️', label: '우측 벽면 감사 통지서 액자', x: 78, y: 26, w: 9, h: 20 }
        ]
      },
      f1_west: {
        floor: 'f1',
        dir: '서쪽 (서재)',
        badge: '1F · 서쪽 서재',
        image: 'images/f1_west.jpg',
        fallback: 'fallback-f1-west',
        introLine: '벽면 설계도 액자와 거대한 슬라이딩 책장이 서쪽 벽을 가득 채우고 있다.',
        hotspots: [
          { id: 'f1_bookshelf',  icon: '📚', label: '중앙 책장 고서적 칸 (장치)', x: 28, y: 16, w: 21, h: 52 },
          { id: 'f1_crevice',    icon: '🪛', label: '좌·중앙 책장 사이 틈새', x: 24, y: 50, w: 6,  h: 22 },
          { id: 'west_plant',    label: '🪴 바닥 화분', x: 70, y: 56, w: 10, h: 28, action: () => window.ZDFloor1.openWestPlant() },
          { id: 'west_pipe',     label: '🔧 벽면 배관', x: 1,  y: 4,  w: 6,  h: 64, action: () => window.ZDFloor1.openWestPipeValve() },
          { id: 'f1_west_memo3', icon: '📄', label: '책장 상단 틈새 메모 조각', x: 24, y: 14, w: 7,  h: 9, action: () => window.ZDFloor1.takeMemoPart('memo_part_3') },
          { id: 'f1_poster',     icon: '🎬', label: '우측 벽면 설계도 액자', x: 81, y: 26, w: 12, h: 28 }
        ]
      },
      f1_vault: {
        floor: 'f1',
        dir: '개인금고실',
        badge: '1F · 비밀 개인금고실',
        image: 'images/f1_vault.jpg',
        fallback: 'fallback-f1-vault',
        isSingleView: true,
        backScene: 'f1_west',
        backLabel: '↩ 1F 서쪽 서재로 나가기',
        introLine: '슬라이딩 책장 너머 숨겨진 비밀 금고실이다. 좌측 하단의 금고, 각종 장비가 놓인 대형 나무 선반, 그리고 우하단 바닥의 지하 해치가 보인다.',
        hotspots: [
          { id: 'vault_vent',      icon: '🌬️', label: '좌측 상단 벽면 보안 배전함', x: 4,  y: 2,  w: 22, h: 20 },
          { id: 'vault_bio_safe',  icon: '🔐', label: '좌측 하단 이중 보안 금고', x: 10, y: 66, w: 22, h: 32 },
          { id: 'vault_film_reel', icon: '🎞️', label: '선반 3단 좌측 원형 보안 필름 릴', x: 40, y: 36, w: 7,  h: 13 },
          { id: 'vault_chip_red',  icon: '🟥', label: '선반 2단 연산 모듈 [RED]', x: 56, y: 54, w: 8,  h: 10, action: () => window.ZDFloor1.takeCoreChip('core_chip_red') },
          { id: 'vault_dummy_1',   label: '📦 백업 박스', x: 31, y: 12, w: 10, h: 20, action: () => window.ZDFloor1.openVaultDummyBox('tape') },
          { id: 'vault_dummy_2',   label: '📦 회계 장부', x: 55, y: 16, w: 10, h: 14, action: () => window.ZDFloor1.openVaultDummyBox('ledger') },
          { id: 'vault_locker',    icon: '💾', label: '선반 3단 우측 기밀 보관함 & 바인더', x: 75, y: 28, w: 13, h: 16 },
          { id: 'vault_hatch',     icon: '🕳️', label: '우하단 바닥 B1 지하 해치', x: 76, y: 75, w: 23, h: 24 }
        ]
      },
      f2_south: {
        floor: 'f2',
        dir: '남쪽 (해치·창문)',
        badge: '2F 다락방 · 남쪽',
        image: 'images/f2_south.jpg',
        fallback: 'fallback-f2-south',
        introLine: '2층 다락방 남쪽이다. 좌측 바닥의 1층 하강 해치와 중앙 창문, 우측 작업 책상이 보인다.',
        hotspots: [
          { id: 'f2_down_hatch',  icon: '🪜', label: '1F 하강 사다리 해치', x: 1,  y: 59, w: 36, h: 38, portal: true },
          { id: 'f2_south_coil',  icon: '➰', label: '우측 작업 책상 (안테나 코일)', x: 77, y: 63, w: 18, h: 15, action: () => window.ZDFloor2.takeAntennaCoil() },
          { id: 'south_stool',    label: '🪑 나무 스툴', x: 72, y: 74, w: 9,  h: 13, action: () => window.ZDFloor2.openSouthStool() },
          { id: 'f2_window_bolt', icon: '🔧', label: '창틀 좌측 녹슨 육각 걸쇠', x: 43, y: 36, w: 5,  h: 12 },
          { id: 'f2_window',      icon: '🪟', label: '중앙 창문 틈새 쪽지', x: 47, y: 24, w: 25, h: 30 },
          {
  id: 'south_lamp',
  label: '책상 스탠드',
  x: 80, y: 40, w: 9, h: 17,
  action: () => window.ZDFloor2.openBedsideLamp()
},
{
  id: 'south_diary',
  label: '펼쳐진 일기장',
  x: 78, y: 55, w: 9, h: 8,
  action: () => window.ZDFloor2.openSouthDiary()
}
        ]
      },
      f2_west: {
        floor: 'f2',
        dir: '서쪽 (침대·라디오)',
        badge: '2F 다락방 · 서쪽',
        image: 'images/f2_west.jpg',
        fallback: 'fallback-f2-west',
        introLine: '아늑한 매트리스 침대와 좌측 낮은 책장, 우측 나무 박스 위 라디오가 놓여 있다.',
        hotspots: [
          { id: 'f2_chalkboard',   icon: '📋', label: '좌측 벽면 코르크 메모 보드', x: 1,  y: 28, w: 8,  h: 24 },
          { id: 'f2_pcb_shelf',    icon: '🔌', label: '좌측 선반 위 점퍼 케이블', x: 3,  y: 54, w: 24, h: 24 },
          { id: 'f2_mattress',     icon: '🛏️', label: '매트리스 베개 밑', x: 22, y: 57, w: 16, h: 15 },
          { id: 'f2_circuit_safe', icon: '🎡', label: '우측 컬러 박스 회로 잠금함', x: 71, y: 42, w: 14, h: 28 },
          { id: 'f2_cassette',     icon: '📻', label: '우측 나무 상자 위 라디오 수신기', x: 86, y: 46, w: 10, h: 16 },
          {
  id: 'f2_bed_under',
  icon: '📓',
  label: '침대 아래 틈새',
  x: 24, y: 73, w: 20, h: 10,
  action: () => window.ZDFloor2.openBedUnderFrame()
},
        ]
      },
      f2_north: {
        floor: 'f2',
        dir: '북쪽 (화이트보드)',
        badge: '2F 다락방 · 북쪽',
        image: 'images/f2_north.jpg',
        fallback: 'fallback-f2-north',
        introLine: '다락방 북쪽 벽면 전체를 차지하는 대형 화이트보드와 우측 구석의 아카이브 박스가 있다.',
        hotspots: [
          {
  id: 'north_wb_news_left',
  label: '신문 스크랩 (GHT 보도)',
  x: 16, y: 27, w: 10, h: 20,
  action: () => window.ZDFloor2.openNorthBoardItem('news_left')
},
{
  id: 'north_wb_news_mid',
  label: '노란 기사 & 인물 사진',
  x: 35, y: 31, w: 9, h: 18,
  action: () => window.ZDFloor2.openNorthBoardItem('news_mid')
},
{
  id: 'north_wb_photo_mid',
  label: '중앙 현장 사진 & 메모',
  x: 45, y: 30, w: 11, h: 19,
  action: () => window.ZDFloor2.openNorthBoardItem('photo_mid')
},
{
  id: 'north_wb_marker',
  label: '붉은 마커 수식 메모',
  x: 62, y: 50, w: 9, h: 17,
  action: () => window.ZDFloor2.openNorthBoardItem('marker_formula')
},
{
  id: 'north_wb_calendar',
  label: '벽걸이 달력',
  x: 68, y: 41, w: 7, h: 16,
  action: () => window.ZDFloor2.openNorthBoardItem('calendar')
},
{
  id: 'north_wb_rolls',
  label: '바닥 도면 통',
  x: 86, y: 63, w: 8, h: 18,
  action: () => window.ZDFloor2.openNorthBoardItem('rolls')
},
          { id: 'f2_north_book_box',   icon: '📙', label: '좌측 하단 종이 상자 (서적)', x: 1,  y: 62, w: 11, h: 22 },
          { id: 'f2_north_chip_green', icon: '🟩', label: '좌측 하단 상자 옆 연산 모듈 [GREEN]', x: 12, y: 73, w: 12, h: 11, action: () => window.ZDFloor2.takeCoreChip('core_chip_green') },
          { id: 'f2_archives',         icon: '📦', label: '우측 종이 아카이브 박스', x: 91, y: 68, w: 9,  h: 20 }
        ]
      },
      f2_east: {
        floor: 'f2',
        dir: '동쪽 (작업대·공구함)',
        badge: '2F 다락방 · 동쪽',
        image: 'images/f2_east.jpg',
        fallback: 'fallback-f2-east',
        introLine: '벽면 공구 페그보드와 메모, 빨간 철제 공구함이 놓인 작업 테이블, 그리고 좌측 트렁크 상자가 보인다.',
        hotspots: [
          { id: 'f2_cabinet',       icon: '🧰', label: '좌측 트렁크 & 잠긴 철제 보관함', x: 1,  y: 57, w: 14, h: 28 },
          { id: 'east_lights',      label: '💡 전구 줄', x: 30, y: 12, w: 40, h: 10, action: () => window.ZDFloor2.openEastStringLights() },
          { id: 'f2_corkboard',     icon: '📐', label: '중앙 벽면 공구 보드 & B1 설계도 메모', x: 42, y: 38, w: 15, h: 15 },
          { id: 'f2_optical_sync',  icon: '🎛️', label: '우측 벽면 1F 광학 동기화 모듈', x: 64, y: 43, w: 6,  h: 15 },
          {id: 'f2_east_toolbox', label: '붉은 공구함', x: 54, y: 50, w: 10, h: 16, action: () => window.ZDFloor2.openEastToolbox() },
          { id: 'f2_east_tube',     icon: '💡', label: '작업대 위 예비 진공관', x: 65, y: 54, w: 9,  h: 14, action: () => window.ZDFloor2.takeVacuumTube() },
          { id: 'f2_spanner_table', icon: '🔧', label: '우측 빨간 공구함 & 작업 테이블', x: 69, y: 46, w: 14, h: 22 },
          { id: 'f2_east_panel',    icon: '🪛', label: '작업대 하단 제어 패널', x: 66, y: 71, w: 28, h: 15 },
        ]
      },
      b1_back: {
        floor: 'b1',
        dir: '후면 제어실',
        badge: 'B1 · 후면 물리 제어실',
        image: 'images/b1_back.jpg',
        fallback: 'fallback-b1-back',
        introLine: '지하 비밀 서버실 후면 제어실이다. 좌측 빨간 유압 밸브, 거대한 3상 배전 캐비닛, 우측 제어 패널과 1F 상승 사다리가 보인다.',
        hotspots: [
          { id: 'b1_valve',     icon: '🌡️', label: '좌측 냉각수 유압 밸브 (호스 릴)', x: 6,  y: 26, w: 10, h: 34 },
          { id: 'b1_wiring',    icon: '⚡', label: '좌중간 3상 고전압 배전 캐비닛', x: 14, y: 14, w: 36, h: 70 },
          { id: 'b1_lever',     icon: '🕹️', label: '우측 수동 오버라이드 제어 패널', x: 92, y: 24, w: 7, h: 42 },
          { id: 'b1_up_ladder', icon: '🪜', label: '우측 1F 상승 통로 (고전압 코일 옆)', x: 75, y: 2,  w: 16, h: 82 },
        ]
      },
      b1_front: {
        floor: 'b1',
        dir: '정면 메인 콘솔',
        badge: 'B1 · 정면 메인 서버 콘솔',
        image: 'images/b1_front.jpg',
        fallback: 'fallback-b1-front',
        introLine: '중앙 메인 서버 콘솔과 양옆으로 늘어선 대형 서버 랙이 보인다. 일반 오피스텔 지하에 이런 시설이 있을 리가 없는데…',
        hotspots: [
          { id: 'b1_rack_led',        label: '🟢 좌측 서버 랙 LED', x: 4,  y: 18, w: 15, h: 66, action: () => window.ZDFloorB1.openB1ServerRackLed() },
          { id: 'b1_cables',          icon: '🪢', label: '좌측 안쪽 서버 랙 & 배선', x: 20, y: 26, w: 16, h: 52 },
          { id: 'b1_terminal',        icon: '💿', label: '중앙 메인 서버 콘솔', x: 38, y: 40, w: 24, h: 46 },
          { id: 'b1_cables_right',    icon: '🪢', label: '우측 안쪽 서버 랙 & 냉각 배선', x: 64, y: 26, w: 16, h: 52 },
          { id: 'b1_rack_chip_blue',  icon: '🟦', label: '우측 초록 LED 서버 랙 슬롯 [BLUE]', x: 81, y: 46, w: 15, h: 30, action: () => window.ZDFloorB1.takeCoreChip('core_chip_blue') },
        ]
      },
      b1_core: {
        floor: 'b1',
        dir: '심층코어',
        badge: 'B1 · GATE-4-Tech 심층 코어',
        image: 'images/secret.png',
        fallback: 'fallback-b1-core',
        isSingleView: true,
        backScene: 'b1_front',
        backLabel: '↩ B1 정면 콘솔로 나가기',
        introLine: 'GATE-4-Tech 심층 코어 격리실이다. 중앙 6모니터 코어 콘솔에서 5×5 주파수 매트릭스가 인증을 요구하고 있다.',
        hotspots: [
          { id: 'core_rack_left',  icon: '🖥️', label: '좌측 보조 백업 서버 랙', x: 1,  y: 12, w: 20, h: 76 },
          { id: 'core_rack_right', icon: '📡', label: '우측 광통신 중계 서버 랙', x: 79, y: 12, w: 20, h: 76 },
          { id: 'b1_mon_cctv',     label: '현관 CCTV 모니터', x: 33, y: 26, w: 11, h: 13, action: () => window.ZDFloorB1.openSecretMonitor('cctv') },
          { id: 'b1_mon_zero',     label: 'ZERO 락다운 로그', x: 45, y: 26, w: 11, h: 13, action: () => window.ZDFloorB1.openSecretMonitor('zero') },
          { id: 'b1_mon_dispatch', label: '외부 출동 현황', x: 57, y: 26, w: 11, h: 13, action: () => window.ZDFloorB1.openSecretMonitor('dispatch') },
          { id: 'core_holo_panel', icon: '🧬', label: '중앙 6모니터 코어 콘솔 (5×5)', x: 33, y: 41, w: 35, h: 16 },
        ]
      }
    }
  };
})();
