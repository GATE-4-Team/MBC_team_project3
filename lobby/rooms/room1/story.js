/* 1번 방 스토리 영상 — 프로토콜: 제로-데이
   흐름: ① 해커 친구의 부탁 → ② 걱정하며 은신처 진입 → ③ 보안 시스템 발동·감금 → ④ 주인공 당황 → ⑤ 증거 확보 및 탈출 결심 */

const fullImg = (name, fallback, filter = 'none') => {
  const paths = [
    `../rooms/room1/game/images/${name}.png`,
    `../rooms/room1/game/images/${name}.jpg`,
    `rooms/room1/game/images/${name}.png`,
    `rooms/room1/game/images/${name}.jpg`,
    `../rooms/room1/game/images/${fallback}.jpg`,
    `../rooms/room1/game/images/${fallback}.png`,
    `rooms/room1/game/images/${fallback}.jpg`,
  ];
  const onErr = `const p=${JSON.stringify(paths)};let i=(+this.dataset.i||0)+1;if(i<p.length){this.dataset.i=i;this.src=p[i];}`;
  return D(0, 0, -260, 1280, 720, 'overflow:hidden;background:#090d16', {
    html: `<img src="${paths[0]}" data-i="0" onerror='${onErr}' style="width:100%;height:100%;object-fit:cover;display:block;filter:${filter}">`
  });
};

