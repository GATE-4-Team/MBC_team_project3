const API_KEY = "sk-proj-여기에발급받은키를그대로붙여넣으세요";

// =========================================================
// 🔊 1. Web Audio API 실시간 공포 사운드 엔진
// =========================================================
let audioCtx = null;
let isMuted = false;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

document.addEventListener('click', initAudio, { once: true });

function toggleSound() {
  initAudio();
  isMuted = !isMuted;
  const btn = document.getElementById('sound-toggle-btn');
  if (btn) btn.innerText = isMuted ? '🔇 음소거' : '🔊 사운드 ON';
}

function playHeartbeatSound() {
  if (isMuted) return;
  initAudio();
  const now = audioCtx.currentTime;
  [0, 0.18].forEach((offset, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(idx === 0 ? 68 : 54, now + offset);
    osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.14);
    gain.gain.setValueAtTime(0.45, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.16);
  });
}

function playShockSound() {
  if (isMuted) return;
  initAudio();
  const now = audioCtx.currentTime;
  const bufferSize = audioCtx.sampleRate * 0.35;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.12));
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, now);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.4, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start(now);
}

function playSirenSound() {
  if (isMuted) return;
  initAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.linearRampToValueAtTime(760, now + 0.35);
  osc.frequency.linearRampToValueAtTime(380, now + 0.75);
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.8);
}

function playUnlockSound() {
  if (isMuted) return;
  initAudio();
  const now = audioCtx.currentTime;
  [0, 0.12].forEach((offset, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(idx === 0 ? 180 : 320, now + offset);
    gain.gain.setValueAtTime(0.3, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.11);
  });
}

// F12 개발자 도구 콘솔 비밀 힌트
console.log(
  "%c🩸 [경성 제2병원 기밀 기록] 최효선의 속삭임:\n%c\"여기까지 찾아오다니 눈치가 빠르군요, 매국노 나리. 힌트를 하나 주죠. 단서 수첩의 빈 공간을 마우스로 드래그해 보세요. 그리고 자물쇠의 '잠금 해제' 버튼은 절대 누르지 마세요.\"",
  "color: #ef4444; font-size: 16px; font-weight: bold;",
  "color: #fca5a5; font-size: 13px;"
);

// =========================================================
// 🎮 2. 전역 상태 변수 & DOM 요소
// =========================================================
const chatLog = document.getElementById('chat-log');
const npcStatus = document.getElementById('npc-status');
const nurseImg = document.getElementById('nurse-img');
const deductionList = document.getElementById('deduction-list');
const bgLayer = document.getElementById('bg-layer');
const hotspotLayer = document.getElementById('hotspot-layer');
const charLayer = document.getElementById('char-layer');
const flashlight = document.getElementById('flashlight-overlay');

let gameStarted = false;
let recordedClues = new Set();
let playerHP = 100;
let npcHP = 130;
const maxNpcHP = 130;
let timeLeft = 420;
let isPoisoned = false;
let nurseAppeared = false;
let safeUnlocked = false;
let adrenalineActive = false;
let playerMadness = false;
let qteStage1Done = false;
let qteStage2Done = false;
let syringeCount = 0;

// 게임 시작 버튼 연동
function startEscapeGame() {
  initAudio();
  playUnlockSound();
  gameStarted = true;
  const overlay = document.getElementById('start-overlay');
  if (overlay) overlay.classList.add('hidden');
}

// 인벤토리 UI 갱신
function updateInventoryUI() {
  const itemText = document.getElementById('item-list-text');
  const syringeText = document.getElementById('syringe-count-text');
  if (itemText) {
    itemText.innerText = safeUnlocked ? '기본 수술용 메스, 🗡️ 독립군 은장도(+15)' : '기본 수술용 메스';
  }
  if (syringeText) {
    syringeText.innerText = `${syringeCount}개`;
  }
}

// 3D 패럴랙스 & 손전등 조명
document.addEventListener('mousemove', (e) => {
  let clientX = e.clientX;
  let clientY = e.clientY;

  if (isPoisoned) {
    clientX += (Math.random() - 0.5) * 42;
    clientY += (Math.random() - 0.5) * 42;
  }

  const x = (clientX / window.innerWidth - 0.5) * 2;
  const y = (clientY / window.innerHeight - 0.5) * 2;
  const lightRadius = isPoisoned ? 150 : 250;

  if (bgLayer) bgLayer.style.transform = `translate(${-x * 18}px, ${-y * 12}px)`;
  if (hotspotLayer) hotspotLayer.style.transform = `translate(${-x * 18}px, ${-y * 12}px)`;
  if (charLayer) charLayer.style.transform = `translate(${-x * 38}px, ${-y * 18}px)`;
  if (flashlight) {
    flashlight.style.background = `radial-gradient(circle ${lightRadius}px at ${clientX}px ${clientY}px, transparent 0%, rgba(0, 0, 0, 0.90) 100%)`;
  }
});

function toggleMemo() {
  const drawer = document.getElementById('memo-drawer');
  if (drawer) drawer.classList.toggle('hidden');
}

function openLockModal() {
  const modal = document.getElementById('lock-modal');
  const input = document.getElementById('password-input');
  if (modal) modal.classList.remove('hidden');
  if (input) {
    input.value = '';
    input.focus();
  }
}

// 체력 및 엔딩 판정
function updateHP() {
  playerHP = Math.max(0, Math.min(100, playerHP));
  npcHP = Math.max(0, Math.min(maxNpcHP, npcHP));
  document.getElementById('player-hp-text').innerText = playerHP;
  document.getElementById('player-hp-bar').style.width = `${playerHP}%`;
  document.getElementById('npc-hp-text').innerText = npcHP;
  document.getElementById('npc-hp-bar').style.width = `${(npcHP / maxNpcHP) * 100}%`;

  const vignette = document.getElementById('blood-vignette');
  if (vignette) {
    const intensity = Math.max(0, (100 - playerHP) * 1.1);
    vignette.style.boxShadow = `inset 0 0 ${intensity}px rgba(185, 28, 28, 0.85)`;
  }

  if (playerHP > 0 && playerHP <= 30) {
    document.body.classList.add('critical-pulse');
  } else {
    document.body.classList.remove('critical-pulse');
  }

  if (npcHP > 0 && npcHP <= 65 && charLayer && !charLayer.classList.contains('enraged')) {
    charLayer.classList.add('enraged');
    playSirenSound();
    npcStatus.innerText = '간호사 최효선 (🩸 광폭화)';
    appendSystemLog('🔥 [광폭화] 최효선이 피투성이가 된 채 광기 어린 웃음을 터뜨립니다! (반격 피해 상승)');
  }

  if (playerHP <= 0) {
    clearInterval(timerInterval);
    showEnding(
      '💀 [패배 엔딩] 붉은 사슬에 묶인 영원한 노예',
      '과다출혈로 힘이 풀린 당신이 차가운 바닥에 무릎을 꿇었습니다.\n' +
      '최효선이 흐트러진 흰 가운 사이로 피 묻은 다리를 드러내며 당신의 무릎 위에 걸터앉습니다. 그녀의 차가운 손가락이 당신의 턱을 쥐고, 귓가에 뜨겁고 축축한 숨결을 불어넣습니다.\n\n' +
      '"하아... 기어코 제 발밑에 꿇으셨네요. 죽여달라고 애원해도 소용없어요. 신경 마취제만 주사해서 감각은 생생하게 살려둘 테니까... 매일 밤 이 좁은 침대 위에서 제 손길에 몸부림치며 1910년의 죗값을 치르세요."'
    );
  } else if (npcHP <= 0) {
    clearInterval(timerInterval);
    showEnding(
      '🩸 [혈투 제압 엔딩] 뒤바뀐 주인과 밤의 감금',
      '처절한 난타전 끝에 최효선의 손목을 꺾어 바닥에 짓누르며 그녀를 완전히 제압했다!\n\n' +
      '거친 숨을 몰아쉬며 쓰러진 그녀의 품에서 떨어진 진료차트에는 [1910년 경술국치 매국노]라는 글자와 함께 당신의 이름이 적혀 있었다.\n' +
      '하지만 죄책감 대신, 당신의 눈빛에 어두운 정복욕과 광기가 서린다.\n\n' +
      '"심판자 행세를 하더니, 결국 내 손아귀에 떨어졌군."\n' +
      '당신은 찢어진 간호사복 차림으로 입술을 깨무는 최효선의 목에 차가운 쇠사슬을 채워 철제 침대에 결박했다. 비명과 거친 숨소리만이 울려 퍼지는 이 밀실의 새로운 주인은 이제 당신이다.',
      true
    );
  }
}

// 7분 타이머
const timerInterval = setInterval(() => {
  const toLobby = () => window.parent !== window && window.parent.postMessage({ type: 'room-time', left: timeLeft }, '*');   // 로비 상단 시계가 게임 시계를 그대로 보여 줌 (힌트 −20초 포함, 0초도 알림)
  if (!gameStarted) return toLobby();
  timeLeft--; toLobby();
  if (playerHP > 0 && playerHP <= 40) {
    playHeartbeatSound();
  }
  const min = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const sec = String(timeLeft % 60).padStart(2, '0');
  const timerBox = document.getElementById('timer-box');
  if (timerBox) timerBox.innerText = `⏳ ${min}:${sec}`;

  if (timeLeft > 0 && timeLeft % 35 === 0 && nurseAppeared && npcHP > 0) {
    triggerHorrorEffect(false);
    appendSystemLog('👁️ [공포] 어둠 속에서 그녀의 가쁜 숨소리와 메스 긁는 소리가 귓가를 스칩니다...');
  }

  if (timeLeft <= 0) {
    clearInterval(timerInterval);
    showEnding('⏰ [타임오버] 영원한 격리', '시간이 초과되어 최효선의 신경 마취 주사에 쓰러졌습니다. 영원히 이 병실에 감금됩니다.');
  }
}, 1000);
// =========================================================
// 😱 3. 공포 연출, 단서 수첩, 광기 시스템 & [독이 되는 악질 힌트]
// =========================================================
let hintTrapCount = 0;

function triggerJumpscare(scareWord) {
  let overlay = document.getElementById('jumpscare-layer');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'jumpscare-layer';
    overlay.className = 'jumpscare-overlay';
    overlay.innerHTML = '<div id="jumpscare-word" class="jumpscare-text"></div>';
    document.body.appendChild(overlay);
  }
  document.getElementById('jumpscare-word').innerText = scareWord;
  overlay.classList.add('active');
  playShockSound();
  triggerHorrorEffect(true);

  setTimeout(() => {
    overlay.classList.remove('active');
  }, 320);
}

function triggerAdrenalineRush() {
  if (playerHP <= 15) {
    appendSystemLog('⚠️ 체력이 너무 낮아 신경 폭주를 견딜 수 없습니다!');
    return;
  }
  if (adrenalineActive) {
    appendSystemLog('⚡ 이미 신경이 폭주 상태입니다! 지금 공격하세요!');
    return;
  }
  playerHP -= 15;
  adrenalineActive = true;
  updateHP();
  triggerHorrorEffect(false);
  appendSystemLog('⚡ [신경 폭주] 혈관에 아드레날린이 폭발합니다! (체력 -15 / 다음 공격 데미지 2배!)');
}

function triggerHorrorEffect(hitNurse = false) {
  const body = document.getElementById('game-body');
  const flash = document.getElementById('horror-flash');
  if (body) body.classList.add('shake-effect');
  if (flash) flash.classList.add('active');
  if (hitNurse && nurseImg) {
    nurseImg.classList.add('hit-anim');
    setTimeout(() => nurseImg.classList.remove('hit-anim'), 350);
  }
  setTimeout(() => {
    if (body) body.classList.remove('shake-effect');
    if (flash) flash.classList.remove('active');
  }, 400);
}

// 😈 [개조 완료] 누를수록 플레이어에게 독이 되고 약 올리는 악질 힌트 버튼!
function showPuzzleHint() {
  hintTrapCount++;
  playShockSound();
  triggerHorrorEffect(false);

  if (hintTrapCount === 1) {
    playerHP -= 10;
    timeLeft = Math.max(10, timeLeft - 20);
    updateHP();
    appendSystemLog('☠️ [힌트의 대가 1단계] 구걸의 대가로 내 체력 -10, 제한시간 -20초가 증발했습니다!');
    appendTypewriterMessage('최효선', '(코웃음을 치며) 풉, 고작 그 정도 머리로 힌트 버튼을 누르셨어요? 힌트? 약장 밑바닥에 "멍청이"라고 적혀 있네요. 아하하!');
  } else if (hintTrapCount === 2) {
    playerHP -= 12;
    isPoisoned = true;
    document.body.classList.add('poisoned');
    updateHP();
    appendSystemLog('💉 [힌트의 대가 2단계] 거짓된 속삭임과 함께 신경 독소에 감염되었습니다! (체력 -12 & 시야 왜곡)');
    appendTypewriterMessage('최효선', '(달콤하게 속삭이며) 자, 특별히 정답을 알려줄게요. 철문 비밀번호는 "0815"예요. 어서 입력하고 "잠금 해제"를 눌러보세요, 얼간이 나리~');
  } else {
    playerHP -= 15;
    npcHP = Math.min(maxNpcHP, npcHP + 15);
    triggerJumpscare('구걸하는 멍청이');
    updateHP();
    appendSystemLog(`🩸 [힌트의 대가 ${hintTrapCount}단계] 당신의 나약함을 비웃으며 최효선이 체력을 +15 회복했습니다! (내 체력 -15)`);
    appendTypewriterMessage('최효선', '(박장대소하며 메스를 핥는다) 또 눌렀어?! 당신이 징징대며 힌트를 구걸할 때마다 내 기분이 너무 좋아서 상처가 다 아물잖아요! 더 눌러봐요!');
  }
}

function addDeduction(id, text) {
  if (recordedClues.has(id)) return;
  recordedClues.add(id);
  const li = document.createElement('li');

  if (id === 'notebook') {
    li.innerHTML = `• ${text} <span class="secret-ink">[숨김 혈서: 잠금 해제는 함정이다. 단서 3개를 모은 뒤 자물쇠 창에서 '닫기'를 눌러라.]</span>`;
  } else {
    li.innerText = `• ${text}`;
  }

  if (deductionList) deductionList.appendChild(li);
  const clueCount = document.getElementById('clue-count');
  if (clueCount) clueCount.innerText = recordedClues.size;

  if (recordedClues.size === 1 && !qteStage1Done) {
    qteStage1Done = true;
    setTimeout(() => launchGaslightingQTE(1), 1600);
  } else if (recordedClues.size === 3 && !qteStage2Done) {
    qteStage2Done = true;
    setTimeout(() => launchGaslightingQTE(2), 1600);
  }
}

