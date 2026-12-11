/* 1번 방 스토리 영상 — 프로토콜: 제로-데이 */

const fullImg = (name, fallback, filter = 'none') => {
  const paths = [
    `../rooms/room1/game/images/${name}.png`,
    `../rooms/room1/game/images/${name}.jpg`,
    `rooms/room1/game/images/${name}.png`,
    `rooms/room1/game/images/${name}.jpg`,
    `game/images/${name}.png`,
    `game/images/${name}.jpg`,
    `../rooms/room1/game/images/${fallback}.png`,
    `../rooms/room1/game/images/${fallback}.jpg`,
    `game/images/${fallback}.jpg`,
  ];
  const onErr = `const p=${JSON.stringify(paths)};let i=(+this.dataset.i||0)+1;if(i<p.length){this.dataset.i=i;this.src=p[i];}`;
  return D(0, 0, -260, 1280, 720, 'overflow:hidden;background:#090d16', {
    html: `<img src="${paths[0]}" data-i="0" onerror='${onErr}' style="width:100%;height:100%;object-fit:cover;display:block;filter:${filter}">`
  });
};

const bigSub = (speaker, htmlText, accent = '#38bdf8') =>
  D(0, 222, -240, 1040, 175, 'pointer-events:none', {
    html: `
      <div style="width:100%;height:100%;background:rgba(2,6,23,0.92);border:1.5px solid rgba(148,163,184,0.45);border-left:6px solid ${accent};border-radius:12px;box-shadow:0 14px 36px rgba(0,0,0,0.9);padding:18px 26px;box-sizing:border-box;text-align:left;display:flex;flex-direction:column;justify-content:center">
        ${speaker ? `<div style="font-family:monospace;font-size:18px;font-weight:800;color:${accent};letter-spacing:0.04em;margin-bottom:7px">${speaker}</div>` : ''}
        <div style="font-size:21.5px;font-weight:500;line-height:1.5;color:#f8fafc;word-break:keep-all">${htmlText}</div>
      </div>
    `
  });

const centerCard = (html) =>
  D(0, -65, -240, 880, 300, 'pointer-events:none', {
    html: `
      <div style="width:100%;height:100%;background:rgba(2,6,23,0.9);border:1.5px solid rgba(56,189,248,0.55);border-radius:12px;box-shadow:0 18px 44px rgba(0,0,0,0.9);padding:28px 34px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center">
        ${html}
      </div>
    `
  });

