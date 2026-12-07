import { Box3, Vector3 } from 'three';

export type GameMode = 'MENU' | 'TRAINING' | 'CHALLENGE' | 'GAMEOVER' | 'LEVEL_MAP' | 'VICTORY';
export type RoundState = 'PLAYING' | 'PORTAL_ACTIVE' | 'WARP_CINEMATIC' | 'POWER_SELECT' | 'TRANSITION';

export type BiomeChapter =
  | 'UNDERGROUND_LAB'
  | 'EARTH_OPEN_FIELD'
  | 'ROCKET_LAUNCH_ZONE'
  | 'ORBITAL_STRATOSPHERE'
  | 'GALACTIC_ARENA';

export type SkyMode =
  | 'ENCLOSED_BUNKER'
  | 'EARTH_DAY'
  | 'LAUNCH_DUSK'
  | 'ORBITAL_HORIZON'
  | 'DEEP_SPACE';

export type BiomeArchitecture =
  | 'LAB_BUNKER'
  | 'EARTH_VALLEY'
  | 'ROCKET_PAD'
  | 'ORBITAL_STATION'
  | 'ORBITAL_HANGAR'
  | 'CANYON_OUTPOST'
  | 'ICE_CITADEL'
  | 'PLASMA_REACTOR'
  | 'VOID_MONOLITHS'
  | 'SOLAR_FOUNDRY'
  | 'BIO_DOME'
  | 'QUANTUM_MATRIX'
  | 'LAVA_FORTRESS'
  | 'ASTRAL_TEMPLE';

export type WeatherStyle =
  | 'DATA_MOTES'
  | 'DUST_STORM'
  | 'SNOW_CRYSTALS'
  | 'PLASMA_SPARKS'
  | 'STAR_EMBERS'
  | 'SOLAR_ASH'
  | 'BIO_SPORES';

export interface ChapterMeta {
  index: number;
  roman: string;
  name: string;
  rangeLabel: string;
  accentHex: string;
  cinematicQuote: string;
  skyMode: SkyMode;
}

export interface MapTheme {
  id: string;
  name: string;
  ambientSubtitle: string;
  chapter: BiomeChapter;
  skyMode: SkyMode;
  architecture: BiomeArchitecture;
  weather: WeatherStyle;
  bgColor: string;
  fogColor: string;
  fogDensity: number;
  floorColor: string;
  wallColor: string;
  crateColor: string;
  primaryGlow: string;
  secondaryGlow: string;
  gridPrimary: number;
  gridSecondary: number;
  keyLightColor: string;
  rimLightColor: string;
  skyTintA: [number, number, number];
  skyTintB: [number, number, number];
  skyTintC: [number, number, number];
  floorRoughness: number;
  floorMetalness: number;
  floorClearcoat: number;
}

export type MapBoxKind =
  | 'wall'
  | 'crate'
  | 'tower'
  | 'barrier'
  | 'platform'
  | 'jumppad'
  | 'ramp'
  | 'bridge'
  | 'bunker'
  | 'secret_wall';

export interface MapBox {
  id: string;
  kind: MapBoxKind;
  pos: [number, number, number];
  size: [number, number, number];
  accent: 'primary' | 'secondary';
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  box3: Box3;
}

export interface InteractiveNode {
  id: string;
  kind: 'RELAY' | 'BARREL' | 'SECRET_CACHE';
  pos: [number, number, number];
  activated: boolean;
  label: string;
  rewardNanites?: number;
}

export interface SecretZone {
  id: string;
  pos: [number, number, number];
  radius: number;
  discovered: boolean;
  rewardLabel: string;
}

export type BiomeEventType =
  | 'CRYO_SURGE'
  | 'SOLAR_FLARE'
  | 'ION_STORM'
  | 'GRAVITY_PULSE'
  | 'STEAM_VENT_OVERLOAD';

export interface ActiveBiomeEvent {
  type: BiomeEventType;
  active: boolean;
  countdown: number;
}

export interface GeneratedMap {
  seed: number;
  layoutName: string;
  theme: MapTheme;
  obstacles: MapBox[];
  interactiveNodes?: InteractiveNode[];
  secretZones?: SecretZone[];
  biomeEvent?: BiomeEventType;
  routesSummary?: string;
}

export const ENEMY_ARCHETYPES = [
  'SCOUT',
  'STRIKER',
  'FLANKER',
  'SNIPER',
  'TACTICIAN',
  'SWARMER',
  'ARTILLERY',
  'PHANTOM_SNIPER',
  'JUGGERNAUT',
  'KAMIKAZE',
  'HEALER',
] as const;

export type EnemyArchetype = (typeof ENEMY_ARCHETYPES)[number];

export type BossStyle =
  | 'STRIKER'
  | 'SHIELD_GENERATORS'
  | 'BULLET_STORM'
  | 'PHANTOM_BLINK'
  | 'ARTILLERY_FORTRESS'
  | 'HYBRID_SHIELD_BLINK'
  | 'HYBRID_STORM_ARTILLERY'
  | 'OMEGA_HYBRID';

export interface BossTelegraph {
  kind: 'LASER_SWEEP' | 'BARRAGE' | 'NOVA';
  progress: number;
  origin: [number, number, number];
  target: [number, number, number];
}

export interface Target {
  id: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale: number;
  health: number;
  maxHealth: number;
  points: number;
  active: boolean;
  velocity?: [number, number, number];
  isBoss?: boolean;
  bossName?: string;
  bossTier?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  bossStyle?: BossStyle;
  isGenerator?: boolean;
  isCrate?: boolean;
  isArmored?: boolean;
  canShoot?: boolean;
  enemyType?: EnemyArchetype;
  flankAngle?: number;
  flankDir?: 1 | -1;
  isInteractive?: boolean;
  interactiveKind?: 'RELAY' | 'BARREL' | 'SECRET_CACHE';
  chillTimer?: number;
  bossPhase?: 1 | 2 | 3;
  bossVulnerableUntil?: number;
  bossTelegraph?: BossTelegraph | null;
}

export interface Projectile {
  id: string;
  position: Vector3;
  velocity: Vector3;
  createdAt: number;
  active: boolean;
  weapon?: WeaponArchetype;
  damage?: number;
  pierceRemaining?: number;
  splashRadius?: number;
  splashDamage?: number;
  chillSeconds?: number;
  homingStrength?: number;
  color?: string;
}

export type PTZOpticalMode = 'NORMAL' | 'THERMAL' | 'NIGHT_VISION';

export type WeaponArchetype =
  | 'PLASMA_RIFLE'
  | 'SCATTER_SHOTGUN'
  | 'HEAVY_RAILGUN'
  | 'MICRO_MISSILES'
  | 'CRYO_BEAM';

export interface PilotStats {
  killsTotal: number;
  bossesDefeated: number;
  shotsFired: number;
  shotsHit: number;
  highestCombo: number;
  highScore: number;
  nanitesCollected: number;
  totalDamageDealt: number;
  missionsCompleted: number;
}

export type CombatDropKind = 'SHIELD' | 'AMMO' | 'NANITE';

export type CinematicState = 'NONE' | 'DEPLOYMENT' | 'BOSS_INTRO' | 'BOSS_VICTORY';

export interface BossIntroData {
  name: string;
  subtitle: string;
  tier: number;
  style: string;
}

export interface CombatDrop {
  id: string;
  kind: CombatDropKind;
  position: Vector3;
  velocity: Vector3;
  age: number;
  maxAge: number;
  value: number;
  active: boolean;
}
