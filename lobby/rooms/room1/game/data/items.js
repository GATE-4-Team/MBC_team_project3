/* 프로토콜 제로-데이 : 도구/단서 아이템 및 조합 레시피 정의 */
window.ROOM1_ITEMS = {
  /* === 조합 재료 & 도구 === */
  battery: {
    id: 'battery',
    name: '알카라인 건전지',
    icon: '🔋',
    image: 'images/items/battery.png',
    category: 'tool',
    combinable: true,
    desc: '미사용 상태의 새 알카라인 건전지'
  },
  uv_dead: {
    id: 'uv_dead',
    name: '방전된 UV 손전등',
    icon: '🔦',
    image: 'images/items/uv_dead.png',
    category: 'tool',
    combinable: true,
    desc: '특수 파장 자외선(UV) 소형 손전등. 배터리가 방전되어 전원이 들어오지 않는다.'
  },
  uv_light: {
    id: 'uv_light',
    name: 'UV 자외선 손전등',
    icon: '🟣',
    image: 'images/items/uv_light.png',
    category: 'tool',
    combinable: false,
    desc: '전원이 인가된 특수 파장 UV 손전등. 클릭해 켜면 육안에 보이지 않는 형광 흔적을 비출 수 있다.'
  },
  encrypted_usb: {
    id: 'encrypted_usb',
    name: '암호화 USB 드라이브',
    icon: '💾',
    image: 'images/items/encrypted_usb.png',
    category: 'tool',
    combinable: true,
    desc: '하드웨어 레벨로 암호화 잠금 처리된 보안 저장장치'
  },
  decrypt_dongle: {
    id: 'decrypt_dongle',
    name: '복호화 동글',
    icon: '🗝️',
    image: 'images/items/decrypt_dongle.png',
    category: 'tool',
    combinable: true,
    desc: '암호화 장치의 인증 키를 해독하는 소형 하드웨어 보안 동글'
  },
  core_usb: {
    id: 'core_usb',
    name: '해독된 코어 USB',
    icon: '💿',
    image: 'images/items/core_usb.png',
    category: 'tool',
    combinable: false,
    desc: '암호 잠금이 해제되어 코어 인증 데이터가 활성화된 마스터 USB'
  },

  /* === 조사 및 퍼즐 해결용 도구/단서 === */
  shredded_memo: {
    id: 'shredded_memo',
    name: '복원된 파쇄 메모',
    icon: '🧩',
    image: 'images/items/shredded_memo.png',
    category: 'tool',
    desc: '찢어진 종이 조각을 맞춰 복원한 메모. 고속 중계 노드의 응답 지연(Ping) 허용 기준이 적혀 있다.'
  },
  research_note: {
    id: 'research_note',
    name: '광학 회로 노트',
    icon: '📖',
    image: 'images/items/research_note.png',
    category: 'tool',
    desc: '7×5 광학 인터록 회로 규칙이 정리된 연구 노트. 거울을 회전시켜 코어 6개를 모두 관통시켜야 한다.'
  },
  bios_dongle: {
    id: 'bios_dongle',
    name: 'RGB 본체 하드웨어 보안 키',
    icon: '🔑',
    image: 'images/items/bios_dongle.png',
    category: 'tool',
    desc: '광학 레이저 인터록 해제 후 추출된 특수 하드웨어 보안 키'
  },
  receipts: {
    id: 'receipts',
    name: '구겨진 영수증 2장',
    icon: '🧾',
    image: 'images/items/receipts.png',
    category: 'tool',
    desc: 'GHT 연구소 보안 라운지, 홍대입구역 9번출구 편의점에서 결제된 영수증 2장. 해외 타임존 오류로 시각이 밀려 있다.'
  },
  mug: {
    id: 'mug',
    name: 'GHT 머그컵',
    icon: '☕',
    image: 'images/items/mug.png',
    category: 'tool',
    desc: '바닥에 단말기 기준 타임존(UTC-3) 보정 규격이 레이저 각인된 머그컵'
  },
  glasses: {
    id: 'glasses',
    name: '도수 안경',
    icon: '👓',
    image: 'images/items/glasses.png',
    category: 'tool',
    desc: '도수가 들어간 얇은 테 안경. 멀거나 아주 작게 적힌 글씨를 선명하게 읽을 수 있다.'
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
    desc: '끝부분이 얇고 정밀하게 가공된 일자 드라이버'
  },
  folding_ladder: {
    id: 'folding_ladder',
    name: '접이식 나무 사다리',
    icon: '🪜',
    image: 'images/items/folding_ladder.png',
    category: 'tool',
    desc: '접어서 보관할 수 있도록 경첩이 달린 튼튼한 나무 사다리'
  },
  contract_copy: {
    id: 'contract_copy',
    name: '기밀 계약서 사본',
    icon: '📑',
    image: 'images/items/contract_copy.png',
    category: 'tool',
    desc: '정식 계약이 체결된 허용 리전 대역과 차단해야 할 위조 우회 패킷 규정이 명시된 계약서'
  },
  freq_memo: {
    id: 'freq_memo',
    name: '수식 화이트보드 주파수 메모',
    icon: '📻',
    image: 'images/items/freq_memo.png',
    category: 'tool',
    desc: '변조 무전 복조 배속 및 수신 주파수 대역이 기록된 메모'
  },
  cipher_table: {
    id: 'cipher_table',
    name: '중계 노드 무결성 검증표',
    icon: '📊',
    image: 'images/items/cipher_table.png',
    category: 'tool',
    desc: '정상 노드 인증에 사용되는 유효 서명 접두사와 만료된 더미 키 구분 기준이 적힌 검증표'
  },
  cassette_tape: {
    id: 'cassette_tape',
    name: '감청 무전 테이프',
    icon: '📼',
    image: 'images/items/cassette_tape.png',
    category: 'tool',
    desc: '잡음이 제거된 감청 무전 테이프. 변경된 3단 로터리 다이얼 번호 음성이 녹음되어 있다.'
  },
  damaged_badge: {
    id: 'damaged_badge',
    name: '훼손된 출입증',
    icon: '🪪',
    image: 'images/items/damaged_badge.png',
    category: 'tool',
    desc: '모서리 4곳의 마모 흔적 순서가 선명하게 남아 있는 출입증'
  },
  spanner: {
    id: 'spanner',
    name: '철제 스패너',
    icon: '🔧',
    image: 'images/items/spanner.png',
    category: 'tool',
    desc: '육각 볼트를 풀거나 조일 때 쓰는 묵직한 철제 스패너'
  },
  jumper_cable: {
    id: 'jumper_cable',
    name: '점퍼 케이블',
    icon: '🔌',
    image: 'images/items/jumper_cable.png',
    category: 'tool',
    desc: '고전압 회로의 단자와 단자를 직접 이어주는 절연 점퍼 케이블'
  },
  override_key: {
    id: 'override_key',
    name: '금고 오버라이드 키',
    icon: '🔐',
    image: 'images/items/override_key.png',
    category: 'tool',
    desc: '특수 실린더 규격으로 가공된 1차 물리 오버라이드 키'
  },
  b1_keycard: {
    id: 'b1_keycard',
    name: 'B1 비밀 서버실 마스터 키카드',
    icon: '💳',
    image: 'images/items/b1_keycard.png',
    category: 'tool',
    desc: 'B1 지하 비밀 서버실 전용 자기 출입 키카드'
  },
  raw_hash_log: {
    id: 'raw_hash_log',
    name: '원본 서버 해시 로그',
    icon: '🧬',
    image: 'images/items/raw_hash_log.png',
    category: 'tool',
    desc: '심층 코어에서 추출한 원본 서버 무결성 해시 로그'
  },

  /* === 📁 집 안 곳곳에서 발견한 의문의 핵심 단서 4종 (복원 전/후 상태 연동) === */
  crumpled_alibi: {
    id: 'crumpled_alibi',
    name: '구겨진 택시 호출 내역서',
    icon: '🗞️',
    image: 'images/items/crumpled_alibi.png',
    category: 'evidence',
    desc: '[의문의 단서 ①] 잉크가 번져 훼손된 택시 호출 내역서. 1F 워크스테이션 PC [단서 복원 스캐너]에서 명암 및 타임스탬프를 복원해야 한다.'
  },
  patch_sheet: {
    id: 'patch_sheet',
    name: '물리적 패치 로그 시트',
    icon: '📋',
    image: 'images/items/patch_sheet.png',
    category: 'evidence',
    desc: '[의문의 단서 ②] 열화로 일부 비트가 손실된 하드웨어 패치 로그. B1 정면 메인 콘솔 [로그 패리티 복구]를 거쳐야 해독된다.'
  },
  film_reel: {
    id: 'film_reel',
    name: '원형 보안 필름 릴',
    icon: '🎞️',
    image: 'images/items/film_reel.png',
    category: 'evidence',
    desc: '[의문의 단서 ③] 자기 노이즈가 낀 아날로그 백업 필름 릴. 2F 다락방 [라디오 복조기]에서 프레임 동기화 복원을 완료해야 한다.'
  },
  zero_discard_order: {
    id: 'zero_discard_order',
    name: '비인가 코어 접근 지시서',
    icon: '📄',
    image: 'images/items/zero_discard_order.png',
    category: 'evidence',
    desc: '[의문의 단서 ④] 2중 암호 블록으로 봉인된 기밀 지시서. B1 심층 코어 좌측 [보조 백업 서버 랙]에서 암호 해시 복원을 완료해야 열람된다.'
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