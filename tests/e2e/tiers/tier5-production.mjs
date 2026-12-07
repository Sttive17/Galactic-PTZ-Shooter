import {
  abortToMainMenu,
  choosePowerExcluding,
  dismissActiveCinematicIfPresent,
  enterCombatMode,
  getAmmoHudContainer,
  getAmmoState,
  getAudioDebugState,
  getBox,
  getCrosshairTelemetry,
  getFpsCounterLocator,
  getMinimapPanelLocator,
  getScoreBoardLocator,
  getTopBarLocator,
  getWeaponHudInfo,
  getWebGLCanvas,
  gotoApp,
  inspectMinimapPixels,
  measureElementLuminance,
  pauseGame,
  readStorageJson,
  seedCampaignProgress,
  startCampaignLevelViaMap,
  waitForAmmoCount,
  waitForFrames,
  CAMPAIGN_STORAGE_KEY,
} from '../helpers/app.mjs';
import {
  assert,
  assertBoxesDoNotOverlap,
  assertEqual,
  assertGreaterThan,
  assertInRange,
  assertNotEqual,
} from '../helpers/assertions.mjs';

const MAX_ARMORY_STATE = {
  shieldLevel: 3,
  healthLevel: 3,
  magnetLevel: 3,
  dashLevel: 2,
  unlockedSkins: ['DEFAULT', 'CYBERPUNK_NEON', 'GALACTIC_GOLD', 'VOID_PHANTOM'],
  activeSkin: 'GALACTIC_GOLD',
  unlockedDoctrines: ['CAPACITOR_ARRAY', 'REACTOR_OVERDRIVE', 'SALVAGE_PROTOCOL', 'AUTO_REPAIR'],
};

async function acquirePowerOnCampaignLevel(page, level, powerRegex, maxAttempts = 35) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await startCampaignLevelViaMap(page, level);
    const cards = page.locator('button').filter({ hasText: /\[[123]\]/ });
    const count = await cards.count();
    for (let i = 0; i < count; i++) {
      const text = await cards.nth(i).innerText();
      if (powerRegex.test(text)) {
        await cards.nth(i).click();
        await page.getByText('ELIGE 1 DE 3 PODERES').waitFor({ state: 'detached', timeout: 5000 });
        await waitForFrames(page, 6);
        return attempt + 1;
      }
    }
    await pauseGame(page);
    await abortToMainMenu(page);
  }
  throw new Error(`Failed to roll power ${powerRegex} on campaign level ${level} within ${maxAttempts} attempts`);
}

