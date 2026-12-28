import type { BiomeChapter, EnemyArchetype } from '../types/game';
import type { ModelKey } from './modelLoader';

export type EnemyMilitaryClass =
  | 'EXPLORADOR_PEQUENO'
  | 'DRON_COMBATE'
  | 'INTERCEPTOR_MEDIANO'
  | 'ROBOT_TERRESTRE'
  | 'UNIDAD_BLINDADA'
  | 'ARTILLERIA_PESADA'
  | 'TITAN'
  | 'JEFE_FINAL';

export interface EnemyDimensionSpec {
  archetype: EnemyArchetype;
  militaryClass: EnemyMilitaryClass;
  label: string;
  modelKey: ModelKey;
  /** Target real-world wingspan/height in meters (1 Three.js unit = 1m, player eye = 1.7m) */
  sizeMeters: number;
  modelScale: number;
  yOffset: number;
  collisionRadius: number;
  auraColor: string;
  auraRadius: number;
  flightAltitude: [number, number];
  spawnDistance: [number, number];
  attackRange: number;
  speedMult: number;
  healthMult: number;
  damageMult: number;
  allowedChapters: BiomeChapter[];
}

export interface BossDimensionSpec {
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  militaryClass: 'TITAN' | 'JEFE_FINAL';
  modelKey: ModelKey;
  sizeMeters: number;
  modelScale: number;
  radius: number;
  batteries: number;
  color: string;
  accent: string;
  flightAltitude: [number, number];
}

const ALL_CHAPTERS: BiomeChapter[] = [
  'UNDERGROUND_LAB',
  'EARTH_OPEN_FIELD',
  'ROCKET_LAUNCH_ZONE',
  'ORBITAL_STRATOSPHERE',
  'GALACTIC_ARENA',
];

const OPEN_AND_LATE_CHAPTERS: BiomeChapter[] = [
  'EARTH_OPEN_FIELD',
  'ROCKET_LAUNCH_ZONE',
  'ORBITAL_STRATOSPHERE',
  'GALACTIC_ARENA',
];

/**
 * Single source of truth for enemy classification, metric scale, collision radius,
 * flight envelope, and biome coherence across all 50 levels.
 */
