/**
 * Centralized Gameplay Balance Configuration — Galactic PTZ Shooter.
 * Single source of truth for movement, camera/PTZ feel, combat feedback,
 * enemy spawning safety, wave pacing, and multi-phase boss tuning.
 */
export const BALANCE = {
  player: {
    walkSpeed: 13.5,
    sprintSpeed: 21.0,
    jumpVelocity: 11.2,
    dashCooldownSec: 2.2,
    defaultFov: 68,
    minFov: 55,
    maxFov: 90,
    minZoom: 1.0,
    maxZoom: 10.0,
  },
  camera: {
    maxShake: 0.72,
    shakeDecayRate: 3.8,
    recoilDecayRate: 8.0,
  },
  combat: {
    hitmarkerDurationMs: 180,
    critMultiplier: 2.5,
    bossOverheatMultiplier: 1.75,
    shieldRegenDelaySec: 4.5,
  },
  spawn: {
    /** Player spawns at z = +14 facing -Z; enemies always spawn forward of z = -4 so none appear silently behind the player */
    maxForwardZ: -4,
    minDistanceFromPlayer: 18,
    waveBreatherSec: 1.6,
  },
  enemy: {
    attackTelegraphSec: 0.8,
    difficultyScalePerRound: 0.06,
  },
  boss: {
    phase2Threshold: 0.66,
    phase3Threshold: 0.33,
    telegraphWarningSec: 0.85,
    overheatWindowSec: 3.2,
  },
} as const;
