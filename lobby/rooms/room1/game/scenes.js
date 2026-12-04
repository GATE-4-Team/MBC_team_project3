/* 프로토콜 제로-데이 — 11개 공간 뷰 + 업그레이드 퍼즐 데이터 */
window.ROOM1_SCENES = {
  floors: {
    f1: { label: '1F 메인 오피스텔', order: ['f1_north', 'f1_east', 'f1_south', 'f1_west'] },
    f2: { label: '2F 다락방', order: ['f2_north', 'f2_east', 'f2_south', 'f2_west'] },
    b1: { label: 'B1 지하 비밀 서버실', order: ['b1_front', 'b1_back'] },
  },

  scenes: {
    /* ==================== 1. 1층 메인 오피스텔 (4면 + UV 반전) ==================== */
    f1_north: {
      floor: 'f1', dir: '북쪽',
      badge: '1F 북쪽 · 메인 워크스페이스',
      image: 'images/f1_north.jpg',
      uvImage: 'images/f1_north_uv.jpg',
      fallback: 'fallback-f1-north',
      introLine: '김재윤의 작업 책상이다. 태블릿 PC, 벽면 화이트보드 & 시계, 쓰레기통, 서랍, 하단 1차 금고가 보인다.',
      hotspots: [
        { id: 'f1_trash',     icon: '🗑️', label: '쓰레기통',               x: 4,  y: 67, w: 13, h: 21 },
        { id: 'f1_desk_safe', icon: '🔒', label: '하단 1차 디지털 금고',   x: 19, y: 60, w: 15, h: 24 },
        { id: 'f1_board',     icon: '🗓️', label: '화이트보드 & 시계',      x: 24, y: 11, w: 36, h: 26 },
        { id: 'f1_tablet',    icon: '💻', label: '태블릿 PC (다크웹 OS)',  x: 37, y: 42, w: 18, h: 19 },
        { id: 'f1_drawer',    icon: '🗄️', label: '책상 서랍',              x: 57, y: 58, w: 18, h: 18 },
      ],
    },

    f1_west: {
      floor: 'f1',
      dir: '서쪽',
      badge: '1F 서쪽 · 대형 원목 책장 & 영화 포스터',
      image: 'images/f1_west.jpg',
      fallback: 'fallback-f1-west',
      introLine: '한쪽 벽면을 가득 채운 원목 책장과 액자 포스터가 걸려 있다. 책장 뒤쪽에 숨겨진 공간이 있는 듯하다.',
      hotspots: [
        { id: 'f1_poster', icon: '🎬', label: '벽면 영화 포스터 액자', x: 10, y: 18, w: 18, h: 32 },
        { id: 'f1_crevice', icon: '🪛', label: '책장 틈새 반짝이는 금속', x: 64, y: 68, w: 14, h: 16 },
        { id: 'f1_bookshelf', icon: '📚', label: '대형 원목 책장 (무게 센서)', x: 34, y: 20, w: 30, h: 58 },
      ],
    },
    
    f1_east: {
      floor: 'f1',
      dir: '동쪽',
      badge: '1F 동쪽 · 티테이블 & 세계 지도',
      image: 'images/f1_east.jpg',
      fallback: 'fallback-f1-east',
      introLine: '작은 티테이블 위에 구겨진 영수증 2장과 커피 머그컵이 놓여 있고, 벽면 모니터에 세계 표준시 지도가 떠 있다.',
      hotspots: [
        { id: 'f1_receipts', icon: '🧾', label: '구겨진 영수증 2장', x: 24, y: 58, w: 20, h: 18 },
        { id: 'f1_mug', icon: '☕', label: '얼룩진 커피 머그컵', x: 50, y: 56, w: 16, h: 18 },
        { id: 'f1_worldmap', icon: '🗺️', label: '벽면 세계 지도 모니터', x: 32, y: 16, w: 36, h: 30 },
      ],
    },

    f1_south: {
      floor: 'f1', dir: '남쪽',
      badge: '1F 남쪽 · 주 출입 보안문 & 다락방 통로',
      image: 'images/f1_south.jpg',
      uvImage: 'images/f1_south_uv.jpg',
      fallback: 'fallback-f1-south',
      introLine: '주 출입 보안문과 디지털 키패드, 우측 벽면 차단기 박스가 보인다.',
      hotspots: [
        { id: 'f1_exit_door', icon: '🚪', label: '보안문 & 디지털 키패드', x: 33, y: 24, w: 28, h: 54 },
        { id: 'f1_breaker',   icon: '⚡', label: '우측 벽면 차단기 박스',  x: 66, y: 34, w: 19, h: 38 },
      ],
    },

    /* ==================== 2. 1층 비밀 개인금고실 (1뷰) ==================== */
    f1_vault: {
      floor: 'f1', dir: '금고실',
      badge: '1F 비밀 개인금고실 (정면)',
      image: 'images/f1_vault.jpg',
      uvImage: 'images/f1_vault_uv.jpg',
      fallback: 'fallback-f1-vault',
      isSingleView: true,
      backScene: 'f1_east',
      backLabel: '↩ 1F 동쪽 서재로 나가기',
      introLine: '책장 뒤로 숨겨져 있던 비밀 개인금고실이다! 좌측 보관함, 중앙 생체/다이얼 금고, 바닥 원형 지하 해치가 보인다.',
      hotspots: [
        { id: 'vault_locker',   icon: '🗄️', label: '콜드월렛 보관함',          x: 8,  y: 26, w: 24, h: 46 },
        { id: 'vault_bio_safe', icon: '🔐', label: '중앙 생체/다이얼 금고',     x: 37, y: 22, w: 26, h: 44 },
        { id: 'vault_hatch',    icon: '🕳️', label: '바닥 지하 해치 & 리더기', x: 36, y: 70, w: 28, h: 20 },
      ],
    },

    /* ==================== 3. 2층 다락방 (4면) ==================== */
    f2_north: {
      floor: 'f2', dir: '북쪽',
      badge: '2F 다락방 북쪽 · 구형 작업실',
      image: 'images/f2_north.jpg',
      uvImage: 'images/f2_north_uv.jpg',
      fallback: 'fallback-f2-north',
      introLine: '박공지붕 창문 너머로 안테나가 보이고, 책상 위에는 구형 데스크톱 PC와 카세트 녹음기가 놓여 있다.',
      hotspots: [
        { id: 'f2_antenna',  icon: '📡', label: '박공지붕 창문 & 안테나', x: 30, y: 12, w: 36, h: 28 },
        { id: 'f2_old_pc',   icon: '🖥️', label: '구형 데스크톱 PC',       x: 20, y: 46, w: 26, h: 30 },
        { id: 'f2_cassette', icon: '📼', label: '카세트 녹음기',          x: 54, y: 54, w: 20, h: 22 },
      ],
    },

    f2_east: {
      floor: 'f2', dir: '동쪽',
      badge: '2F 다락방 동쪽 · 기밀 아카이브',
      image: 'images/f2_east.jpg',
      uvImage: 'images/f2_east_uv.jpg',
      fallback: 'fallback-f2-east',
      introLine: '프로젝트 아카이브 박스 4개와 반쯤 열린 철제 서류 캐비닛, 벽면에 B1 설계도가 꽂힌 코르크 보드가 있다.',
      hotspots: [
        { id: 'f2_archives',  icon: '📦', label: '프로젝트 아카이브 박스 4개', x: 8,  y: 52, w: 32, h: 32 },
        { id: 'f2_corkboard', icon: '📌', label: '설계도 코르크 보드',         x: 22, y: 14, w: 34, h: 28 },
        { id: 'f2_cabinet',   icon: '🗂️', label: '반쯤 열린 철제 서류 캐비닛', x: 62, y: 28, w: 26, h: 52 },
      ],
    },

    f2_west: {
      floor: 'f2', dir: '서쪽',
      badge: '2F 다락방 서쪽 · 암호 연구실',
      image: 'images/f2_west.jpg',
      uvImage: 'images/f2_west_uv.jpg',
      fallback: 'fallback-f2-west',
      introLine: '좌측 전자 회로 기판 선반, 벽면 분필 암호 공식 칠판, 바닥에는 구형 3단 다이얼 금고가 놓여 있다.',
      hotspots: [
        { id: 'f2_pcb_shelf',  icon: '🔌', label: '전자 회로 기판 선반',    x: 8,  y: 28, w: 22, h: 46 },
        { id: 'f2_chalkboard', icon: '🧮', label: '분필 암호 공식 칠판',    x: 34, y: 15, w: 38, h: 32 },
        { id: 'f2_dial_safe',  icon: '🎡', label: '바닥 구형 다이얼 금고',  x: 42, y: 58, w: 22, h: 26 },
      ],
    },

    f2_south: {
      floor: 'f2', dir: '남쪽',
      badge: '2F 다락방 남쪽 · 환풍구 & 사다리',
      image: 'images/f2_south.jpg',
      uvImage: 'images/f2_south_uv.jpg',
      fallback: 'fallback-f2-south',
      introLine: '벽면 상단에 나사로 고정된 환풍구 그릴이 반짝이고, 바닥에는 1층 남쪽으로 내려가는 사다리 해치가 있다.',
      hotspots: [
        { id: 'f2_vent',       icon: '🌬️', label: '상단 환풍구 그릴',       x: 36, y: 14, w: 28, h: 24 },
        { id: 'f2_down_hatch', icon: '🪜', label: '1층 남쪽 연결 사다리',   x: 34, y: 64, w: 32, h: 22 },
      ],
    },

    /* ==================== 4. B1 지하 비밀 서버실 (2면) ==================== */
    b1_back: {
      floor: 'b1', dir: '후면(제어실)',
      badge: 'B1 지하 비밀 서버실 · 후면 제어실',
      image: 'images/b1_back.jpg',
      uvImage: 'images/b1_back_uv.jpg',
      fallback: 'fallback-b1-back',
      introLine: '서버실 후면 제어실이다. 좌측 유압 밸브 3개, 우측 3상 고전압 배선 패널, 최우측 수동 오버라이드 레버가 있다.',
      hotspots: [
        { id: 'b1_valve',   icon: '🌡️', label: '냉각수 유압 밸브 (7L/5L/3L)', x: 10, y: 24, w: 24, h: 48 },
        { id: 'b1_wiring',  icon: '⚡', label: '3상 고전압 배선 패널',        x: 40, y: 22, w: 28, h: 52 },
        { id: 'b1_lever',   icon: '🕹️', label: '수동 오버라이드 레버',        x: 74, y: 30, w: 18, h: 44 },
      ],
    },

    b1_front: {
      floor: 'b1', dir: '정면(메인코어)',
      badge: 'B1 지하 비밀 서버실 · 정면 메인 코어',
      image: 'images/b1_front.jpg',
      uvImage: 'images/b1_front_uv.jpg',
      fallback: 'fallback-b1-front',
      introLine: '거대한 중앙 메인 서버 랙과 홀로그램 터미널이 푸른빛을 내뿜고 있다. 바닥에는 굵은 데이터 케이블 다발이 뻗어 있다.',
      hotspots: [
        { id: 'b1_terminal', icon: '🖥️', label: '메인 서버 랙 & 홀로그램 터미널', x: 32, y: 18, w: 36, h: 46 },
        { id: 'b1_cables',   icon: '🧶', label: '바닥 데이터 케이블 다발',        x: 30, y: 68, w: 40, h: 20 },
      ],
    },
  },

  /* ==================== 퍼즐 정답 상수 ==================== */
  answers: {
    tabletTimeCode: '0529',                  // 02:14 + 3h(UTC-3) + 15m(시계오차) = 05:29
    deskSafeCode: '7315',                    // 05:29 패킷 HEX 헤더 0x1C93 -> 10진수 7315
    bookshelfKeyword: 'GHOST',               // 포스터 좌표 + 암호 수첩 = GHOST
    vaultSecondPin: '4829',                  // 금융 추적기 10% 수수료율 4단계 계좌 끝자리
    tapeSpeed: '1.5x',
    tapeFreq: '104.7',
    cabinetCode: 'NEBULA-9',                 // 테이프 역재생 해독 암호
    atticDialNums: ['27', '45', '15'],       // 2A+B=27, B*C-A=45, A*C-B=15 (A=7, B=13, C=4)
    atticDialDirs: ['L', 'R', 'L'],
    ventScrewOrder: ['BL', 'TR', 'TL', 'BR'],// 좌하 -> 우상 -> 좌상 -> 우하
    breakerPattern: [true, false, true, true],
    finalPasscode: 'PHANTOM-0419',
  },

  memoPieces: [
    { id: 0, tag: '조각 A (좌상)', text: '콜드월렛 자금 추적 규칙:' },
    { id: 1, tag: '조각 B (우상)', text: '페이퍼컴퍼니 송금 시 매 단계' },
    { id: 2, tag: '조각 C (좌하)', text: '정확히 수수료율 [ 10% ] 차감 후' },
    { id: 3, tag: '조각 D (우하)', text: '90% 잔액만 다음 계좌로 이체됨' },
  ],

  /* 퍼즐 2: 오프라인 암호 수첩 5x5 격자 (G=1행4열, H=2행1열, O=3행5열, S=4행2열, T=5행3열) */
  cipherGrid: [
    ['A', 'C', 'E', 'G', 'I'],
    ['H', 'K', 'M', 'O', 'Q'],
    ['B', 'D', 'F', 'L', 'O'],
    ['P', 'S', 'T', 'U', 'V'],
    ['R', 'W', 'T', 'Y', 'Z'],
  ],

  /* 퍼즐 2: 책장 5권 (두께/알파벳 순 정렬: G(12) -> H(18) -> O(24) -> S(31) -> T(38)) */
  booksInitial: [
    { letter: 'S', title: 'S · 소켓 하이재킹', mm: 31 },
    { letter: 'G', title: 'G · 게이트웨이 보안', mm: 12 },
    { letter: 'T', title: 'T · 타임스탬프 조작', mm: 38 },
    { letter: 'H', title: 'H · 해시 함수 충돌', mm: 18 },
    { letter: 'O', title: 'O · 오버플로우 입문', mm: 24 },
  ],

  /* 퍼즐 3: 금융 추적기 4단계 트랜잭션 미로 (10% 수수료율 일치 = 끝자리 4, 8, 2, 9 -> PIN 4829) */
  financeHops: [
    {
      step: 1, inAmount: '10,000,000원', targetOut: 9000000,
      options: [
        { acc: '412-8801-13', amount: '8,500,000원 (수수료 15%)' },
        { acc: '509-2214-04', amount: '9,000,000원 (수수료 10%)' },
        { acc: '618-4490-77', amount: '9,200,000원 (수수료 8%)' },
      ],
      answerAcc: '509-2214-04', digit: '4',
    },
    {
      step: 2, inAmount: '9,000,000원', targetOut: 8100000,
      options: [
        { acc: '331-7712-08', amount: '8,100,000원 (수수료 10%)' },
        { acc: '892-1105-21', amount: '8,000,000원 (수수료 11.1%)' },
        { acc: '740-6632-55', amount: '7,650,000원 (수수료 15%)' },
      ],
      answerAcc: '331-7712-08', digit: '8',
    },
    {
      step: 3, inAmount: '8,100,000원', targetOut: 7290000,
      options: [
        { acc: '190-5541-66', amount: '7,452,000원 (수수료 8%)' },
        { acc: '204-9930-15', amount: '7,100,000원 (수수료 12.3%)' },
        { acc: '667-3180-02', amount: '7,290,000원 (수수료 10%)' },
      ],
      answerAcc: '667-3180-02', digit: '2',
    },
    {
      step: 4, inAmount: '7,290,000원', targetOut: 6561000,
      options: [
        { acc: '911-0042-09', amount: '6,561,000원 (수수료 10%)' },
        { acc: '845-3219-03', amount: '6,500,000원 (수수료 10.8%)' },
        { acc: '512-4091-01', amount: '6,196,500원 (수수료 15%)' },
      ],
      answerAcc: '911-0042-09', digit: '9',
    },
  ],
};
