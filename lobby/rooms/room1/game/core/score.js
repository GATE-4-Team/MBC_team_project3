/* 1번 방 전용 독립 점수 계산기 (rooms/room1/game/score.js) */
window.Room1Score = (() => {
  const MAX_SCORE = 1000;
  const LIMIT_SEC = 5400; // 1시간 30분 (90분 × 60초)
  const TIME_PENALTY_PER_MIN = 10; // 1시간 30분 초과 시 1분당 감점
  const HINT_PENALTY = 100; // 기본 힌트 외 추가(유료) 힌트 1개당 감점
  const MIN_SCORE = 100;

  /**
   * @param {number} elapsedSec - 클리어까지 걸린 시간(초)
   * @param {number} paidHints  - 기본 힌트 외 사용한 추가 힌트 수
   */
  function calculate(elapsedSec, paidHints = 0, gameState = null, endingKey = null) {
    const overSec = Math.max(0, elapsedSec - LIMIT_SEC);
    const timePenalty = Math.floor(overSec / 60) * TIME_PENALTY_PER_MIN;
    const hintPenalty = Math.max(0, paidHints) * HINT_PENALTY;

    let subBonus = 0;
    let subCount = 0;
    let totalSubs = 16;

    const alertLevel = gameState ? Number(gameState.alertLevel ?? 0) : 99;
    const policeMistakes = gameState ? Number(gameState.policeMistakes ?? 0) : 99;
    const stanceHistory = Array.isArray(gameState?.stanceHistory) ? gameState.stanceHistory : [];
    const allDefend = stanceHistory.length === 5 && stanceHistory.every((s) => s === 'defend');
    const allAccuse = stanceHistory.length === 5 && stanceHistory.every((s) => s === 'accuse');

    if (gameState) {
      const notes = Array.isArray(gameState.notes) ? gameState.notes : [];
      const hasNote = (k) => notes.some((n) => n.key === k);
      const flags = gameState.flags || {};

      const subFlags = [
        // 1F (7개)
        gameState.westPlantInspected,       // 1F 서쪽 바닥 화분
        gameState.southMatInspected,        // 1F 남쪽 현관 매트
        flags.dummyTokenUsed,               // 1F 금고실 백업 박스
        gameState.westPipeChecked,          // 1F 서쪽 벽면 배관 밸브
        flags.eastWindowChecked,            // 1F 동쪽 창문
        gameState.f1VaultHintRead,          // 1F 남쪽 서버 백업 바인더
        hasNote('clue_shoe_manual'),        // 1F 남쪽 신발장 위 메모

        // 2F (4개)
        gameState.southDiaryRead,           // 2F 남쪽 펼쳐진 일기장
        gameState.eastToolboxOpened,        // 2F 동쪽 붉은 공구함
        hasNote('clue_stool_watch'),        // 2F 남쪽 나무 스툴
        hasNote('clue_f2_calendar'),        // 2F 북쪽 벽걸이 달력

        // B1 (5개)
        flags.serverLedSolved,              // B1 서버 랙 LED 퍼즐
        gameState.spannerUsedB1Pipe,        // B1 케이블 랙 냉각수 파이프
        flags.monCctvRead,                  // B1 심층 코어 모니터 (CCTV)
        flags.monZeroRead,                  // B1 심층 코어 모니터 (ZERO)
        flags.monDispatchRead,              // B1 심층 코어 모니터 (출동 현황)
      ];

      totalSubs = subFlags.length;
      subCount = subFlags.filter(Boolean).length;
      subBonus = Math.min(100, Math.round((subCount / totalSubs) * 100)); // 16개 기준 최대 +100점
      if (alertLevel === 0) subBonus += 50;
    }

    // 감점이 하나라도 있으면 보너스를 받아도 950점이 최대 (진짜 무감점 플레이만 1000점 가능)
    const hasPenalty = timePenalty > 0 || hintPenalty > 0;
    const scoreCap = hasPenalty ? 950 : MAX_SCORE;
    const rawScore = MAX_SCORE - timePenalty - hintPenalty + subBonus;
    const score = Math.max(MIN_SCORE, Math.min(scoreCap, rawScore));

    const withinTime = elapsedSec <= LIMIT_SEC;
    const noPaidHints = paidHints === 0;
    const allSubsFound = subCount === totalSubs;

    const stars =
      score >= 850 ? 3 :
      score >= 500 ? 2 :
      score >= 300 ? 1 :
      0;

    // 칭호 부여 (난이도 상향 + 신규 칭호 2종 추가)
    const titles = [];
    if (
      score === MAX_SCORE &&
      elapsedSec <= 1800 &&
      noPaidHints &&
      alertLevel === 0 &&
      policeMistakes === 0 &&
      allSubsFound
    ) {
      titles.push('제로-데이 마스터');
    }
    if (allSubsFound && alertLevel === 0 && policeMistakes === 0) {
      titles.push('완벽한 기록자');
    }
    if (alertLevel === 0 && noPaidHints && policeMistakes === 0) {
      titles.push('무결점 유령');
    }
    if (allSubsFound) {
      titles.push('잔여 로그 수집가');
    }
    if (elapsedSec <= 1800 && noPaidHints && alertLevel <= 1) {
      titles.push('초고속 침투관');
    }
    if (allDefend && policeMistakes === 0 && noPaidHints && alertLevel <= 1) {
      titles.push('진실의 변호인');
    }
    if (allAccuse && policeMistakes === 0 && noPaidHints && alertLevel <= 1) {
      titles.push('냉철한 고발자');
    }
    if (titles.length === 0) {
      titles.push('사건 추적자');
    }
    const title = titles[0];

    return {
      score,
      stars,
      title,
      titles,
      endingKey,
      subCount,
      totalSubs,
      subBonus,
      elapsedSec,
      paidHints,
      withinTime,
      noPaidHints,
    };
  }

  function save(result) {
    try {
      const key = 'room1_custom_scores';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      list.push({ ...result, at: Date.now() });
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {}
  }

  return { calculate, save, MAX_SCORE, LIMIT_SEC };
})();