export const ENEMY_REGISTRY: Record<EnemyArchetype, EnemyDimensionSpec> = {
  SWARMER: {
    archetype: 'SWARMER',
    militaryClass: 'EXPLORADOR_PEQUENO',
    label: 'Enjambre Ligero',
    modelKey: 'CRAFT_SCOUT',
    sizeMeters: 1.1,
    modelScale: 1.05,
    yOffset: -0.04,
    collisionRadius: 0.9,
    auraColor: '#22d3ee',
    auraRadius: 0.85,
    flightAltitude: [2.2, 5.2],
    spawnDistance: [22, 42],
    attackRange: 26,
    speedMult: 1.25,
    healthMult: 0.75,
    damageMult: 0.8,
    allowedChapters: ALL_CHAPTERS,
  },
  SCOUT: {
    archetype: 'SCOUT',
    militaryClass: 'EXPLORADOR_PEQUENO',
    label: 'Dron Explorador',
    modelKey: 'DRONE_SCOUT',
    sizeMeters: 1.25,
    modelScale: 1.15,
    yOffset: -0.05,
    collisionRadius: 0.95,
    auraColor: '#22d3ee',
    auraRadius: 0.9,
    flightAltitude: [2.4, 5.6],
    spawnDistance: [24, 46],
    attackRange: 30,
    speedMult: 1.12,
    healthMult: 0.9,
    damageMult: 0.9,
    allowedChapters: ALL_CHAPTERS,
  },
  STRIKER: {
    archetype: 'STRIKER',
    militaryClass: 'DRON_COMBATE',
    label: 'Dron Artillero',
    modelKey: 'DRONE_GUNNER',
    sizeMeters: 1.5,
    modelScale: 1.25,
    yOffset: -0.05,
    collisionRadius: 1.05,
    auraColor: '#f59e0b',
    auraRadius: 1.0,
    flightAltitude: [2.6, 6.2],
    spawnDistance: [24, 48],
    attackRange: 34,
    speedMult: 1.0,
    healthMult: 1.1,
    damageMult: 1.05,
    allowedChapters: ALL_CHAPTERS,
  },
  HEALER: {
    archetype: 'HEALER',
    militaryClass: 'DRON_COMBATE',
    label: 'Dron Reparador',
    modelKey: 'DRONE_SCOUT',
    sizeMeters: 1.4,
    modelScale: 1.2,
    yOffset: -0.05,
    collisionRadius: 1.0,
    auraColor: '#22d3ee',
    auraRadius: 0.95,
    flightAltitude: [3.2, 6.8],
    spawnDistance: [28, 50],
    attackRange: 32,
    speedMult: 0.95,
    healthMult: 1.05,
    damageMult: 0.75,
    allowedChapters: ALL_CHAPTERS,
  },
  TACTICIAN: {
    archetype: 'TACTICIAN',
    militaryClass: 'DRON_COMBATE',
    label: 'Dron Táctico',
    modelKey: 'DRONE_GUNNER',
    sizeMeters: 1.65,
    modelScale: 1.35,
    yOffset: -0.05,
    collisionRadius: 1.15,
    auraColor: '#f59e0b',
    auraRadius: 1.1,
    flightAltitude: [3.0, 6.8],
    spawnDistance: [28, 52],
    attackRange: 38,
    speedMult: 0.92,
    healthMult: 1.25,
    damageMult: 1.1,
    allowedChapters: ALL_CHAPTERS,
  },
  KAMIKAZE: {
    archetype: 'KAMIKAZE',
    militaryClass: 'INTERCEPTOR_MEDIANO',
    label: 'Interceptor Kamikaze',
    modelKey: 'CRAFT_KAMIKAZE',
    sizeMeters: 1.35,
    modelScale: 1.15,
    yOffset: -0.05,
    collisionRadius: 1.0,
    auraColor: '#f59e0b',
    auraRadius: 0.95,
    flightAltitude: [2.0, 5.0],
    spawnDistance: [28, 52],
    attackRange: 18,
    speedMult: 1.38,
    healthMult: 0.85,
    damageMult: 1.45,
    allowedChapters: ALL_CHAPTERS,
  },
  FLANKER: {
    archetype: 'FLANKER',
    militaryClass: 'INTERCEPTOR_MEDIANO',
    label: 'Interceptor de Flanco',
    modelKey: 'FIGHTER_INTERCEPTOR',
    sizeMeters: 1.85,
    modelScale: 0.42,
    yOffset: -0.06,
    collisionRadius: 1.1,
    auraColor: '#22d3ee',
    auraRadius: 1.05,
    flightAltitude: [3.2, 7.5],
    spawnDistance: [30, 56],
    attackRange: 38,
    speedMult: 1.2,
    healthMult: 1.15,
    damageMult: 1.1,
    allowedChapters: OPEN_AND_LATE_CHAPTERS,
  },
  SNIPER: {
    archetype: 'SNIPER',
    militaryClass: 'INTERCEPTOR_MEDIANO',
    label: 'Francotirador Orbital',
    modelKey: 'CRAFT_SNIPER',
    sizeMeters: 1.8,
    modelScale: 1.25,
    yOffset: -0.06,
    collisionRadius: 1.1,
    auraColor: '#f59e0b',
    auraRadius: 1.0,
    flightAltitude: [4.5, 9.0],
    spawnDistance: [38, 62],
    attackRange: 64,
    speedMult: 0.88,
    healthMult: 1.0,
    damageMult: 1.35,
    allowedChapters: ALL_CHAPTERS,
  },
  PHANTOM_SNIPER: {
    archetype: 'PHANTOM_SNIPER',
    militaryClass: 'ROBOT_TERRESTRE',
    label: 'Androide Espectral',
    modelKey: 'ROBOT_WALKER',
    sizeMeters: 2.0,
    modelScale: 1.45,
    yOffset: -0.06,
    collisionRadius: 1.2,
    auraColor: '#22d3ee',
    auraRadius: 1.1,
    flightAltitude: [2.2, 5.5],
    spawnDistance: [32, 56],
    attackRange: 54,
    speedMult: 1.02,
    healthMult: 1.25,
    damageMult: 1.3,
    allowedChapters: ALL_CHAPTERS,
  },
  JUGGERNAUT: {
    archetype: 'JUGGERNAUT',
    militaryClass: 'UNIDAD_BLINDADA',
    label: 'Ciborg Acorazado',
    modelKey: 'HEAVY_CYBORG',
    sizeMeters: 2.45,
    modelScale: 1.65,
    yOffset: -0.08,
    collisionRadius: 1.45,
    auraColor: '#ef4444',
    auraRadius: 1.25,
    flightAltitude: [1.8, 3.6],
    spawnDistance: [26, 48],
    attackRange: 34,
    speedMult: 0.72,
    healthMult: 1.85,
    damageMult: 1.3,
    allowedChapters: ALL_CHAPTERS,
  },
  ARTILLERY: {
    archetype: 'ARTILLERY',
    militaryClass: 'ARTILLERIA_PESADA',
    label: 'Crucero de Artillería',
    modelKey: 'CRAFT_TANK',
    sizeMeters: 2.35,
    modelScale: 1.35,
    yOffset: -0.08,
    collisionRadius: 1.4,
    auraColor: '#f59e0b',
    auraRadius: 1.2,
    flightAltitude: [3.4, 7.2],
    spawnDistance: [34, 58],
    attackRange: 56,
    speedMult: 0.75,
    healthMult: 1.65,
    damageMult: 1.4,
    allowedChapters: OPEN_AND_LATE_CHAPTERS,
  },
};

