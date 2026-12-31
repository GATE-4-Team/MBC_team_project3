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
  bios_dongle: {
    id: 'bios_dongle',
    name: 'RGB 본체 하드웨어 보안 키',
    icon: '🔑',
    image: 'images/items/bios_dongle.png',
    category: 'tool',
    desc: '광학 레이저 인터록 해제 후 추출된 특수 하드웨어 보안 키'
  },
  glasses: {
    id: 'glasses',
    name: '도수 안경',
    icon: '👓',
    image: 'images/items/glasses.png',
    category: 'tool',
    desc: '도수가 들어간 얇은 테 안경. 멀거나 아주 작게 적힌 글씨를 선명하게 읽을 수 있다.'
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

  /* === 🧩 멀티-피스 퍼즐 조각 아이템 === */
  memo_part_1: {
    id: 'memo_part_1',
    name: '파쇄 메모 조각 #1',
    icon: '📄',
    image: 'images/items/shredded_memo1.png',
    category: 'tool',
    desc: '철망 쓰레기통에서 찾은 파쇄 메모 조각 (규칙 #1 앞부분).'
  },
  memo_part_2: {
    id: 'memo_part_2',
    name: '파쇄 메모 조각 #2',
    icon: '📄',
    image: 'images/items/shredded_memo2.png',
    category: 'tool',
    desc: '1F 동쪽 테이블 아래에서 찾은 파쇄 메모 조각.'
  },
  memo_part_3: {
    id: 'memo_part_3',
    name: '파쇄 메모 조각 #3',
    icon: '📄',
    image: 'images/items/shredded_memo3.png',
    category: 'tool',
    desc: '1F 서쪽 책장 상단에서 찾은 파쇄 메모 조각.'
  },
  memo_part_4: {
    id: 'memo_part_4',
    name: '파쇄 메모 조각 #4',
    icon: '📄',
    image: 'images/items/shredded_memo4.png',
    category: 'tool',
    desc: '철망 쓰레기통 바닥에 남아 있던 마지막 파쇄 메모 조각.'
  },
  antenna_coil: {
    id: 'antenna_coil',
    name: '고주파 안테나 코일',
    icon: '➰',
    image: 'images/items/antenna_coil.png',
    category: 'tool',
    desc: '2F 다락방 남쪽 작업 책상에서 발견한 구리 안테나 코일. 서쪽 라디오 수신기에 장착해야 한다.'
  },
  vacuum_tube: {
    id: 'vacuum_tube',
    name: '예비 진공관',
    icon: '💡',
    image: 'images/items/vacuum_tube.png',
    category: 'tool',
    desc: '2F 다락방 동쪽 공구 페그보드에 걸려 있던 소형 진공관. 서쪽 라디오 수신기의 출력 복구에 쓰인다.'
  },
  core_chip_red: {
    id: 'core_chip_red',
    name: '코어 연산 칩 [RED]',
    icon: '🟥',
    image: 'images/items/core_chip_red.png',
    category: 'tool',
    desc: '1F 금고실 선반 틈새에서 회수한 5×5 매트릭스 연산 모듈.'
  },
  core_chip_green: {
    id: 'core_chip_green',
    name: '코어 연산 칩 [GREEN]',
    icon: '🟩',
    image: 'images/items/core_chip_green.png',
    category: 'tool',
    desc: '2F 다락방 북쪽 아카이브 박스 뒤에서 회수한 5×5 매트릭스 연산 모듈.'
  },
  core_chip_blue: {
    id: 'core_chip_blue',
    name: '코어 연산 칩 [BLUE]',
    icon: '🟦',
    image: 'images/items/core_chip_blue.png',
    category: 'tool',
    desc: 'B1 정면 우측 서버 랙에서 회수한 5×5 매트릭스 연산 모듈.'
  },
  book_part_alpha: {
    id: 'book_part_alpha',
    name: '양장본: 커널 아키텍처',
    icon: '📘',
    image: 'images/items/book_1.png',
    category: 'tool',
    desc: '1F 서쪽 슬라이딩 책장에서 빠져 있던 2번째 양장본 서적.'
  },
  book_part_2: {
    id: 'book_part_2',
    name: '양장본: 네트워크 프로토콜',
    icon: '📗',
    image: 'images/items/book_2.png',
    category: 'tool',
    desc: '1F 서쪽 슬라이딩 책장에서 빠져 있던 3번째 양장본 서적.'
  },
  book_part_3: {
    id: 'book_part_3',
    name: '양장본: 제로-데이 방어론',
    icon: '📕',
    image: 'images/items/book_3.png',
    category: 'tool',
    desc: '1F 서쪽 슬라이딩 책장에서 빠져 있던 4번째 양장본 서적.'
  },
  book_part_beta: {
    id: 'book_part_beta',
    name: '양장본: 광통신 신호처리',
    icon: '📙',
    image: 'images/items/book_5.png',
    category: 'tool',
    desc: '1F 서쪽 슬라이딩 책장에서 빠져 있던 5번째 양장본 서적.'
  },
  fuse_chip_a: {
    id: 'fuse_chip_a',
    name: '회로 브릿지 칩 [A]',
    icon: '🟩',
    image: 'images/items/fuse_chip_a.png',
    category: 'tool',
    desc: '2F 다락방 7×5 회로 잠금함의 끊어진 회로를 이어주는 브릿지 칩 A.'
  },
  fuse_chip_b: {
    id: 'fuse_chip_b',
    name: '회로 브릿지 칩 [B]',
    icon: '🟨',
    image: 'images/items/fuse_chip_b.png',
    category: 'tool',
    desc: '2F 다락방 7×5 회로 잠금함의 끊어진 회로를 이어주는 브릿지 칩 B.'
  },

  /* === 📁 집 안 곳곳에서 발견한 의문의 핵심 단서 5종 === */
  crumpled_alibi: {
    id: 'crumpled_alibi',
    name: '구겨진 택시 호출 내역서',
    icon: '🗞️',
    image: 'images/items/crumpled_alibi.png',
    category: 'evidence',
    desc: '[의문의 단서 ①] 잉크가 번져 훼손된 택시 호출 내역서. 1F 워크스테이션 PC [단서 복원기]에서 명암 및 타임스탬프를 복원해야 한다.'
  },
  patch_sheet: {
    id: 'patch_sheet',
    name: '물리적 패치 로그 시트',
    icon: '📋',
    image: 'images/items/patch_sheet.png',
    category: 'evidence',
    desc: '[의문의 단서 ②] 발견: B1 후면/정면 설비 점검 · 복원: B1 정면 메인 콘솔 [파장 간섭 베일 복원]. 파장 간섭 베일로 가려진 하드웨어 패치 로그다.'
  },
  film_reel: {
    id: 'film_reel',
    name: '원형 보안 필름 릴',
    icon: '🎞️',
    image: 'images/items/film_reel.png',
    category: 'evidence',
    desc: '[의문의 단서 ③] 발견: 1F 개인금고실 선반 · 복원: 2F 다락방 서쪽 [라디오 복조기]. 자기 노이즈가 낀 아날로그 백업 필름 릴이다.'
  },
  zero_discard_order: {
    id: 'zero_discard_order',
    name: '비인가 코어 접근 지시서',
    icon: '📄',
    image: 'images/items/zero_discard_order.png',
    category: 'evidence',
    desc: '[의문의 단서 ④] 2중 암호 블록으로 봉인된 기밀 지시서. B1 심층 코어 좌측 [보조 백업 서버 랙]에서 2중 해시 복호화를 완료해야 열람된다.'
  },
  kernel_patch_note: {
  id: 'kernel_patch_note',
  name: '커널 패치 노트 (v1.0)',
  icon: '📜',
  image: 'images/items/kernel_patch_notes.png',
  category: 'evidence',
  desc: '[의문의 단서 ⑤] 구버전 패치 규정 메모. 1F 북쪽 워크스테이션 PC [단서 복원기]에서 SHA-256 버전·해시 대조를 완료해야 한다.'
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