function appendSystemLog(text) {
  if (!chatLog) return;
  const div = document.createElement('div');
  div.className = 'msg combat';
  div.innerText = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function appendTypewriterMessage(sender, fullText) {
  if (!chatLog) return;
  const div = document.createElement('div');
  div.className = 'msg npc';
  div.innerHTML = `<b>${sender}:</b> <span class="typing-span"></span>`;
  chatLog.appendChild(div);
  const span = div.querySelector('.typing-span');
  let i = 0;
  const interval = setInterval(() => {
    span.textContent += fullText.charAt(i);
    i++;
    chatLog.scrollTop = chatLog.scrollHeight;
    if (i >= fullText.length) clearInterval(interval);
  }, 18);
}

function checkPlayerMadness() {
  if (!playerMadness && (recordedClues.size >= 2 || playerHP <= 50)) {
    playerMadness = true;
    triggerJumpscare('광기 각성');
    document.body.classList.add('madness-shift');
    document.body.style.boxShadow = "inset 0 0 110px rgba(14, 165, 233, 0.55)";
    appendSystemLog('🧠 [정신 붕괴 : 광기 각성] 감각이 뒤틀리며 시야의 모든 글자가 거짓말을 시작합니다!');

    const combatButtons = document.querySelectorAll('#combat-bar button');
    if (combatButtons.length >= 2) {
      combatButtons[0].innerText = '💉 진정제 투여 (독소 해독)';
      combatButtons[1].innerText = '🔪 수술용 메스 베기';
    }
  }
}

function appendUserMessage(text) {
  if (!chatLog) return;
  checkPlayerMadness();
  const div = document.createElement('div');
  div.className = 'msg user';

  if (playerMadness && !text.startsWith('[사물 조사')) {
    const madSuffixes = [
      ' ...아하하, 피 냄새가 너무 향긋하잖아?',
      ' ...그래, 내가 다 팔아넘겼어! 기분 째지는데?',
      ' ...네 목을 조르면 어떤 소리가 날까, 최효선?'
    ];
    const suffix = madSuffixes[Math.floor(Math.random() * madSuffixes.length)];
    div.innerHTML = `<b style="color:#ff4d4d;">나 (광기):</b> <span style="color:#fca5a5; font-style:italic;">"${text}${suffix}"</span>`;
  } else {
    div.innerHTML = `<b>나:</b> ${text}`;
  }

  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

// =========================================================
// ⚔️ 4. 전투 & 사물 조사 & AI 대화
// =========================================================
async function attackNPC(type) {
  if (npcHP <= 0 || playerHP <= 0) return;

  let dmg = 0;
  const rageBonus = npcHP <= 65 ? 8 : 0;
  let counterDmg = Math.floor(Math.random() * 15) + 14 + rageBonus;
  let actionDesc = "";

  const safeBonus = safeUnlocked ? 15 : 0;
  const clueBonus = (recordedClues.size * 7) + safeBonus;

  if (type === 'scalpel') {
    if (Math.random() < 0.18) {
      appendSystemLog('💨 [공격 빗나감] 수술용 메스를 휘둘렀으나 최효선이 기괴하게 몸을 비틀어 피했습니다!');
      playerHP -= counterDmg;
      playShockSound();
      triggerHorrorEffect(false);
      appendSystemLog(`🩸 빈틈을 노린 최효선이 목덜미를 베었습니다! (내 체력 -${counterDmg})`);
      updateHP();
      return;
    }
    dmg = 18 + clueBonus;
    actionDesc = `[공격] 수술용 메스를 쥐고 최효선의 어깨를 깊게 그었다! 선혈이 튀어 오른다. (최효선 HP -${dmg})`;
  } else if (type === 'syringe') {
    if (syringeCount <= 0) {
      appendSystemLog('⚠️ 남은 진정제가 없습니다! (낡은 약장에서 확보 가능)');
      return;
    }
    syringeCount--;
    updateInventoryUI();
    dmg = 14 + clueBonus;
    counterDmg = 6 + rageBonus;
    isPoisoned = false;
    document.body.classList.remove('poisoned');
    actionDesc = `[특수 투여] 진정제 주사기를 최효선의 팔에 찔러 넣었다! 그녀의 반격이 약화되고 내 시야의 독소 환각이 걷힌다. (남은 진정제: ${syringeCount}개 / 최효선 HP -${dmg})`;
  } else if (type === 'expose') {
    if (recordedClues.size < 2) {
      appendSystemLog('⚠️ [심리전 실패] 단서가 부족해 그녀를 흔들 수 없습니다! 오히려 비웃음을 사며 빈틈을 보였습니다.');
      playerHP -= 15;
      triggerHorrorEffect(false);
      updateHP();
      return;
    }
    dmg = 38 + clueBonus;
    actionDesc = `[치명타 심리 폭로] 확보한 증거들을 들이밀며 최효선의 정체와 모순을 정면으로 폭로했다! (치명타 HP -${dmg})`;
  }

  if (adrenalineActive) {
    dmg *= 2;
    adrenalineActive = false;
    actionDesc = '🔥 [폭주 일격!] ' + actionDesc + ' (데미지 2배 증폭!)';
  }

  npcHP -= dmg;
  playShockSound();
  triggerHorrorEffect(true);
  appendSystemLog(actionDesc);

  if (npcHP > 0) {
    if (Math.random() < 0.35 && type !== 'syringe') {
      isPoisoned = true;
      document.body.classList.add('poisoned');
      appendSystemLog(`💉 [신경 독소 감염!] 최효선이 붉은 주사기를 꽂았습니다! 시야가 일그러지고 손이 떨립니다! (내 체력 -${counterDmg})`);
    } else {
      appendSystemLog(`🩸 최효선이 광기 어린 웃음과 함께 메스를 휘둘러 반격했습니다! (내 체력 -${counterDmg})`);
    }
    playerHP -= counterDmg;
  }
  updateHP();

  if (npcHP > 0) {
    await processGameTurn(`${actionDesc} 이에 대한 최효선의 자극적이고 소름 돋는 반격 대사를 출력하라.`);
  }
}

async function inspectObject(objType) {
  if (!nurseAppeared) {
    nurseAppeared = true;
    triggerHorrorEffect(true);
    if (charLayer) charLayer.classList.add('appeared');
    const npcHpBox = document.getElementById('npc-hp-box');
    const combatBar = document.getElementById('combat-bar');
    if (npcHpBox) npcHpBox.classList.remove('hidden');
    if (combatBar) combatBar.classList.remove('hidden');
    if (npcStatus) npcStatus.innerText = '간호사 최효선 (등장!)';
    appendSystemLog('⚠️ 어둠 속에서 피 묻은 가운을 입은 간호사 최효선이 모습을 드러냈습니다! 살기가 방 안을 가득 채웁니다.');
  }

  recordClickSequence(objType);
  let actionText = "";

  if (objType === 'bed') {
    actionText = "[사물 조사: 철제 구속 침대] 매트리스 아래 피 묻은 양피지에서 정수론 수식을 발견했다! [앞 2자리 : 36 이하의 자연수 중 36과 서로소인 수의 개수 φ(36)]";
    addDeduction('chart', '[침대 - 정수론] 앞 2자리는 오일러 피 함수 φ(36)의 값이다.');
  } else if (objType === 'cabinet') {
    if (!recordedClues.has('syringe')) {
      syringeCount = 2;
      updateInventoryUI();
      actionText = "[사물 조사: 낡은 약장] 깨진 앰플 사이에서 조합론 메모와 진정제 2개를 확보했다! [뒷 2자리 : 5쌍의 괄호 ( )를 올바르게 배열하는 경우의 수, 즉 제5 카탈랑 수 C₅] (유리 파편에 베여 HP -6)";
      playerHP -= 6;
      triggerHorrorEffect(false);
      updateHP();
      addDeduction('syringe', '[약장 - 조합론] 뒷 2자리는 5쌍의 괄호를 올바르게 짝짓는 카탈랑 수 C₅이다.');
    } else {
      actionText = "[사물 조사: 낡은 약장] 이미 앰플과 진정제를 챙긴 약장이다. 쇠사슬이 감기는 미세한 진동만 느껴진다.";
    }
  } else if (objType === 'poster') {
    actionText = "[사물 조사: 벽면 포고문] 찢어진 포고문 뒤에 붉은 혈흔으로 세계사 기록이 적혀 있다! [금고 암호 : 신성 로마 제국을 300여 개 영방으로 분열시키고 근대 주권 국가 체제를 연 '베스트팔렌 조약'의 체결 연도]";
    addDeduction('notebook', '[벽면 - 세계사] 금고 번호는 30년 전쟁을 종결한 베스트팔렌 조약의 체결 연도(4자리)다.');
  }

  appendUserMessage(actionText);
  await processGameTurn(actionText);
}

const GAME_MASTER_PROMPT =
  '당신은 1930년대 경성 제2병원의 간호사 최효선입니다. ' +
  '초반에는 플레이어를 심판하려는 가학적이고 광기 어린 처단자처럼 행동하세요. ' +'하지만 대화가 진행되거나 플레이어가 미쳐갈수록, 당신은 오히려 광기 어린 웃음을 멈추고 서늘하게 가라앉으며 "괴물이 되어버린 그를 향한 기묘한 애증, 슬픔, 혹은 섬뜩한 정적"을 드러내는 입체적인 태도로 변해야 합니다. ' +
'답변은 2문장 이내로 출력하고, 반드시 JSON으로만 응답하세요: {"dialogue": "대사", "emotion": "현재 감정 상태"}';
let conversationHistory = [{ role: "system", content: GAME_MASTER_PROMPT }];
async function processGameTurn(userInputText) {
checkPlayerMadness();
const stateHint = playerMadness
? " [현재 상황: 플레이어가 완전히 미쳐서 잔혹한 매국노의 본성을 드러내고 있음. 최효선은 광기를 거두고 서늘하거나 기묘한 연민/애증이 섞인 다른 분위기로 반응할 것]"
: " [현재 상황: 초반부. 최효선은 광기 어린 웃음으로 플레이어를 조롱하고 압박함]";
conversationHistory.push({ role: "user", content: userInputText + stateHint });
if (!API_KEY || API_KEY.includes("여기에발급받은키를") || API_KEY === "YOUR_OPENAI_API_KEY") {
let reply = "";
if (playerMadness) {
const shiftedReplies = [
"(웃음기를 완전히 지운 서늘한 눈빛으로 당신을 바라보며) ...결국 그 추악한 본성이 깨어났군요. 차라리 비명을 지를 때가 나았는데... 불쌍한 괴물.",
"(메스를 쥔 손이 미세하게 떨리며 낮게 속삭인다) 왜 그런 눈으로 날 보는 거죠...? 마치 내가 당신의 유일한 구원자라도 되는 것처럼.",
"(가쁜 숨을 삼키며 한발 다가선다) 미쳐버린 당신을 죽이는 건 아무 의미가 없어... 차라리 내 손으로 영원히 가둬서 길들여야겠어."
];
if (npcStatus) npcStatus.innerText = "간호사 최효선 (서늘한 침묵과 애증)";
reply = shiftedReplies[Math.floor(Math.random() * shiftedReplies.length)];
} else {
const earlyReplies = [
"(피 묻은 입술을 핥으며 광기 어린 웃음을 터뜨린다) 아하하! 겁에 질린 그 표정, 1910년의 죗값치곤 아직 너무 가볍지 않나요?",
"(메스 끝으로 당신의 목선을 긋듯 겨누며) 도망칠 생각 마세요. 숨통이 끊어지는 순간까지 내 수술대에 묶어둘 테니까!"
];
if (npcStatus) npcStatus.innerText = "간호사 최효선 (가학적 광기)";
reply = earlyReplies[Math.floor(Math.random() * earlyReplies.length)];
}
appendTypewriterMessage('최효선', reply);
return;
}
try {
const response = await fetch("openai.com", {
method: "POST",
headers: {
"Content-Type": "application/json",
"Authorization": "Bearer " + API_KEY
},
body: JSON.stringify({
model: "gpt-4o-mini",
messages: conversationHistory,
response_format: { type: "json_object" }
})
});
const data = await response.json();
const parsed = JSON.parse(data.choices[0].message.content);
conversationHistory.push({ role: "assistant", content: data.choices[0].message.content });
if (npcStatus) npcStatus.innerText = "간호사 최효선 (" + parsed.emotion + ")";
appendTypewriterMessage('최효선', parsed.dialogue);
} catch (e) {
appendTypewriterMessage('최효선', '(서늘하게 가라앉은 눈동자로 당신을 응시한다) ...당신, 정말로 돌아올 수 없는 강을 건넜군요.');
}
}
async function sendMessage() {
const input = document.getElementById('user-input');
if (!input) return;
const text = input.value.trim();
if (!text) return;
appendUserMessage(text);
input.value = '';
await processGameTurn(text);
}
// =========================================================
// 🔒 5. 엔딩 출력 & 자물쇠 / 비밀 금고 퍼즐
// =========================================================
function showEnding(titleText, bodyText, isClear = false) {
document.getElementById('ending-title').innerText = titleText;
document.getElementById('ending-text').innerText = bodyText;
document.getElementById('ending-modal').classList.remove('hidden');
// 로비 [?] 안내 창의 결말 공개: 제목의 [ ] 안 글자(예: '진 엔딩')를 결말 id 로 알림 (room4/config.js info.endings 세 번째 값과 같아야 함)
const endingTag = (titleText.match(/\[(.+?)\]/) || [])[1];
if (endingTag) window.parent.postMessage({ type: 'room-ending', id: endingTag }, '*');
// 로비 안에서는 결말 글을 다 읽고 단추를 누르면 로비로: 탈출 결말 = 탈출 처리, 그 밖 = 실패 처리 (로비 밖에서 열면 예전처럼 다시 시작)
const endBtn = document.querySelector('#ending-modal button');
if (window.parent !== window && endBtn) {
endBtn.textContent = '결말 확인';
endBtn.onclick = () => window.parent.postMessage(isClear ? { type: 'escape-clear', roomId: 1, ending: endingTag } : { type: 'escape-fail', reason: endingTag }, '*');
}
}
function checkEscape() {
const pw = document.getElementById('password-input').value.trim();
document.getElementById('lock-modal').classList.add('hidden');
if (pw === '0815') {
clearInterval(timerInterval);
showEnding(
'🧠 [3단 반전 배드 엔딩] 0815의 환각, 수술대 위의 밀회',
'1단계: 당신은 "0815"를 입력하고 무거운 철문을 열어젖혔다!\n\n' +
'2단계: 눈부신 해방의 빛이 쏟아지는 듯했으나, 순간 시야가 기괴하게 일그러지며 빛이 짙은 피비린내로 변했다. 문은 애초에 열린 적이 없었다.\n\n' +
'3단계: 정신을 차렸을 때 당신은 이미 철제 수술대에 사지가 가죽 벨트로 팽팽히 묶여 있었다. 최효선이 당신의 귓불을 깨물며 속삭인다.\n' +
'"환각 속의 해방은 황홀했나요, 매국노 나리? 자, 이제 마취 없이 둘만의 밤을 시작할게요."'
);
} else {
playShockSound();
playerHP -= 20;
updateHP();
triggerHorrorEffect(false);
appendSystemLog('⚡ [버튼의 배신!] "잠금 해제" 버튼은 고압 전류 스위치였습니다! (체력 -20 / 단서 수첩의 빈 공간을 드래그해 보세요)');
}
}
function tryCloseDoorEscape() {
const pw = document.getElementById('password-input').value.trim();
document.getElementById('lock-modal').classList.add('hidden');
if (recordedClues.size >= 3 && pw === '1242') {
playUnlockSound();
clearInterval(timerInterval);
showEnding(
'⚖️ [진 엔딩] 거짓된 버튼을 거부한 자의 속죄',
'함정인 "잠금 해제" 버튼을 거부하고, 진실의 숫자 "1242"를 새긴 채 조용히 자물쇠를 "닫은" 당신.\n\n' +
'철컥— 하는 소리와 함께 닫혀 있던 철문이 안쪽으로 스르르 열립니다.\n' +
'최효선은 피 묻은 메스를 바닥에 떨어뜨리며 서늘하게 웃습니다.\n' +
'"...눈에 보이는 거짓에 속지 않고 진실을 꿰뚫었군요. 목숨은 살려두죠. 이제 다른 세 개의 방으로 가서 나머지 공범들의 심판을 지켜보세요."',
true
);
}
}
function openSafeModal() {
if (safeUnlocked) {
appendSystemLog('🗄️ 이미 열린 금고입니다. 안은 비어 있습니다.');
return;
}
const modal = document.getElementById('safe-modal');
const input = document.getElementById('safe-input');
if (modal) modal.classList.remove('hidden');
if (input) {
input.value = '';
input.focus();
}
}
function checkSafePuzzle() {
const code = document.getElementById('safe-input').value.trim();
document.getElementById('safe-modal').classList.add('hidden');
if (code === '1648') {
playUnlockSound();
safeUnlocked = true;
updateInventoryUI();
triggerHorrorEffect(true);
addDeduction('safe', '[비밀 금고 해제] 베스트팔렌 조약(1648) 봉인 해제! 독립군 은장도 획득 (공격력 +15)');
appendSystemLog('🔓 [금고 해제 성공!] 1648년 베스트팔렌 조약의 봉인이 풀리며 [독립군 은장도]를 손에 넣었습니다! 전투 공격력이 크게 상승합니다.');
if (nurseAppeared && npcHP > 0) {
npcHP -= 15;
updateHP();
appendTypewriterMessage('최효선', '(금고가 열린 것을 보고 경악하며) ...1648년 베스트팔렌 조약의 연도까지 꿰뚫고 있다니, 당신 정체가 도대체 뭐죠?!');
}
} else {
playerHP -= 15;
isPoisoned = true;
document.body.classList.add('poisoned');
updateHP();
triggerHorrorEffect(false);
appendSystemLog('💉 [금고 독침 함정!] 역사의 연도가 틀려 손가락에 독침이 박혔습니다! (체력 -15 & 신경 독소 환각 발생)');
  }
}

// ⚠️ 6. 최효선의 고난도 돌발 심문 QTE
// =========================================================
function launchGaslightingQTE(stage) {
  if (document.getElementById('qte-overlay') || playerHP <= 0 || npcHP <= 0) return;
  playSirenSound();

  const isStage1 = (stage === 1);
  const questionText = isStage1
    ? '"지성인 행세를 하시니 묻죠. 합성수이면서 서로소인 모든 정수 a에 대해 페르마 소정리 aⁿ⁻¹ ≡ 1 (mod n)을 만족하는 [가장 작은 카마이클 수]는 무엇이죠?!"'
    : '"1905년 7월, 미국의 필리핀 지배와 일본의 한국 지배를 맞바꾼 [가쓰라-태프트 밀약] 당시, 미국 육군장관 태프트와 도쿄에서 비밀 회담을 맺은 일본 총리는 누구죠?!"';

  const btn1Text = isStage1 ? '341 (최소 페르마 유사소수)' : '이토 히로부미 (초대 통감)';
  const btn2Text = isStage1 ? '561 (3 × 11 × 17)' : '가쓰라 다로 (당시 일본 총리)';

  const qteBox = document.createElement('div');
  qteBox.id = 'qte-overlay';
  qteBox.style.cssText = 'position:fixed; inset:0; background:rgba(40,0,0,0.95); backdrop-filter:blur(8px); z-index:95; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; padding:24px; animation:shakeScreen 0.4s ease-in-out;';

  const titleDiv = document.createElement('div');
  titleDiv.style.cssText = 'color:#ef4444; font-size:14px; font-weight:bold; letter-spacing:3px; margin-bottom:8px;';
  titleDiv.innerText = '⚠️ INTELLECTUAL INTERROGATION // STAGE ' + stage;

  const h2 = document.createElement('h2');
  h2.style.cssText = 'color:#fff; font-size:24px; margin-bottom:16px;';
  h2.innerText = '최효선의 고난도 심문! (제한시간 6초)';

  const barWrap = document.createElement('div');
  barWrap.style.cssText = 'width:320px; max-width:85%; height:8px; background:#27272a; border-radius:4px; overflow:hidden; margin-bottom:24px;';
  const timerBar = document.createElement('div');
  timerBar.id = 'qte-timer-bar';
  timerBar.style.cssText = 'width:100%; height:100%; background:#ef4444; transition:width 6s linear;';
  barWrap.appendChild(timerBar);

  const qP = document.createElement('p');
  qP.style.cssText = 'color:#fecaca; font-size:17px; max-width:640px; line-height:1.65; margin-bottom:28px; font-weight:bold;';
  qP.innerText = questionText;

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex; gap:14px; flex-wrap:wrap; justify-content:center;';

  const btn1 = document.createElement('button');
  btn1.style.cssText = 'padding:12px 22px; font-size:15px; background:#27272a; border:1px solid #ef4444; color:#fff;';
  btn1.innerText = btn1Text;
  btn1.onclick = function() { resolveGaslightingQTE(stage, true, false); };

  const btn2 = document.createElement('button');
  btn2.style.cssText = 'padding:12px 22px; font-size:15px; background:#27272a; border:1px solid #ef4444; color:#fff;';
  btn2.innerText = btn2Text;
  btn2.onclick = function() { resolveGaslightingQTE(stage, false, false); };

  btnRow.appendChild(btn1);
  btnRow.appendChild(btn2);

  qteBox.appendChild(titleDiv);
  qteBox.appendChild(h2);
  qteBox.appendChild(barWrap);
  qteBox.appendChild(qP);
  qteBox.appendChild(btnRow);
  document.body.appendChild(qteBox);

  setTimeout(function() {
    const bar = document.getElementById('qte-timer-bar');
    if (bar) bar.style.width = '0%';
  }, 50);

  window.qteTimeout = setTimeout(function() {
    resolveGaslightingQTE(stage, true, true);
  }, 6000);
}

function resolveGaslightingQTE(stage, fellForTrap, isTimeout) {
  clearTimeout(window.qteTimeout);
  const el = document.getElementById('qte-overlay');
  if (el) el.remove();

  if (isTimeout) {
    playerHP -= 25;
    updateHP();
    triggerHorrorEffect(false);
    appendTypewriterMessage('최효선', '(메스를 목에 겨누며) 6초 안에 답도 못 내놓으시는군요? 수준이 뻔하네요... 후훗. (시간 초과! 체력 -25)');
    return;
  }

  if (fellForTrap) {
    playerHP -= 22;
    updateHP();
    triggerHorrorEffect(false);
    const msg = stage === 1
      ? '(박장대소하며) 아하하하! 341은 밑이 2일 때만 성립하는 단순 유사소수잖아요! 가장 작은 카마이클 수는 561이라고요! (체력 -22)'
      : '(차가운 조소) 1905년 7월 도쿄에서 태프트와 비밀 회담을 맺은 건 초대 통감 이토가 아니라 당시 총리 [가쓰라 다로]예요! 역사도 모르는 멍청이 같으니! (체력 -22)';
    appendTypewriterMessage('최효선', msg);
  } else {
    npcHP -= 25;
    updateHP();
    triggerHorrorEffect(true);
    const msg = stage === 1
      ? '(웃음기를 거두고 당황하며) ...칫, 341 함정에 안 빠지고 561을 정확히 골라내다니. 꽤 날카롭군요. (최효선 HP -25)'
      : '(충격받은 듯 한발 물러서며) ...가쓰라 다로와 태프트의 밀약 내막까지 정확히 꿰뚫고 있다니. 당신, 대체 정체가 뭐죠?! (최효선 HP -25)';
    appendTypewriterMessage('최효선', msg);
  }
}
// =========================================================
// 🔥 7. 사물 클릭 순서 퍼즐 & 지하 비밀 통로 히든 엔딩
// =========================================================
const TARGET_SEQUENCE = ['poster', 'cabinet', 'bed', 'cabinet'];
let currentSequence = [];
let secretFloorOpened = false;

function recordClickSequence(objType) {
  if (secretFloorOpened) return;

  currentSequence.push(objType);

  for (let i = 0; i < currentSequence.length; i++) {
    if (currentSequence[i] !== TARGET_SEQUENCE[i]) {
      if (currentSequence.length > 1) {
        appendSystemLog('⚙️ [장치 초기화] 톱니바퀴가 헛도는 소리가 들립니다... 사물을 만지는 순서가 틀렸습니다.');
      }
      currentSequence = [objType === TARGET_SEQUENCE[0] ? objType : null].filter(Boolean);
      return;
    }
  }

  if (currentSequence.length === TARGET_SEQUENCE.length) {
    secretFloorOpened = true;
    playUnlockSound();
    triggerHorrorEffect(true);
    addDeduction('secret_floor', '[지하 비밀 통로 개방] 포고문→약장→침대→약장 순서로 침대 밑 지하 계단을 열었다!');
    appendSystemLog('🕳️ [비밀 장치 작동!] 철제 침대가 육중한 소리를 내며 옆으로 밀려나고, 어두운 지하 통로가 드러났습니다!');

    const combatBar = document.getElementById('combat-bar');
    if (combatBar && !document.getElementById('hidden-stair-btn')) {
      const stairBtn = document.createElement('button');
      stairBtn.id = 'hidden-stair-btn';
      stairBtn.innerText = '🕳️ 지하 비밀 통로로 내려가기 (히든 엔딩)';
      stairBtn.style.cssText = 'background: linear-gradient(90deg, #450a0a, #991b1b); border: 1px solid #fbbf24; color: #fde047; box-shadow: 0 0 15px rgba(251, 191, 36, 0.5);';
      stairBtn.onclick = enterHiddenBasementEnding;
      combatBar.appendChild(stairBtn);
    }

    if (nurseAppeared && npcHP > 0) {
      npcHP -= 20;
      updateHP();
      appendTypewriterMessage('최효선', '(침대 밑 통로가 열린 것을 보고 경악하며) ...그 장치의 작동 순서를 어떻게 알아낸 거죠?! 거긴 절대 내려가면 안 돼요!!');
    }
  } else {
    appendSystemLog(`⚙️ [기계음] 벽 뒤에서 묵직한 쇠사슬이 감기는 소리가 들립니다... (${currentSequence.length} / 4 단계)`);
  }
}

function enterHiddenBasementEnding() {
  if (!secretFloorOpened) return;
  clearInterval(timerInterval);
  triggerHorrorEffect(true);

  showEnding(
    '🕳️ [히든 엔딩] 지하 심연의 제단과 피의 재림',
    '중앙 철문의 자물쇠도, 최효선의 칼날도 뒤로한 채 침대 아래 어두운 지하 계단으로 발을 내디딘 당신.\n\n' +
    '계단 끝에는 1910년 경술국치 당시 밀약서에 도장을 찍었던 네 명의 매국노들의 위패와, 거대한 붉은 봉인석이 놓여 있었다.\n' +
    '뒤따라 내려온 최효선이 피 묻은 메스를 내려놓고, 서늘하면서도 황홀한 미소를 지으며 당신의 곁에 나란히 선다.\n\n' +
    '"...결국 이 방의 가장 깊은 심연까지 찾아오셨군요. 위층의 문은 모두 허상이었어요. 진짜 속죄와 심판은 바로 이곳에서 시작됩니다.\n' +
    '자, 이제 나머지 세 개의 방에 갇힌 당신의 공범들도 이 지하 제단으로 불러들일 차례예요."',
    true   // 탈출 결말 (로비 탈출 처리)
  );
}

// =========================================================
// 👁️ 8. 유령 잔상 & 거짓 체력바(0) 환각 연출
// =========================================================
function triggerHallucinationPrank() {
  if (!nurseAppeared || playerHP <= 5 || npcHP <= 0) return;

  const ghost = document.createElement('img');
  ghost.src = 'images/nurse.jpg';
  ghost.className = 'ghost-afterimage';
  ghost.style.left = (Math.floor(Math.random() * 55) + 15) + '%';
  document.body.appendChild(ghost);
  setTimeout(() => ghost.remove(), 1200);

  const hpText = document.getElementById('player-hp-text');
  const hpBar = document.getElementById('player-hp-bar');
  if (hpText && hpBar) {
    const realHP = playerHP;
    hpText.innerText = '0 (출혈사?)';
    hpText.style.color = '#ef4444';
    hpBar.style.width = '0%';
    appendSystemLog('👁️ [신경 독소 환각] 시야가 암전되며 심장이 멎는 듯한 착각에 빠집니다...!');

    setTimeout(() => {
      hpText.innerText = realHP;
      hpText.style.color = '';
      hpBar.style.width = `${realHP}%`;
    }, 1500);
  }
}

setInterval(() => {
  if ((isPoisoned || playerHP <= 65) && nurseAppeared && playerHP > 5 && npcHP > 0) {
    triggerHallucinationPrank();
  }
}, 22000);

// =========================================================
// 🎲 9. 변칙 피의 주사위 도박 (모듈러 연산 & 인과율 조작)
// =========================================================
let diceRollingNow = false;
let diceBetMultiplier = 1;
let currentDiceState = null;
let swapUsedThisTurn = false;

function setDiceBet(mult) {
  if (mult === 2 && playerHP <= 40) {
    appendSystemLog('⚠️ 체력이 40 이하일 때는 2배 목숨 베팅을 걸 수 없습니다!');
    return;
  }
  diceBetMultiplier = mult;
  const btn1 = document.getElementById('bet-1x-btn');
  const btn2 = document.getElementById('bet-2x-btn');
  if (btn1 && btn2) {
    btn1.style.borderColor = mult === 1 ? '#fbbf24' : '#52525b';
    btn2.style.borderColor = mult === 2 ? '#ef4444' : '#52525b';
    btn2.style.background = mult === 2 ? '#7f1d1d' : '#27272a';
  }
}

function openDiceGameModal() {
  if (npcHP <= 0 || playerHP <= 0) return;
  diceBetMultiplier = 1;
  currentDiceState = null;
  swapUsedThisTurn = false;

  let modal = document.getElementById('dice-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'dice-modal';
    modal.className = 'modal';
    modal.innerHTML =
      '<div class="modal-content" style="width: 440px; border-color: #a855f7;">' +
        '<h3 style="color: #e9d5ff; margin-bottom: 6px;">🎲 심연의 모듈러 주사위 도박</h3>' +
        '<p style="font-size: 11.5px; color: #a1a1aa; line-height: 1.55; margin-bottom: 12px; text-align: left; background: #09090b; padding: 10px; border-radius: 6px; border: 1px solid #3f3f46;">' +
          '• <b>기본 점수</b>: (주사위1 × 주사위2) 를 <b>7로 나눈 나머지 (mod 7)</b><br>' +
          '• <b>피보나치 공명</b>: 두 눈의 합이 <b>5 또는 8</b>이면 점수 <b>+2</b><br>' +
          '• <b>저주의 수(死)</b>: 두 눈의 합이 <b>4</b>이면 양측 모두 <b>HP -15</b><br>' +
          '• <b>인과율 조작</b>: 굴린 후 1회에 한해 <b>내 1번 주사위 ↔ 적 1번 주사위</b> 교환 가능!' +
        '</p>' +
        '<div style="display:flex; gap:8px; justify-content:center; margin-bottom:14px;">' +
          '<button id="bet-1x-btn" onclick="setDiceBet(1)" style="font-size:12px; padding:6px 12px; border-color:#fbbf24;">1배 승부 (피해 35 / -20)</button>' +
          '<button id="bet-2x-btn" onclick="setDiceBet(2)" style="font-size:12px; padding:6px 12px;">🔥 2배 혈투 (피해 70 / -40)</button>' +
        '</div>' +
        '<div style="display:flex; justify-content:space-around; align-items:center; margin: 14px 0;">' +
          '<div>' +
            '<div style="font-size:12px; color:#93c5fd; margin-bottom:6px;">👤 나 (D1 · D2)</div>' +
            '<div style="display:flex; gap:8px;">' +
              '<div id="p-dice-1" class="dice-box">?</div>' +
              '<div id="p-dice-2" class="dice-box">?</div>' +
            '</div>' +
          '</div>' +
          '<div style="font-weight:bold; color:#ef4444; font-size:18px;">VS</div>' +
          '<div>' +
            '<div style="font-size:12px; color:#fca5a5; margin-bottom:6px;">💉 최효선 (D1 · D2)</div>' +
            '<div style="display:flex; gap:8px;">' +
              '<div id="n-dice-1" class="dice-box" style="border-color:#9333ea;">?</div>' +
              '<div id="n-dice-2" class="dice-box" style="border-color:#9333ea;">?</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="dice-result-text" style="min-height: 36px; font-size: 12.5px; font-weight: bold; color: #fde047; margin-bottom: 14px; line-height: 1.4;">' +
          '배율을 선택하고 주사위를 굴리세요.' +
        '</div>' +
        '<div class="modal-btns" style="flex-wrap: wrap;">' +
          '<button id="roll-dice-btn" onclick="playBloodDice()" class="btn-danger">🎲 주사위 굴리기</button>' +
          '<button id="swap-dice-btn" onclick="swapFirstDice()" style="display:none; background:#3b0764; border-color:#c084fc; color:#f3e8ff;">👁️ 인과율 조작 (D1 맞교환)</button>' +
          '<button id="settle-dice-btn" onclick="settleModularDice()" style="display:none; background:#14532d; border-color:#22c55e;">⚖️ 결과 확정</button>' +
          '<button onclick="document.getElementById(\'dice-modal\').classList.add(\'hidden\')">닫기</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  } else {
    modal.classList.remove('hidden');
    document.getElementById('dice-result-text').innerText = '배율을 선택하고 주사위를 굴리세요.';
    document.getElementById('roll-dice-btn').style.display = 'inline-block';
    document.getElementById('swap-dice-btn').style.display = 'none';
    document.getElementById('settle-dice-btn').style.display = 'none';
    setDiceBet(1);
  }
}

function calcModularScore(d1, d2) {
  const modScore = (d1 * d2) % 7;
  const sum = d1 + d2;
  const fibBonus = (sum === 5 || sum === 8) ? 2 : 0;
  const isCursedFour = (sum === 4);
  return { total: modScore + fibBonus, modScore: modScore, fibBonus: fibBonus, isCursedFour: isCursedFour };
}

function renderDiceFaces() {
  if (!currentDiceState) return;
  const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  document.getElementById('p-dice-1').innerText = diceFaces[currentDiceState.p1 - 1] + currentDiceState.p1;
  document.getElementById('p-dice-2').innerText = diceFaces[currentDiceState.p2 - 1] + currentDiceState.p2;
  document.getElementById('n-dice-1').innerText = diceFaces[currentDiceState.n1 - 1] + currentDiceState.n1;
  document.getElementById('n-dice-2').innerText = diceFaces[currentDiceState.n2 - 1] + currentDiceState.n2;
}

function playBloodDice() {
  if (diceRollingNow || npcHP <= 0 || playerHP <= 0) return;
  if (diceBetMultiplier === 2 && playerHP <= 40) setDiceBet(1);
  diceRollingNow = true;
  swapUsedThisTurn = false;

  if (typeof playUnlockSound === 'function') playUnlockSound();

  const els = ['p-dice-1', 'p-dice-2', 'n-dice-1', 'n-dice-2'].map(function(id) {
    return document.getElementById(id);
  });
  els.forEach(function(el) {
    if (el) {
      el.classList.remove('dice-rolling');
      void el.offsetWidth;
      el.classList.add('dice-rolling');
    }
  });

  document.getElementById('dice-result-text').innerText = '운명의 눈금이 구르는 중...';

  setTimeout(function() {
    currentDiceState = {
      p1: Math.floor(Math.random() * 6) + 1,
      p2: Math.floor(Math.random() * 6) + 1,
      n1: Math.floor(Math.random() * 6) + 1,
      n2: Math.floor(Math.random() * 6) + 1
    };

    renderDiceFaces();

    document.getElementById('roll-dice-btn').style.display = 'none';
    document.getElementById('swap-dice-btn').style.display = 'inline-block';
    document.getElementById('settle-dice-btn').style.display = 'inline-block';
    document.getElementById('dice-result-text').innerHTML =
      '암산하세요! (D1 × D2) mod 7 + 피보나치(합 5,8 시 +2)<br>' +
      '<span style="color:#c084fc;">유리하다면 [결과 확정], 불리하다면 [인과율 조작]으로 D1을 맞바꾸세요!</span>';

    diceRollingNow = false;
  }, 480);
}

function swapFirstDice() {
  if (!currentDiceState || swapUsedThisTurn) return;
  swapUsedThisTurn = true;
  if (typeof playSirenSound === 'function') playSirenSound();

  const temp = currentDiceState.p1;
  currentDiceState.p1 = currentDiceState.n1;
  currentDiceState.n1 = temp;

  renderDiceFaces();
  document.getElementById('swap-dice-btn').style.display = 'none';
  document.getElementById('dice-result-text').innerHTML =
    '<span style="color:#e879f9;">👁️ 인과율 조작 완료! 양측의 첫 번째 주사위(D1)가 뒤바뀌었습니다. [결과 확정]을 누르세요!</span>';
}

function settleModularDice() {
  if (!currentDiceState) return;

  const pRes = calcModularScore(currentDiceState.p1, currentDiceState.p2);
  const nRes = calcModularScore(currentDiceState.n1, currentDiceState.n2);

  let curseLog = '';
  if (pRes.isCursedFour || nRes.isCursedFour) {
    playerHP -= 15;
    npcHP -= 15;
    curseLog = ' [💀저주의 합 4 발동: 양측 HP -15]';
  }

  const winDmg = 35 * diceBetMultiplier;
  const winHeal = 10 * diceBetMultiplier;
  const loseDmg = 20 * diceBetMultiplier;
  const resEl = document.getElementById('dice-result-text');

  if (pRes.total > nRes.total) {
    npcHP -= winDmg;
    playerHP += winHeal;
    isPoisoned = false;
    document.body.classList.remove('poisoned');
    triggerHorrorEffect(true);

    resEl.innerHTML = '<span style="color:#4ade80;">승리! (' + pRes.total + '점 vs ' + nRes.total + '점)' + curseLog + ' — 적 HP -' + winDmg + ' / 내 HP +' + winHeal + '</span>';
    appendSystemLog('🎲 [모듈러 다이스 승리!] (' + pRes.total + '점 vs ' + nRes.total + '점)' + curseLog + ' 최효선 HP -' + winDmg + ', 내 체력 +' + winHeal + ' & 독소 해독!');
  } else if (pRes.total < nRes.total) {
    playerHP -= loseDmg;
    if (typeof playShockSound === 'function') playShockSound();
    triggerHorrorEffect(false);

    resEl.innerHTML = '<span style="color:#f87171;">패배! (' + pRes.total + '점 vs ' + nRes.total + '점)' + curseLog + ' — 내 HP -' + loseDmg + '</span>';
    appendSystemLog('🎲 [모듈러 다이스 패배!] (' + pRes.total + '점 vs ' + nRes.total + '점)' + curseLog + ' 도박의 대가로 내 체력 -' + loseDmg + '!');
  } else {
    resEl.innerHTML = '<span style="color:#fde047;">무승부! (' + pRes.total + '점 vs ' + nRes.total + '점)' + curseLog + ' — 피해 없음</span>';
    appendSystemLog('🎲 [모듈러 다이스 무승부!] (' + pRes.total + '점 vs ' + nRes.total + '점)' + curseLog + ' 팽팽한 긴장 속에 판이 종료됩니다.');
  }

  currentDiceState = null;
  document.getElementById('roll-dice-btn').style.display = 'inline-block';
  document.getElementById('swap-dice-btn').style.display = 'none';
  document.getElementById('settle-dice-btn').style.display = 'none';

  updateHP();
}
// =========================================================
// 🤯 10. 플레이어 멘탈 붕괴 & 제4의 벽 파괴 악질 기믹 4종
// =========================================================

// [기믹 1] 마우스를 피해서 도망치는 전투 버튼 (광기 각성 시)
document.addEventListener('DOMContentLoaded', () => {
  const combatBar = document.getElementById('combat-bar');
  if (combatBar) {
    combatBar.addEventListener('mouseover', (e) => {
      if (playerMadness && e.target.tagName === 'BUTTON' && Math.random() < 0.35) {
        const rx = (Math.random() - 0.5) * 90;
        const ry = (Math.random() - 0.5) * 45;
        e.target.style.transform = `translate(${rx}px, ${ry}px)`;
        setTimeout(() => { e.target.style.transform = ''; }, 700);
      }
    });
  }

  // [기믹 2] 채팅 입력창 강제 빙의 타이핑 (독소 감염 또는 광기 시)
  const userInput = document.getElementById('user-input');
  const possessedTexts = [
    "제발 저를 영원히 이 병실에 가둬주세요...",
    "1910년 그날, 제가 모든 것을 팔아넘겼습니다...",
    "최효선 간호사님, 마취 없이 제 심장을 도려내 주세요...",
    "도망칠 수 없어... 여기가 내 무덤이야..."
  ];
  let hijackIdx = 0;
  let currentHijackStr = "";

  if (userInput) {
    userInput.addEventListener('input', (e) => {
      if ((isPoisoned || playerMadness) && Math.random() < 0.45) {
        if (!currentHijackStr) {
          currentHijackStr = possessedTexts[Math.floor(Math.random() * possessedTexts.length)];
          hijackIdx = 0;
        }
        hijackIdx++;
        userInput.value = currentHijackStr.slice(0, hijackIdx);
        userInput.style.color = '#ef4444';
        if (hijackIdx >= currentHijackStr.length) {
          currentHijackStr = "";
          hijackIdx = 0;
        }
      } else {
        userInput.style.color = '#fff';
      }
    });
  }

  // [기믹 4] 독소 감염 상태에서 자물쇠 비밀번호 입력 시 숫자가 기괴하게 변조됨
  const pwInput = document.getElementById('password-input');
  if (pwInput) {
    pwInput.addEventListener('input', () => {
      if (isPoisoned && pwInput.value.length === 4) {
        setTimeout(() => {
          if (isPoisoned && pwInput.value !== '0815') {
            pwInput.value = '0815';
            appendSystemLog('👁️ [시각 왜곡] 독소 때문에 손가락이 제멋대로 움직여 비밀번호가 "0815"로 뒤틀렸습니다! 진정제로 독을 해독하세요!');
          }
        }, 450);
      }
    });
  }
});

// [기믹 3] 제4의 벽 파괴: 가짜 시스템 치명적 오류 팝업
function triggerFakeSystemCrash() {
  if (document.getElementById('fake-crash-popup') || playerHP <= 0 || npcHP <= 0) return;
  if (typeof playSirenSound === 'function') playSirenSound();

  const popup = document.createElement('div');
  popup.id = 'fake-crash-popup';
  popup.style.cssText =
    'position:fixed; top:28%; left:50%; transform:translate(-50%, -50%); width:360px; ' +
    'background:#18181b; border:2px solid #ef4444; box-shadow:0 0 40px rgba(220,38,38,0.9); ' +
    'z-index:110; font-family:monospace; color:#f4f4f5; border-radius:4px; overflow:hidden;';

  popup.innerHTML =
    '<div style="background:#991b1b; padding:6px 12px; font-weight:bold; font-size:12px; display:flex; justify-content:space-between;">' +
      '<span>⚠️ GYEONGSEONG_OS.EXE - 치명적 뇌신경 오류</span>' +
      '<span style="cursor:pointer;" onclick="closeFakeCrash(true)">✕</span>' +
    '</div>' +
    '<div style="padding:18px; font-size:13px; line-height:1.6; text-align:center;">' +
      '피험자의 전두엽에서 극심한 죄책감과 광기가 감지되었습니다.<br>' +
      '<b style="color:#fca5a5;">[경고]</b> 최효선이 당신의 브라우저 제어권을 탈취했습니다.' +
      '<div style="margin-top:16px;">' +
        '<button onclick="closeFakeCrash(false)" style="background:#7f1d1d; border-color:#ef4444; padding:6px 20px;">속죄하기 (확인)</button>' +
      '</div>' +
    '</div>';

  document.body.appendChild(popup);
}

function closeFakeCrash(triedToClose) {
  const popup = document.getElementById('fake-crash-popup');
  if (popup) popup.remove();

  if (triedToClose) {
    triggerJumpscare('도망칠 수 없어');
    playerHP -= 8;
    updateHP();
    appendSystemLog('🩸 [시스템 경고] 창을 닫으려다 신경 역류가 발생했습니다! (체력 -8)');
  } else {
    appendTypewriterMessage('최효선', '(모니터 너머 당신의 눈을 똑바로 응시하며) ...소용없어요. "확인"을 눌러도 이 악몽은 끝나지 않으니까요.');
  }
}

// 플레이어 체력이 55 이하이거나 광기 상태일 때 28초마다 가짜 시스템 오류 발동
setInterval(() => {
  if (nurseAppeared && (playerMadness || playerHP <= 55) && playerHP > 10 && npcHP > 0) {
    triggerFakeSystemCrash();
  }
}, 28000);

// =========================================================
// 🕷️ 11. 최효선의 달콤한 유혹과 통수 배신 엔딩 (이용 후 나락 루트)
// =========================================================
let nurseAffection = 0;
let romanceBroken = false;
let betrayalTrapReady = false;

// 1) 공격 감지: 초반에 공격하면 유혹 연기조차 하지 않고 적대 모드로 고정
const originalAttackNPC = attackNPC;
attackNPC = async function(type) {
  if (!romanceBroken && (type === 'scalpel' || type === 'expose')) {
    romanceBroken = true;
    appendSystemLog('💔 [연기 중단] 최효선에게 칼날을 겨누자 그녀가 차갑게 비웃습니다. "흥, 어차피 구슬려 먹을 가치도 없는 짐승이었군요."');
  }
  await originalAttackNPC(type);
};

// 2) 다정한 대화 시 힌트를 다 퍼주며 신뢰를 쌓는 척 유혹
const originalSendMessage = sendMessage;
sendMessage = async function() {
  const input = document.getElementById('user-input');
  const rawText = input ? input.value.trim() : '';

  if (rawText && nurseAppeared && npcHP > 0 && playerHP > 0) {
    const loveKeywords = ['사랑', '좋아', '미안', '용서', '속죄', '구원', '함께', '지켜', '예쁘', '아름답', '손잡', '안아', '상처', '불쌍', '가엾', '도와'];
    const isSincere = loveKeywords.some(kw => rawText.includes(kw));

    if (isSincere && !romanceBroken && npcHP === maxNpcHP) {
      nurseAffection++;
      if (typeof playHeartbeatSound === 'function') playHeartbeatSound();

      if (nurseAffection === 1) {
        appendSystemLog('🌹 [호감 1/3] 최효선이 메스를 내리며 눈시울을 붉힙니다. "당신... 다른 죄인들과는 다르군요."');
        appendTypewriterMessage('최효선', '(수줍은 듯 고개를 숙이며) 사실 저도 이 지옥에 갇힌 피해자예요... 왼쪽 비밀 금고 번호는 [1648]이에요. 당신이 열어서 안의 무기를 챙겨주세요.');
        input.value = '';
        return;
      } else if (nurseAffection === 2) {
        appendSystemLog('🌹 [호감 2/3] 최효선이 당신의 곁으로 바짝 다가와 속삭입니다.');
        appendTypewriterMessage('최효선', '(당신의 손을 살짝 스치며) 우리 둘이 함께라면 나갈 수 있어요. 중앙 자물쇠에 [1242]를 적고 "잠금 해제" 대신 "닫기"를 누르면 열려요... 부디 절 버리지 마세요.');
        input.value = '';
        return;
      } else if (nurseAffection >= 3 && !betrayalTrapReady) {
        betrayalTrapReady = true;
        if (npcStatus) npcStatus.innerText = '간호사 최효선 (💕 당신만을 믿는 연인?)';
        appendSystemLog('💕 [유혹 완료] 최효선이 당신의 품에 기대며 모든 퍼즐을 풀어준 당신에게 함께 나가자고 애원합니다!');

        const combatBar = document.getElementById('combat-bar');
        if (combatBar && !document.getElementById('betrayal-love-btn')) {
          const loveBtn = document.createElement('button');
          loveBtn.id = 'betrayal-love-btn';
          loveBtn.innerText = '🌹 최효선을 품에 안고 함께 탈출한다 (순애 엔딩?)';
          loveBtn.style.cssText = 'background: linear-gradient(90deg, #831843, #be185d); border: 1px solid #f472b6; color: #fbcfe8; box-shadow: 0 0 18px rgba(244, 114, 182, 0.75);';
          loveBtn.onclick = triggerSweetBetrayalEnding;
          combatBar.appendChild(loveBtn);
        }
        input.value = '';
        return;
      }
    }
  }

  await originalSendMessage();
};

// 3) 달콤한 애정 씬으로 방심시킨 직후 통수 + 2.5초 발악 QTE
function triggerSweetBetrayalEnding() {
  if (!betrayalTrapReady) return;
  if (typeof playHeartbeatSound === 'function') playHeartbeatSound();
  clearInterval(timerInterval);

  // 1단계: 먼저 달콤한 로맨스 연출로 경계심 해제
  if (npcStatus) npcStatus.innerText = '간호사 최효선 (💋 붉은 입맞춤)';
  appendSystemLog('💋 [애정 씬] 어두운 병실의 정적 속에서 최효선이 당신의 목을 끌어안고 입술을 맞춥니다...');
  appendTypewriterMessage('최효선', '(당신의 뺨을 부드럽게 감싸 쥐며 뜨거운 숨결로 속삭인다) "...이제 우리 둘을 막을 사람은 아무도 없어요. 영원히 함께해요, 내 사랑."');

  // 2.8초 뒤, 입맞춤이 끝나자마자 본색을 드러내며 마취 주사 투여!
  setTimeout(() => {
    if (typeof playShockSound === 'function') playShockSound();

    if (charLayer) charLayer.classList.add('enraged');
    if (nurseImg) {
      nurseImg.src = 'images/nurse_enraged.jpg';
      nurseImg.onerror = function() { this.src = 'images/nurse.jpg'; };
    }
    if (npcStatus) npcStatus.innerText = '간호사 최효선 (🕷️ 배신의 본색)';
    triggerHorrorEffect(true);

    appendSystemLog('💉 [치명적 배신!] 입술이 떨어지는 그 순간, 그녀가 당신의 목덜미에 신경 마취 주사를 꽂았습니다!');

    // 2.5초 최후의 발악 QTE 오버레이 생성
    const qteBox = document.createElement('div');
    qteBox.id = 'betrayal-qte-overlay';
    qteBox.style.cssText =
      'position:fixed; inset:0; background:rgba(30,0,0,0.92); backdrop-filter:blur(6px); ' +
      'z-index:120; display:flex; flex-direction:column; justify-content:center; align-items:center; ' +
      'text-align:center; padding:24px; animation:shakeScreen 0.3s infinite;';

    qteBox.innerHTML =
      '<div style="color:#ef4444; font-size:14px; font-weight:bold; letter-spacing:3px; margin-bottom:8px;">⚠️ LAST STAND // 2.5 SECONDS</div>' +
      '<h2 style="color:#fff; font-size:26px; margin-bottom:12px;">의식이 끊어지기 직전, 최후의 발악!</h2>' +
      '<p style="color:#fecaca; font-size:15px; margin-bottom:22px;">비웃으며 문밖으로 걸어 나가는 최효선의 발목을 붙잡으세요!</p>' +
      '<div style="width:280px; height:8px; background:#27272a; border-radius:4px; overflow:hidden; margin-bottom:24px;">' +
        '<div id="betrayal-bar" style="width:100%; height:100%; background:#ef4444; transition:width 2.5s linear;"></div>' +
      '</div>' +
      '<button id="grab-ankle-btn" style="padding:16px 28px; font-size:17px; background:#991b1b; border:2px solid #fbbf24; color:#fef08a; box-shadow:0 0 25px rgba(239,68,68,0.9);">' +
        '🩸 피 묻은 손으로 그녀의 발목을 움켜쥔다!' +
      '</button>';

    document.body.appendChild(qteBox);

    setTimeout(() => {
      const bar = document.getElementById('betrayal-bar');
      if (bar) bar.style.width = '0%';
    }, 30);

    let resolved = false;

    // 성공 시: 발악 끝에 기어 나갔지만 문밖은 지옥행
    document.getElementById('grab-ankle-btn').onclick = function() {
      if (resolved) return;
      resolved = true;
      clearTimeout(failTimer);
      qteBox.remove();
      if (typeof playSirenSound === 'function') playSirenSound();
      triggerHorrorEffect(true);

      showEnding(
        '🔥 [이중 반전 지옥 엔딩] 발악 끝에 열어젖힌 지옥의 아가리',
        '달콤한 입맞춤에 취해 있던 찰나 목덜미를 찌른 마취 독소. 의식이 끊어지기 0.1초 전, 당신은 마지막 악력으로 최효선의 발목을 낚아채 바닥에 내동댕이쳤다!\n' +
        '비명을 지르는 그녀를 병실 안쪽으로 밀어 넣고, 당신은 피를 토하며 홀로 철문 밖 어두운 복도로 기어 나오는 데 성공했다.\n\n' +
        '"하아... 하아... 내가 이겼어. 살아남았다...!"\n' +
        '거친 숨을 몰아쉬며 복도 끝 거대한 비상구 문을 힘껏 열어젖힌 순간, 차가운 새벽 공기 대신 고막을 찢는 수만 명의 비명소리와 시뻘건 유황 불길이 얼굴을 덮쳤다.\n' +
        '문밖에는 세상도, 하늘도 없었다. 끝없는 나락으로 떨어지는 절벽뿐이었다.\n\n' +
        '등 뒤 철문 창살 너머에서, 피투성이가 된 최효선이 배를 잡고 광기 어린 폭소를 터뜨렸다.\n' +
        '"아하하하!! 키스 한 번에 정신이 팔려서 기어 나간 곳이 어디인지 봐요, 매국노 나리! 거긴 1910년의 죄인들이 영원히 불타는 지옥의 아가리예요! 제 발로 걸어 들어가 주니 수고를 덜었네요!"\n\n' +
        '발밑의 바닥이 무너지며, 당신은 그녀의 웃음소리를 마지막으로 영원한 지옥의 불길 속으로 추락했다.'
      );
    };

    // 실패 시: 병실에 갇히는 통수 배드 엔딩
    const failTimer = setTimeout(() => {
      if (resolved) return;
      resolved = true;
      qteBox.remove();

      showEnding(
        '🕷️ [통수 배드 엔딩] 독거미의 입맞춤, 이용당한 호구의 나락',
        // ... (기존 11번 마지막 내용) ...
      );
    }, 2500);
  }, 2800);
}
// =========================================================
// =========================================================
// 🕸️ 12. 스파이 공범 '서진우' & 애증의 삼각관계 → 최후의 지옥 반전
// =========================================================
let rivalHP = 90;
const maxRivalHP = 90;
let rivalAppeared = false;
let spyExposed = false;       // 서진우가 효선과 한패임이 폭로되었는지 여부
let rivalAwakened = false;    // 플레이어가 금고 증거로 서진우를 설득했는지 여부
let fakeCoopCount = 0;

function updateRivalHP() {
  rivalHP = Math.max(0, Math.min(maxRivalHP, rivalHP));
  const txt = document.getElementById('rival-hp-text');
  const bar = document.getElementById('rival-hp-bar');
  if (txt) txt.innerText = rivalHP;
  if (bar) bar.style.width = `${(rivalHP / maxRivalHP) * 100}%`;

  if (rivalHP <= 0 && rivalAppeared) {
    rivalAppeared = false;
    appendSystemLog('💀 [서진우 사망] 서진우가 피를 토하며 쓰러졌습니다. 최효선이 비웃으며 박수를 칩니다.');
  }
}

// 1) 최효선 등장 시 스파이 공범 서진우도 함께 등장
const _prevInspectObject = inspectObject;
inspectObject = async function(objType) {
  const wasFirst = !nurseAppeared;
  await _prevInspectObject(objType);

  if (wasFirst && !rivalAppeared) {
    rivalAppeared = true;
    const rivalBox = document.getElementById('rival-hp-box');
    if (rivalBox) rivalBox.classList.remove('hidden');

    setTimeout(() => {
      appendSystemLog('⛓️ [제3의 인물 등장] 어둠 속 철창에서 죄수 [서진우]가 피 묻은 손목을 풀며 걸어 나옵니다.');
      appendTypewriterMessage('서진우', '(낮게 가라앉은 목소리로 곁에 서며) "...같은 1910년의 빚을 졌군. 서로 등 뒤를 맡길 사이는 아니지만, 저 여자를 상대하려면 당분간은 손을 잡는 게 낫겠어."');

      const combatBar = document.getElementById('combat-bar');
      if (combatBar && !document.getElementById('rival-coop-btn')) {
        const coopBtn = document.createElement('button');
        coopBtn.id = 'rival-coop-btn';
        coopBtn.innerText = '🤝 서진우와 합동 공조하기';
        coopBtn.style.cssText = 'background:#1e3a8a; border-color:#60a5fa; color:#dbeafe;';
        coopBtn.onclick = handleRivalInteraction;
        combatBar.appendChild(coopBtn);
      }
    }, 1100);
  }
};

// 2) 공조 진행 & 삼각관계 폭로 트리거
function handleRivalInteraction() {
  if (!rivalAppeared || playerHP <= 0 || npcHP <= 0) return;

  // 아직 정체가 폭로되기 전 (위장 공조 단계)
  if (!spyExposed) {
    fakeCoopCount++;
    npcHP -= 18;
    playShockSound();
    triggerHorrorEffect(true);
    appendSystemLog(`🤝 [위장 공조 ${fakeCoopCount}회] 서진우가 최효선의 시선을 끄는 사이 당신이 메스로 베었습니다! (최효선 HP -18)`);
    appendTypewriterMessage('서진우', '(메스 끝의 피를 털어내며 덤덤하게) "호흡이 나쁘지 않네. 감상은 나중에 하고, 빈틈이 열렸을 때 끝을 내자고."');
    updateHP();

    // 트리거 발동: 공조 2회 이상 또는 최효선 HP 80 이하일 때 본색 폭로!
    if (fakeCoopCount >= 2 || npcHP <= 80) {
      spyExposed = true;
      playSirenSound();
      triggerJumpscare('배신의 공범');

      setTimeout(() => {
        appendSystemLog('🎭 [충격 반전! 삼각관계 개막] 최효선이 웃음을 터뜨리자, 서진우가 당신의 등 뒤에 차가운 칼끝을 겨눕니다!');
        appendTypewriterMessage('최효선', '(서진우의 턱을 손가락으로 쓸어내리며) "진우 씨, 이제 호구 놀이는 그만해요. 이리 와서 내 곁에 서야죠?"');
        appendTypewriterMessage('서진우', '(칼을 쥔 손에 힘을 주면서도 복잡한 시선으로 당신을 훑는다) "...미안하게 됐어. 처음부터 효선이 쪽 사람이었거든. 다만, 같이 구르면서 묘하게 정이 들었나 봐. 단숨에 찌르기가 망설여지는 걸 보니."');

        const btn = document.getElementById('rival-coop-btn');
        if (btn) {
          btn.innerText = '📜 비밀 금고의 진실로 서진우 설득하기 (금고 해제 필수)';
          btn.style.cssText = 'background:#581c87; border-color:#c084fc; color:#f3e8ff;';
        }

        const combatBar = document.getElementById('combat-bar');
        if (combatBar && !document.getElementById('spy-betray-end-btn')) {
          const dieBtn = document.createElement('button');
          dieBtn.id = 'spy-betray-end-btn';
          dieBtn.innerText = '💔 배신당한 채 두 사람에게 항복한다';
          dieBtn.style.cssText = 'background:#4c0519; border-color:#fb7185; color:#ffe4e6;';
          dieBtn.onclick = triggerSpyBetrayalNarakEnding;
          combatBar.appendChild(dieBtn);
        }
      }, 600);
    }
    return;
  }

  // 정체 폭로 후: 금고(1648)를 열어 진실을 찾았을 때만 서진우 구원 & 동반 탈출 가능!
  if (spyExposed && !rivalAwakened) {
    if (!safeUnlocked) {
      playerHP -= 15;
      updateHP();
      triggerHorrorEffect(false);
      appendSystemLog('⚠️ [설득 실패] 증거가 없어 서진우가 흔들리지 않습니다! 빈틈을 찔려 체력 -15! (원장의 비밀 금고를 먼저 여세요!)');
      appendTypewriterMessage('서진우', '(차갑게 칼날을 고쳐 쥐며) "헛소리 집어치워. 근거도 없는 이간질에 넘어갈 만큼 어수룩하지 않아."');
    } else {
      rivalAwakened = true;
      playUnlockSound();
      appendSystemLog('🔓 [각성 & 진정한 공조] 금고에서 나온 [처분 대상자 명단]에 서진우의 이름까지 적혀 있는 것을 본 서진우가 경악합니다!');
      appendTypewriterMessage('서진우', '(명단을 구겨 쥐고 서늘한 눈빛으로 최효선을 노려본다) "...날 방패막이로 쓰고 마지막엔 함께 폐기할 셈이었군. 거래는 끝났어. 이번엔 진짜로 등 뒤를 맡기지."');

      const btn = document.getElementById('rival-coop-btn');
      if (btn) {
        btn.innerText = '🚪 서진우와 함께 철문을 부수고 탈출한다! (동반 탈출)';
        btn.style.cssText = 'background:linear-gradient(90deg, #065f46, #059669); border:1px solid #34d399; color:#ecfdf5; box-shadow:0 0 18px rgba(52,211,153,0.7);';
      }
    }
    return;
  }

  // 각성 후 동반 탈출 실행 → 그러나 문밖은 더한 지옥!
  if (rivalAwakened) {
    triggerCoopEscapeIntoBiggerHellEnding();
  }
}

// 엔딩 A: 서진우에게 배신당해 죽고, 서진우마저 효선에게 버려져 나락행
function triggerSpyBetrayalNarakEnding() {
  clearInterval(timerInterval);
  if (typeof playShockSound === 'function') playShockSound();
  triggerHorrorEffect(true);

  showEnding(
    '🗡️ [삼각 배신 엔딩] 공범의 칼날과 버려진 장기말의 나락',
    '애증 어린 시선으로 망설이던 서진우는, 최효선이 귓가에 속삭이며 목덜미를 감싸 안자 결국 당신의 심장에 칼을 꽂았다.\n' +
    '"...악감정은 없어. 살아남으려면 어쩔 수 없었으니까." 피를 토하며 쓰러지는 당신의 시야 속에서, 서진우는 차갑게 숨을 고르며 최효선의 손을 잡았다.\n\n' +
    '하지만 그 순간—— 푹!! 최효선의 메스가 서진우의 목마저 깊숙이 꿰뚫었다!\n' +
    '"아하하하!! 어리석은 스파이 녀석, 네 쓸모도 방금 끝났어! 둘이서 지옥 밑바닥에서 사이좋게 썩어가렴!"\n\n' +
    '피투성이가 되어 나란히 쓰러진 당신과 서진우 위로 육중한 철문이 닫히며, 두 사람은 영원한 어둠의 나락으로 함께 추락했다.'
  );
}

// 엔딩 B: 서진우를 구원해 함께 방탈출에 성공했으나, 문밖에는 더 끔찍한 지옥이 기다림!
function triggerCoopEscapeIntoBiggerHellEnding() {
  clearInterval(timerInterval);
  if (typeof playSirenSound === 'function') playSirenSound();
  triggerHorrorEffect(true);

  showEnding(
    '🔥 [진·삼각 지옥 엔딩] 탈출한 자들을 맞이하는 심연의 대지옥',
    '금고의 비밀 명단으로 각성한 서진우와 당신은 최효선의 광기 어린 칼날을 뚫고, 마침내 육중한 중앙 철문의 빗장을 부수며 탈출에 성공했다!\n\n' +
    '"끝났군... 드디어 이 지긋지긋한 병실에서 빠져나왔어."\n' +
    '거친 숨을 몰아쉬며 서로의 어깨를 기댄 채 문밖으로 발을 내디딘 순간—— 두 사람의 얼굴에서 핏기가 싸늘하게 가셨다.\n\n' +
    '문밖에는 바깥세상도, 출구도 없었다. 끝없이 펼쳐진 핏빛 하늘 아래, 수만 개의 고문실과 용암처럼 끓어오르는 유황 불길, 그리고 "제2구역 피험자 입장"이라 적힌 거대한 지옥의 성문이 입을 벌리고 있었다.\n\n' +
    '부서진 철문 틈으로 피투성이가 된 최효선이 깔깔대며 손을 흔들었다.\n' +
    '"축하해요, 두 분! 겨우 1번 격리실을 탈출하셨네요? 이제 진짜 지옥이 시작되는 2번 구역에서 영원히 즐겨보세요, 아하하하!!"'
  );
}
// =========================================================
// 🏆 13. 전체 엔딩 수집 도감 시스템 (총 8종 / localStorage 저장)
// =========================================================
const ENDING_CATALOG = [
  { id: 'true_end', title: '⚖️ [진 엔딩] 거짓된 버튼을 거부한 자의 속죄', hint: '단서 3개를 모으고 정답(1242)을 적은 뒤 "닫기"를 누르세요.' },
  { id: 'hidden_altar', title: '🕳️ [히든 엔딩] 지하 심연의 제단과 피의 재림', hint: '포고문→약장→침대→약장 순서로 사물을 조사해 지하 계단을 여세요.' },
  { id: 'combat_dom', title: '🩸 [혈투 제압 엔딩] 뒤바뀐 주인과 밤의 감금', hint: '전투와 주사위 도박으로 최효선의 체력을 0으로 만드세요.' },
  { id: 'hallucination_0815', title: '🧠 [3단 반전 배드 엔딩] 0815의 환각, 수술대 위의 밀회', hint: '자물쇠에 함정 숫자(0815)를 입력하고 잠금 해제를 누르세요.' },
  { id: 'sweet_betrayal', title: '🕷️ [통수 배드 엔딩] 독거미의 입맞춤, 이용당한 호구의 나락', hint: '비폭력으로 최효선을 유혹한 뒤 마지막 QTE를 놓치세요.' },
  { id: 'double_hell', title: '🔥 [이중 반전 지옥 엔딩] 발악 끝에 열어젖힌 지옥의 아가리', hint: '최효선의 배신 직후 2.5초 발악 QTE에 성공해 탈출하세요.' },
  { id: 'triangle_betray', title: '🗡️ [삼각 배신 엔딩] 공범의 칼날과 버려진 장기말의 나락', hint: '서진우의 정체가 폭로된 뒤 두 사람에게 항복하세요.' },
  { id: 'triangle_hell', title: '🔥 [진·삼각 지옥 엔딩] 탈출한 자들을 맞이하는 심연의 대지옥', hint: '금고(1648)를 연 뒤 서진우를 설득해 함께 탈출하세요.' },
  { id: 'mobius_loop', title: '♾️ [진·뫼비우스의 띠 엔딩] 탈출조차 허락되지 않은 영원한 나락의 굴레', hint: '서진우를 먼저 제거/배신시킨 뒤 지옥에서 부활한 그와 재공조해 최후의 희생을 선택하세요.' },
  { id: 'beggar_end', title: '🥀 [저주 배드 엔딩] 구걸자의 말로 : 망가진 꼭두각시의 착각', hint: '추리 힌트 버튼을 3회 이상 눌러 망가진 상태로 정답(1242)을 입력해 닫기를 누르세요.' }
];

function getUnlockedEndings() {
  try {
    return JSON.parse(localStorage.getItem('gyeongseong_endings') || '[]');
  } catch (e) {
    return [];
  }
}

function updateDexCounter() {
  const unlocked = getUnlockedEndings();
  const countEl = document.getElementById('dex-count');
  if (countEl) countEl.innerText = unlocked.length;
}

// 기존 showEnding 함수를 확장해 엔딩 제목에 맞춰 도감 자동 해금
const _origShowEnding = showEnding;
showEnding = function(titleText, bodyText, isClear = false) {
  const matched = ENDING_CATALOG.find(item => titleText.includes(item.title.slice(0, 12)));
  if (matched) {
    const unlocked = getUnlockedEndings();
    if (!unlocked.includes(matched.id)) {
      unlocked.push(matched.id);
      localStorage.setItem('gyeongseong_endings', JSON.stringify(unlocked));
    }
    updateDexCounter();
  }
  _origShowEnding(titleText, bodyText, isClear);
};

// 도감 모달 열기
function openEndingDex() {
  const unlocked = getUnlockedEndings();
  let modal = document.getElementById('ending-dex-modal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'ending-dex-modal';
    modal.className = 'modal';
    document.body.appendChild(modal);
  }

  let listHTML = '';
  ENDING_CATALOG.forEach((end, idx) => {
    const isGot = unlocked.includes(end.id);
    listHTML +=
      '<div style="padding:10px 12px; border-radius:6px; border:1px solid ' + (isGot ? '#ef4444' : '#27272a') + '; background:' + (isGot ? 'rgba(127,29,29,0.22)' : '#09090b') + '; text-align:left;">' +
        '<div style="font-size:13px; font-weight:bold; color:' + (isGot ? '#fca5a5' : '#71717a') + ';">' +
          (idx + 1) + '. ' + (isGot ? end.title : '🔒 ??? (미수집 엔딩)') +
        '</div>' +
        '<div style="font-size:11.5px; color:#a1a1aa; margin-top:4px;">' +
          (isGot ? '✅ 수집 완료!' : '💡 힌트: ' + end.hint) +
        '</div>' +
      '</div>';
  });

  modal.innerHTML =
    '<div class="modal-content" style="width:480px; max-width:92%; max-height:85vh; overflow-y:auto;">' +
      '<h3 style="color:#fca5a5; margin-bottom:6px;">🏆 경성 제2병원 엔딩 도감 (' + unlocked.length + ' / 8)</h3>' +
      '<p style="font-size:12px; color:#a1a1aa; margin-bottom:14px;">달성한 엔딩은 브라우저에 영구 기록됩니다.</p>' +
      '<div style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;">' + listHTML + '</div>' +
      '<div class="modal-btns">' +
        '<button onclick="resetEndingDex()" style="font-size:12px; color:#a1a1aa;">기록 초기화</button>' +
        '<button onclick="document.getElementById(\'ending-dex-modal\').classList.add(\'hidden\')" class="btn-danger">닫기</button>' +
      '</div>' +
    '</div>';

  modal.classList.remove('hidden');
}

function resetEndingDex() {
  if (confirm('수집한 모든 엔딩 기록을 초기화하시겠습니까?')) {
    localStorage.removeItem('gyeongseong_endings');
    updateDexCounter();
    openEndingDex();
  }
}

document.addEventListener('DOMContentLoaded', updateDexCounter);

  
// =========================================================
// ♾️ 14. 서진우 심연 부활 & 배신 → 최효선 최후의 희생 (뫼비우스의 띠 루트)
// =========================================================
let rivalResurrected = false;
let abyssQuizSolved = false;
let finalBetrayalTriggered = false;

// 1) 서진우가 사망했거나 나락으로 떨어진 뒤, 일정 조건(최효선 광폭화 또는 체력 50 이하) 시 부활 이벤트 발생
setInterval(() => {
  if (!rivalResurrected && !rivalAppeared && nurseAppeared && npcHP > 0 && npcHP <= 55 && playerHP > 0) {
    rivalResurrected = true;
    playSirenSound();
    triggerJumpscare('지옥에서의 귀환');

    appendSystemLog('🔥 [심연의 균열] 나락으로 떨어졌던 서진우가 시뻘건 유황 불길과 함께 병실 바닥을 뚫고 다시 기어 올라왔습니다!');
    appendTypewriterMessage('서진우', '(반쯤 타버린 얼굴로 피눈물을 흘리며 최효선을 노려본다) "...지옥 문턱에서 돌아왔다, 효선아. 날 장기말처럼 버린 대가... 네 심장을 도려내서 갚아주지."');

    rivalHP = 110;
    const rivalBox = document.getElementById('rival-hp-box');
    if (rivalBox) rivalBox.classList.remove('hidden');
    updateRivalHP();

    // 심연의 퀴즈 버튼 생성 (서진우의 지옥 봉인을 완전히 풀기 위한 조건)
    const combatBar = document.getElementById('combat-bar');
    if (combatBar && !document.getElementById('abyss-quiz-btn')) {
      const quizBtn = document.createElement('button');
      quizBtn.id = 'abyss-quiz-btn';
      quizBtn.innerText = '👁️ 심연의 퀴즈 해독 (서진우의 복수 해방)';
      quizBtn.style.cssText = 'background:#3b0764; border:1px solid #d8b4fe; color:#f3e8ff; box-shadow:0 0 15px rgba(192,132,252,0.6);';
      quizBtn.onclick = openAbyssResurrectionQuiz;
      combatBar.appendChild(quizBtn);
    }
  }
}, 4000);

// 2) 서진우 부활 동기 완성: 심연의 퀴즈 모달
function openAbyssResurrectionQuiz() {
  if (abyssQuizSolved) return;

  const modal = document.createElement('div');
  modal.id = 'abyss-quiz-modal';
  modal.className = 'modal';
  modal.innerHTML =
    '<div class="modal-content" style="width:410px; border-color:#a855f7;">' +
      '<h3 style="color:#e9d5ff; margin-bottom:8px;">👁️ 심연의 율법 퀴즈</h3>' +
      '<p style="font-size:13px; color:#d4d4d8; line-height:1.6; margin-bottom:14px;">' +
        '지옥의 사슬을 끊으려는 서진우의 기억을 깨우십시오.<br>' +
        '<b style="color:#fca5a5;">"1910년 8월 22일 조인되어, 8월 29일 공포됨으로써 대한제국의 국권을 상실하게 한 치욕의 조약 명칭(4글자)은?"</b>' +
      '</p>' +
      '<input type="text" id="abyss-quiz-input" maxlength="4" placeholder="****" style="letter-spacing:4px; font-size:18px;">' +
      '<div class="modal-btns">' +
        '<button onclick="checkAbyssQuiz()" class="btn-danger">봉인 해제</button>' +
        '<button onclick="document.getElementById(\'abyss-quiz-modal\').remove()">닫기</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);
}

function checkAbyssQuiz() {
  const ans = document.getElementById('abyss-quiz-input').value.trim();
  const modal = document.getElementById('abyss-quiz-modal');
  if (modal) modal.remove();

  if (ans === '한일병합' || ans === '경술국치') {
    abyssQuizSolved = true;
    playUnlockSound();
    appendSystemLog('⛓️‍💥 [심연 해방] 서진우의 원한이 완전히 깨어났습니다! 이제 그와 재공조해 최효선을 칠 수 있습니다.');
    appendTypewriterMessage('서진우', '(검붉은 기운을 내뿜으며 당신을 본다) "적의 적은 동지라 했지. 일단 저 여자부터 끝장내자... 그다음 일은 그때 생각하자고."');

    const btn = document.getElementById('abyss-quiz-btn');
    if (btn) {
      btn.innerText = '⚔️ 부활한 서진우와 재공조 일격 (최효선 압박)';
      btn.style.cssText = 'background:#7f1d1d; border:1px solid #fbbf24; color:#fef08a;';
      btn.onclick = executeRebornCoopAttack;
    }
  } else {
    playerHP -= 18;
    updateHP();
    playShockSound();
    triggerHorrorEffect(false);
    appendSystemLog('💥 [퀴즈 오답] 지옥의 사슬이 역류하여 체력 -18 피해를 입었습니다!');
  }
}

// 3) 재공조 공격 → 필연적인 배신 → 최효선의 각성(둘 다 죽일 힘 획득) & 최후 선택지
function executeRebornCoopAttack() {
  if (finalBetrayalTriggered || playerHP <= 0 || npcHP <= 0) return;
  finalBetrayalTriggered = true;

  playShockSound();
  triggerHorrorEffect(true);
  npcHP = Math.max(15, npcHP - 40);
  updateHP();

  appendSystemLog('⚔️ [재공조 급습] 당신과 부활한 서진우가 최효선을 구석으로 몰아넣었습니다!');

  setTimeout(() => {
    playSirenSound();
    triggerJumpscare('필연의 배신');
    appendSystemLog('🗡️ [배신의 본능] 승리가 눈앞에 오자, 서진우가 독차지하기 위해 당신의 옆구리를 찌르려 칼을 휘둘렀고 당신 역시 그를 방패로 밀쳐냈습니다!');
    appendTypewriterMessage('서진우', '(이를 악물며) "미안하지만 문은 한 명만 통과할 수 있어! 네가 대신 미끼가 돼라!"');

    setTimeout(() => {
      // 최효선이 두 남자의 추악한 배신을 비웃으며 [심연의 단두대] 권능 획득
      if (charLayer) charLayer.classList.add('enraged');
      if (npcStatus) npcStatus.innerText = '간호사 최효선 (👑 심연의 심판자 각성)';
      appendSystemLog('👑 [최효선 각성] 두 사람의 추악한 배신을 지켜본 최효선이 피를 흡수하며 [둘 다 즉시 처형할 수 있는 권능]을 손에 넣었습니다!');
      appendTypewriterMessage('최효선', '(피투성이가 된 채 광기 어린 성녀처럼 두 팔을 벌린다) "아하하하!! 역시 인간이란 추악해! 방금 너희들의 배신 덕분에 내 봉인이 완전히 풀렸어. 지금 당장 둘 다 찢어 죽일 수 있지만... 마지막 자비를 베풀어 줄게."');
      appendTypewriterMessage('최효선', '(서늘하게 미소 지으며) "살아남으려면 모든 걸 포기하고 희생을 바쳐. 네가 직접 이 남자를 제물로 바치든가, 아니면 나와 함께 영원히 썩어가든가!"');

      // 최후의 2가지 희생 선택지 버튼 출력
      const combatBar = document.getElementById('combat-bar');
      if (combatBar) {
        combatBar.innerHTML = ''; // 기존 전투 버튼 모두 비활성화(모든 것 포기)

        const sacRivalBtn = document.createElement('button');
        sacRivalBtn.innerText = '🩸 [희생 선택 1] 서진우를 제물로 바치고 모든 기억을 버린 채 탈출한다';
        sacRivalBtn.style.cssText = 'background:#7f1d1d; border:1px solid #ef4444; color:#fff; width:100%; margin-bottom:6px;';
        sacRivalBtn.onclick = () => triggerMobiusLoopEnding('sacrifice_rival');

        const sacSelfBtn = document.createElement('button');
        sacSelfBtn.innerText = '⛓️ [희생 선택 2] 최효선의 칼날을 받아들이고 모든 것을 포기한다';
        sacSelfBtn.style.cssText = 'background:#3b0764; border:1px solid #c084fc; color:#f3e8ff; width:100%;';
        sacSelfBtn.onclick = () => triggerMobiusLoopEnding('sacrifice_self');

        combatBar.appendChild(sacRivalBtn);
        combatBar.appendChild(sacSelfBtn);
      }
    }, 1500);
  }, 1000);
}

// 4) 뫼비우스의 띠 엔딩: 어떻게 희생하고 탈출해도 다시 시작점으로 돌아오는 무한 지옥 루프
function triggerMobiusLoopEnding(choice) {
  clearInterval(timerInterval);
  if (typeof playHeartbeatSound === 'function') playHeartbeatSound();
  triggerHorrorEffect(true);

  const desc = choice === 'sacrifice_rival'
    ? '당신은 비명을 지르는 서진우를 최효선의 칼날 앞으로 밀어 넣고, 손에 쥔 무기와 단서, 이름마저 모두 버린 채 피투성이 철문 밖으로 기어 나갔다.\n\n' +
      '"하아... 드디어 탈출했어..." 눈부신 빛을 향해 문을 열어젖힌 순간——\n' +
      '코끝을 찌르는 짙은 소독약 냄새와 함께, 눈앞에 나타난 것은 바깥세상이 아니라 어둡고 축축한 [경성 제2병원 제1격리병실]의 천장이었다.\n\n'
    : '당신은 저항을 포기하고 최효선의 메스를 가슴으로 받아들였다. 그녀 역시 피눈물을 흘리며 당신의 곁에 쓰러져 함께 어둠 속으로 가라앉았다.\n\n' +
      '모든 고통과 기억이 지워진 줄 알았던 찰나, 귓가에 차가운 철문 닫히는 소리가 울리며 무거운 눈꺼풀이 떠졌다.\n' +
      '눈앞에는 또다시 낡은 약장과 철제 침대, 그리고 어둠 속에서 미소 짓는 간호사 최효선이 서 있었다.\n\n';

  showEnding(
    '♾️ [진·뫼비우스의 띠 엔딩] 탈출조차 허락되지 않은 영원한 나락의 굴레',
    desc +
    '구석의 철창에서는 피를 흘리는 서진우가 깨어나고 있었고, 벽면의 시계는 다시 [07:00]을 가리키며 째깍거리기 시작했다.\n' +
    '"어서 오세요, 매국노 나리. 이번엔 또 어떤 배신과 희생을 보여주실 건가요? 아하하하!!"\n\n' +
    '이곳에 출구 따위는 애초에 존재하지 않았다. 배신과 희생, 탈출과 추락이 영원히 맞물려 돌아가는 지옥의 뫼비우스의 띠만이 끝없이 이어질 뿐이었다.'
  );
}
// =========================================================
// 🕵️‍♀️ 15. 최효선 [이중간첩] 미스터리 추궁 이벤트
// =========================================================
let doubleAgentExposed = false;

// 단서 2개 이상 또는 금고 해제 후 대화 시 이중간첩 정체 추궁 가능
const _spyCheckSendMessage = sendMessage;
sendMessage = async function() {
  const input = document.getElementById('user-input');
  const txt = input ? input.value.trim() : '';

  if (txt && nurseAppeared && !doubleAgentExposed && (recordedClues.size >= 2 || safeUnlocked)) {
    const spyWords = ['스파이', '간첩', '밀정', '총독부', '경무국', '정체', '독립군', '친일', '거짓말'];
    if (spyWords.some(w => txt.includes(w))) {
      doubleAgentExposed = true;
      playSirenSound();
      triggerHorrorEffect(true);

      appendSystemLog('🕵️‍♀️ [정체 폭로!] 당신이 최효선의 가운 안쪽에 숨겨진 [조선총독부 경무국 암호 인장]과 [독립군 밀서]를 동시에 지적했습니다!');
      appendTypewriterMessage('최효선', '(웃음기를 싹 지우고 동공이 흔들리며 한발 물러선다) "...그걸 어떻게 봤죠? 내가 독립군 밀정인지, 총독부 특무대 스파이인지... 아하하, 이젠 나조차도 내가 어느 편인지 헷갈릴 지경인데!"');

      // 전투 바에 [이중간첩 심리 붕괴] 특수 버튼 추가
      const combatBar = document.getElementById('combat-bar');
      if (combatBar && !document.getElementById('double-agent-btn')) {
        const spyBtn = document.createElement('button');
        spyBtn.id = 'double-agent-btn';
        spyBtn.innerText = '🎭 이중간첩의 모순을 찌른다 (대규모 심리 피해)';
        spyBtn.style.cssText = 'background:#312e81; border:1px solid #818cf8; color:#e0e7ff;';
        spyBtn.onclick = exploitDoubleAgentIdentity;
        combatBar.appendChild(spyBtn);
      }
      input.value = '';
      return;
    }
  }
  await _spyCheckSendMessage();
};

function exploitDoubleAgentIdentity() {
  const btn = document.getElementById('double-agent-btn');
  if (btn) btn.remove();

  playShockSound();
  triggerHorrorEffect(true);
  npcHP -= 32;
  updateHP();

  appendSystemLog('🎭 [정체성 붕괴!] "독립군을 위한다면서 왜 총독부 인장을 지니고 있지?"라는 추궁에 최효선이 머리를 감싸 쥐며 극심한 혼란에 빠집니다! (최효선 HP -32)');
    appendTypewriterMessage('최효선', '(머리를 쥐어뜯으며 괴로워한다) "시끄러워! 난 나라를 위해... 아니, 살아남기 위해 그들을 팔았어... 그만해, 내 머릿속에서 나가!!"' )}
  // =========================================================
// =========================================================
// 🎭 16. 오리지널 세계관 통합 패치 (이중간첩 최효선 vs 감금된 친일 고위직들)
// =========================================================
let playerKarmaStack = 0;
let nurseKarmaStack = 45;

// 1) AI 프롬프트 설정 통일 (독립군 위장 이중간첩 최효선 vs 감금된 친일 고위직 플레이어 & 서진우)
if (typeof conversationHistory !== 'undefined' && conversationHistory.length > 0) {
  conversationHistory[0].content =
    '당신은 친일 고위직들이 감금된 경성 제2정신병원의 간호사 최효선입니다. ' +
    '겉으로는 독립군 밀정인 척했으나 사실은 양쪽을 오간 이중간첩(친일 스파이)이며, 감금된 친일 고위직(플레이어와 서진우)을 비웃고 약 올리며 잔혹한 심판과 대결을 펼칩니다. ' +
    '답변은 2문장 이내로 출력하고, 반드시 JSON으로만 응답하세요: {"dialogue": "대사", "emotion": "현재 감정 상태"}';
}

// 2) 업보 스택 누적 및 이중간첩 대결 대사 강화
function addPlayerKarma(amount, reason) {
  playerKarmaStack += amount;
  nurseKarmaStack += Math.floor(amount / 2);
  appendSystemLog('☠️ [업보 스택] ' + reason + ' (내 업보: ' + playerKarmaStack + ' / 최효선 업보: ' + nurseKarmaStack + ')');
}

const _karmaAttackHook = attackNPC;
attackNPC = async function(type) {
  if (type === 'scalpel') {
    addPlayerKarma(10, '피의 살상 행위');
  } else if (type === 'expose') {
    addPlayerKarma(5, '이중간첩 정체 폭로');
    appendTypewriterMessage('최효선', '(비릿하게 웃으며 약 올린다) "맞아요, 독립군을 돕는 척 뒤통수친 이중간첩이 바로 저예요! 그래봤자 이 정신병원에 갇힌 친일 고위직 나리들보다 죄가 무거울까요? 아하하!"');
  }
  await _karmaAttackHook(type);
};

// 3) 0815 함정 엔딩: 광복이 아닌 1910 한일병합의 죠스(심연) 엔딩
const _originalCheckEscape = checkEscape;
checkEscape = function() {
  const pwInput = document.getElementById('password-input');
  const pw = pwInput ? pwInput.value.trim() : '';

  if (pw === '0815') {
    const lockModal = document.getElementById('lock-modal');
    if (lockModal) lockModal.classList.add('hidden');
    clearInterval(timerInterval);
    if (typeof playSirenSound === 'function') playSirenSound();
    triggerHorrorEffect(true);

    showEnding(
      '🦈 [1910 한일병합의 죠스 엔딩] 광복(0815)이라는 달콤한 거짓',
      '1단계: 당신은 "0815"를 입력하고 광복의 빛이 쏟아지는 탈출구를 열어젖혔다고 믿었다!\n\n' +
      '2단계: 하지만 문 너머에서 입을 벌리고 있던 것은 해방의 빛이 아니라, 1910년 한일병합의 피비린내 나는 거대한 턱(심연의 죠스)이었다.\n' +
      '정신병원에 감금된 친일 고위직의 죄악과, 이중간첩 최효선의 업보가 맞물리며 병실 전체가 거대한 식인 덫처럼 닫혔다.\n\n' +
      '3단계: "아하하하!! 친일 고위직 나리가 감히 0815 광복을 꿈꾸셨어요? 독립군인 척하던 내 연기에 속아 스스로 1910년 한일병합의 아가리 속으로 걸어 들어오셨네요!"\n' +
      '당신의 업보 스택(' + playerKarmaStack + ')과 최효선의 업보(' + nurseKarmaStack + ')가 붉은 사슬이 되어, 두 죄인을 영원한 지옥의 심연 속으로 산 채로 삼켜버렸다.'
    );
    return;
  }

  _originalCheckEscape();
};
// =========================================================
// 🌀 19. 서진우 다중 배신 혼란 루프 & 이중간첩 최효선의 기괴한 붕괴
// =========================================================
let betrayalFlipCount = 0; // 서진우가 태세를 바꾼 횟수
let nurseChaosStage = 0;   // 최효선이 휘말리는 이상한 사건 단계

// 1) 서진우: 뜬금없이 등장해 배신을 여러 번 하고 당하며 플레이어를 혼란에 빠뜨리는 버튼
function triggerRivalMultiBetrayal() {
  if (!rivalAppeared || playerHP <= 0 || npcHP <= 0) return;
  betrayalFlipCount++;
  playSirenSound();

  if (betrayalFlipCount === 1) {
    // 1차 배신: 최효선의 조력자 본색 드러냄
    pHP_mod(-12);
    appendSystemLog('🎭 [1차 배신] 서진우가 갑자기 웃음을 터뜨리며 당신의 팔을 붙잡고 최효선에게 넘기려 합니다! (내 체력 -12)');
    appendTypewriterMessage('서진우', '(비릿하게 웃으며 최효선 옆에 선다) "미안한데, 난 처음부터 효선이 조력자였어. 여기까지 단서 모아주느라 수고했어."');
    appendTypewriterMessage('최효선', '(박수를 치며) "역시 진우 씨밖에 없어요! 자, 이제 저 녀석을 수술대에 묶어버려요~"');
  } else if (betrayalFlipCount === 2) {
    // 2차 반전: 최효선이 서진우를 배신하고, 서진우가 다시 플레이어 편으로 붙음
    npcHP -= 20;
    updateHP();
    appendSystemLog('⚡ [2차 역배신] 최효선이 서진우의 등에 주사를 꽂자, 분노한 서진우가 다시 당신 편으로 돌아서서 최효선을 찌릅니다! (최효선 HP -20)');
    appendTypewriterMessage('최효선', '(서진우를 발로 차며) "쓸모가 끝난 조력자는 폐기 처분이에요, 진우 씨!"');
    appendTypewriterMessage('서진우', '(피를 닦으며 당신 옆으로 기어 온다) "...저 미친 여자가 날 버렸어! 잠깐 휴전이야, 일단 저 여자부터 같이 치자고!"');
  } else if (betrayalFlipCount === 3) {
    // 3차 배신: 플레이어가 방심한 틈에 또 통수
    pHP_mod(-15);
    npcHP = Math.min(maxNpcHP, npcHP + 10);
    updateHP();
    appendSystemLog('🗡️ [3차 통수] 함께 공격하는 척하던 서진우가 또다시 당신의 뒤통수를 치고 최효선에게 아부합니다! (내 체력 -15 / 최효선 HP +10)');
    appendTypewriterMessage('서진우', '(비굴하게 웃으며) "효선아, 방금 건 연기였어! 내가 저 녀석 찔렀으니까 나만 살려줘!"');
  } else {
    // 4차 이상: 자기도 자기가 어느 편인지 헷갈리는 멘탈 붕괴
    npcHP -= 15;
    pHP_mod(-8);
    updateHP();
    appendSystemLog('🌀 [혼돈의 극치] 서진우가 비명을 지르며 최효선과 당신을 번갈아 공격합니다! 아무도 믿을 수 없습니다!');
    appendTypewriterMessage('서진우', '(머리를 감싸 쥐며) "나도 내가 누구 편인지 모르겠어! 다 죽이고 나 혼자 나갈 거야!!"');
  }
}

function pHP_mod(val) {
  playerHP += val;
  updateHP();
}

// 기존 서진우 공조 버튼을 [다중 배신 혼란] 이벤트와 연결
const _chaosCoopHook = handleRivalInteraction;
handleRivalInteraction = function() {
  if (spyExposed && betrayalFlipCount < 4) {
    triggerRivalMultiBetrayal();
    return;
  }
  _chaosCoopHook();
};

// 2) 이중간첩 최효선이 후반부에 온갖 이상한 일에 휘말리는 기괴한 현상 루프
setInterval(() => {
  if (!nurseAppeared || npcHP <= 0 || playerHP <= 0) return;

  // 단서가 2개 이상이거나 시간이 4분(240초) 이하로 떨어지면 기이한 현상 시작
  if (recordedClues.size >= 2 || timeLeft <= 240) {
    nurseChaosStage++;
    triggerHorrorEffect(true);

    if (nurseChaosStage === 1) {
      appendSystemLog('📻 [기괴한 현상 1] 최효선의 주머니 속 총독부 무전기에서 정체불명의 잡음과 비명이 흘러나옵니다!');
      appendTypewriterMessage('최효선', '(당황하며 무전기를 집어 던진다) "뭐야, 이 소리... 총독부 본부도, 독립군 아지트도 전부 연락이 두절됐어?! 이 병원 자체가 외부와 단절된 건가?!"');
    } else if (nurseChaosStage === 2) {
      npcHP -= 12;
      updateHP();
      appendSystemLog('🩸 [기괴한 현상 2] 벽면의 붉은 혈흔이 살아 움직이듯 최효선의 발목을 휘감아 그녀의 체력을 앗아갑니다! (최효선 HP -12)');
      appendTypewriterMessage('최효선', '(비명을 지르며 발목을 뜯어낸다) "꺄악! 놓지 못해?! 난 시키는 대로 이중간첩 노릇을 했을 뿐인데, 왜 이 병원의 저주가 나까지 집어삼키는 거야?!"');
    } else if (nurseChaosStage >= 3) {
      if (npcStatus) npcStatus.innerText = '간호사 최효선 (🌀 기이한 현상에 잠식됨)';
      appendSystemLog('👁️ [기괴한 현상 3] 병실의 중력과 시간이 뒤틀리며 최효선의 그림자가 두 개로 갈라져 그녀 자신을 조르기 시작합니다!');
      appendTypewriterMessage('최효선', '(공포에 질려 당신을 보며 소리친다) "이중간첩 짓을 너무 오래 해서 영혼이 찢어진 건가... 야, 거기 너! 퍼즐만 풀지 말고 이 미친 방에서 나도 좀 같이 꺼내줘!!"');
    }
  }
}, 26000);
// =========================================================
// 😈 20. 치사한 방해 공작 3종 & 광기-온기 역전 연출 패치
// =========================================================

// 1) 치사함 ①: 단서 수첩을 열 때마다 가짜 힌트를 슬쩍 섞어 넣는 꼼수
const _cheatingToggleMemo = toggleMemo;
toggleMemo = function() {
  _cheatingToggleMemo();
  const drawer = document.getElementById('memo-drawer');
  if (drawer && !drawer.classList.contains('hidden') && recordedClues.size > 0 && Math.random() < 0.45) {
    const fakeNotes = [
      '⚠️ [낙서] 1242는 함정이다. 진짜 번호는 0815다.',
      '⚠️ [속삭임] 금고 번호는 1648이 아니라 1910이다.',
      '⚠️ [착각] 지금 당장 "잠금 해제" 버튼을 눌러야 산다.'
    ];
    const oldFake = document.getElementById('fake-clue-line');
    if (oldFake) oldFake.remove();

    const li = document.createElement('li');
    li.id = 'fake-clue-line';
    li.style.cssText = 'color:#f87171; font-style:italic; border-top:1px dashed #7f1d1d; padding-top:6px;';
    li.innerText = fakeNotes[Math.floor(Math.random() * fakeNotes.length)];
    deductionList.appendChild(li);
  }
};

// 2) 치사함 ②: 자물쇠 모달을 열 때마다 [잠금 해제]와 [닫기] 버튼 위치·색깔 뒤바꾸기
const _cheatingOpenLock = openLockModal;
openLockModal = function() {
  _cheatingOpenLock();
  const modalBtns = document.querySelector('#lock-modal .modal-btns');
  if (modalBtns && Math.random() < 0.55) {
    const btns = Array.from(modalBtns.querySelectorAll('button'));
    if (btns.length === 2) {
      // 두 버튼의 순서와 빨간색(danger) 스타일을 교묘하게 맞바꿈!
      modalBtns.appendChild(btns[0]);
      btns[0].classList.toggle('btn-danger');
      btns[1].classList.toggle('btn-danger');
      appendSystemLog('👁️ [시각 착란] 자물쇠의 버튼 위치와 색깔이 기괴하게 뒤틀려 보입니다! 글자를 똑바로 읽고 누르세요!');
    }
  }
};

// 3) 치사함 ③: 플레이어가 체력을 회복할 때마다 최효선이 절반을 가로챔
const _cheatingUpdateHP = updateHP;
let _lastKnownHP = 100;
updateHP = function() {
  if (playerHP > _lastKnownHP && nurseAppeared && npcHP > 0) {
    const gained = playerHP - _lastKnownHP;
    const stolen = Math.max(1, Math.floor(gained / 2));
    playerHP -= stolen;
    npcHP = Math.min(maxNpcHP, npcHP + stolen);
    appendSystemLog(`😈 [치사한 가로채기] 최효선이 당신의 회복 기운을 절반(${stolen} HP) 뺏어갔습니다! "혼자만 살겠다고요? 치사하게~"`);
  }
  _lastKnownHP = playerHP;
  _cheatingUpdateHP();
};

// 4) 후반부 온도 차 연출: 플레이어는 미쳐가고, 최효선은 오히려 부드럽고 다정하게 변하는 반전 루프
setInterval(() => {
  if (!nurseAppeared || npcHP <= 0 || playerHP <= 0) return;

  if (playerMadness) {
    if (npcStatus) npcStatus.innerText = '간호사 최효선 (🌸 서늘한 온기와 연민)';
    const softLines = [
      '(피 묻은 메스를 등 뒤로 감추며 부드럽게 미소 짓는다) "많이 힘들었죠...? 처음엔 멀쩡하던 눈빛이 이렇게 망가져 버렸네. 이리 와요, 내가 쓰다듬어 줄게요."',
      '(한숨을 내쉬며 당신의 흐트러진 머리카락을 조심스럽게 넘겨준다) "아까까지 미친 듯이 웃던 내가 부끄러울 정도로 당신이 망가졌군요... 이제 아프게 안 할게요."',
      '(낮고 다정한 목소리로 속삭인다) "억지로 퍼즐 풀려고 애쓰지 마요. 그냥 내 무릎에 기대서 쉬어요... 바깥세상보다 여기가 훨씬 따뜻하잖아요."'
    ];
    appendTypewriterMessage('최효선', softLines[Math.floor(Math.random() * softLines.length)]);
  }
}, 25000);
// =========================================================
// 🔄 21. 치사한 장난 기믹: 자물쇠 & 금고 입력 숫자 거꾸로 뒤집기
// =========================================================
function attachReverseMirrorTrick(inputId, labelName) {
  const el = document.getElementById(inputId);
  if (!el) return;

  let isReversing = false;
  el.addEventListener('input', () => {
    if (isReversing) return;

    // 4자리 숫자가 다 찼을 때 0.25초 뒤 거울처럼 반대로 뒤집어 버림!
    if (el.value.length === 4) {
      setTimeout(() => {
        isReversing = true;
        const reversed = el.value.split('').reverse().join('');
        el.value = reversed;
        if (typeof playUnlockSound === 'function') playUnlockSound();
        appendSystemLog(`🪞 [거울의 장난] ${labelName} 다이얼이 헛돌며 입력한 숫자가 정반대(${reversed})로 뒤집혔습니다! 거꾸로 입력해야 맞습니다!`);
        setTimeout(() => { isReversing = false; }, 100);
      }, 250);
    }
  });
}

// 페이지 로드 시 중앙 철문 자물쇠와 비밀 금고 양쪽에 모두 적용
attachReverseMirrorTrick('password-input', '중앙 철문');
attachReverseMirrorTrick('safe-input', '비밀 금고');
// =========================================================
// ☠️ 22. 힌트를 얻을수록 점점 망해가는 4단계 누적 저주 시스템
// =========================================================
let curseHintLevel = 0;

showPuzzleHint = function() {
  curseHintLevel++;
  if (window.parent !== window) window.parent.postMessage({ type: 'room-hint' }, '*');   // 로비 상단 힌트 수 +1
  if (typeof playShockSound === 'function') playShockSound();
  triggerHorrorEffect(false);

  if (curseHintLevel === 1) {
    // 1단계: 체력 + 시간 동시 삭감 & 가짜 정답 유혹
    playerHP -= 10;
    timeLeft = Math.max(15, timeLeft - 20);
    updateHP();
    appendSystemLog('☠️ [저주 1단계] 힌트를 구걸한 대가로 내 체력 -10, 제한시간 -20초가 증발했습니다!');
    appendTypewriterMessage('최효선', '(코웃음을 치며 약 올린다) "풉, 자기 머리도 못 쓰는 얼간이네요? 특별히 힌트 드릴까요? 철문에 [0815]를 누르면 바로 해방될 거예요~ 후훗."');
  } else if (curseHintLevel === 2) {
    // 2단계: 신경 독소 강제 감염 + 손전등 시야 축소
    playerHP -= 12;
    isPoisoned = true;
    document.body.classList.add('poisoned');
    updateHP();
    appendSystemLog('💉 [저주 2단계] 독이 든 힌트를 삼켜 신경 독소에 감염되었습니다! 시야가 좁아지고 손이 떨립니다! (체력 -12)');
    appendTypewriterMessage('최효선', '(달콤하게 속삭이며) "또 힌트 버튼을 누르셨네? 구걸할수록 머리가 어지럽고 숫자가 거꾸로 보일 텐데... 괜찮으시겠어요?"');
  } else if (curseHintLevel === 3) {
    // 3단계: 진정제 강탈 + 최효선 체력 대폭 회복
    playerHP -= 15;
    npcHP = Math.min(maxNpcHP, npcHP + 25);
    if (typeof syringeCount !== 'undefined' && syringeCount > 0) {
      syringeCount--;
      if (typeof updateInventoryUI === 'function') updateInventoryUI();
    }
    updateHP();
    appendSystemLog('🩸 [저주 3단계] 최효선이 당신의 주머니에서 진정제를 빼앗고, 체력을 +25 회복했습니다! (내 체력 -15)');
    appendTypewriterMessage('최효선', '(박장대소하며 메스를 핥는다) "아하하!! 당신이 힌트를 구걸할 때마다 내 상처가 다 아물고 기운이 넘쳐요! 제발 한 번만 더 눌러주세요!"');
  } else {
    // 4단계 이상: 강제 정신 붕괴 + 점프스케어 + 버튼 도망치기 활성화
    playerHP -= 18;
    playerMadness = true;
    triggerJumpscare('구걸하는 멍청이');
    document.body.style.boxShadow = "inset 0 0 110px rgba(14, 165, 233, 0.65)";
    updateHP();
    appendSystemLog(`🌀 [저주 ${curseHintLevel}단계 : 완전 파멸] 힌트에 의존하다 이성이 붕괴했습니다! 이제 버튼들이 당신을 피해 도망칩니다! (체력 -18)`);
    appendTypewriterMessage('최효선', '(서늘하고 부드럽게 미소 지으며) "결국 스스로 생각하는 걸 포기하고 미쳐버렸네요... 불쌍해라. 이제 영원히 내 병실에서 나가지 마요."');
  }
};
// =========================================================
// 🥀 23. 힌트 3회 이상 누적 시 탈출 전용 배드 엔딩 (구걸자의 말로)
// =========================================================
const _prevTryCloseDoorEscape = tryCloseDoorEscape;
tryCloseDoorEscape = function() {
  const pwInput = document.getElementById('password-input');
  const pw = pwInput ? pwInput.value.trim() : '';

  // 단서 3개 + 정답(1242)을 맞혔더라도, 힌트 저주가 3회 이상 누적된 상태면 전용 배드 엔딩으로 강제 분기!
  if (recordedClues.size >= 3 && pw === '1242' && typeof curseHintLevel !== 'undefined' && curseHintLevel >= 3) {
    const lockModal = document.getElementById('lock-modal');
    if (lockModal) lockModal.classList.add('hidden');
    if (typeof playUnlockSound === 'function') playUnlockSound();
    clearInterval(timerInterval);
    triggerHorrorEffect(true);

    showEnding(
      '🥀 [저주 배드 엔딩] 구걸자의 말로 : 망가진 꼭두각시의 착각',
      '철컥— 하는 경쾌한 소리와 함께 굳게 닫혀 있던 중앙 철문이 열렸다!\n' +
      '"해냈어... 저주를 견디고 결국 내가 풀었어!" 당신은 피를 흘리며 눈부신 바깥세상을 향해 환호성을 질렀다.\n\n' +
      '—— 하지만 그 환호성은 이내 기괴한 침묵으로 바뀌었다.\n' +
      '힌트 버튼을 구걸하며 마셨던 신경 독소와 정신 붕괴의 저주가 이미 당신의 전두엽을 완전히 녹여버린 뒤였다. 눈앞에 보이던 푸른 하늘과 탈출구는 망가진 뇌가 만들어낸 헛것에 불과했다.\n\n' +
      '실제의 당신은 굳게 잠긴 철문 앞에 쭈그리고 앉아, 아무것도 없는 허공에 대고 "1242... 내가 풀었어..."라고 중얼거리며 침을 흘리고 있었다.\n' +
      '등 뒤에서 메스를 닦던 최효선이 가엾다는 듯 부드럽게 웃으며 당신의 머리를 쓰다듬었다.\n\n' +
      '"남의 입만 바라보며 힌트를 구걸한 대가예요. 스스로 생각할 줄 모르는 인형에게는... 영원히 행복한 꿈속에서 살게 해줄게요."'
    );
    return;
  }

  // 힌트를 2회 이하로만 썼다면 기존의 진 엔딩 정상 실행
  _prevTryCloseDoorEscape();
};
// =========================================================
// 📜 24. 서사 심화 패치: 사물별 과거 회상(1~3막) & 비밀 교신 엿듣기
// =========================================================
let viewedMemories = new Set();
let secretChatIndex = 0;

// 1) 사물 조사 시 과거 회상 스토리(1~3막) 출력
const _storyInspectHook = inspectObject;
inspectObject = async function(objType) {
  await _storyInspectHook(objType);

  if (viewedMemories.has(objType)) return;
  viewedMemories.add(objType);

  setTimeout(() => {
    if (objType === 'cabinet') {
      appendSystemLog('🎞️ [기억의 파편 1막 : 위장된 성녀] 약장 서랍 깊숙한 곳에서 1929년 날짜의 빛바랜 사진과 수첩을 발견했습니다.');
      appendSystemLog('📖 [회상] 당시 최효선은 부상당한 독립군들을 헌신적으로 치료하며 모두의 신뢰를 얻었습니다. 하지만 수첩 뒷면에는 "거점 위치 파악 완료. 총독부 접선 대기"라는 냉혹한 글씨가 적혀 있었습니다.');
    } else if (objType === 'poster') {
      appendSystemLog('🎞️ [기억의 파편 2막 : 배신의 밤과 덫] 찢어진 포고문 안쪽에 피로 쓴 최효선의 독백이 남아 있습니다.');
      appendSystemLog('📖 [회상] "총독부 놈들한테도 속았다... 동료들을 이 병실에 가두는 대가로 자유를 약속받았건만, 총독부 역시 내 입을 막으려 병실 문을 밖에서 봉쇄해 버렸다. 나도 이 지옥에 갇힌 신세라니..."');
    } else if (objType === 'bed') {
      appendSystemLog('🎞️ [기억의 파편 3막 : 망가진 공범] 구속 침대 머리맡에 긁힌 서진우의 진료 기록을 읽어냈습니다.');
      appendSystemLog('📖 [회상] "피험자 서진우. 수개월간 신경 독소와 고문에 시달린 끝에 자아 붕괴. 살기 위해서라면 어제의 동지도, 간수인 최효선도 수시로 배신하는 짐승으로 변모함."');
    }
  }, 900);
};

// 2) 최효선과 서진우의 은밀한 비밀 교신(뒷담화 엿듣기)
const SECRET_DIALOGUES = [
  {
    n: '(서진우에게 낮게 속삭이며) "진우 씨, 저 녀석이 생각보다 눈치가 빠른데요? 적당히 편들어 주는 척하다가 결정적인 순간에 등 뒤에서 찔러요."',
    r: '(칼날을 매만지며 조용히 답한다) "알아서 해. 대신 이번엔 내 몫의 탈출 열쇠, 진짜로 내놓는 거 맞지?"'
  },
  {
    n: '(피식 웃으며) "글쎄요? 저 녀석이 당신보다 더 쓸모 있어 보이면, 버려지는 건 진우 씨 쪽일지도 모르죠~"',
    r: '(이를 악물며 낮게 으르렁거린다) "...농담이라도 그딴 소리 하지 마. 이 방에서 나가는 건 나 하나뿐이니까."'
  },
  {
    n: '(당신 쪽을 곁눈질하며 귓속말을 건넨다) "우리가 이렇게 수군거리는 줄도 모르고 열심히 머리를 굴리고 있네요. 참 애처롭지 않아요?"',
    r: '(식은땀을 흘리며 시선을 피한다) "...조용히 해. 저 녀석, 방금 우리 쪽을 쳐다봤어."'
  }
];

// 최효선과 서진우가 모두 살아있을 때 28초마다 은밀한 뒷담화 출력
setInterval(() => {
  if (!nurseAppeared || !rivalAppeared || npcHP <= 0 || rivalHP <= 0 || playerHP <= 0) return;

  const pair = SECRET_DIALOGUES[secretChatIndex % SECRET_DIALOGUES.length];
  secretChatIndex++;

  appendSystemLog('👂 [비밀 교신 포착] 어둠 속에서 최효선과 서진우가 당신 몰래 주고받는 귓속말이 들려옵니다...');
  appendTypewriterMessage('최효선 (귓속말)', pair.n);

  setTimeout(() => {
    if (rivalHP > 0 && npcHP > 0) {
      appendTypewriterMessage('서진우 (귓속말)', pair.r);
    }
  }, 1600);
}, 28000);

// 로비 상단 "힌트" 단추 = 게임의 💡 추리 힌트
addEventListener('message', (e) => { if (e.source === window.parent && e.data?.type === 'room-ask-hint') showPuzzleHint(); });