export const BOSS_REGISTRY: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, BossDimensionSpec> = {
  1: { tier: 1, militaryClass: 'TITAN', color: '#22d3ee', accent: '#f59e0b', radius: 2.2, batteries: 2, modelKey: 'BOSS_RACER', sizeMeters: 3.4, modelScale: 1.25, flightAltitude: [3.5, 7.5] },
  2: { tier: 2, militaryClass: 'TITAN', color: '#22d3ee', accent: '#f59e0b', radius: 2.4, batteries: 3, modelKey: 'BOSS_BEHEMOTH', sizeMeters: 3.8, modelScale: 0.85, flightAltitude: [2.5, 6.0] },
  3: { tier: 3, militaryClass: 'TITAN', color: '#f59e0b', accent: '#22d3ee', radius: 2.5, batteries: 4, modelKey: 'TURRET_HEAVY', sizeMeters: 4.0, modelScale: 1.35, flightAltitude: [3.0, 6.8] },
  4: { tier: 4, militaryClass: 'TITAN', color: '#22d3ee', accent: '#f59e0b', radius: 2.2, batteries: 2, modelKey: 'CRAFT_BOSS', sizeMeters: 3.9, modelScale: 1.35, flightAltitude: [4.0, 8.2] },
  5: { tier: 5, militaryClass: 'TITAN', color: '#f59e0b', accent: '#fbbf24', radius: 2.65, batteries: 4, modelKey: 'BOSS_TITAN', sizeMeters: 4.4, modelScale: 1.35, flightAltitude: [4.2, 8.5] },
  6: { tier: 6, militaryClass: 'TITAN', color: '#22d3ee', accent: '#f59e0b', radius: 2.7, batteries: 3, modelKey: 'BOSS_VORTEX', sizeMeters: 4.5, modelScale: 1.4, flightAltitude: [4.5, 9.0] },
  7: { tier: 7, militaryClass: 'JEFE_FINAL', color: '#f59e0b', accent: '#22d3ee', radius: 2.85, batteries: 4, modelKey: 'BOSS_MECHA_TITAN', sizeMeters: 5.0, modelScale: 1.0, flightAltitude: [3.0, 7.5] },
  8: { tier: 8, militaryClass: 'JEFE_FINAL', color: '#f59e0b', accent: '#ef4444', radius: 3.1, batteries: 4, modelKey: 'BOSS_OMEGA', sizeMeters: 5.4, modelScale: 1.55, flightAltitude: [5.0, 10.5] },
};