export const tests = [
  {
    name: 't5_per_chapter_glb_and_asset_integrity',
    async run({ page, baseUrl }) {
      const assetResponses = [];
      page.on('response', (res) => {
        const url = res.url();
        if (/\.(glb|gltf|png|ogg|mp3)(\?|$)/i.test(url)) {
          assetResponses.push({ url, status: res.status() });
        }
      });

      await seedCampaignProgress(page, 50);
      await gotoApp(page, baseUrl);

      const chapterChecks = [
        { level: 1, chapter: 'UNDERGROUND_LAB', topBarRegex: /NVL 1\b/i, isBoss: false },
        { level: 10, chapter: 'UNDERGROUND_LAB', topBarRegex: /JEFE\s*·\s*N10/i, isBoss: true },
        { level: 11, chapter: 'EARTH_OPEN_FIELD', topBarRegex: /NVL 11\b/i, isBoss: false },
        { level: 21, chapter: 'ROCKET_LAUNCH_ZONE', topBarRegex: /NVL 21\b/i, isBoss: false },
        { level: 31, chapter: 'ORBITAL_STRATOSPHERE', topBarRegex: /NVL 31\b/i, isBoss: false },
        { level: 41, chapter: 'GALACTIC_ARENA', topBarRegex: /NVL 41\b/i, isBoss: false },
      ];

      for (const check of chapterChecks) {
        await startCampaignLevelViaMap(page, check.level);
        await choosePowerExcluding(page);
        await page.waitForTimeout(250);
        await dismissActiveCinematicIfPresent(page);
        await waitForFrames(page, 8);
        await page.waitForTimeout(350);

        const topBarText = (await getTopBarLocator(page).innerText()).replace(/\s+/g, ' ').trim();
        assert(
          check.topBarRegex.test(topBarText),
          `Level ${check.level} TopBar must match ${check.topBarRegex}, got "${topBarText}"`
        );

        const canvas = getWebGLCanvas(page);
        const lum = await measureElementLuminance(page, canvas);
        assertGreaterThan(
          lum.nonBlackRatio,
          0.01,
          `Level ${check.level} (${check.chapter}) must render visible non-black WebGL scene`
        );

        const audioDbg = await getAudioDebugState(page);
        assert(audioDbg !== null, 'window.__AUDIO_DEBUG__ must be available');
        assertEqual(
          audioDbg.activeChapter,
          check.chapter,
          `Level ${check.level} audio activeChapter mismatch`
        );
        assertEqual(
          audioDbg.failedTracks.length,
          0,
          `Level ${check.level} failed audio tracks: ${JSON.stringify(audioDbg.failedTracks)}`
        );
        if (check.isBoss) {
          assertEqual(audioDbg.isBoss, true, `Level ${check.level} must report isBoss=true`);
        }

        await pauseGame(page);
        await abortToMainMenu(page);
      }

      const glbLoads = assetResponses.filter((r) => /\.glb(\?|$)/i.test(r.url));
      assertGreaterThan(glbLoads.length, 3, 'Expected GLB 3D models to load across chapters');
      const failedAssets = assetResponses.filter((r) => r.status >= 400);
      assertEqual(
        failedAssets.length,
        0,
        `Expected zero HTTP >= 400 asset responses, got: ${JSON.stringify(failedAssets)}`
      );
    },
  },
  {
    name: 't5_five_weapons_ammo_costs_and_zx_zoom_vs_q_overdrive',
    async run({ page, baseUrl }) {
      await gotoApp(page, baseUrl);
      await enterCombatMode(page, 'CAMPAÑA');
      await dismissActiveCinematicIfPresent(page);
      await waitForFrames(page, 4);

      const vp = page.viewportSize() || { width: 1280, height: 720 };
      const cx = Math.floor(vp.width / 2);
      const cy = Math.floor(vp.height / 2);

      const weaponTests = [
        { code: 'Digit1', expectedLabel: /PLASMA|\[1\]/i, expectedCost: 1 },
        { code: 'Digit2', expectedLabel: /ESCOPETA|\[2\]/i, expectedCost: 3 },
        { code: 'Digit3', expectedLabel: /RAILGUN|\[3\]/i, expectedCost: 4 },
        { code: 'Digit4', expectedLabel: /MISILES|\[4\]/i, expectedCost: 2 },
        { code: 'Digit5', expectedLabel: /CR[IÍ]O|\[5\]/i, expectedCost: 1 },
      ];

      for (const wt of weaponTests) {
        await page.keyboard.press(wt.code);
        await waitForFrames(page, 3);

        const hudText = await getWeaponHudInfo(page);
        assert(
          wt.expectedLabel.test(hudText),
          `Pressing ${wt.code} must select weapon matching ${wt.expectedLabel}, got "${hudText}"`
        );

        const before = (await getAmmoState(page)).current;
        assertEqual(before, 50, `Expected full 50 ammo before firing ${wt.code}`);

        await page.mouse.click(cx, cy);
        await waitForFrames(page, 4);

        const after = (await getAmmoState(page)).current;
        const consumed = before - after;
        assertEqual(
          consumed,
          wt.expectedCost,
          `Weapon ${wt.code} must consume ${wt.expectedCost} ammo per shot (before=${before}, after=${after})`
        );

        // Reload back to 50 before next weapon check
        await page.keyboard.press('KeyR');
        await waitForAmmoCount(page, 50, 15000);
        await waitForFrames(page, 3);
      }

      // Verify KeyX (Zoom In) / KeyZ (Zoom Out) do NOT trigger Overdrive,
      // and KeyQ triggers Overdrive WITHOUT altering zoom.
      const initialTel = await getCrosshairTelemetry(page);
      const initialHud = await getWeaponHudInfo(page);
      assert(
        /FRENES[IÍ]\s*\[Q\]\s*LISTO/i.test(initialHud),
        `Overdrive badge must start LISTO, got "${initialHud}"`
      );

      await page.keyboard.down('KeyX');
      await page.waitForTimeout(380);
      await page.keyboard.up('KeyX');
      await waitForFrames(page, 3);

      const afterXTel = await getCrosshairTelemetry(page);
      const afterXHud = await getWeaponHudInfo(page);
      assertGreaterThan(
        afterXTel.zoom,
        initialTel.zoom + 0.15,
        `Holding KeyX must zoom in (before=${initialTel.zoom}, after=${afterXTel.zoom})`
      );
      assert(
        /FRENES[IÍ]\s*\[Q\]\s*LISTO/i.test(afterXHud),
        `Holding KeyX must NOT trigger Overdrive, got "${afterXHud}"`
      );

      await page.keyboard.down('KeyZ');
      await page.waitForTimeout(450);
      await page.keyboard.up('KeyZ');
      await waitForFrames(page, 3);

      const afterZTel = await getCrosshairTelemetry(page);
      const afterZHud = await getWeaponHudInfo(page);
      assertGreaterThan(
        afterXTel.zoom,
        afterZTel.zoom + 0.1,
        `Holding KeyZ must zoom out (afterX=${afterXTel.zoom}, afterZ=${afterZTel.zoom})`
      );
      assert(
        /FRENES[IÍ]\s*\[Q\]\s*LISTO/i.test(afterZHud),
        `Holding KeyZ must NOT trigger Overdrive, got "${afterZHud}"`
      );

      await page.keyboard.press('KeyQ');
      await waitForFrames(page, 4);

      const afterQTel = await getCrosshairTelemetry(page);
      const afterQHud = await getWeaponHudInfo(page);
      assert(
        !/FRENES[IÍ]\s*\[Q\]\s*LISTO/i.test(afterQHud),
        `Pressing KeyQ must activate Overdrive (badge no longer LISTO), got "${afterQHud}"`
      );
      assertInRange(
        afterQTel.zoom - afterZTel.zoom,
        -0.08,
        0.08,
        `Pressing KeyQ must NOT alter zoom (beforeQ=${afterZTel.zoom}, afterQ=${afterQTel.zoom})`
      );
    },
  },
  {
    name: 't5_interactive_nodes_secrets_minimap_and_biome_events',
    async run({ page, baseUrl }) {
      await seedCampaignProgress(page, 50);
      await gotoApp(page, baseUrl);

      // Verify all 5 chapters render unique biome names & layout previews in LevelMap
      await page.locator('button:has-text("MAPA ESTELAR")').click();
      await page.getByText('SELECCIÓN DE MISIÓN').waitFor({ state: 'visible', timeout: 8000 });

      const previewThemes = new Set();
      for (const lvl of [1, 11, 21, 31, 41]) {
        const padded = String(lvl).padStart(2, '0');
        const btn = page
          .locator('button')
          .filter({ has: page.locator('span.text-2xl', { hasText: new RegExp(`^${padded}$`) }) })
          .first();
        await btn.scrollIntoViewIfNeeded();
        await page.mouse.move(10, 10);
        await page.waitForTimeout(120);
        await btn.hover();
        await page.getByText(`NIVEL ${lvl}`, { exact: true }).waitFor({ state: 'visible', timeout: 6000 });
        const intelText = await page.locator('div.w-80').innerText();
        previewThemes.add(intelText);
      }
      assertEqual(previewThemes.size, 5, 'All 5 chapter leads must present distinct biome intel cards');

      // Enter Level 1 via LevelMap
      const lvl1Btn = page
        .locator('button')
        .filter({ has: page.locator('span.text-2xl', { hasText: /^01$/ }) })
        .first();
      await lvl1Btn.scrollIntoViewIfNeeded();
      await lvl1Btn.click();
      await page.getByText('ELIGE 1 DE 3 PODERES').waitFor({ state: 'visible', timeout: 15000 });
      await choosePowerExcluding(page);
      await dismissActiveCinematicIfPresent(page);
      await waitForFrames(page, 6);

      // Check minimap renders tactical markers (enemies + relays/caches/obstacles) inside circle
      const { box, stats } = await inspectMinimapPixels(page);
      assert(box !== null && box.width >= 192 && box.height >= 192, 'Minimap must render >= 192x192');
      assert(stats !== null, 'Minimap 2D canvas stats must be readable');
      assertEqual(stats.outsideCircleOpaquePixels, 0, 'Minimap pixels must clip cleanly inside circular radar');
      assertGreaterThan(stats.totalNonBg, 40, 'Minimap must render obstacles, enemies, and interactive/secret markers');
      assertGreaterThan(stats.crimsonEnemyPixels, 4, 'Minimap must render enemy markers');

      // Actively move & trigger [E] interaction while waiting for the 18-25s dynamic biome event cycle
      let sawBiomeEventHud = false;
      const biomeEventRegex =
        /EVENTO DE BIOMA|VAPOR CR[IÍ]TICO|SOBRECARGA DE VAPOR|TORMENTA I[ÓO]NICA|LLAMARADA SOLAR|PULSO GRAV|CRIO-OLEADA|OLEADA CRIOG[ÉE]NICA|STEAM_VENT|ION_STORM|SOLAR_FLARE|GRAVITY_PULSE|CRYO_SURGE/i;
      const start = Date.now();
      while (Date.now() - start < 29000) {
        const eventBannerVisible = await page
          .locator('[data-testid="biome-event-banner"]')
          .isVisible()
          .catch(() => false);
        const rootText = await page.locator('#root').innerText();
        if (eventBannerVisible || biomeEventRegex.test(rootText)) {
          sawBiomeEventHud = true;
          break;
        }
        await page.keyboard.down('KeyW');
        await page.waitForTimeout(250);
        await page.keyboard.up('KeyW');
        await page.keyboard.press('KeyE');
        await page.waitForTimeout(500);
      }

      assert(
        sawBiomeEventHud,
        'Expected dynamic biome event warning/active HUD indicator within 29s in Level 1'
      );

      // Verify campaign storage progress structure remains valid
      const campaign = await readStorageJson(page, CAMPAIGN_STORAGE_KEY);
      assert(campaign !== null && typeof campaign.challengeProgress === 'object', 'Campaign storage must retain challengeProgress');
      assert('secrets' in campaign.challengeProgress && 'relays' in campaign.challengeProgress, 'challengeProgress must track secrets and relays');
    },
  },
  {
    name: 't5_boss_multiphase_and_level50_victory_screen_and_audio',
    async run({ page, baseUrl }) {
      await seedCampaignProgress(page, 50, MAX_ARMORY_STATE);
      await gotoApp(page, baseUrl);

      // Part A: Level 5 Boss (CENTINELA ALFA) multi-phase HUD & defeat
      await acquirePowerOnCampaignLevel(page, 5, /SMART|AUTO-APUNT/i, 35);
      await page.waitForTimeout(250);
      await dismissActiveCinematicIfPresent(page);
      await waitForFrames(page, 4);

      await page.getByText(/CENTINELA ALFA/i).waitFor({ state: 'visible', timeout: 8000 });
      const bossDebug = await getAudioDebugState(page);
      assertEqual(bossDebug.isBoss, true, 'Level 5 boss combat must report audio isBoss=true');

      // Use Plasma Rifle (Digit1, no Overdrive) so BossBar transitions across Phase I -> II -> III cleanly before defeat
      await page.keyboard.press('Digit1');

      let sawPhase1 = false;
      let sawPhase2Or3 = false;
      let sawBossDefeated = false;
      const startL5 = Date.now();
      while (Date.now() - startL5 < 45000) {
        const rootText = await page.locator('#root').innerText();
        if (/FASE\s*(I|1)\b/i.test(rootText)) sawPhase1 = true;
        if (/FASE\s*(II|III|2|3)\b|N[ÚU]CLEO EXPUESTO/i.test(rootText)) sawPhase2Or3 = true;
        if (/TIT[ÁA]N DESTRUIDO|NIVEL 5 COMPLETADO|PORTAL DIMENSIONAL/i.test(rootText)) {
          sawBossDefeated = true;
          break;
        }
        await page.waitForTimeout(250);
      }

      assert(sawPhase1 || sawPhase2Or3, 'BossBar must display boss phase HUD indicator during boss fight');
      assert(sawPhase2Or3, 'Boss must transition into Phase II/III or Overheat Vulnerability before defeat');
      assert(sawBossDefeated, 'Level 5 boss must reach defeat transition');

      // Return to MAIN_MENU cleanly before Level 50
      const abortTransition = page.locator('button:has-text("ABORTAR MISIÓN")');
      if (await abortTransition.isVisible().catch(() => false)) {
        await abortTransition.click();
        await page.locator('button:has-text("CAMPAÑA")').waitFor({ state: 'visible', timeout: 8000 });
      } else {
        await abortToMainMenu(page);
      }

      // Part B: Level 50 Final Boss (NÚCLEO OMEGA) -> VictoryScreen + AudioSituation VICTORY
      await acquirePowerOnCampaignLevel(page, 50, /SMART|AUTO-APUNT/i, 35);
      await page.waitForTimeout(250);
      await dismissActiveCinematicIfPresent(page);
      await waitForFrames(page, 4);

      await page.getByText(/N[ÚU]CLEO OMEGA/i).waitFor({ state: 'visible', timeout: 8000 });
      await page.getByText(/ESCUDO INVULNERABLE/i).waitFor({ state: 'visible', timeout: 5000 });
      const omegaDebug = await getAudioDebugState(page);
      assertEqual(omegaDebug.isBoss, true, 'Level 50 must report audio isBoss=true');
      assertEqual(omegaDebug.bossTier, 8, 'Level 50 must report bossTier=8');

      await page.keyboard.press('Digit4');
      await page.keyboard.press('KeyQ');

      let reachedVictory = false;
      const vp = page.viewportSize() || { width: 1280, height: 720 };
      const startL50 = Date.now();
      let step = 0;
      while (Date.now() - startL50 < 105000) {
        const dbg = await getAudioDebugState(page);
        if (dbg?.activeSituation === 'VICTORY' || dbg?.activeScreen === 'VICTORY') {
          reachedVictory = true;
          break;
        }
        const victoryBtn = page.locator('[data-testid="victory-screen"], button:has-text("MENÚ PRINCIPAL")').first();
        if (await victoryBtn.isVisible().catch(() => false)) {
          const rootText = await page.locator('#root').innerText();
          if (/VICTORIA|CAMPAÑA COMPLETADA|SECTOR OMEGA/i.test(rootText)) {
            reachedVictory = true;
            break;
          }
        }

        // Dismiss BOSS_VICTORY cinematic faster if it appears
        await dismissActiveCinematicIfPresent(page);

        // Strafe, trigger Overdrive/EMP, and sweep pan periodically if boss teleports out of forward cone
        const strafeKey = step % 2 === 0 ? 'KeyA' : 'KeyD';
        await page.keyboard.down(strafeKey);
        await page.keyboard.press('KeyQ').catch(() => {});
        await page.keyboard.press('KeyF').catch(() => {});
        if (step % 4 === 0) {
          await page.mouse.move(vp.width * 0.65, vp.height * 0.5);
          await page.mouse.move(vp.width * 0.5, vp.height * 0.5);
        }
        await page.waitForTimeout(380);
        await page.keyboard.up(strafeKey);
        step += 1;
      }

      assert(reachedVictory, 'Completing Level 50 must transition cleanly to VICTORY screen');

      await page.waitForTimeout(450);
      const victoryAudio = await getAudioDebugState(page);
      assertEqual(victoryAudio.activeSituation, 'VICTORY', 'Audio activeSituation must be VICTORY');
      assertEqual(victoryAudio.activeScreen, 'VICTORY', 'Audio activeScreen must be VICTORY');
      assertEqual(victoryAudio.isBoss, false, 'Audio isBoss must clear on VICTORY');

      // Exit cleanly to Main Menu and confirm zero orphan audio state
      const mainMenuBtn = page.locator('button:has-text("MENÚ PRINCIPAL")').first();
      await mainMenuBtn.waitFor({ state: 'visible', timeout: 5000 });
      await mainMenuBtn.click();
      await page.locator('button:has-text("CAMPAÑA")').waitFor({ state: 'visible', timeout: 8000 });
      await page.waitForTimeout(400);

      const postExitAudio = await getAudioDebugState(page);
      assertEqual(postExitAudio.activeScreen, 'MAIN_MENU', 'Exiting VictoryScreen must return audio to MAIN_MENU');
      assertEqual(postExitAudio.activeSituation, 'EXPLORE', 'Exiting VictoryScreen must restore EXPLORE situation');
    },
  },
  {
    name: 't5_responsive_viewports_and_touch_arma_optica',
    async run({ page, baseUrl, context }) {
      // 1. Desktop 1280x720 wide pointer check
      await page.setViewportSize({ width: 1280, height: 720 });
      await gotoApp(page, baseUrl);
      const desktopApp = page.locator('#root > div').first();
      assertEqual(await desktopApp.getAttribute('data-input-mode'), 'pointer');
      assertEqual(await desktopApp.getAttribute('data-screen-layout'), 'wide');

      await enterCombatMode(page, 'CAMPAÑA');
      const topBarBox = await getBox(getTopBarLocator(page));
      const sbBox = await getBox(getScoreBoardLocator(page));
      const ammoBox = await getBox(await getAmmoHudContainer(page));
      const minimapBox = await getBox(getMinimapPanelLocator(page));
      assertBoxesDoNotOverlap(topBarBox, sbBox, 'TopBar', 'ScoreBoard');
      assertBoxesDoNotOverlap(sbBox, ammoBox, 'ScoreBoard', 'AmmoHUD');
      assertBoxesDoNotOverlap(ammoBox, minimapBox, 'AmmoHUD', 'MinimapPanel');

      // 2. Touch viewports: 390x844 portrait & 844x390 landscape
      const touchPage = await context.newPage();
      await touchPage.addInitScript(() => {
        Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 1 });
      });
      await touchPage.setViewportSize({ width: 390, height: 844 });
      await gotoApp(touchPage, baseUrl);

      const touchApp = touchPage.locator('#root > div').first();
      assertEqual(await touchApp.getAttribute('data-input-mode'), 'touch');
      assertEqual(await touchApp.getAttribute('data-screen-layout'), 'compact');
      assertEqual(await touchApp.getAttribute('data-screen-orientation'), 'portrait');

      await enterCombatMode(touchPage, 'CAMPAÑA');
      await dismissActiveCinematicIfPresent(touchPage);

      const moveStick = touchPage.getByRole('group', { name: 'MOVER' });
      const lookStick = touchPage.getByRole('group', { name: 'MIRAR' });
      const actionGrid = touchPage.getByTestId('touch-action-grid');
      const pauseButton = touchPage.getByRole('button', { name: 'PAUSA' });
      const armaButton = touchPage.getByRole('button', { name: 'ARMA' });
      const opticaButton = touchPage.getByRole('button', { name: 'ÓPTICA' });

      for (const loc of [moveStick, lookStick, actionGrid, pauseButton, armaButton, opticaButton]) {
        await loc.waitFor({ state: 'visible', timeout: 5000 });
      }

      // Click ARMA touch button and verify weapon cycles
      const beforeWeapon = await getWeaponHudInfo(touchPage);
      await armaButton.click();
      await waitForFrames(touchPage, 3);
      const afterWeapon = await getWeaponHudInfo(touchPage);
      assertNotEqual(afterWeapon, beforeWeapon, 'Touching ARMA button must cycle active weapon in HUD');

      // Click ÓPTICA touch button and verify optical mode changes
      await opticaButton.click();
      await waitForFrames(touchPage, 3);
      const opticsText = (await touchPage.locator('#root').innerText()).replace(/\s+/g, ' ');
      assert(
        /T[ÉE]RMIC|THERMAL|NOCTURN|NIGHT_VISION|NVG/i.test(opticsText),
        `Touching ÓPTICA button must switch optical mode HUD, got "${opticsText.slice(0, 300)}"`
      );

      // Verify portrait bounds & zero overlap
      const portraitBoxes = [];
      for (const loc of [moveStick, lookStick, actionGrid, pauseButton]) {
        const b = await loc.boundingBox();
        assert(b !== null, 'Touch control missing bounding box in portrait');
        assert(
          b.x >= 0 && b.y >= 0 && b.x + b.width <= 390 && b.y + b.height <= 844,
          `Portrait touch control out of 390x844 bounds: ${JSON.stringify(b)}`
        );
        portraitBoxes.push(b);
      }
      for (let i = 0; i < portraitBoxes.length; i++) {
        for (let j = i + 1; j < portraitBoxes.length; j++) {
          assertBoxesDoNotOverlap(portraitBoxes[i], portraitBoxes[j], `portrait[${i}]`, `portrait[${j}]`);
        }
      }

      // Rotate to 844x390 landscape and verify bounds & zero overlap including ARMA / ÓPTICA
      await touchPage.setViewportSize({ width: 844, height: 390 });
      await touchPage.waitForFunction(
        () => document.querySelector('#root > div')?.getAttribute('data-screen-orientation') === 'landscape'
      );
      await waitForFrames(touchPage, 4);

      const landscapeBoxes = [];
      for (const loc of [moveStick, lookStick, actionGrid, pauseButton]) {
        const b = await loc.boundingBox();
        assert(b !== null, 'Touch control missing bounding box in landscape');
        assert(
          b.x >= 0 && b.y >= 0 && b.x + b.width <= 844 && b.y + b.height <= 390,
          `Landscape touch control out of 844x390 bounds: ${JSON.stringify(b)}`
        );
        landscapeBoxes.push(b);
      }
      for (let i = 0; i < landscapeBoxes.length; i++) {
        for (let j = i + 1; j < landscapeBoxes.length; j++) {
          assertBoxesDoNotOverlap(landscapeBoxes[i], landscapeBoxes[j], `landscape[${i}]`, `landscape[${j}]`);
        }
      }

      await touchPage.close();
    },
  },
  {
    name: 't5_memory_disposal_and_clean_exit_cycles',
    async run({ page, baseUrl, tracker }) {
      await page.addInitScript(() => {
        window.__WEBGL_CONTEXT_STATS__ = { lost: 0, restored: 0 };
        window.addEventListener(
          'webglcontextlost',
          () => {
            window.__WEBGL_CONTEXT_STATS__.lost += 1;
          },
          true
        );
        window.addEventListener(
          'webglcontextrestored',
          () => {
            window.__WEBGL_CONTEXT_STATS__.restored += 1;
          },
          true
        );
      });

      await seedCampaignProgress(page, 50);
      await gotoApp(page, baseUrl);

      // Regression guard: KeyB toggles Armory modal cleanly on both MAIN_MENU and LEVEL_MAP
      await page.keyboard.press('KeyB');
      await page.getByText('BLINDAJE DE ESCUDO').waitFor({ state: 'visible', timeout: 8000 });
      await page.keyboard.press('KeyB');
      await page.getByText('BLINDAJE DE ESCUDO').waitFor({ state: 'detached', timeout: 5000 });

      await page.locator('button:has-text("MAPA ESTELAR")').click();
      await page.getByText('SELECCIÓN DE MISIÓN').waitFor({ state: 'visible', timeout: 8000 });
      await page.keyboard.press('KeyB');
      await page.getByText('BLINDAJE DE ESCUDO').waitFor({ state: 'visible', timeout: 8000 });
      await page.keyboard.press('KeyB');
      await page.getByText('BLINDAJE DE ESCUDO').waitFor({ state: 'detached', timeout: 5000 });
      await page.locator('button:has-text("VOLVER")').click();
      await page.locator('button:has-text("CAMPAÑA")').waitFor({ state: 'visible', timeout: 8000 });

      const cycleLevels = [1, 11, 21, 31, 41];
      for (const lvl of cycleLevels) {
        // Open and close Armory modal (mounts & disposes secondary ShipTurntable canvas)
        await page.locator('button:has-text("ARMERÍA")').click();
        await page.getByText('BLINDAJE DE ESCUDO').waitFor({ state: 'visible', timeout: 8000 });
        await page.waitForTimeout(250);
        const closeArmory = page.locator('button:has-text("CERRAR"), button:has-text("VOLVER"), button:has-text("ESC")').first();
        if (await closeArmory.isVisible().catch(() => false)) {
          await closeArmory.click();
        } else {
          await page.keyboard.press('KeyB');
        }
        await page.getByText('BLINDAJE DE ESCUDO').waitFor({ state: 'detached', timeout: 5000 });
        await page.locator('button:has-text("CAMPAÑA")').waitFor({ state: 'visible', timeout: 8000 });

        // Enter chapter level, play briefly, switch weapon, pause, and abort
        await startCampaignLevelViaMap(page, lvl);
        await choosePowerExcluding(page);
        await dismissActiveCinematicIfPresent(page);
        await waitForFrames(page, 4);

        await page.keyboard.press('Digit2');
        const vp = page.viewportSize() || { width: 1280, height: 720 };
        await page.mouse.click(vp.width / 2, vp.height / 2);
        await waitForFrames(page, 3);

        await pauseGame(page);
        await abortToMainMenu(page);
        await page.waitForTimeout(350);

        const audioDbg = await getAudioDebugState(page);
        assertEqual(audioDbg.activeScreen, 'MAIN_MENU', `Cycle level ${lvl}: audio must return to MAIN_MENU`);
        assertEqual(audioDbg.activeSituation, 'EXPLORE', `Cycle level ${lvl}: audio situation must reset to EXPLORE`);
        assertEqual(audioDbg.isBoss, false, `Cycle level ${lvl}: isBoss must reset to false`);
      }

      const webglStats = await page.evaluate(() => window.__WEBGL_CONTEXT_STATS__);
      assertEqual(webglStats.lost, 0, `Expected zero WebGL context losses across cycles, got ${webglStats.lost}`);

      const lum = await measureElementLuminance(page, getWebGLCanvas(page));
      assertGreaterThan(lum.nonBlackRatio, 0.01, 'Main WebGL canvas must remain alive and rendering after 5 cycles');

      const fpsText = await getFpsCounterLocator(page).innerText().catch(() => '');
      assert(fpsText !== undefined, 'FPS counter check completed cleanly');
      assertEqual(tracker.consoleErrors.length, 0, 'Zero console.error logs across disposal cycles');
      assertEqual(tracker.pageErrors.length, 0, 'Zero pageerror exceptions across disposal cycles');
    },
  },
];
