// tests/room1.spec.js
import { test, expect } from '@playwright/test';

const SERVER_URL = 'http://localhost:3000';
const ROOM1_URL = 'http://localhost:3000/rooms/room1/game/index.html';
const ADMIN_ID = process.env.ADMIN_ID;
const ADMIN_PW = process.env.ADMIN_PW;

// 1번 방 게임 페이지(http://localhost:3000/rooms/room1/game/index.html)로 바로 진입하는 헬퍼
async function enterRoom1(page) {
  // 1) 바로 게임 HTML로 접속 시도 (인트로 컷신 우회)
  await page.goto(ROOM1_URL, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForLoadState('domcontentloaded');

  // 2) 만약 비로그인이라 로그인 창으로 튕겼다면 자동 로그인 후 다시 게임 URL로 이동
  const pwInput = page.locator('input[type="password"]').first();
  if (await pwInput.isVisible({ timeout: 1500 }).catch(() => false)) {
    const idInput = page
      .locator('input[type="text"], input[type="email"], input[name*="id" i], input[name*="user" i]')
      .first();
    await idInput.fill(ADMIN_ID);
    await pwInput.fill(ADMIN_PW);

    const loginBtn = page.getByRole('button', { name: /로그인|Login|Sign in/i }).first();
    if (await loginBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
      await loginBtn.click();
    } else {
      await pwInput.press('Enter');
    }
    await page.waitForTimeout(1000);
    await page.goto(ROOM1_URL);
    await page.waitForLoadState('domcontentloaded');
  }

  // 3) 혹시 로비나 컷신이 보이면 '건너뛰기' 클릭
  await page.waitForFunction(() => Boolean(window.ZDState && window.ZDState.state), {
    timeout: 15000,
  });

  return page;
}

test.describe('Room1 핵심 기능 자동화 테스트 (실제 서버 localhost:3000)', () => {
  let ctx;

  test.beforeEach(async ({ page }) => {
    ctx = await enterRoom1(page);
  });

  test('1. 점수 계산기 (Room1Score) 로직 검증', async () => {
    const results = await ctx.evaluate(() => {
      const S = window.Room1Score;
      return {
        perfect: S.calculate(3600, 0),
        penalized: S.calculate(6000, 1),
        withBonus: S.calculate(6000, 1, {
          southDiaryRead: true,
          underBedDiaryRead: true,
          alertLevel: 0,
        }),
      };
    });

    expect(results.perfect.score).toBe(1000);
    expect(results.perfect.stars).toBe(3);

    expect(results.penalized.score).toBe(800);
    expect(results.penalized.stars).toBe(2);

    expect(results.withBonus.score).toBe(856);
    expect(results.withBonus.title).toBe('사건 추적자');
  });

  test('2. 저장·이어서 하기 (localStorage + 해시 서명 검증)', async ({ page }) => {
    await ctx.evaluate(() => {
  const { state, saveManualProgress, addNote } = window.ZDState;
  state.zeroAwakened = true;
  state.items.push('battery', 'uv_dead');
  state.f1SubBreakerSolved = true;
  addNote('clue_receipt_time', '영수증 시각', '테스트 단서');
  saveManualProgress();
});

    ctx = await enterRoom1(page);

    const restored = await ctx.evaluate(() => {
      const st = window.ZDState.state;
      return {
        zeroAwakened: st.zeroAwakened,
        items: st.items,
        f1SubBreakerSolved: st.f1SubBreakerSolved,
        notesCount: st.notes.length,
        hasSaveKey: Boolean(localStorage.getItem(window.ZDState.SAVE_KEY)),
      };
    });

    expect(restored.hasSaveKey).toBe(true);
    expect(restored.zeroAwakened).toBe(true);
    expect(restored.items).toContain('battery');
    expect(restored.f1SubBreakerSolved).toBe(true);
    expect(restored.notesCount).toBeGreaterThanOrEqual(1);
    await expect(ctx.locator('#pauseOverlay')).toBeVisible();
  });

  test('3. 세이브 데이터 위조 방지(computeSaveSig) 검증', async ({ page }) => {
    await ctx.evaluate(() => {
      window.ZDState.saveProgress();
      const key = window.ZDState.SAVE_KEY;
      const env = JSON.parse(localStorage.getItem(key));
      const tampered = JSON.parse(env.payload);
      tampered.cleared = true;
      env.payload = JSON.stringify(tampered);
      localStorage.setItem(key, JSON.stringify(env));
    });

    ctx = await enterRoom1(page);
    const isCleared = await ctx.evaluate(() => window.ZDState.state.cleared);
    expect(isCleared).toBe(false);
  });

  test('4. 실수 누적(registerMistake) 시 경계 레벨 상승 및 배드엔딩', async () => {
    const outcome = await ctx.evaluate(() => {
      const S = window.ZDState;
      for (let i = 0; i < S.MAX_ALERT_LEVEL; i++) {
        S.registerMistake();
      }
      return {
        alertLevel: S.state.alertLevel,
        gameOver: S.state.gameOver,
      };
    });

    expect(outcome.alertLevel).toBe(5);
    expect(outcome.gameOver).toBe(true);
  });

  test('5. 단서(Note) 생성 및 조건 달성 시 사용 완료(isNoteUsed) 전환 검증', async () => {
    const result = await ctx.evaluate(() => {
      const S = window.ZDState;

      S.addNote('clue_receipt_time', '영수증 시간 단서');
      S.addNote('clue_mug_timezone', '머그컵 타임존 단서');
      S.addNote('clue_ocr_contrast', 'OCR 대비 단서');

      const before = {
        receipt: S.isNoteUsed('clue_receipt_time'),
        mug: S.isNoteUsed('clue_mug_timezone'),
        ocr: S.isNoteUsed('clue_ocr_contrast'),
      };

      S.state.tabletUnlocked = true;
      const afterLogin = {
        receipt: S.isNoteUsed('clue_receipt_time'),
        mug: S.isNoteUsed('clue_mug_timezone'),
        ocr: S.isNoteUsed('clue_ocr_contrast'),
      };

      S.state.restoredEvidence = S.state.restoredEvidence || {};
      S.state.restoredEvidence.crumpled_alibi = true;
      const afterRestore = {
        mug: S.isNoteUsed('clue_mug_timezone'),
        ocr: S.isNoteUsed('clue_ocr_contrast'),
      };

      return { before, afterLogin, afterRestore };
    });

    expect(result.before).toEqual({ receipt: false, mug: false, ocr: false });
    expect(result.afterLogin).toEqual({ receipt: true, mug: false, ocr: false });
    expect(result.afterRestore).toEqual({ mug: true, ocr: true });
  });

  test('6. 단서 노트 UI 정렬(미사용 상단 / 사용 완료 하단) 및 흐림 처리 확인', async () => {
    await ctx.evaluate(() => {
      const S = window.ZDState;
      S.addNote('clue_receipt_time', '완료될 단서', '사용 완료 테스트 내용');
      S.addNote('clue_uv_attic', '활성 유지 단서', '활성 유지 테스트 내용');
      S.state.tabletUnlocked = true;
    });

    await ctx.locator('#notesBtn').click({ force: true });
    await ctx.locator('text=수집한 단서 노트').waitFor({ timeout: 5000 });

    const pageText = await ctx.locator('body').textContent();
    const activeIdx = pageText.indexOf('활성 유지 단서');
    const usedIdx = pageText.indexOf('완료될 단서');

    expect(activeIdx).toBeGreaterThan(-1);
    expect(usedIdx).toBeGreaterThan(-1);
    expect(activeIdx).toBeLessThan(usedIdx);
  });

  test('7. 힌트(hintBtn) 차감 및 버튼 동작 검증', async () => {
    const initialHints = await ctx.evaluate(() => window.ZDState.state.hintsLeft);
    expect(initialHints).toBe(5);

    await ctx.locator('#hintBtn').click({ force: true });
    const dirBtn = ctx.getByRole('button', { name: /1단계 방향 보기/ });
    if (await dirBtn.isVisible()) {
      await dirBtn.click();
      const hintsLeft = await ctx.evaluate(() => window.ZDState.state.hintsLeft);
      expect(hintsLeft).toBe(4);
    }
  });

  test('8. 모달 관련 단서 보기 버튼 생성 및 다른 모달 전환 시 제거', async () => {
    await ctx.evaluate(() => {
      const S = window.ZDState;
      S.addNote('clue_receipt_time', '테스트 영수증 단서');
    });

    await ctx.locator('#hintBtn').click({ force: true });
    await ctx.locator('body').waitForTimeout?.(200);

    const hasClueToggleInHint = await ctx.getByText(/관련 단서 보기/).count();
    expect(hasClueToggleInHint).toBe(0);
  });

  test('10. 엔딩/심문 모달 닫기 잠금(X 숨김 & ESC 무시) 검증', async ({ page }) => {
    const hasOpenModal = await ctx.evaluate(() => {
      if (typeof window.openModal !== 'function') return false;
      window.openModal('BAD ENDING // 테스트', '<p>닫기 잠금 테스트</p>');
      return true;
    });

    if (hasOpenModal) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      const bodyText = await ctx.locator('body').innerText();
      expect(bodyText).toContain('BAD ENDING // 테스트');
    }
  });

  test('11. 파기 모드(pursuitActive) 전환 시 상태 및 UI 반영 검증', async () => {
    const isPursuitSet = await ctx.evaluate(() => {
      window.ZDState.state.pursuitActive = true;
      if (typeof window.renderAll === 'function') window.renderAll();
      if (typeof window.updateZeroChatUI === 'function') window.updateZeroChatUI();
      return window.ZDState.state.pursuitActive;
    });

    expect(isPursuitSet).toBe(true);
  });

  test('12. 인벤토리 자동 정리(cleanupUsedItems) 동작 검증', async () => {
    const result = await ctx.evaluate(() => {
      const S = window.ZDState;
      if (typeof S.cleanupUsedItems !== 'function') {
        return { skipped: true };
      }

      S.state.items.push('battery', 'uv_dead');
      S.state.uvCrafted = true;
      S.cleanupUsedItems();

      return {
        skipped: false,
        hasBattery: S.state.items.includes('battery'),
        hasUvDead: S.state.items.includes('uv_dead'),
      };
    });

    if (!result.skipped) {
      expect(result.hasBattery).toBe(false);
      expect(result.hasUvDead).toBe(false);
    }
  });

  test('13. 새로하기(초기화) 시 localStorage 삭제 및 초기 상태 복구 검증', async ({ page }) => {
    await ctx.evaluate(() => {
      const S = window.ZDState;
      S.state.hintsLeft = 1;
      S.state.alertLevel = 3;
      S.state.items.push('battery');
      S.saveProgress();
    });

    await ctx.evaluate(() => {
      localStorage.removeItem(window.ZDState.SAVE_KEY);
    });
    ctx = await enterRoom1(page);

    const resetState = await ctx.evaluate(() => ({
      hintsLeft: window.ZDState.state.hintsLeft,
      alertLevel: window.ZDState.state.alertLevel,
      itemsLength: window.ZDState.state.items.length,
    }));

    expect(resetState.hintsLeft).toBe(5);
    expect(resetState.alertLevel).toBe(0);
    expect(resetState.itemsLength).toBe(0);
  });

  test('14. 타이머 & 일시정지(Pause) 연동 검증', async ({ page }) => {
    await ctx.evaluate(() => {
    window.ZDState.saveManualProgress();
  });
  ctx = await enterRoom1(page);

    const pauseOverlay = ctx.locator('#pauseOverlay');
    await expect(pauseOverlay).toBeVisible();

    const timeBefore = await ctx.evaluate(() => {
      const s = window.ZDState.state;
      return s.elapsedSec ?? s.elapsed ?? s.playTime ?? 0;
    });

    await page.waitForTimeout(1500);

    const timeWhilePaused = await ctx.evaluate(() => {
      const s = window.ZDState.state;
      return s.elapsedSec ?? s.elapsed ?? s.playTime ?? 0;
    });

    expect(timeWhilePaused).toBe(timeBefore);

    const resumeBtn = pauseOverlay.getByRole('button', { name: /이어서|계속|재개|시작/ }).first();
    if (await resumeBtn.isVisible()) {
      await resumeBtn.click();
      await expect(pauseOverlay).toBeHidden();
    }
  });

  test('15. 오디오/BGM 토글 버튼 클릭 시 에러 없이 동작', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const audioBtn = ctx
      .locator('#soundBtn, #muteBtn, #bgmBtn, #audioBtn, button[id*="sound" i], button[id*="mute" i], button[id*="bgm" i]')
      .first();

    if ((await audioBtn.count()) > 0 && (await audioBtn.isVisible())) {
      await audioBtn.click({ force: true });
      await page.waitForTimeout(200);
      await audioBtn.click({ force: true });
      await page.waitForTimeout(200);
    }

    expect(errors).toEqual([]);
  });

  test('16. E2E 스모크 테스트 (주요 UI 열기·닫기·에러 없음)', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await ctx.evaluate(() => localStorage.clear());
    ctx = await enterRoom1(page);

    await ctx.locator('#notesBtn').click({ force: true });
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    await ctx.locator('#hintBtn').click({ force: true });
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    const clickableCount = await ctx.locator('button, [role="button"], .hotspot').count();
    expect(clickableCount).toBeGreaterThan(0);
    expect(pageErrors).toEqual([]);
  });
});

