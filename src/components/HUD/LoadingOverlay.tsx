import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu } from 'lucide-react';
import { useGameStore } from '../../game/gameState';
import { loadModel } from '../../game/modelLoader';
import type { ModelKey } from '../../game/modelLoader';
import type { BiomeChapter } from '../../types/game';

const CHAPTER_PRELOAD_KEYS: Record<BiomeChapter, ModelKey[]> = {
  UNDERGROUND_LAB: ['COMPUTER_TERMINAL', 'HOLOGRAM_TABLE', 'CONTAINER', 'PLASMA_BARREL'],
  EARTH_OPEN_FIELD: ['TREE_PINE', 'TREE_OAK', 'ROCK_TALL', 'ROVER', 'PLASMA_BARREL'],
  ROCKET_LAUNCH_ZONE: ['ROCKET_BASE', 'ROCKET_FUEL', 'HANGAR', 'SATELLITE_LARGE', 'PLASMA_BARREL'],
  ORBITAL_STRATOSPHERE: ['HANGAR_FLOOR', 'HANGAR_WALL', 'SATELLITE_DISH', 'GENERATOR', 'PLASMA_BARREL'],
  GALACTIC_ARENA: ['CRYSTAL_LARGE', 'CRYSTAL_CLUSTER', 'METEOR', 'BOSS_OMEGA', 'PLASMA_BARREL'],
};

export const LoadingOverlay = () => {
  const mode = useGameStore((state) => state.mode);
  const roundState = useGameStore((state) => state.roundState);
  const chapter = useGameStore((state) => state.currentMap.theme.chapter);
  const sectorName = useGameStore((state) => state.currentMap.theme.name);

  const [preloadState, setPreloadState] = useState<{
    chapter: BiomeChapter | null;
    progress: number;
    done: boolean;
  }>({ chapter: null, progress: 100, done: true });

  const isCombatMode = mode === 'CHALLENGE' || mode === 'TRAINING';
  const isTransitionPhase = roundState === 'WARP_CINEMATIC' || roundState === 'TRANSITION';

  useEffect(() => {
    if (!isCombatMode) return;
    const keys = CHAPTER_PRELOAD_KEYS[chapter] ?? [];
    if (keys.length === 0) return;

    let cancelled = false;
    let completed = 0;
    let hideTimer: number | null = null;

    Promise.resolve().then(() => {
      if (!cancelled) {
        setPreloadState({ chapter, progress: 15, done: false });
      }
    });

    Promise.allSettled(
      keys.map((key) =>
        loadModel(key).finally(() => {
          completed += 1;
          if (!cancelled) {
            setPreloadState({
              chapter,
              progress: Math.round((completed / keys.length) * 100),
              done: false,
            });
          }
        })
      )
    ).then(() => {
      if (!cancelled) {
        setPreloadState({ chapter, progress: 100, done: false });
        hideTimer = window.setTimeout(() => {
          if (!cancelled) {
            setPreloadState({ chapter, progress: 100, done: true });
          }
        }, 350);
      }
    });

    return () => {
      cancelled = true;
      if (hideTimer !== null) {
        window.clearTimeout(hideTimer);
      }
    };
  }, [isCombatMode, chapter]);

  const showOverlay = isCombatMode && isTransitionPhase && !preloadState.done;

  return (
    <AnimatePresence>
      {showOverlay && (
        <motion.div
          data-testid="loading-overlay"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] w-72 max-w-[90vw] px-4 py-2.5 rounded-xl bg-slate-950/85 border border-cyan-400/40 backdrop-blur-md shadow-[0_0_24px_rgba(34,211,238,0.2)] font-mono"
        >
          <div className="flex items-center justify-between text-[10px] text-cyan-300 font-bold tracking-[0.2em] mb-1.5">
            <span className="flex items-center gap-1.5 truncate">
              <Cpu size={12} className="animate-spin shrink-0" />
              <span className="truncate">BIOMA: {sectorName}</span>
            </span>
            <span className="font-orbitron shrink-0">{preloadState.progress}%</span>
          </div>
          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-fuchsia-400 transition-all duration-150"
              style={{ width: `${preloadState.progress}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