defineRoom(1, { story: {
  /* ==================== 1. 입장 인트로 ==================== */
  intro: [
    {
      dur: 6000, amb: 'room',
      layers: [
        fullImg('cut_intro_request', 'f1_north'),
        bigSub(
          '김재윤 (친구)',
          '“오늘 저녁에 새로 꾸민 내 개인 보안 작업실에서 보자. 조금 늦을 수도 있으니까, 먼저 도착하면 비밀번호 누르고 들어가서 기다리고 있어!”',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
    {
      dur: 6200, in: 'cut',
      layers: [
        fullImg('cut_intro_alarm', 'f1_north'),
        bigSub(
          '나 (방문자)',
          '(약속 시간이 한참 지났는데도 재윤이가 오지 않는다. 설상가상으로 내 휴대폰 배터리마저 완전히 나가 꺼져버렸다…)<br><span style="color:#fbbf24;font-size:20px">“재윤이 녀석, 왜 이렇게 안 오지… 일단 충전기부터 찾아야겠어.”</span>',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[1800, C.sfx('whisper')]],
      subs: [],
    },
    {
      dur: 5800, in: 'cut',
      layers: [
        fullImg('cut_intro_trapped', 'f1_south'),
        bigSub(
          'AI ZERO · 보안 시스템',
          '거주자 김재윤 부재중 비상 프로토콜 [ZERO-DAY] 자동 발동. 주 출입 보안문과 외부 통신망을 즉시 락다운합니다.<br><span style="color:#cbd5e1;font-size:19.5px">(철컥— 육중한 강철 빗장이 내려앉으며 현관 보안문이 굳게 잠겨버렸다!)</span>',
          '#f87171'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[200, C.sfx('boom')], [600, C.shake()], [800, C.tint('rgba(220,38,38,0.28)', 2600)]],
      subs: [],
    },
    {
      dur: 5400, in: 'cut',
      layers: [
        fullImg('cut_intro_trapped', 'f1_south', 'brightness(0.82) contrast(1.08)'),
        bigSub(
          '나 (방문자)',
          '뭐, 뭐야?! 재윤이가 집에서 기다리라고 해서 왔을 뿐인데 갑자기 왜 문이 잠기는 거지?!<br><span style="color:#cbd5e1;font-size:19.5px">(도어락도, 외부 전화도 전부 먹통이 되었다. 완전히 이 작업실 안에 갇혀버렸어…!)</span>',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[400, C.sfx('whisper')]],
      subs: [],
    },
    {
      dur: 6400, in: 'fade', out: 'hold', amb: 'room',
      layers: [
        fullImg('f1_south', 'cut_intro_trapped', 'brightness(0.9)'),
        bigSub(
          '나 (방문자)',
          '우선 책상 쪽에서 휴대폰 충전기부터 찾아야 해. 그리고 이 작업실 보안 시스템을 풀어야 밖으로 나갈 수 있어.<br>재윤이에게 대체 무슨 일이 생긴 건지 단서들을 모으면서 탈출할 방법을 찾아보자!',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 2-A. 엔딩 A (화이트 해커 & 무죄 입증) ==================== */
  clear_defend: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('f1_south', 'b1_front'),
        bigSub(
          '나 (방문자)',
          '(삐빅— 최종 오버라이드 코드 승인 완료.<br>전 구역 락다운이 해제되며 굳게 닫혀 있던 주 출입 보안문이 열렸다!)',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[500, C.sfx('unlock')]],
      subs: [],
    },
    {
      dur: 6400,
      layers: [
        fullImg('cut_clear_dawn', 'f1_south', 'brightness(0.6)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#38bdf8;font-size:16px;letter-spacing:.1em">[ENDING A · WHITE HACKER CLEARED]</div>
            <div style="font-size:25px;font-weight:800;color:#4ade80;margin:8px 0">비밀 수사 협조자 김재윤의 무죄 입증</div>
            <div style="font-size:15px;color:#94a3b8;margin-bottom:10px">KEY EVIDENCE VERIFIED · 4 / 4 EXHIBITS</div>
            <div style="font-size:18.5px">“끝까지 친구를 믿고 제시한 알리바이와 역침입 백업 필름을 통해<br>김재윤이 해킹 조직을 역추적하던 화이트 해커였음이 밝혀졌다.”</div>
          </div>
        `),
        bigSub(
          '사이버수사대 형사',
          '“본청 특수수사팀과 대조가 끝났습니다. 김재윤 씨는 비공식 공조원이 맞았습니다. 결정적 물증을 지켜주셔서 감사합니다.”',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
    {
      dur: 5600, out: 'white', fx: 'sparkle',
      layers: [
        fullImg('cut_clear_dawn', 'f1_south', 'brightness(1.06)'),
        bigSub(
          '나 (방문자)',
          '(차가운 새벽 공기가 밀려 들어왔다. 친구의 누명을 벗기고 진실을 지켜낸 채, 나는 무사히 작업실을 빠져나왔다.)',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 2-B. 엔딩 B (가면 뒤의 진범 검거) ==================== */
  clear_accuse: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('f1_south', 'b1_front'),
        bigSub(
          '나 (방문자)',
          '(삐빅— 최종 오버라이드 코드 승인 완료.<br>전 구역 락다운이 해제되며 굳게 닫혀 있던 주 출입 보안문이 열렸다!)',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[500, C.sfx('unlock')]],
      subs: [],
    },
    {
      dur: 6400,
      layers: [
        fullImg('cut_clear_dawn', 'f1_south', 'brightness(0.6)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#fbbf24;font-size:16px;letter-spacing:.1em">[ENDING B · CULPRIT APPREHENDED]</div>
            <div style="font-size:25px;font-weight:800;color:#fbbf24;margin:8px 0">기간망 해킹 주범 김재윤 검거 완료</div>
            <div style="font-size:15px;color:#94a3b8;margin-bottom:10px">KEY EVIDENCE VERIFIED · 4 / 4 EXHIBITS</div>
            <div style="font-size:18.5px">“작업실 지하 비밀 서버실과 서명된 코어 접근 지시서를 제출하여<br>치밀하게 범행을 설계한 진범을 검거하고 참고인으로 석방되었다.”</div>
          </div>
        `),
        bigSub(
          '사이버수사대 형사',
          '“제보해 주신 물증 덕분에 주범 김재윤의 체포 영장이 즉시 발부됐습니다. 수사에 협조해 주셔서 감사합니다.”',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
    {
      dur: 5600, out: 'white',
      layers: [
        fullImg('cut_clear_dawn', 'f1_south', 'brightness(0.95)'),
        bigSub(
          '나 (방문자)',
          '(가장 믿었던 친구가 사건의 배후였다는 씁쓸한 진실을 뒤로한 채, 나는 무사히 작업실을 빠져나왔다.)',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 2-C. 엔딩 C (회색지대의 진실) ==================== */
  clear_neutral: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('f1_south', 'b1_front'),
        bigSub(
          '나 (방문자)',
          '(삐빅— 최종 오버라이드 코드 승인 완료.<br>전 구역 락다운이 해제되며 주 출입 보안문이 열렸다!)',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[500, C.sfx('unlock')]],
      subs: [],
    },
    {
      dur: 6400, out: 'white',
      layers: [
        fullImg('cut_clear_dawn', 'f1_south', 'brightness(0.75)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#38bdf8;font-size:16px;letter-spacing:.1em">[ENDING C · CLASSIFIED CASE]</div>
            <div style="font-size:25px;font-weight:800;color:#38bdf8;margin:8px 0">회색지대의 진실 · 기밀 수사 전환</div>
            <div style="font-size:18.5px">“4대 핵심 물증을 모두 입증해 무혐의로 석방되었으나,<br>엇갈린 진술 속에 김재윤의 진짜 정체는 기밀 파일로 봉인되었다.”</div>
          </div>
        `),
        bigSub(
          '사이버수사대 형사',
          '“제출하신 물증은 모두 진본으로 확인됐습니다. 본 사건은 국가 안보 기밀 수사로 전환됩니다. 협조 감사합니다.”',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 3. 배드 엔딩 ==================== */
  fail: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('cut_intro_trapped', 'f1_south', 'brightness(0.65) saturate(1.3)'),
        bigSub(
          'AI ZERO · 비상 격리 프로토콜',
          '보안 임계치 초과 및 락다운 해제 실패. 전 구역 물리 차단막을 영구 봉쇄하고 외부 수사기관에 공범 신병을 인계합니다.<br><span style="color:#fca5a5;font-size:19.5px">(끼이익— 강철 격벽이 완전히 내려앉으며 모든 탈출 경로가 차단되었다…)</span>',
          '#ef4444'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[200, C.sfx('boom')], [500, C.shake()], [600, C.tint('rgba(220,38,38,0.35)', 3000)]],
      subs: [],
    },
    {
      dur: 5600, out: 'hold',
      layers: [
        fullImg('f1_south', 'cut_intro_trapped', 'brightness(0.45) grayscale(0.4)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#ef4444;font-size:16px;letter-spacing:.1em">[BAD ENDING · PROTOCOL LOCKDOWN]</div>
            <div style="font-size:25px;font-weight:800;color:#fca5a5;margin:8px 0">탈출 실패 및 사건 연루 구속</div>
            <div style="font-size:18.5px;color:#cbd5e1">“제한 시간 내에 작업실 보안 시스템을 해제하지 못했거나,<br>일관된 물증을 입증하지 못해 사건의 공범으로 체포되었다.”</div>
          </div>
        `),
        bigSub(
          '나 (방문자)',
          '(차가운 수갑이 손목에 채워졌다. 재윤이 남긴 진실은 어둠 속으로 영원히 묻혀버렸다…)',
          '#ef4444'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  clear: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('f1_south', 'b1_front'),
        bigSub(
          '나 (방문자)',
          '(삐빅— 최종 오버라이드 코드 승인 완료.<br>전 구역 락다운이 해제되며 굳게 닫혀 있던 주 출입 보안문이 열렸다!)',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[500, C.sfx('unlock')]],
      subs: [],
    },
    {
      dur: 5600, out: 'white', fx: 'sparkle',
      layers: [
        fullImg('cut_clear_dawn', 'f1_south', 'brightness(1.06)'),
        bigSub(
          'AI ZERO · 프로토콜 종료',
          '비상 격리 프로토콜 [ZERO-DAY]를 공식 종료합니다. 진실을 밝혀낸 당신은 무사히 작업실을 빠져나왔다.',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],
}});