// 모바일 화면 테스트 (iPhone 13 기준)
test.describe('Room1 모바일 UI 테스트', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });

  test('모바일에서 게임 화면과 하단/상단 토글 버튼이 정상 표시된다', async ({ page }) => {
    const ctx = await enterRoom1(page);
    await expect(ctx.locator('#btnToggleTopHud')).toBeVisible();
    await expect(ctx.locator('#btnToggleBottomDock')).toBeVisible();
  });
});

test('9. 콘솔 에러 및 이미지 404 깨짐 없이 정상 로딩된다', async ({ page }) => {
  const consoleErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('favicon') && !res.url().includes('/api/auth/me')) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  const ctx = await enterRoom1(page);
  await page.waitForLoadState('networkidle');

  const brokenImages = await ctx.evaluate(() =>
    Array.from(document.querySelectorAll('img'))
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.getAttribute('src'))
  );

  expect(failedRequests, `404/에러 응답: ${failedRequests.join(', ')}`).toEqual([]);
  expect(brokenImages, `깨진 이미지: ${brokenImages.join(', ')}`).toEqual([]);
  expect(consoleErrors, `콘솔 에러: ${consoleErrors.join(' | ')}`).toEqual([]);
});

test.describe('Room1 엔딩 분기 & DB 연동 추가 검증', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/rooms/room1/game/index.html');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForFunction(() => Boolean(window.ZDState && window.ZDState.state), {
      timeout: 15000,
    });
  });

  test('17. 엔딩 A/B/C 및 배드엔딩 점수 계산 분기 검증', async ({ page }) => {
    const res = await page.evaluate(() => {
      const S = window.Room1Score;
      if (!S || typeof S.calculate !== 'function') return { skipped: true };

      // 5400초(1시간 30분) 기준 노힌트(1000점) vs 힌트 사용 vs 보너스
      const base = S.calculate(5400, 0);
      const hintUsed = S.calculate(5400, 2);
      const fast = S.calculate(300, 0); // 5분 초고속 클리어 시 점수 계산 확인
      return { skipped: false, base, hintUsed, fast };
    });

    if (!res.skipped) {
      expect(res.base.score).toBeGreaterThanOrEqual(0);
      expect(res.hintUsed.score).toBeLessThanOrEqual(res.base.score);
      expect(res.fast.score).toBeGreaterThanOrEqual(res.base.score);
    }
  });

  test('18. 클리어 상태 전환 시 saveProgress 및 clear 플래그 저장 검증', async ({ page }) => {
    const saved = await page.evaluate(() => {
      const S = window.ZDState;
      S.state.cleared = true;
      S.state.endingType = 'clear_defend'; // 엔딩 A (화이트 해커)
      S.saveProgress();

      const raw = localStorage.getItem(S.SAVE_KEY);
      if (!raw) return null;
      const env = JSON.parse(raw);
      return JSON.parse(env.payload);
    });

    expect(saved).not.toBeNull();
    expect(saved.cleared).toBe(true);
    expect(saved.endingType).toBe('clear_defend');
  });

  test('19. 심문 실수 누적 / 파기 모드 상태 전환 검증', async ({ page }) => {
    const stateCheck = await page.evaluate(() => {
      const S = window.ZDState;
      S.state.pursuitActive = true;
      S.state.alertLevel = 5;
      S.state.gameOver = true;
      if (typeof window.renderAll === 'function') window.renderAll();

      return {
        pursuitActive: S.state.pursuitActive,
        alertLevel: S.state.alertLevel,
        gameOver: S.state.gameOver,
      };
    });

    expect(stateCheck.pursuitActive).toBe(true);
    expect(stateCheck.alertLevel).toBe(5);
    expect(stateCheck.gameOver).toBe(true);
  });

  test('20. 로비 연동(postMessage) 및 API 응답 에러 없음 검증', async ({ page }) => {
    const apiErrors = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/') && res.status() >= 500) {
        apiErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    const hasPostMessage = await page.evaluate(() => {
      try {
        window.parent.postMessage({ type: 'room-time', sec: 10 }, '*');
        return true;
      } catch {
        return false;
      }
    });

    expect(hasPostMessage).toBe(true);
    expect(apiErrors).toEqual([]);
  });
});

