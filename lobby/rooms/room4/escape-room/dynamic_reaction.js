(() => {
  'use strict';

  const lastIdxMap = Object.create(null);
  const hitCountMap = Object.create(null);

  function pickFresh(key, list) {
    const prev = typeof lastIdxMap[key] === 'number' ? lastIdxMap[key] : -1;
    let next = Math.floor(Math.random() * list.length);
    if (list.length > 1 && next === prev) {
      next = (next + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    }
    lastIdxMap[key] = next;
    hitCountMap[key] = (hitCountMap[key] || 0) + 1;
    return { item: list[next], count: hitCountMap[key] };
  }

  function say(speaker, text) {
    const spk = document.getElementById('vn-speaker');
    const txt = document.getElementById('vn-text');
    if (spk) spk.textContent = speaker;
    if (txt) txt.textContent = text;
  }

  const ONESHOT_LINES = [
    [
      '🍬 1차 변이 · 혈당 999mg/dL',
      '두바이쿠키·과일찹쌀떡·피자설기·콜라·아이스크림을 들이붓자 바닥 핏자국이 12시간 고아낸 뽀얀 사골육수로 바뀌었습니다.'
    ],
    [
      '🍲 2차 변이 · 사골 깍두기 국물 침수',
      '최효선이 숟가락을 떨어뜨리며 정색합니다. "병실 바닥에 왜 파 송송 뜬 특대 설렁탕 냄새가 진동하죠?"'
    ],
    [
      '🧊 3차 변이 · 콜라 거품 역류 경보',
      '강세희가 코를 막고 뒷걸음질 칩니다. "탄산이랑 바닐라 아이스크림이 432Hz 스피커 안으로 넘쳐서 지지직거려요."'
    ],
    [
      '🔥 4차 변이 · 염라대왕 야식 압수',
      '저승 명부에서 붉은 도장이 날아옵니다. "염라대왕님 전언입니다. 피자설기 한 조각 안 남기면 지옥불 화력 두 배랍니다."'
    ]
  ];

  const EQUIP_REACTIONS = [
    '최효선: "또 무기 바꾸시네요? 손잡이에 사랑의 묘약 발라 둔 건 아시죠?"',
    '강세희: "오, 그 병기 꽤 묵직해 보이네요. 제 앞에서 헛스윙만 하지 마세요."',
    '서진우: "무기를 바꿔 쥘 때마다 731호 철문 자물쇠가 한 칸씩 헛돌고 있습니다."',
    '염라대왕 (원격 전언): "법정에 흉기 들고 오면 가중 처벌이다. 적당히 챙겨라."'
  ];

  const RELIC_REACTIONS = [
    '서진우: "방금 해독한 잉크 아래에 1945년 당시 지워진 줄이 하나 더 비칩니다."',
    '최효선: "남의 진료 기록을 그렇게 뒤지시면 차트에 이름을 굵게 적어 드려야죠."',
    '강세희: "어머, 그 페이지 찢어 버린 줄 알았는데 아직 남아 있었네요?"',
    '기록지 여백 메모: "같은 문서를 두 번 읽을 때마다 화자의 말투가 조금씩 달라진다."'
  ];

  const YAMA_GHOST_TAUNTS = [
    '귀신 최효선: "방금 하신 말, 아까 1라운드에서 들은 변명이랑 토씨 하나 안 틀리네요?"',
    '귀신 최효선: "염라님, 저 사람 레퍼토리 떨어졌어요. 이제 지옥불 온돌 온도 올리시죠!"',
    '귀신 최효선: "낮엔 간호사, 밤엔 저승 서기라 이런 뻔한 수작은 눈 감고도 다 외워요."',
    '귀신 최효선: "강세희 쌤, 슬슬 마무리 멘트 날려 주세요. 실적 정산 시간이에요."'
  ];

  const SEHEE_WHISPERS = [
    '변호인 강세희: "방금 표정 흔들리셨죠? 제 말대로 고개만 숙이시면 금방 끝나요."',
    '변호인 강세희: "최효선 쌤 말은 신경 쓰지 마세요. 대신 제가 내미는 각서에만 도장 찍으세요."',
    '변호인 강세희: "같은 변명을 또 꺼내시면 염라대왕님 심기가 더 불편해지세요, 후훗."',
    '변호인 강세희: "정말 저를 의심하시는 거예요? 섭섭해서 눈물이 또 날 것 같네요."'
  ];

  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('button');
    if (!btn) return;
    const label = (btn.textContent || '').trim();

    if (label === '원샷 벌칙 실행') {
      const { item, count } = pickFresh('oneshot', ONESHOT_LINES);
      setTimeout(() => {
        say(item[0] + ' (' + count + '회째)', item[1]);
      }, 20);
      return;
    }

    if (label === '장착하기' || label === '장착됨') {
      const card = btn.closest('.panel-card');
      const name = (card?.querySelector('h4')?.textContent || '병기').trim();
      const { item, count } = pickFresh('equip:' + name, EQUIP_REACTIONS);
      setTimeout(() => {
        say('병기 교체 (' + count + '회째)', '[' + name + '] 장착 — ' + item);
      }, 20);
      return;
    }

    if (label === '기록 해독' || label === '해독 완료') {
      const card = btn.closest('.panel-card');
      const name = (card?.querySelector('h4')?.textContent || '유품 기록').trim();
      const { item, count } = pickFresh('relic:' + name, RELIC_REACTIONS);
      setTimeout(() => {
        say(name + ' (재열람 ' + count + '회)', item);
      }, 20);
      return;
    }

    const yamaOv = document.getElementById('yama-ov');
    if (yamaOv && yamaOv.contains(btn)) {
      setTimeout(() => {
        const ps = yamaOv.querySelectorAll('p');
        if (ps[1]) {
          ps[1].textContent = pickFresh('yama_ghost', YAMA_GHOST_TAUNTS).item;
        }
        if (ps[2]) {
          ps[2].textContent = pickFresh('yama_sehee', SEHEE_WHISPERS).item;
        }
      }, 25);
    }
  }, false);
})();