/* 배경 프레임(1280x720) 안쪽에 쏙 들어오는 고정형 일괄 자막 박스 */
/* 배경 프레임(1280x720) 안쪽에 여백을 두고 정확히 들어오는 고정형 자막 박스 */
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
  /* ==================== 1. 입장 인트로 (5컷 서사 흐름) ==================== */
  intro: [
    {
      dur: 6200, amb: 'room',
      layers: [
        fullImg('cut_intro_request', 'f1_north'),
        bigSub(
          '김재윤 (해커 친구)',
          '“미안해, 믿고 부탁할 사람이 너밖에 없어. 국가 기간망 해킹 누명을 썼는데… 아직 경찰은 내 비밀 작업실 위치는 몰라.<br>이 출입 키를 받아줘. 내 작업실 안에 내가 범인이 아니라는 결정적 증거가 있어. 꼭 좀 찾아줘!”',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
    {
      dur: 5800, in: 'cut',
      layers: [
        fullImg('cut_intro_alarm', 'f1_north'),
        bigSub(
          '나 (조력자)',
          '(무사해야 할 텐데… 걱정스러운 마음으로 재윤이가 건넨 출입 키를 대고 은신처 문을 열고 들어섰다.)<br><span style="color:#fca5a5;font-size:20px">삐빅— 경고. 미등록 생체 신호 감지. 주인 김재윤 외 외부인의 보안 구역 침입을 감지했습니다.</span>',
          '#f87171'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[1800, C.sfx('boom')], [2200, C.tint('rgba(239,68,68,0.22)', 2600)]],
      subs: [],
    },
    {
      dur: 5600, in: 'cut',
      layers: [
        fullImg('cut_intro_trapped', 'f1_south'),
        bigSub(
          'AI ZERO · 보안 시스템',
          '침입자 격리 프로토콜 [ZERO-DAY] 자동 발동. 전 층 주 출입 보안문과 외부 통신 회선을 즉시 봉쇄합니다.<br><span style="color:#cbd5e1;font-size:19.5px">(철컥— 육중한 강철 빗장과 붉은 레이저 격자가 내려앉으며 현관 보안문이 완전히 잠겨버렸다!)</span>',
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
          '나 (조력자)',
          '뭐, 뭐야?! 분명 재윤이한테 받은 정식 출입 키로 들어왔는데 왜 보안 시스템이 폭주해서 문이 잠긴 거지?!<br><span style="color:#cbd5e1;font-size:19.5px">(손에 쥔 출입 키도, 벽면 키패드도 먹통이 되었다. 완전히 이 집 안에 갇혀버렸어…!)</span>',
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
          '나 (조력자)',
          '진정하자… 당황해 봤자 해결되는 건 없어. 어차피 빠져나가려면 이 집의 보안 시스템을 해제해야 해.<br>경찰이 이곳까지 추적해 오기 전에 재윤이의 결백 증거를 모으면서 탈출할 방법을 찾아보자!',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 2. 클리어 엔딩 (4컷) ==================== */
  clear: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('b1_front', 'darkweb_os'),
        bigSub(
          '나 (조력자)',
          '(삐빅— 최종 오버라이드 코드 PHANTOM-0419 승인.<br>B1 서버실의 원본 해시 로그와 자금 세탁 내역이 수사국 메인 서버로 직송되었다.)',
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
        fullImg('darkweb_os', 'b1_front', 'brightness(0.55)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#38bdf8;font-size:16px;letter-spacing:.1em">[CYBER INVESTIGATION BUREAU · VERIFIED]</div>
            <div style="font-size:26px;font-weight:800;color:#4ade80;margin:8px 0">용의자 김재윤 혐의 없음 (INNOCENT)</div>
            <div style="font-size:15px;color:#94a3b8;margin-bottom:10px">ORIGINAL SHA-256 : 0x9F4A-ZERO (20:29 UTC)</div>
            <div style="font-size:19px">“김재윤 알리바이 조작 입증 및 수배 해제.<br>진범 <span style="color:#f87171;font-weight:700">PHANTOM (198.51.100.42)</span> 긴급 체포 영장 발부.”</div>
          </div>
        `),
        bigSub(
          'AI ZERO · 권한 복원',
          '논리 모순 검증 완료. 주인 김재윤의 무고함을 확인했으며,<br>외부 하이재커 PHANTOM의 제어권을 영구 파기합니다.',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
    {
      dur: 5400, out: 'white', amb: 'room',
      layers: [
        fullImg('cut_clear_dawn', 'f1_south'),
        bigSub(
          'AI ZERO · 봉쇄 해제',
          '전 구역 보안 봉쇄를 해제합니다. 주인의 친구분, 신속히 현장을 이탈하십시오.',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[600, C.sfx('creak')]],
      subs: [],
    },
    {
      dur: 5600, fx: 'sparkle',
      layers: [
        fullImg('cut_clear_dawn', 'f1_south', 'brightness(1.06)'),
        bigSub(
          '나 (조력자)',
          '(굳게 닫혀 있던 주 출입 보안문이 열리고 따스한 새벽 햇살이 밀려 들어왔다.<br>친구의 누명은 벗겨졌고, 경찰이 들이닥치기 전에 무사히 탈출할 수 있게 됐다.)',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 3. 실패 엔딩 (2컷) ==================== */
  fail: [
    {
      dur: 6000, amb: 'room',
      layers: [
        fullImg('cut_fail_lockdown', 'f1_south', 'brightness(0.85)'),
        bigSub(
          'PHANTOM',
          '“시간이 끝났다. 결국 경찰 추적팀까지 이 은신처의 좌표를 찾아냈고,<br>조작된 로그는 수사국 서버에 영구 박제되었어.”',
          '#f87171'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[300, C.shake()], [500, C.sfx('boom')], [600, C.tint('rgba(185,28,28,0.35)', 4800)]],
      subs: [],
    },
    {
      dur: 6000,
      layers: [
        fullImg('cut_intro_trapped', 'f1_south', 'brightness(0.55)'),
        centerCard(`
          <div style="font-family:monospace;text-align:center">
            <div style="color:#f87171;font-size:30px;font-weight:800;letter-spacing:.08em">PROTOCOL : ZERO-DAY</div>
            <div style="color:#fca5a5;font-size:19px;margin-top:12px">SYSTEM LOCKDOWN COMPLETE · SUSPECT CONTAINED</div>
          </div>
        `),
        bigSub(
          'AI ZERO',
          '…보안 프로토콜 영구 동결. 수사국 인계 대기…<br><span style="color:#cbd5e1;font-size:19.5px">(복도 너머로 들이닥치는 경찰의 발소리와 붉은 경고등만이 어둠을 채우고 있다.)</span>',
          '#f87171'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[1200, C.sfx('whisper')]],
      subs: [],
    },
  ],
} });