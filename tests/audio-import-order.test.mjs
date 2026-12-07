import assert from 'node:assert/strict';
import path from 'node:path';
import { createServer } from 'vite';

if (typeof globalThis.window === 'undefined') {
  globalThis.window = globalThis;
}
if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

const root = path.resolve(import.meta.dirname, '..');
const vite = await createServer({
  root,
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  // Importing AudioSystem.ts before gameState.ts must not throw during module evaluation
  const audioMod = await vite.ssrLoadModule('/src/game/AudioSystem.ts');
  assert.ok(audioMod.audioSystem, 'audioSystem singleton must be exported');

  const { useGameStore } = await vite.ssrLoadModule('/src/game/gameState.ts');
  useGameStore.setState({ mode: 'VICTORY', isSettingsOpen: false, isPaused: false });
  audioMod.audioSystem.syncFromStore(useGameStore.getState());
  const dbg = audioMod.audioSystem.getDebugState();
  assert.equal(dbg.activeScreen, 'VICTORY');
  assert.equal(dbg.activeSituation, 'VICTORY');
  assert.equal(dbg.activeTrackKey, 'music_victory');
  console.log('PASS: AudioSystem-first import & VICTORY routing');
} finally {
  await vite.close();
}
