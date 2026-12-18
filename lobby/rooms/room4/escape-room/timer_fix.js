(() => {
  'use strict';

  const last = {};
  const cnt = {};
  const pick = (k, arr) => {
    let i = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && i === last[k]) i = (i + 1) % arr.length;
    last[k] = i;
    cnt[k] = (cnt[k] || 0) + 1;
    return { v: arr[i], n: cnt[k] };
  };

  const say = (sp, tx) => {
    const a = document.getElementById('vn-speaker');
    const b = document.getElementById('vn-text');
    if (a) a.textContent = sp;
    if (b) b.textContent = tx;
  };

  let guardSp = '';
  let guardTx = '';
  let guardUntil = 0;
  const lockedSay = (sp, tx) => {
    guardSp = sp;
    guardTx = tx;
    guardUntil = Date.now() + 1200;
    say(sp, tx);
  };
  setInterval(() => {
    if (Date.now() < guardUntil && guardTx) {
      const a = document.getElementById('vn-speaker');
      const b = document.getElementById('vn-text');
      if (b && b.textContent !== guardTx) {
        if (a) a.textContent = guardSp;
        b.textContent = guardTx;
      }
    }
  }, 40);

  if (!window.__sirenTimerV2) {
    window.__sirenTimerV2 = true;
    let sec = null;
    let maxSec = 510;
    let mode = 'reverse';
    let ticks = 0;
    let rev = 0;
    let done = false;

    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('#hud-timer');
      if (!b) return;
      mode = mode === 'reverse' ? 'ending' : 'reverse';
      done = false;
      say('[타이머 설정]', '00:00 도달 시 동작: ' + (mode === 'reverse' ? '역행 전환' : '바로 엔딩'));
    });

    setInterval(() => {
      if (done) return;
      const t = document.getElementById('hud-timer');
      if (!t) return;

      if (sec === null) {
        const m = (t.textContent || '').match(/(\d{2}):(\d{2})/);
        sec = m ? Number(m[1]) * 60 + Number(m[2]) : 510;
        if (sec <= 0) sec = 510;
        maxSec = sec;
      }

      ticks += 1;
      if (rev === 0 && ticks >= 120 && ticks % 150 === 0) rev = 18;

      if (rev > 0) {
        rev -= 1;
        sec = Math.min(maxSec, sec + 1);
        t.style.color = '#38bdf8';
      } else {
        sec = Math.max(0, sec - 1);
        t.style.color = '';
      }

      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      t.textContent = (rev > 0 ? '↺ ' : '⏳ ') + mm + ':' + ss;

      if (sec <= 0) {
        if (mode === 'ending') {
          done = true;
          t.textContent = '⏰ 00:00';
        } else if (rev === 0) {
          rev = 25;
        }
      }
    }, 1000);
  }

  const OS = [
    ['🍬 1차 변이', '두바이쿠키·찹쌀떡·피자설기·콜라·아이스크림이 섞여 바닥이 뽀얀 사골육수로 변했습니다.'],
    ['🍲 2차 변이', '최효선: "병실 바닥에 왜 파 송송 뜬 특대 설렁탕 냄새가 진동하죠?"'],
    ['🧊 3차 변이', '강세희: "탄산이랑 아이스크림이 432Hz 스피커 안으로 넘쳐 지지직거려요."'],
    ['🔥 4차 변이', '염라대왕 전언: "피자설기 한 조각 안 남기면 지옥불 화력 두 배다."']
  ];
  const EQ = [
    '최효선: "또 무기 바꾸시네요? 손잡이에 사랑의 묘약 발라 둔 건 아시죠?"',
    '강세희: "오, 꽤 묵직해 보이네요. 제 앞에서 헛스윙만 하지 마세요."',
    '서진우: "무기를 바꿔 쥘 때마다 731호 자물쇠가 한 칸씩 헛돌고 있습니다."'
  ];
  const RL = [
    '서진우: "방금 해독한 잉크 아래에 1945년 당시 지워진 줄이 하나 더 비칩니다."',
    '최효선: "남의 기록을 그렇게 뒤지시면 차트에 이름을 굵게 적어 드려야죠."',
    '강세희: "어머, 그 페이지 찢어 버린 줄 알았는데 아직 남아 있었네요?"'
  ];

  const YAMA_PLEA_RULES = [
    {
      words: ['동생', '엄마', '어머니', '독립', '군자금', '돈줄', '만주', '상해', '밀정', '가방', '장부', '삯바느질'],
      dTrust: 15,
      dRage: -4,
      yama: (w) => '염라대왕: "[' + w + '] 건은 1945년 독립군 군자금 장부에 찍혀 있구나. 애국 정상 참작으로 신뢰 +15%를 주마."',
      ghost: '귀신 최효선 (눈시울을 붉히며): "…제 동생이랑 강세희 쌤 어머니 돈줄까지 법정에서 꺼내시면 반칙이잖아요."',
      sehee: '변호인 강세희 (손수건으로 눈가를 누르며): "엄마가 삯바느질로 모은 자금 얘기까지 아시다니… 이번엔 제가 할 말이 없네요."'
    },
    {
      words: ['강세희', '페이크', '공범', '함정', '변호', '모의'],
      dTrust: 16,
      dRage: -5,
      yama: (w) => '염라대왕: "[' + w + '] 주장을 대조하니 변호인과 원고 귀신이 수당을 나눈 흔적이 나오는구나! (신뢰 +16%)"',
      ghost: '귀신 최효선: "어머, 강세희 쌤! 장부 파쇄 안 하셨어요?"',
      sehee: '변호인 강세희: "차분히 말씀하세요… 들킬수록 제 표정 관리가 힘들어지잖아요."'
    },
    {
      words: ['이중간첩', '겸직', '파견', '서기', '실적', '가계약', '1930'],
      dTrust: 14,
      dRage: -3,
      yama: (w) => '염라대왕: "[' + w + '] 건은 감사 대상이다. 최효선, 너 이승 당직표랑 저승 출근부 둘 다 내놔라! (신뢰 +14%)"',
      ghost: '귀신 최효선: "아, 그건 야근 수당 대체 휴무였는데요!"',
      sehee: '변호인 강세희: "굳이 저승 행정까지 건드리시면 판결만 길어지실 텐데요."'
    },
    {
      words: ['432', '테이프', '녹음', '증거', '영수증', '볼펜', '붉은', '묘약'],
      dTrust: 11,
      dRage: -2,
      yama: (w) => '염라대왕: "물증 [' + w + ']는 명부 기록과 일치하는군. 변론으로 받아 주겠다. (신뢰 +11%)"',
      ghost: '귀신 최효선: "염라님, 저 물증 조작된 거예요! 제 말 믿으셔야죠!"',
      sehee: '변호인 강세희: "좋은 변론 같지만… 과연 도장까지 받아낼 수 있을까요?"'
    },
    {
      words: ['억울', '무죄', '선처', '반성', '살려', '잘못', '죄송', '부탁'],
      dTrust: 4,
      dRage: 9,
      yama: (w) => '염라대왕: "[' + w + '] 같은 감정 호소만으론 부족하다. 구체적인 변론 단어를 대라! (신뢰 +4% · 열받음 +9%)"',
      ghost: '귀신 최효선: "후훗, 싹싹 비시는 모습 보기 좋네요. 한 번 더 해 보세요!"',
      sehee: '변호인 강세희: "맞아요, 그렇게 더 낮게 엎드리시면… 곧 나락행 도장이 찍혀요."'
    }
  ];

  function judgeYamaPlea(rawText) {
    const ov = document.getElementById('yama-ov');
    if (!ov) return;
    const text = (rawText || '').trim();
    if (!text) return;

    const ps = ov.querySelectorAll('p');
    const meter = Array.from(ov.querySelectorAll('div')).find((d) =>
      (d.textContent || '').includes('염라 신뢰도:')
    );

    let matchedRule = null;
    let matchedWord = '';
    for (const rule of YAMA_PLEA_RULES) {
      const hit = rule.words.find((w) => text.includes(w));
      if (hit) {
        matchedRule = rule;
        matchedWord = hit;
        break;
      }
    }

    let dTrust = -6;
    let dRage = 14;
    if (matchedRule) {
      dTrust = matchedRule.dTrust;
      dRage = matchedRule.dRage;
      if (ps[0]) ps[0].textContent = matchedRule.yama(matchedWord);
      if (ps[1]) ps[1].textContent = matchedRule.ghost;
      if (ps[2]) ps[2].textContent = matchedRule.sehee;
      say('⚖️ 변론 판정 [' + matchedWord + ']', ps[0] ? ps[0].textContent : text);
    } else {
      const miss = pick('yama_miss', [
        '염라대왕: "법정에서 딴소리하지 마라! [증거·녹음·영수증·이중간첩·공범·선처] 같은 변론 단어를 대거라!"',
        '염라대왕: "무슨 변명인지 요점이 없구나. 신뢰도만 깎이겠다! (신뢰 -6% · 열받음 +14%)"'
      ]).v;
      if (ps[0]) ps[0].textContent = miss;
      if (ps[1]) ps[1].textContent = '귀신 최효선: "염라님, 저 사람 변명거리 바닥났어요. 지옥불 준비할까요?"';
      if (ps[2]) ps[2].textContent = '변호인 강세희: "제가 시킨 대로만 말하시면 편했을 텐데 아쉽네요."';
      say('⚖️ 변론 기각', miss);
    }

    if (meter) {
      const tm = meter.textContent.match(/염라 신뢰도:\s*(\d+)%/);
      const rm = meter.textContent.match(/내 열받음\(고통\):\s*(\d+)%/);
      if (tm && rm) {
        const nextT = Math.max(0, Math.min(100, Number(tm[1]) + dTrust));
        const nextR = Math.max(0, Math.min(100, Number(rm[1]) + dRage));
        meter.textContent = meter.textContent
          .replace(/염라 신뢰도:\s*\d+%/, '염라 신뢰도: ' + nextT + '%')
          .replace(/내 열받음\(고통\):\s*\d+%/, '내 열받음(고통): ' + nextR + '%');
      }
    }

    const inp = ov.querySelector('input');
    const btn = Array.from(ov.querySelectorAll('button')).find(
      (b) => (b.textContent || '').trim() === '진술 제출'
    );
    if (inp) {
      inp.disabled = false;
      inp.value = '';
    }
    if (btn) btn.disabled = false;
  }

  function detectSpeaker(text) {
    if (text.includes('강세희') || text.includes('세희') || text.includes('수간호사')) return '강세희';
    if (text.includes('서진우') || text.includes('진우')) return '서진우';
    if (text.includes('최효선') || text.includes('효선')) return '최효선';
    return pick('auto_spk', ['최효선', '강세희', '서진우']).v;
  }

  function buildFreeReply(text) {
    const who = detectSpeaker(text);

    if (/동생|엄마|어머니|독립|군자금|돈줄|만주|상해|광복|태극|밀정|가방|장부|삯바느질/.test(text)) {
      return {
        sp: who + ' (눈시울이 붉어졌다가 헛기침하며)',
        tx: pick('free_melodrama_' + who, [
          '최효선: "…동생 이름 함부로 올리지 마세요. 강세희 쌤 어머니가 만주로 보내던 독립군 돈줄 장부, 제 붕대 속에 숨겨 뒀다구요. 근데 영수증 풀칠을 피자설기 치즈로 해놔서 지금 안 떼져요."',
          '강세희: "엄마가 삯바느질로 모은 군자금 가방을 731호 침대 밑에 묻어 두셨어요… 눈물 닦을 손수건 찾다가 두바이 쿠키 부스러기만 눈가에 묻었네요."',
          '서진우: "비장한 독립군 자금줄 얘기 맞는데, 왜 암호명이 [특대 사골 깍두기 국물]인지 저도 1945년부터 이해가 안 됩니다."',
          '최효선: "동생이 상해 부두에서 마지막으로 남긴 말이 뭔지 아세요? \'누나, 독립되면 얼음 콜라 꼭 원샷해\'였어요… 그래서 제가 탄산만 보면 울어요."',
          '강세희: "엄마가 광복 전날까지 바느질 바늘에 찔려가며 지켜낸 돈줄이에요. 그런데 염라대왕님이 영수증에 간이과세자 도장이 없다고 반려하셨대요."',
          '서진우: "태극기 아래 맹세한 독립군 밀정 서류 뒷장에 최효선 쌤이 사랑의 묘약 1+1 쿠폰을 스테이플러로 찍어 놨더군요. 눈물이 쏙 들어갔습니다."'
        ]).v
      };
    }

    if (/병맛|ㅋㅋ|ㅎㅎ|ㄷㄷ|개그|드립|킹받|레전드|어이없|뇌절|바보|멍청|방귀|트림|탈모|월급|퇴근|야근|치킨|라면|국밥|억까|알빠노|중꺾마|오운완|마라탕|탕후루|민초|현타|팩폭|갓생|존버|폼미쳤|스불재/.test(text)) {
      return {
        sp: who + ' (진지한 1945년 표정이 0.3초 무너지며)',
        tx: pick('free_b급_' + who, [
          '"' + text + '"라니… 432Hz 세뇌 장치가 방금 어이없어서 퓨즈 하나 나갔습니다. 수리비는 독립군 돈줄에서 빼야겠네요."',
          '강세희가 비장하게 눈물을 훔치다 뿜었습니다. "엄마가 목숨 걸고 지킨 군자금 암호가 설마 [' + text + ']는 아니겠죠?"',
          '최효선: "이 심각한 밀실에서 그런 드립을 치시면 제 동생 볼 면목이 없잖아요… 아, 웃음 참느라 사랑의 묘약 한 방울 흘렸네."',
          '서진우: "1945년 경성 한복판에서 [' + text + '] 같은 소리를 들으니 432Hz보다 현타가 더 세게 옵니다."',
          '최효선: "방금 발언, 염라대왕 법정 속기록에 궁서체로 박제해 드릴까요? 폼 미쳤다고 칭찬받으실지도 몰라요."',
          '강세희: "저기요, 탈출 존버 중이신 건 알겠는데 엄마 군자금 가방 앞에서 그런 밈 날리시면 분위기가 국밥처럼 말아지잖아요."'
        ]).v
      };
    }

    if (/사랑|예쁘|이쁘|좋아|멋있|귀엽|최고/.test(text)) {
      return {
        sp: who + ' (미묘하게 흔들리는 표정)',
        tx: pick('free_love_' + who, [
          '"' + text + '"라니… 독립군 군자금 장부 넘기던 시절 이후로 이렇게 가슴 철렁한 말은 처음이네요. 일단 차트에 별표 세 개 쳤어요."',
          '갑자기 그런 다정한 말을 던지시면 사랑의 묘약 농도를 다시 재봐야 하잖아요. 제 동생도 이런 말엔 약했는데….',
          '방금 그 한마디 때문에 비장하던 병실 공기가 갑자기 주말 드라마 엔딩처럼 변했습니다.'
        ]).v
      };
    }

    if (/거짓|의심|범인|정체|배신|수작|간첩|귀신|왜/.test(text)) {
      return {
        sp: who + ' (시선을 피하지 않으며)',
        tx: pick('free_suspect_' + who, [
          '"' + text + '" — 날카롭네요. 강세희 어머니의 군자금 루트가 새어 나간 밤에도 다들 그렇게 서로를 의심했죠.',
          '최효선 동생이 남긴 마지막 쪽지에도 똑같은 질문이 적혀 있었습니다. 뒷면엔 왠지 얼음 콜라 쿠폰이 붙어 있었지만요.',
          '의심하는 건 자유지만, 눈물 흘리며 군자금 얘기하는 사람이 제일 크게 한 건 챙길지도 모르죠.'
        ]).v
      };
    }

    if (/열받|짜증|화나|싫어|죽어|꺼져|때려|싸우/.test(text)) {
      return {
        sp: who + ' (낮게 웃음 지으며)',
        tx: pick('free_angry_' + who, [
          '"' + text + '" — 혈압 올리시면 432Hz가 더 잘 먹혀요. 그 울분은 아껴 뒀다가 독립군 돈줄 건드린 놈들한테 쓰시죠."',
'그렇게 감정을 태우시면 염라대왕 법정에 올라갔을 때 최효선이 옆에서 박수 치며 부추깁니다.',
'분노도 쓸 만한 연료죠. 다만 소리 지르다 목 쉬면 진술 제출할 때 손해예요.'
]).v
};
}
if (/탈출|문|열쇠|힌트|단서|어떻게|방법|나가/.test(text)) {
return {
sp: who + ' (낮은 목소리로 힌트를 흘리며)',
tx: pick('free_clue_' + who, [
'"' + text + '"에 대한 답은 화면 위 네 개 조사 핀과 강세희 어머니가 숨긴 군자금 장부 사이에 엇갈려 있습니다.',
'문 손잡이를 바로 당기기 전에 비상 간식이나 통합 아카이브 유품부터 훑어보시는 편이 낫습니다.',
'정면 돌파가 막히면 돌발 심문이나 염라대왕 심판방에서 [이중간첩]·[강세희 공범] 키워드로 판을 뒤집어 보세요.'
]).v
};
}
if (/배고|간식|쿠키|떡|콜라|사골|피자|아이스크림|먹/.test(text)) {
return {
sp: who + ' (어이없다는 듯 피식 웃으며)',
tx: pick('free_food_' + who, [
'최효선 동생이 만주에서 굶주리던 시절 생각하면 눈물 나는데… 여기서 "' + text + '" 찾으시니 비상 간식 버튼 하나 더 눌러 드리죠.',
'강세희 어머니가 군자금 보자기에 몰래 싸 주시던 주먹밥 대신 요즘은 피자설기가 나오네요. 세월 참 좋아졌어요.',
'입맛이 살아 있는 걸 보니 아직 432Hz에 완전히 잠식되진 않으셨군요.'
]).v
};
}
return {
sp: who + ' (눈물 한 방울 훔치며 메모)',
tx: pick('free_open_' + who, [
'"' + text + '" — 비장한 유언 같기도 하고 헛소리 같기도 하네요. 일단 최효선 동생과 강세희 어머니 군자금 장부 여백에 적어 두겠습니다.',
'그 한마디가 울리자 1945년 독립군 연락망 라디오가 지지직거리더니 엉뚱하게 트로트 전주가 흘러나왔습니다.',
'"' + text + '"라고 중얼거리시자 등 뒤 거울 속 그림자가 눈물을 닦다가 엄지를 척 들어 올렸습니다.'
]).v
};
}
function appendChatLog(text) {
const list =
document.getElementById('event-log') ||
document.getElementById('log-list') ||
document.querySelector('.log-list, .event-log, #action-dock ~ ul');
if (!list) return;
const li = document.createElement('li');
li.textContent = '🗣️ [자유 채팅] ' + text;
li.style.cssText = 'color:#fde68a;font-size:12.5px;padding:2px 0;';
list.prepend(li);
}
async function handleMainFreeChat(e) {
if (document.getElementById('yama-ov')) return;
const inp = document.getElementById('live-chat-input');
if (!inp) return;
const text = (inp.value || '').trim();
if (!text) return;
if (e) {
e.preventDefault();
e.stopPropagation();
e.stopImmediatePropagation();
}
inp.value = '';
appendChatLog(text);
if (typeof window.SIREN_AI_ENDPOINT === 'string' && window.SIREN_AI_ENDPOINT) {
try {
const res = await fetch(window.SIREN_AI_ENDPOINT, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ message: text })
});
const data = await res.json();
if (data && data.reply) {
lockedSay(data.speaker || detectSpeaker(text), data.reply);
return;
}
} catch {}
}
const r = buildFreeReply(text);
lockedSay(r.sp, r.tx);
}
document.addEventListener('click', (e) => {
const btn = e.target.closest && e.target.closest('button');
if (!btn) return;
const t = (btn.textContent || '').trim();
if (t === '원샷 벌칙 실행') {
const r = pick('os', OS);
setTimeout(() => say(r.v[0] + ' (' + r.n + '회)', r.v[1]), 20);
} else if (t === '장착하기' || t === '장착됨') {
const r = pick('eq', EQ);
setTimeout(() => say('병기 교체 (' + r.n + '회)', r.v), 20);
} else if (t === '기록 해독' || t === '해독 완료') {
const r = pick('rl', RL);
setTimeout(() => say('기록 재열람 (' + r.n + '회)', r.v), 20);
} else if (t === '진술 제출') {
const ov = document.getElementById('yama-ov');
const inp = ov && ov.querySelector('input');
if (inp && inp.value.trim()) {
const val = inp.value;
e.preventDefault();
e.stopPropagation();
e.stopImmediatePropagation();
judgeYamaPlea(val);
}
} else if (btn.id === 'live-chat-send') {
handleMainFreeChat(e);
}
}, true);
document.addEventListener('keydown', (e) => {
if (e.key !== 'Enter') return;
const ov = document.getElementById('yama-ov');
const yamaInp = ov && ov.querySelector('input');
if (yamaInp && document.activeElement === yamaInp && yamaInp.value.trim()) {
const val = yamaInp.value;
e.preventDefault();
e.stopPropagation();
e.stopImmediatePropagation();
judgeYamaPlea(val);
return;
}
const mainInp = document.getElementById('live-chat-input');
if (mainInp && document.activeElement === mainInp && mainInp.value.trim()) {
handleMainFreeChat(e);
}
}, true);
window.__pickArenaEnemy = window.__pickArenaEnemy || 'random';
window.__mountEnemyPicker = () => {
  const enterBtn = Array.from(document.querySelectorAll('button')).find((b) =>
    (b.innerText || b.textContent || '').replace(/\s+/g, '').includes('결투장입장')
  );
  if (!enterBtn) return;

  const box = enterBtn.closest('.panel-card, form') || enterBtn.parentElement;
  if (!box || box.querySelector('[data-enemy-picker]')) return;

  document.querySelectorAll('h1, h2, h3, h4, div, span').forEach((el) => {
    const raw = el.textContent || '';
    if (el.children.length <= 1 && raw.includes('1 vs 2') && raw.length < 45) {
      el.textContent = raw.replace('1 vs 2', '1 vs 1');
    }
  });

  const wrap = document.createElement('div');
  wrap.dataset.enemyPicker = '1';
  wrap.style.cssText =
    'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0;' +
    'padding:8px;border-radius:8px;border:1px solid #f472b6;background:rgba(80,7,36,0.45);';

  const lb = document.createElement('span');
  lb.textContent = '1vs1 상대:';
  lb.style.cssText = 'font-size:12px;font-weight:700;color:#fbcfe8;';
  wrap.appendChild(lb);

  const opts = [
    ['random', '🎲 랜덤'],
    ['nurse', '최효선'],
    ['sehee', '강세희'],
    ['jinwoo', '서진우']
  ];
  const sync = () => {
    wrap.querySelectorAll('button').forEach((b) => {
      const on = b.dataset.eid === window.__pickArenaEnemy;
      b.style.outline = on ? '2px solid #fde047' : 'none';
      b.style.opacity = on ? '1' : '0.7';
    });
  };

  opts.forEach(([id, tx]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-hud';
    b.dataset.eid = id;
    b.textContent = tx;
    b.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      window.__pickArenaEnemy = id;
      sync();
    };
    wrap.appendChild(b);
  });

  sync();
  enterBtn.parentNode.insertBefore(wrap, enterBtn);
};
setInterval(window.__mountEnemyPicker, 200);
})();