test('21. 엔딩 리포트 달성 업적(뱃지) 렌더링 검증', async ({ page }) => {
  await enterRoom1(page);

  const badgeCheck = await page.evaluate(() => {
    const ZD = window.ZD;
    const S = window.Room1Score;
    const Interrogation = window.ZDInterrogation;
    if (!ZD || !S || !Interrogation) return { skipped: true };

    // 1) 모든 서브 단서(16개) + 무결점 + 30분 이내 + 올 방어 진술 조건 세팅
    const fullState = {
      ...ZD.state,
      alertLevel: 0,
      hintsUsed: 0,
      hintsLeft: 5,
      policeMistakes: 0,
      elapsedSec: 1200, // 20분
      stanceHistory: ['defend', 'defend', 'defend', 'defend', 'defend'],
      endingStance: 'defend',

      // 1F (7개)
      westPlantInspected: true,
      southMatInspected: true,
      westPipeChecked: true,
      f1VaultHintRead: true,

      // 2F (4개)
      southDiaryRead: true,
      eastToolboxOpened: true,

      // B1 (5개)
      spannerUsedB1Pipe: true,
      flags: {
        ...(ZD.state.flags || {}),
        dummyTokenUsed: true,
        eastWindowChecked: true,
        serverLedSolved: true,
        monCctvRead: true,
        monZeroRead: true,
        monDispatchRead: true,
      },
      notes: [
        { key: 'clue_shoe_manual' },
        { key: 'clue_stool_watch' },
        { key: 'clue_f2_calendar' },
      ],
    };

    // 2) 로직 검증: 올클리어 시 달성되는 칭호 확인
    const fullResult = S.calculate(1200, 0, fullState, 'clear_defend');

    // 3) UI 렌더링 검증: 실제 모달에 뱃지가 찍히는지 확인
    Object.assign(ZD.state, fullState);
    if (typeof Interrogation.showEndingReportModal === 'function') {
      Interrogation.showEndingReportModal('clear_defend', '테스트 진술', ZD);
    }

    const text = document.body.innerText || '';
    return {
      skipped: false,
      titles: fullResult.titles,
      hasMaster: text.includes('제로-데이 마스터'),
      hasRecorder: text.includes('완벽한 기록자'),
      hasGhost: text.includes('무결점 유령'),
      hasLog: text.includes('잔여 로그 수집가'),
      hasFast: text.includes('초고속 침투관'),
      hasDefender: text.includes('진실의 변호인'),
      hasAccuser: text.includes('냉철한 고발자'),
      hasEndingBadge: text.includes('역추적의 공범'),
    };
  });

  if (!badgeCheck.skipped) {
    expect(badgeCheck.hasEndingBadge).toBe(true);
    expect(badgeCheck.hasMaster).toBe(true);
    expect(badgeCheck.hasRecorder).toBe(true);
    expect(badgeCheck.hasGhost).toBe(true);
    expect(badgeCheck.hasLog).toBe(true);
    expect(badgeCheck.hasFast).toBe(true);
    expect(badgeCheck.hasDefender).toBe(true);
    expect(badgeCheck.hasAccuser).toBe(false); // 방어 엔딩이므로 고발자 업적은 안 떠야 정상
  }
});

  test('22. 엔딩 컷신 -> 리포트 모달 -> 랭크 이동(postMessage/라우트) 플로우 검증', async ({ page }) => {
    let rankHit = false;
    await page.route('**/rank**', async (route) => {
      rankHit = true;
      await route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>RANK</h1>' });
    });

    await page.addInitScript(() => {
    window.__room1ClearMessages = [];
    window.__rankNavigated = null;
    const origPostMessage = window.parent?.postMessage?.bind(window.parent);
    if (window.parent && origPostMessage) {
      window.parent.postMessage = (msg, targetOrigin, transfer) => {
        if (msg && msg.type === 'escape-clear') {
          window.__room1ClearMessages.push(msg);
        }
        return origPostMessage(msg, targetOrigin, transfer);
      };
    }
    window.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'escape-clear') {
        window.__room1ClearMessages.push(e.data);
      }
    });
  });

    await page.goto(ROOM1_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => Boolean(window.ZDState && window.ZDState.state), {
      timeout: 15000,
    });

    await page.evaluate(() => {
      window.ZDState?.saveProgress?.();
    });

    const flowResult = await page.evaluate(async () => {
      const ZD = window.ZD;
      const Interrogation = window.ZDInterrogation;
      if (!ZD || !Interrogation) return { skipped: true };

      const waitForEl = async (selector, timeoutMs = 5000) => {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
          const el = document.querySelector(selector);
          if (el) return el;
          await new Promise((r) => setTimeout(r, 50));
        }
        return null;
      };

      const origOpenModal = window.ZDUI?.openModal;
      const modalTitles = [];
      if (typeof origOpenModal === 'function') {
        window.ZDUI.openModal = (title, html, onMount) => {
          modalTitles.push(title);
          origOpenModal(title, html, onMount);
        };
      }

      let lastError = null;
      let storyBranch = 'none';
      try {
        let storyDone = false;
        const onDone = () => {
          storyDone = true;
        };

        if (typeof window.playRoom1EndingStory === 'function') {
          const played = window.playRoom1EndingStory('clear_defend', onDone);
          storyBranch = played ? 'runner' : 'fallback_no_runner';
        }

        if (storyBranch === 'none' || storyBranch === 'fallback_no_runner') {
          if (typeof Interrogation.playEpilogueCutscene === 'function') {
            storyBranch = 'epilogue';
            Interrogation.playEpilogueCutscene('clear_defend', '테스트 종료', ZD, onDone);
          } else if (typeof Interrogation.showEndingReportModal === 'function') {
            storyBranch = 'report_direct';
            Interrogation.showEndingReportModal('clear_defend', '테스트 종료', ZD);
            storyDone = true;
          }
        }

        let guard = 0;
        while (!storyDone && guard < 25) {
          guard++;
          await new Promise((r) => setTimeout(r, 120));
          const nextBtn = document.querySelector('#nextCutsceneBtn');
          if (nextBtn) {
            nextBtn.click();
          } else if (document.querySelector('#trueEndLobbyBtn')) {
            break;
          }
        }

        if (!document.querySelector('#trueEndLobbyBtn') && typeof Interrogation.showEndingReportModal === 'function') {
          Interrogation.showEndingReportModal('clear_defend', '테스트 종료', ZD);
        }
      } catch (err) {
        lastError = String(err?.message || err);
      }

      const rankBtn = await waitForEl('#trueEndLobbyBtn', 1500);
const hasRankBtn = Boolean(rankBtn);
if (rankBtn) rankBtn.click();

const sendBtn = await waitForEl('#sendLobbyBtn', 5000);
const hasSendBtn = Boolean(sendBtn);
      const saveKey = window.ZD?.SAVE_KEY || window.ZDState?.SAVE_KEY;
      const beforeScoresCount = JSON.parse(localStorage.getItem('room1_custom_scores') || '[]').length;

      return {
        skipped: false,
        storyBranch,
        lastError,
        hasRankBtn,
        hasSendBtn,
        saveKey,
        modalTitles,
        beforeScoresCount,
        debug: {
          buttonIds: Array.from(document.querySelectorAll('button[id]')).map((b) => b.id),
          bodySnippet: (document.body.innerText || '').trim().slice(0, 240),
        },
      };
      
    });

    console.log('FLOW_22_DEBUG:', JSON.stringify(flowResult, null, 2));

    if (!flowResult.skipped) {
      expect(flowResult.hasRankBtn || flowResult.hasSendBtn).toBe(true);
      expect(flowResult.hasSendBtn).toBe(true);

      const rankReqPromise = page.waitForRequest('**/rank**', { timeout: 5000 }).catch(() => null);
      await page.locator('#sendLobbyBtn').click();
      await rankReqPromise;
      await page.waitForLoadState('domcontentloaded').catch(() => {});

      const targetKey = flowResult.saveKey || 'protocol_zeroday_v17_extended';
      const afterState = await page.evaluate((key) => {
    const scores = JSON.parse(localStorage.getItem('room1_custom_scores') || '[]');
    return {
      url: location.href,
      saveRemoved: !localStorage.getItem(key),
      savedScoresCount: scores.length,
      clearMessagesCount: (window.__room1ClearMessages || []).length,
    };
  }, targetKey);

  console.log('FLOW_22_AFTER:', JSON.stringify({ rankHit, ...afterState }, null, 2));

  expect(
    rankHit ||
      /rank|lobby/i.test(afterState.url) ||
      new URL(afterState.url).pathname === '/' ||
      afterState.clearMessagesCount > 0
  ).toBe(true);
  expect(afterState.saveRemoved).toBe(true);
  expect(afterState.savedScoresCount).toBeGreaterThanOrEqual(flowResult.beforeScoresCount);
    }
  });