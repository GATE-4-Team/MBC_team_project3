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
      receipt1Time: '02:14',
      receipt2Time: '02:17',
      tabletPinText: '0529',
      atticPinText: '7419',
      tapeSpeed: '1.5x',
      tapeFreq: '104.7',
      dialText: '14 - 28 - 09',
      ventOrder: ['BL', 'TR', 'TL', 'BR'],
      ventOrderText: '1:좌하(BL) → 2:우상(TR) → 3:좌상(TL) → 4:우하(BR)',
      hopDigits: [4, 8, 2, 9],
      vaultPinText: '4829',
      otpText: '892410',
      passcodeText: 'ZERO-EXIT-0419',
      /* 간접 연산형 서브 퍼즐 값 */
      f1SubCircuitText: '4-2-5-1',       // 서재 책장 상단 기호 [🛡️-⚙️-📡-🗝️] 의 권수 순서
      f2RelayOffsetText: '42',           // 화이트보드 Δ상수(32) + B1 목표유량(10L) = 42
      b1DiagCodeText: '654',             // B1 주 탱크(12L) × 54 + 6 = 654 (패치 시트 복원 공식)
      magicGrid: [
        { val: 17, locked: true },  { val: 0, locked: false },  { val: 1, locked: true },   { val: 8, locked: true },   { val: 0, locked: false },
        { val: 0, locked: false },  { val: 5, locked: true },   { val: 7, locked: true },   { val: 0, locked: false },  { val: 16, locked: true },
        { val: 4, locked: true },   { val: 0, locked: false },  { val: 13, locked: true },  { val: 20, locked: true },  { val: 0, locked: false },
        { val: 10, locked: true },  { val: 12, locked: true },  { val: 0, locked: false },  { val: 21, locked: true },  { val: 3, locked: true },
        { val: 0, locked: false },  { val: 18, locked: true },  { val: 25, locked: true },  { val: 0, locked: false },  { val: 9, locked: true },
      ],
      magicHint: '1행: 24 / 2행: 14 / 3행: 6 / 4행: 19 / 5행: 11, 2',
      hashes: {
        tablet: hashCode('0529'),
        attic: hashCode('7419'),
        tape: hashCode('1.5X|104.7'),
        dial: hashCode('14-28-9'),
        vault: hashCode('4829'),
        breaker: hashCode('1,0,1,1'),
        otp: hashCode('892410'),
        passcode: hashCode('ZERO-EXIT-0419'),
      }
    },
    {
      id: 1,
      receipt1Time: '03:29',
      receipt2Time: '03:34',
      tabletPinText: '0644',
      atticPinText: '3862',
      tapeSpeed: '2.0x',
      tapeFreq: '96.3',
      dialText: '07 - 33 - 19',
      ventOrder: ['TR', 'BL', 'BR', 'TL'],
      ventOrderText: '1:우상(TR) → 2:좌하(BL) → 3:우하(BR) → 4:좌상(TL)',
      hopDigits: [7, 3, 9, 1],
      vaultPinText: '7391',
      otpText: '547192',
      passcodeText: 'ZERO-EXIT-0827',
      f1SubCircuitText: '4-2-5-1',
      f2RelayOffsetText: '68',
      b1DiagCodeText: '519',
      magicGrid: [
        { val: 0, locked: false },  { val: 24, locked: true },  { val: 1, locked: true },   { val: 8, locked: true },   { val: 15, locked: true },
        { val: 23, locked: true },  { val: 0, locked: false },  { val: 7, locked: true },   { val: 14, locked: true },  { val: 0, locked: false },
        { val: 4, locked: true },   { val: 6, locked: true },   { val: 0, locked: false },  { val: 20, locked: true },  { val: 22, locked: true },
        { val: 0, locked: false },  { val: 12, locked: true },  { val: 19, locked: true },  { val: 0, locked: false },  { val: 3, locked: true },
        { val: 11, locked: true },  { val: 0, locked: false },  { val: 25, locked: true },  { val: 2, locked: true },   { val: 0, locked: false },
      ],
      magicHint: '1행: 17 / 2행: 16 / 3행: 13 / 4행: 10, 21 / 5행: 9',
      hashes: {
        tablet: hashCode('0644'),
        attic: hashCode('3862'),
        tape: hashCode('2.0X|96.3'),
        dial: hashCode('7-33-19'),
        vault: hashCode('7391'),
        breaker: hashCode('1,0,1,1'),
        otp: hashCode('547192'),
        passcode: hashCode('ZERO-EXIT-0827'),
      }
    },
    {
      id: 2,
      receipt1Time: '01:36',
      receipt2Time: '01:41',
      tabletPinText: '0451',
      atticPinText: '9154',
      tapeSpeed: '0.5x',
      tapeFreq: '101.9',
      dialText: '22 - 11 - 36',
      ventOrder: ['TL', 'BR', 'BL', 'TR'],
      ventOrderText: '1:좌상(TL) → 2:우하(BR) → 3:좌하(BL) → 4:우상(TR)',
      hopDigits: [6, 1, 8, 5],
      vaultPinText: '6185',
      otpText: '318604',
      passcodeText: 'ZERO-EXIT-0913',
      f1SubCircuitText: '4-2-5-1',
      f2RelayOffsetText: '85',
      b1DiagCodeText: '903',
      magicGrid: [
        { val: 17, locked: true },  { val: 24, locked: true },  { val: 0, locked: false },  { val: 8, locked: true },   { val: 15, locked: true },
        { val: 0, locked: false },  { val: 5, locked: true },   { val: 7, locked: true },   { val: 14, locked: true },  { val: 0, locked: false },
        { val: 4, locked: true },   { val: 0, locked: false },  { val: 13, locked: true },  { val: 0, locked: false },  { val: 22, locked: true },
        { val: 10, locked: true },  { val: 0, locked: false },  { val: 19, locked: true },  { val: 21, locked: true },  { val: 0, locked: false },
        { val: 0, locked: false },  { val: 18, locked: true },  { val: 25, locked: true },  { val: 0, locked: false },  { val: 9, locked: true },
      ],
      magicHint: '1행: 1 / 2행: 23 / 3행: 20 / 4행: 12 / 5행: 11, 2',
      hashes: {
        tablet: hashCode('0451'),
        attic: hashCode('9154'),
        tape: hashCode('0.5X|101.9'),
        dial: hashCode('22-11-36'),
        vault: hashCode('6185'),
        breaker: hashCode('1,0,1,1'),
        otp: hashCode('318604'),
        passcode: hashCode('ZERO-EXIT-0913'),
      }
    }
  ];

  const getSeed = (seedId) => SEEDS[seedId] || SEEDS[0];
  const verify = (seedId, key, rawInput) => getSeed(seedId).hashes[key] === hashCode(rawInput);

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

    /* 책장 추리 퍼즐용 양장본 5권 (정답 순서: idx 1 → 2 → 3 → 4 → 5)
       단서 규칙:
       - 1F 북쪽 코르크보드 UV 스캔으로 드러난 분류 규약:
         "보안 서가는 [발간 연도 오름차순]이 아닌, 각 권의 [인용 계층 깊이: I(기초이론) → II(커널구조) → III(전송규약) → IV(방어체계) → V(신호복조)] 순으로 배열할 것.
          단, 책등의 금박 띠 높이가 좌상단에서 우하단으로 계단형 하강(↘)을 이루어야 레일 센서가 작동한다." */
    booksInitial: [
      { idx: 3, roman: 'III', year: '2024', glyph: '🔑', title: '네트워크 프로토콜', sub: 'TCP/IP & PACKET', color: '#1e3a5f', bandTop: 46 },
      { idx: 1, roman: 'I',   year: '2021', glyph: '🗝️', title: '양자 암호학 개론',   sub: 'QUANTUM CIPHER',   color: '#4c1d3d', bandTop: 18 },
      { idx: 5, roman: 'V',   year: '2025', glyph: '📡', title: '광통신 신호처리',   sub: 'OPTIC SIGNALING',  color: '#1b4332', bandTop: 74 },
      { idx: 2, roman: 'II',  year: '2023', glyph: '⚙️', title: '커널 아키텍처',     sub: 'RING-0 KERNEL',    color: '#3b2f2f', bandTop: 32 },
      { idx: 4, roman: 'IV',  year: '2022', glyph: '🛡️', title: '제로-데이 방어론',  sub: 'THREAT MITIGATION',color: '#312e81', bandTop: 60 }
    ],

    financeHops: [
      {
        inAmount: '1차 중계 게이트웨이 선별',
        answerAcc: 'NODE-KR-01',
        digit: 4,
        options: [
          { acc: 'NODE-KR-01', amount: 'Region: KR-SEOUL | Ping: 18ms | Sig: SIG-0x9A' },
          { acc: 'NODE-PX-09', amount: 'Region: PROXY-ANON | Ping: 14ms | Sig: SIG-0x9A' },
          { acc: 'NODE-JP-04', amount: 'Region: JP-TOKYO | Ping: 92ms | Sig: SIG-0x4F' }
        ]
      },
      {
        inAmount: '2차 백본 라우터 선별',
        answerAcc: 'NODE-JP-07',
        digit: 8,
        options: [
          { acc: 'NODE-KR-03', amount: 'Region: KR-SEOUL | Ping: 24ms | Sig: SIG-0x00' },
          { acc: 'NODE-JP-07', amount: 'Region: JP-TOKYO | Ping: 31ms | Sig: SIG-0x4F' },
          { acc: 'NODE-PX-12', amount: 'Region: PROXY-ANON | Ping: 41ms | Sig: SIG-0x4F' }
        ]
      },
      {
        inAmount: '3차 보안 브릿지 선별',
        answerAcc: 'NODE-KR-08',
        digit: 2,
        options: [
          { acc: 'NODE-JP-11', amount: 'Region: JP-TOKYO | Ping: 68ms | Sig: SIG-0x9A' },
          { acc: 'NODE-KR-05', amount: 'Region: KR-SEOUL | Ping: 19ms | Sig: SIG-0x00' },
          { acc: 'NODE-KR-08', amount: 'Region: KR-SEOUL | Ping: 22ms | Sig: SIG-0x9A' }
        ]
      },
      {
        inAmount: '4차 코어 직통 터널 선별',
        answerAcc: 'NODE-JP-15',
        digit: 9,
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
        cluePrompt: '1F 개인금고실 [원형 보안 필름 릴] 에 기록된 외부 원격 접속 시각(KST)과 일치하는 체인을 선택하세요.',
        options: [
          { id: 'p2_ok',   label: '🛡️ [KST-05:29:44-CHAIN] — 한국 표준시(KST) 기준 코어 접속 타임스탬프 고정', safe: true },
          { id: 'p2_bad1', label: '⚠️ [UTC-3-DRIFT] — 오차가 보정되지 않은 단말기 로컬 시각(02:29:44) 동기화', safe: false },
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
          { id: 'f1_attic_hatch',     icon: '🔒', label: '천장 2F 다락방 해치', x: 43, y: 3, w: 15, h: 13 },
          { id: 'f1_exit_door',       icon: '🚪', label: '주 출입 보안문', x: 41, y: 19, w: 19, h: 63 },
          { id: 'f1_breaker',         icon: '⚡', label: '문 좌측 투명 차단기함', x: 35, y: 41, w: 6, h: 12 },
          { id: 'f1_south_blueprint', icon: '📄', label: '벽면 배선 설계도', x: 26, y: 34, w: 9, h: 20 },
          { id: 'f1_south_sofa',      icon: '🛋️', label: '좌측 가죽 소파', x: 0, y: 63, w: 15, h: 36 },
          { id: 'f1_south_shelf',     icon: '🪜', label: '우측 대형 책장 옆 틈새 보관함', x: 74, y: 42, w: 18, h: 24 },
          { id: 'f1_south_binder',    icon: '🗂️', label: '우측 책장 위 서버 백업 바인더', x: 74, y: 24, w: 18, h: 16 },
        ]
      },
      f1_north: {
        floor: 'f1',
        dir: '북쪽 (워크스테이션)',
        badge: '1F · 북쪽 워크스테이션',
        image: 'images/f1_north.jpg',
        fallback: 'fallback-f1-north',
        introLine: '트리플 모니터 워크스테이션과 RGB 수랭 본체, 붉은 실이 얽힌 코르크 보드가 놓여 있다.',
        hotspots: [
          { id: 'f1_board',     icon: '🗓️', label: '붉은 실 코르크 보드', x: 16, y: 7, w: 32, h: 44 },
          { id: 'f1_tablet',    icon: '🖥️', label: '트리플 모니터 PC', x: 50, y: 34, w: 34, h: 23 },
          { id: 'f1_charger',   icon: '🔌', label: '키보드 옆 휴대폰 충전 케이블', x: 61, y: 58, w: 18, h: 7 },
          { id: 'f1_rgb_pc',    icon: '🖲️', label: '우측 RGB 수랭 본체', x: 85, y: 40, w: 11, h: 22 },
          { id: 'f1_note_book', icon: '📖', label: '책상 위 광학 회로 노트', x: 49, y: 57, w: 12, h: 6 },
          { id: 'f1_drawer',    icon: '🗄️', label: '책상 상단 서랍', x: 49, y: 68, w: 15, h: 9 },
          { id: 'f1_desk_safe', icon: '🔒', label: '하단 파형 자물쇠 칸', x: 49, y: 78, w: 16, h: 16 },
          { id: 'f1_trash',     icon: '🗑️', label: '철망 쓰레기통', x: 36, y: 72, w: 10, h: 24 }
        ]
      },
      f1_east: {
        floor: 'f1',
        dir: '동쪽 (라운지)',
        badge: '1F · 동쪽 라운지',
        image: 'images/f1_east.jpg',
        fallback: 'fallback-f1-east',
        introLine: '원형 테이블과 개인 사물함이 있는 동쪽 공간이다. 영수증과 머그컵 등 소지품이 놓여 있다.',
        hotspots: [
          { id: 'f1_receipts',     icon: '🧾', label: '테이블 위 영수증 2장', x: 46, y: 67, w: 7, h: 7 },
          { id: 'f1_mug',          icon: '☕', label: 'GHT 머그컵', x: 52, y: 64, w: 4, h: 6 },
          { id: 'f1_glasses',      icon: '👓', label: '테이블 위 도수 안경', x: 52, y: 70, w: 5, h: 5 },
          { id: 'f1_floor_papers', icon: '🗞️', label: '바닥 구겨진 종이 뭉치', x: 78, y: 84, w: 8, h: 10 },
          { id: 'f1_worldmap',     icon: '✉️', label: '벽면 서류 & 감사 통지서', x: 79, y: 16, w: 20, h: 36 }
        ]
      },
      f1_west: {
        floor: 'f1',
        dir: '서쪽 (서재)',
        badge: '1F · 서쪽 서재',
        image: 'images/f1_west.jpg',
        fallback: 'fallback-f1-west',
        introLine: '벽면 영화 포스터와 거대한 슬라이딩 책장이 서쪽 벽을 가득 채우고 있다.',
        hotspots: [
          { id: 'f1_poster',    icon: '🎬', label: '우측 영화 포스터 액자', x: 82, y: 23, w: 11, h: 31 },
          { id: 'f1_bookshelf', icon: '📚', label: '서쪽 중앙 슬라이딩 책장', x: 35, y: 26, w: 26, h: 48 },
          { id: 'f1_crevice',   icon: '🪛', label: '책장 하단 틈새', x: 58, y: 85, w: 9, h: 9 }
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
        introLine: '슬라이딩 책장 너머 숨겨진 비밀 금고실이다. 재윤이 집에 대체 이런 공간이 왜 있는 거지…?',
        hotspots: [
          { id: 'vault_bio_safe',  icon: '🔐', label: '좌측 이중 디지털 금고', x: 12, y: 51, w: 22, h: 45 },
          { id: 'vault_locker',    icon: '💾', label: '중앙 보안 보관함', x: 46, y: 34, w: 26, h: 34 },
          { id: 'vault_film_reel', icon: '🎞️', label: '우측 원형 보안 필름 릴', x: 70, y: 36, w: 7, h: 27 },
          { id: 'vault_hatch',     icon: '🕳️', label: '우하단 바닥 B1 지하 해치', x: 76, y: 72, w: 23, h: 24 }
        ]
      },
      f2_south: {
        floor: 'f2',
        dir: '남쪽 (배전함)',
        badge: '2F 다락방 · 남쪽',
        image: 'images/f2_south.jpg',
        fallback: 'fallback-f2-south',
        introLine: '2층 다락방 남쪽이다. 1층으로 내려가는 사다리 해치와 작업대 보안 배전함이 있다.',
        hotspots: [
          { id: 'f2_down_hatch', icon: '🪜', label: '1F 하강 사다리 해치', x: 24, y: 66, w: 22, h: 24, portal: true },
          { id: 'f2_vent',       icon: '🌬️', label: '좌측 작업대 보안 배전함', x: 1, y: 51, w: 19, h: 45 }
        ]
      },
      f2_west: {
        floor: 'f2',
        dir: '서쪽 (통신·회로)',
        badge: '2F 다락방 · 서쪽',
        image: 'images/f2_west.jpg',
        fallback: 'fallback-f2-west',
        introLine: '라디오 수신기 2대와 선반, 그리고 화이트보드가 놓여 있다.',
        hotspots: [
          { id: 'f2_pcb_shelf',    icon: '🔌', label: '선반 위 고전압 점퍼 케이블', x: 10, y: 42, w: 18, h: 15 },
          { id: 'f2_circuit_safe', icon: '🎡', label: '좌측 선반 7×5 회로 파이프 금고', x: 10, y: 58, w: 18, h: 16 },
          { id: 'f2_cassette',   icon: '📻', label: '우측 라디오 수신기 2대', x: 70, y: 53, w: 19, h: 21 },
          { id: 'f2_chalkboard', icon: '🧮', label: '우측 벽면 화이트보드', x: 91, y: 19, w: 9, h: 46 },
          { id: 'f2_mattress',   icon: '🛏️', label: '매트리스 베개 밑', x: 14, y: 76, w: 44, h: 20 }
        ]
      },
      f2_north: {
        floor: 'f2',
        dir: '북쪽 (수식 보드)',
        badge: '2F 다락방 · 북쪽',
        image: 'images/f2_north.jpg',
        fallback: 'fallback-f2-north',
        introLine: '다락방 북쪽 벽면에 복잡한 수식이 빼곡히 적힌 대형 화이트보드와 아카이브 박스가 있다.',
        hotspots: [
          { id: 'f2_antenna',  icon: '📐', label: '대형 수식 화이트보드', x: 16, y: 29, w: 67, h: 49 },
          { id: 'f2_archives', icon: '📦', label: '우측 종이 아카이브 박스', x: 85, y: 58, w: 15, h: 32 }
        ]
      },
      f2_east: {
        floor: 'f2',
        dir: '동쪽 (공구함)',
        badge: '2F 다락방 · 동쪽',
        image: 'images/f2_east.jpg',
        fallback: 'fallback-f2-east',
        introLine: '벽면 설계도 메모와 잠긴 로터리 다이얼 철제 공구함, 공구 테이블이 보인다.',
        hotspots: [
          { id: 'f2_corkboard',     icon: '📌', label: '벽면 B1 설계도 메모', x: 30, y: 34, w: 41, h: 29 },
          { id: 'f2_spanner_table', icon: '🔧', label: '우측 낮은 공구 테이블', x: 59, y: 72, w: 36, h: 12 },
          { id: 'f2_cabinet',       icon: '🧰', label: '우측 바닥 잠긴 철제 공구함', x: 80, y: 83, w: 16, h: 16 }
        ]
      },
      b1_back: {
        floor: 'b1',
        dir: '후면 제어실',
        badge: 'B1 · 후면 물리 제어실',
        image: 'images/b1_back.jpg',
        fallback: 'fallback-b1-back',
        introLine: '지하 비밀 서버실 후면 제어실이다. 좌측 빨간 유압 밸브, 우측 3상 배전함, 맨 오른쪽 수동 레버가 보인다.',
        hotspots: [
          { id: 'b1_up_ladder', icon: '🪜', label: '천장 1F 상승 해치', x: 28, y: 0, w: 13, h: 9 },
          { id: 'b1_valve',     icon: '🌡️', label: '좌측 냉각수 유압 밸브 (4탱크)', x: 4, y: 19, w: 14, h: 22 },
          { id: 'b1_wiring',    icon: '⚡', label: '우측 3상 고전압 배선 패널', x: 67, y: 20, w: 23, h: 55 },
          { id: 'b1_lever',     icon: '🕹️', label: '최우측 수동 오버라이드 레버', x: 91, y: 21, w: 9, h: 31 }
        ]
      },
      b1_front: {
        floor: 'b1',
        dir: '정면 메인 콘솔',
        badge: 'B1 · 정면 메인 서버 콘솔',
        image: 'images/b1_front.jpg',
        fallback: 'fallback-b1-front',
        introLine: '홀로그램 파형이 일렁이는 메인 서버 콘솔이 정면에 서 있다. 일반 오피스텔 지하에 이런 시설이 있을 리가 없는데…',
        hotspots: [
          { id: 'b1_terminal', icon: '💿', label: '중앙 홀로그램 메인 콘솔', x: 37, y: 40, w: 26, h: 49 },
          { id: 'b1_cables',   icon: '🪢', label: '좌우 서버 랙 & 바닥 광케이블', x: 6, y: 25, w: 27, h: 63 }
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
        introLine: 'GATE-4-Tech 심층 코어 격리실이다. 중앙 홀로그램 패널에서 5×5 주파수 매트릭스가 인증을 요구하고 있다.',
        hotspots: [
          { id: 'core_rack_left',  icon: '🖥️', label: '좌측 보조 백업 서버 랙', x: 2, y: 12, w: 32, h: 76 },
          { id: 'core_holo_panel', icon: '🧬', label: '중앙 5×5 코어 홀로그램 콘솔', x: 39, y: 16, w: 25, h: 68 },
          { id: 'core_rack_right', icon: '📡', label: '우측 광통신 중계 서버 랙', x: 66, y: 12, w: 32, h: 76 }
        ]
      }
    }
  };
})();