import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore, getRoundTotalTargets, isChapterBossLevel } from '../../game/gameState';
import { SceneState } from '../../game/sceneState';
import {
  audioSystem,
  setAudioMood,
  playTensionAlarm,
  playShieldBreak,
  playPortalOpen,
} from '../../game/AudioSystem';
import { getDoctrineModifiers } from '../../game/armory';
import type { SoundMood } from '../../game/AudioSystem';
import type { BiomeChapter, BiomeEventType } from '../../types/game';

function getFallbackBiomeEvent(chapter: BiomeChapter): BiomeEventType {
  switch (chapter) {
    case 'UNDERGROUND_LAB':
      return 'STEAM_VENT_OVERLOAD';
    case 'EARTH_OPEN_FIELD':
      return 'ION_STORM';
    case 'ROCKET_LAUNCH_ZONE':
      return 'SOLAR_FLARE';
    case 'ORBITAL_STRATOSPHERE':
      return 'GRAVITY_PULSE';
    case 'GALACTIC_ARENA':
    default:
      return 'CRYO_SURGE';
  }
}

export const GameManager = () => {
  const mode = useGameStore((state) => state.mode);
  const roundState = useGameStore((state) => state.roundState);
  const completeRound = useGameStore((state) => state.completeRound);
  const openChapterPortal = useGameStore((state) => state.openChapterPortal);
  const advanceTrainingWave = useGameStore((state) => state.advanceTrainingWave);
  const tickTime = useGameStore((state) => state.tickTime);
  const regenShield = useGameStore((state) => state.regenShield);
  const setActiveBiomeEvent = useGameStore((state) => state.setActiveBiomeEvent);

  const checking = useRef(false);
  const timeAccumRef = useRef(0);
  const shieldRegenAccumRef = useRef(0);
  const audioTickAccumRef = useRef(0);
  const prevHasBossRef = useRef(false);
  const prevShieldRef = useRef(100);
  const biomeEventTimerRef = useRef(0);
  const biomeEventStageRef = useRef<'COOLDOWN' | 'WARNING' | 'ACTIVE'>('COOLDOWN');
  const lastBiomeCountdownRef = useRef(-1);

  useEffect(() => {
    if (roundState === 'PLAYING') {
      checking.current = false;
      shieldRegenAccumRef.current = 0;
      biomeEventTimerRef.current = 0;
      biomeEventStageRef.current = 'COOLDOWN';
      lastBiomeCountdownRef.current = -1;
      setActiveBiomeEvent(null);
    }
  }, [roundState, setActiveBiomeEvent]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    // Drive game timer at 4Hz instead of 60Hz to avoid 60 Zustand store writes/sec
    if (roundState === 'PLAYING' && mode === 'CHALLENGE') {
      timeAccumRef.current += dt;
      if (timeAccumRef.current >= 0.25) {
        const chunk = timeAccumRef.current;
        timeAccumRef.current = 0;
        tickTime(chunk);
      }
    } else {
      timeAccumRef.current = 0;
    }

    const gs = useGameStore.getState();
    const inActiveGameplay =
      (gs.mode === 'CHALLENGE' || gs.mode === 'TRAINING') &&
      !gs.isPaused &&
      !gs.isArmoryOpen &&
      gs.cinematicState === 'NONE' &&
      gs.roundState === 'PLAYING';

    // Recharge player shield out of combat (10/s after 4.5s without damage)
    if (inActiveGameplay) {
      shieldRegenAccumRef.current += dt;
      if (shieldRegenAccumRef.current >= 0.2) {
        shieldRegenAccumRef.current -= 0.2;
        const stormBonus =
          gs.activeBiomeEvent?.active && gs.activeBiomeEvent.type === 'ION_STORM' ? 1.5 : 1.0;
        if (gs.playerShield < gs.maxPlayerShield) {
          regenShield(2.0 * getDoctrineModifiers(gs.armory).shieldRegenMultiplier * stormBonus);
        }
      }

      // Dynamic Biome Event Cycle (11s cooldown -> 3s warning -> 7s active = 21s cycle)
      biomeEventTimerRef.current += dt;
      const eventType = gs.currentMap.biomeEvent ?? getFallbackBiomeEvent(gs.currentMap.theme.chapter);

      if (biomeEventStageRef.current === 'COOLDOWN') {
        if (biomeEventTimerRef.current >= 11) {
          biomeEventStageRef.current = 'WARNING';
          biomeEventTimerRef.current = 0;
          lastBiomeCountdownRef.current = 3;
          audioSystem.playBiomeEventAlert();
          setActiveBiomeEvent({ type: eventType, active: false, countdown: 3 });
        }
      } else if (biomeEventStageRef.current === 'WARNING') {
        const remaining = Math.max(0, Math.ceil(3 - biomeEventTimerRef.current));
        if (remaining !== lastBiomeCountdownRef.current) {
          lastBiomeCountdownRef.current = remaining;
          setActiveBiomeEvent({ type: eventType, active: false, countdown: remaining });
        }
        if (biomeEventTimerRef.current >= 3) {
          biomeEventStageRef.current = 'ACTIVE';
          biomeEventTimerRef.current = 0;
          lastBiomeCountdownRef.current = 7;
          setActiveBiomeEvent({ type: eventType, active: true, countdown: 7 });
        }
      } else if (biomeEventStageRef.current === 'ACTIVE') {
        const remaining = Math.max(0, Math.ceil(7 - biomeEventTimerRef.current));
        if (remaining !== lastBiomeCountdownRef.current) {
          lastBiomeCountdownRef.current = remaining;
          setActiveBiomeEvent({ type: eventType, active: true, countdown: remaining });
        }
        if (biomeEventTimerRef.current >= 7) {
          biomeEventStageRef.current = 'COOLDOWN';
          biomeEventTimerRef.current = 0;
          lastBiomeCountdownRef.current = -1;
          setActiveBiomeEvent(null);
        }
      }
    }

    // Adaptive Audio Mood Director + Boss / Shield-Break audio triggers
    audioTickAccumRef.current += dt;
    if (audioTickAccumRef.current >= 0.25) {
      audioTickAccumRef.current -= 0.25;
      const latest = useGameStore.getState();
      const inCombat =
        (latest.mode === 'CHALLENGE' || latest.mode === 'TRAINING') &&
        !latest.isPaused &&
        latest.roundState === 'PLAYING';

      let nextMood: SoundMood = 'CALM';
      if (inCombat) {
        if (
          latest.playerHealth < 35 ||
          (latest.mode === 'CHALLENGE' && latest.timeRemaining > 0 && latest.timeRemaining < 12)
        ) {
          nextMood = 'CRITICAL';
        } else if (
          latest.bossInfo !== null ||
          latest.playerShield <= 0 ||
          (latest.mode === 'TRAINING' && latest.currentRound >= 4) ||
          (latest.mode === 'CHALLENGE' && latest.currentRound >= 8)
        ) {
          nextMood = 'HIGH_TENSION';
        } else {
          nextMood = 'COMBAT';
        }
      }
      setAudioMood(nextMood);

      const hasBoss = latest.bossInfo !== null;
      if (hasBoss && !prevHasBossRef.current && inCombat) {
        playTensionAlarm();
      }
      prevHasBossRef.current = hasBoss;

      if (inCombat && prevShieldRef.current > 0 && latest.playerShield <= 0) {
        playShieldBreak();
        SceneState.pushCombatFeed('ESCUDO AGOTADO', 'amber');
      } else if (
        inCombat &&
        prevShieldRef.current < latest.maxPlayerShield &&
        latest.playerShield >= latest.maxPlayerShield
      ) {
        SceneState.pushCombatFeed('ESCUDO AL 100%', 'cyan');
      }
      prevShieldRef.current = latest.playerShield;
    }
  });

  useEffect(() => {
    if (mode !== 'CHALLENGE' && mode !== 'TRAINING') return;

    let debounceTimer: number | undefined;
    const interval = window.setInterval(() => {
      if (roundState === 'PLAYING' && !checking.current) {
        const gs = useGameStore.getState();
        // Wait for BOSS_VICTORY slow-mo or any active cinematic to finish cleanly before completing the round
        if (gs.cinematicState !== 'NONE') return;

        // Never end a boss round while a boss or generator is still alive
        const bossOrGenAlive = SceneState.targets.some(
          (t) => t.active && (t.isBoss || t.isGenerator)
        );
        if (bossOrGenAlive) return;

        const { currentRound, targetsDestroyed } = gs;
        const totalTargets = getRoundTotalTargets(mode, currentRound);

        if (targetsDestroyed > 0 && targetsDestroyed >= totalTargets) {
          checking.current = true;
          if (mode === 'TRAINING') {
            advanceTrainingWave();
            debounceTimer = window.setTimeout(() => {
              checking.current = false;
            }, 600);
          } else if (isChapterBossLevel(currentRound)) {
            playPortalOpen();
            openChapterPortal();
          } else {
            completeRound();
          }
        }
      }
    }, 250);

    return () => {
      window.clearInterval(interval);
      if (debounceTimer !== undefined) {
        window.clearTimeout(debounceTimer);
      }
    };
  }, [mode, roundState, completeRound, openChapterPortal, advanceTrainingWave]);

  return null;
};
