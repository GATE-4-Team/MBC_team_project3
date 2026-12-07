/* 프로토콜 제로-데이 : 도구/증거품 아이템 및 조합 레시피 정의 */
window.ROOM1_ITEMS = {
  /* === 조합 재료 & 도구 === */
  battery: {
    id: 'battery',
    name: '알카라인 건전지',
    icon: '🔋',
    image: 'images/items/battery.png',
    category: 'tool',
    combinable: true,
    desc: '책상 상단 서랍에서 회수한 새 건전지. 방전된 전자 기기에 전원을 공급할 수 있다.'
  },
  uv_dead: {
    id: 'uv_dead',
    name: '방전된 UV 손전등',
    icon: '🔦',
    image: 'images/items/uv_dead.png',
    category: 'tool',
    combinable: true,
    desc: '책상 하단 파형 자물쇠 칸에서 꺼낸 특수 자외선 손전등. 배터리가 방전되어 켜지지 않는다.'
  },
  uv_light: {
    id: 'uv_light',
    name: 'UV 자외선 손전등',
    icon: '🟣',
    image: 'images/items/uv_light.png',
    category: 'tool',
    combinable: false,
    desc: '건전지를 장착해 작동하는 특수 UV 손전등. 클릭해 켜면 숨겨진 형광 잉크 메모를 비출 수 있다.'
  },
  encrypted_usb: {
    id: 'encrypted_usb',
    name: '암호화 USB 드라이브',
    icon: '💾',
    image: 'images/items/encrypted_usb.png',
    category: 'tool',
    combinable: true,
    desc: '1F 개인금고실에서 확보한 암호화 저장장치. 전용 하드웨어 복호화 동글과 결합해야 코어 인증 키가 활성화된다.'
  },
  decrypt_dongle: {
    id: 'decrypt_dongle',
    name: '복호화 동글',
    icon: '🗝️',
    image: 'images/items/decrypt_dongle.png',
    category: 'tool',
    combinable: true,
    desc: '디지털 이중 금고에서 회수한 하드웨어 복호화 모듈. 암호화 USB 드라이브와 결합할 수 있다.'
  },
  core_usb: {
    id: 'core_usb',
    name: '해독된 코어 USB',
    icon: '💿',
    image: 'images/items/core_usb.png',
    category: 'tool',
    combinable: false,
    desc: '복호화 동글과 결합해 잠금이 해제된 B1 심층 코어 접근용 마스터 USB.'
  },

  /* === 조사 및 퍼즐 해결용 도구/단서 === */
  shredded_memo: {
    id: 'shredded_memo',
    name: '복원된 파쇄 메모',
    icon: '🧩',
    image: 'images/items/shredded_memo.png',
    category: 'tool',
    desc: '쓰레기통 조각을 맞춰 복원한 메모. "응답 지연(Ping)이 50ms 미만인 고속 중계 노드만 통과시킬 것."'
  },
  research_note: {
    id: 'research_note',
    name: '광학 회로 노트',
    icon: '📖',
    image: 'images/items/research_note.png',
    category: 'tool',
    desc: 'RGB 본체 7×5 광학 인터록 규칙이 적힌 연구 노트. 거울을 회전시켜 코어 6개를 모두 관통시켜야 한다.'
  },
  bios_dongle: {
    id: 'bios_dongle',
    name: 'RGB 본체 하드웨어 보안 키',
    icon: '🔑',
    image: 'images/items/bios_dongle.png',
    category: 'tool',
    desc: '광학 레이저 인터록을 해제해 얻은 하드웨어 키. 1F 서쪽 슬라이딩 책장 레일 잠금을 해제할 수 있다.'
  },
  receipts: {
    id: 'receipts',
    name: '구겨진 영수증 2장',
    icon: '🧾',
    image: 'images/items/receipts.png',
    category: 'tool',
    desc: '단말기 기준 02:14(강남역 카페), 02:17(홍대입구 카페)로 찍힌 결제 영수증. 해외 타임존 오류로 시각이 밀려 있다.'
  },
  mug: {
    id: 'mug',
    name: 'GHT 머그컵',
    icon: '☕',
    image: 'images/items/mug.png',
    category: 'tool',
    desc: '바닥에 [단말기 타임존: UTC-3 (+3시간 보정)] 이라고 각인된 머그컵.'
  },
  glasses: {
    id: 'glasses',
    name: '도수 안경',
    icon: '👓',
    image: 'images/items/glasses.png',
    category: 'tool',
    desc: '원형 테이블 위에 놓여 있던 도수 안경. 멀거나 아주 작게 적힌 수식 글씨를 선명하게 읽을 수 있다.'
  },
  audit_notice: {
    id: 'audit_notice',
    name: '보안감사팀 출석 요구서',
    icon: '✉️',
    image: 'images/items/audit_notice.png',
    category: 'tool',
    desc: '사내 정보보안감사팀에서 발송한 통지서. 05:29 KST 코어 비인가 접근 건으로 김재윤에게 출석을 요구하고 있다.'
  },
  screwdriver: {
    id: 'screwdriver',
    name: '일자 드라이버',
    icon: '🪛',
    image: 'images/items/screwdriver.png',
    category: 'tool',
    desc: '1F 서쪽 책장 틈새에서 회수한 정밀 일자 드라이버. 2F 작업대 보안 배전함의 나사를 풀 수 있다.'
  },
  folding_ladder: {
    id: 'folding_ladder',
    name: '접이식 나무 사다리',
    icon: '🪜',
    image: 'images/items/folding_ladder.png',
    category: 'tool',
    desc: '1F 남쪽 책장 뒤에서 찾은 접이식 사다리. 천장의 2F 다락방 해치 아래에 설치할 수 있다.'
  },
  contract_copy: {
    id: 'contract_copy',
    name: '기밀 계약서 사본',
    icon: '📑',
    image: 'images/items/contract_copy.png',
    category: 'tool',
    desc: '정식 계약된 중계 리전은 KR-SEOUL 및 JP-TOKYO 뿐이며 PROXY-ANON 은 위조 패킷임을 명시한 계약서.'
  },
  freq_memo: {
    id: 'freq_memo',
    name: '수식 화이트보드 주파수 메모',
    icon: '📻',
    image: 'images/items/freq_memo.png',
    category: 'tool',
    desc: '도수 안경으로 판독한 무전 복조 수치 메모: [복조 배속: 1.5x / 수신 주파수: 104.7 MHz].'
  },
  cipher_table: {
    id: 'cipher_table',
    name: '중계 노드 무결성 검증표',
    icon: '📊',
    image: 'images/items/cipher_table.png',
    category: 'tool',
    desc: '유효 서명 접두사는 SIG-0x9A 또는 SIG-0x4F 뿐이며 SIG-0x00 은 만료된 더미 키임을 기록한 검증표.'
  },
  cassette_tape: {
    id: 'cassette_tape',
    name: '감청 무전 테이프',
    icon: '📼',
    image: 'images/items/cassette_tape.png',
    category: 'tool',
    desc: '복조된 감청 테이프. 2F 동쪽 공구함 다이얼 번호가 [14 - 28 - 09] 로 변경되었다는 음성이 담겨 있다.'
  },
  damaged_badge: {
    id: 'damaged_badge',
    name: '훼손된 출입증',
    icon: '🪪',
    image: 'images/items/damaged_badge.png',
    category: 'tool',
    desc: '모서리 4곳 마모 순서 [1:좌하(BL) → 2:우상(TR) → 3:좌상(TL) → 4:우하(BR)] 가 표시된 출입증.'
  },
  spanner: {
    id: 'spanner',
    name: '철제 스패너',
    icon: '🔧',
    image: 'images/items/spanner.png',
    category: 'tool',
    desc: '2F 동쪽 테이블 위에서 챙긴 묵직한 스패너. 1F 금고실 바닥 해치의 녹슨 육각 볼트를 풀 수 있다.'
  },
  jumper_cable: {
    id: 'jumper_cable',
    name: '점퍼 케이블',
    icon: '🔌',
    image: 'images/items/jumper_cable.png',
    category: 'tool',
    desc: '2F 선반에서 확보한 고전압 점퍼 케이블. B1 서버실 3상 논리 회로 패널에서 전력을 연결할 때 쓴다.'
  },
  override_key: {
    id: 'override_key',
    name: '금고 오버라이드 키',
    icon: '🔐',
    image: 'images/items/override_key.png',
    category: 'tool',
    desc: '2F 7×5 회로 파이프 금고에서 획득한 1차 물리 키. 1F 개인금고실 디지털 금고에 꽂아 사용한다.'
  },
  b1_keycard: {
    id: 'b1_keycard',
    name: 'B1 비밀 서버실 마스터 키카드',
    icon: '💳',
    image: 'images/items/b1_keycard.png',
    category: 'tool',
    desc: '2F 보안 배전함에서 회수한 B1 지하 서버실 전용 출입 키카드.'
  },
  raw_hash_log: {
    id: 'raw_hash_log',
    name: '원본 서버 해시 로그',
    icon: '🧬',
    image: 'images/items/raw_hash_log.png',
    category: 'tool',
    desc: 'B1 심층 코어 5×5 마방진을 안정화해 추출한 무결성 해시 로그. 1F 워크스테이션 PC에서 탈출 코드를 생성할 때 필요하다.'
  },

  /* === ⚖️ 경찰서 유도 심문 돌파용 4대 핵심 증거품 === */
  crumpled_alibi: {
    id: 'crumpled_alibi',
    name: '구겨진 택시 호출 내역서',
    icon: '🗞️',
    image: 'images/items/crumpled_alibi.png',
    category: 'evidence',
    desc: '[김재윤 무죄 증거 ①] 05:25 KST 기준 오피스텔에서 12km 떨어진 강변북로를 이동 중이던 GPS 택시 호출 영수증.'
  },
  patch_sheet: {
    id: 'patch_sheet',
    name: '물리적 패치 로그 시트',
    icon: '📋',
    image: 'images/items/patch_sheet.png',
    category: 'evidence',
    desc: '[김재윤 무죄 증거 ②] 사건 시각(05:29) B1 폐쇄망 콘솔 직접 입력 0건 기록 + 탈출 차단기 배열 [ON - OFF - ON - ON] 명세서.'
  },
  film_reel: {
    id: 'film_reel',
    name: '원형 보안 필름 릴',
    icon: '🎞️',
    image: 'images/items/film_reel.png',
    category: 'evidence',
    desc: '[PHANTOM 유죄 증거 ①] 05:29:44 KST에 외부 발신 노드 [PHANTOM-NODE-04] 가 원격 침입한 아날로그 백업 필름.'
  },
  zero_discard_order: {
    id: 'zero_discard_order',
    name: 'PHANTOM 관리자 루트 문서',
    icon: '📄',
    image: 'images/items/zero_discard_order.png',
    category: 'evidence',
    desc: '[PHANTOM 유죄 증거 ②] 해커 PHANTOM 이 단독으로 관리자 권한을 탈취하고 김재윤에게 누명을 씌우려 작성한 서명 지시서.'
  }
};

window.ROOM1_RECIPES = [
  {
    a: 'uv_dead',
    b: 'battery',
    result: 'uv_light',
    message: '방전된 UV 손전등에 알카라인 건전지를 끼웠다! [🟣 UV 자외선 손전등] 이 작동하기 시작한다!'
  },
  {
    a: 'encrypted_usb',
    b: 'decrypt_dongle',
    result: 'core_usb',
    message: '암호화 USB 드라이브에 복호화 동글을 결합했다! [💿 해독된 코어 USB] 가 활성화되었다!'
  }
];