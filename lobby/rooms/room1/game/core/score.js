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

    // 서브 조사 완료 보너스 (개당 +20점, 최대 +100점)
    let subBonus = 0;
    let subCount = 0;
    if (gameState) {
      const subFlags = [
        gameState.southDiaryRead,
        gameState.underBedDiaryRead,
        gameState.westPlantInspected,
        gameState.northClockChecked,
        gameState.f2LightsSolved,
        gameState.southMatInspected,
      ];
      subCount = subFlags.filter(Boolean).length;
      subBonus = Math.min(100, subCount * 20);
      if (gameState.alertLevel === 0) subBonus += 50; // 무실수(LV.0) 보너스
    }

    const score = Math.max(MIN_SCORE, Math.min(MAX_SCORE, MAX_SCORE - timePenalty - hintPenalty + subBonus));
    const stars = (elapsedSec <= LIMIT_SEC && paidHints === 0)
      ? 3
      : (elapsedSec <= LIMIT_SEC || paidHints === 0)
        ? 2
        : 1;

    // 칭호 부여
    const titles = [];
    if (gameState && gameState.alertLevel === 0 && paidHints === 0) titles.push('무결점 유령');
    if (subCount >= 5) titles.push('잔여 로그 수집가');
    if (elapsedSec <= 2700 && paidHints === 0) titles.push('초고속 침투관');
    if (endingKey === 'clear_defend' && gameState?.policeMistakes === 0) titles.push('진실의 변호인');
    if (endingKey === 'clear_accuse' && gameState?.policeMistakes === 0) titles.push('냉철한 고발자');
    if (titles.length === 0) titles.push('사건 추적자');
    const title = titles[0];

    return {
      score,
      stars,
      title,
      titles,
      endingKey,
      subCount,
      subBonus,
      elapsedSec,
      paidHints,
      withinTime: elapsedSec <= LIMIT_SEC,
      noPaidHints: paidHints === 0,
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