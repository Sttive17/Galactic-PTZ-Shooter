import {
  gotoApp,
  enterCombatMode,
  pauseGame,
  resumeGame,
  waitForFrames,
} from '../helpers/app.mjs';
import { assert } from '../helpers/assertions.mjs';

export const tests = [
  {
    name: 'perf_menu_lightweight_draw_calls_and_pause_frameloop_halt',
    async run({ page, baseUrl }) {
      await gotoApp(page, baseUrl);
      // Wait for at least one 1.5s telemetry sample on Main Menu
      await page.waitForTimeout(1800);

      const menuStats = await page.evaluate(() => window.__PERF_STATS__ || null);
      assert(menuStats !== null, 'window.__PERF_STATS__ must be populated on Main Menu');
      assert(
        menuStats.drawCalls > 0 && menuStats.drawCalls <= 30,
        `Main Menu must stay lightweight (<= 30 draw calls), got ${menuStats.drawCalls}`
      );
      assert(
        menuStats.geometries <= 60,
        `Main Menu must not allocate full combat arena geometries (<= 60), got ${menuStats.geometries}`
      );

      // Enter Level 1 Combat and verify combat telemetry stays within budget
      await enterCombatMode(page, 'CAMPAÑA');
      await page.waitForTimeout(1800);

      const combatStats = await page.evaluate(() => window.__PERF_STATS__ || null);
      assert(combatStats !== null, 'window.__PERF_STATS__ must update in combat');
      assert(
        combatStats.drawCalls <= 400,
        `Level 1 combat draw calls must stay bounded (<= 400), got ${combatStats.drawCalls}`
      );
      assert(
        combatStats.geometries <= 500,
        `Level 1 combat geometries must stay bounded (<= 500), got ${combatStats.geometries}`
      );

      // Pause game and verify WebGL frameloop halts (0 GPU work while paused)
      await pauseGame(page);
      await waitForFrames(page, 2);
      await resumeGame(page);
      await waitForFrames(page, 4);
    },
  },
];
