import type { WeaponArchetype } from '../types/game';
import type { ModelKey } from './modelLoader';
import type { PowerId } from './powers';

export type WeaponSfxKey =
  | 'shoot_plasma'
  | 'shoot_shotgun'
  | 'shoot_railgun'
  | 'shoot_cryo'
  | 'missile';

export interface WeaponSpec {
  id: WeaponArchetype;
  name: string;
  shortName: string;
  description: string;
  baseDamage: number;
  ammoCost: number;
  cooldownMs: number;
  speedMult: number;
  pellets: number;
  spreadDeg: number;
  pierce: number;
  splashRadius: number;
  splashDamage: number;
  chillSeconds: number;
  homingStrength: number;
  projectileColor: string;
  modelKey: ModelKey;
  sfx: WeaponSfxKey;
}

export const WEAPON_ORDER: WeaponArchetype[] = [
  'PLASMA_RIFLE',
  'SCATTER_SHOTGUN',
  'HEAVY_RAILGUN',
  'MICRO_MISSILES',
  'CRYO_BEAM',
];

export const WEAPON_SPECS: Record<WeaponArchetype, WeaponSpec> = {
  PLASMA_RIFLE: {
    id: 'PLASMA_RIFLE',
    name: 'RIFLE DE PLASMA',
    shortName: 'PLASMA',
    description: 'Carabina energética balanceada de cadencia sostenida.',
    baseDamage: 1,
    ammoCost: 1,
    cooldownMs: 160,
    speedMult: 1.0,
    pellets: 1,
    spreadDeg: 0,
    pierce: 0,
    splashRadius: 0,
    splashDamage: 0,
    chillSeconds: 0,
    homingStrength: 0,
    projectileColor: '#22d3ee',
    modelKey: 'WEAPON_RIFLE_PLASMA',
    sfx: 'shoot_plasma',
  },
  SCATTER_SHOTGUN: {
    id: 'SCATTER_SHOTGUN',
    name: 'ESCOPETA DE DISPERSIÓN',
    shortName: 'ESCOPETA',
    description: 'Descarga de 5 proyectiles en abanico letal a corto alcance.',
    baseDamage: 1,
    ammoCost: 3,
    cooldownMs: 420,
    speedMult: 0.95,
    pellets: 5,
    spreadDeg: 5.2,
    pierce: 0,
    splashRadius: 0,
    splashDamage: 0,
    chillSeconds: 0,
    homingStrength: 0,
    projectileColor: '#fb923c',
    modelKey: 'WEAPON_LAUNCHER_HEAVY',
    sfx: 'shoot_shotgun',
  },
  HEAVY_RAILGUN: {
    id: 'HEAVY_RAILGUN',
    name: 'CAÑÓN RAILGUN',
    shortName: 'RAILGUN',
    description: 'Acelerador electromagnético perforante de altísima velocidad.',
    baseDamage: 4,
    ammoCost: 4,
    cooldownMs: 750,
    speedMult: 1.85,
    pellets: 1,
    spreadDeg: 0,
    pierce: 99,
    splashRadius: 0,
    splashDamage: 0,
    chillSeconds: 0,
    homingStrength: 0,
    projectileColor: '#e879f9',
    modelKey: 'WEAPON_SNIPER_RAILGUN',
    sfx: 'shoot_railgun',
  },
  MICRO_MISSILES: {
    id: 'MICRO_MISSILES',
    name: 'MICRO-MISILES',
    shortName: 'MISILES',
    description: 'Salva guiada de 3 ojivas explosivas con daño de área (4.5 m).',
    baseDamage: 2,
    ammoCost: 2,
    cooldownMs: 300,
    speedMult: 1.1,
    pellets: 3,
    spreadDeg: 2.8,
    pierce: 0,
    splashRadius: 4.5,
    splashDamage: 2,
    chillSeconds: 0,
    homingStrength: 0.45,
    projectileColor: '#f43f5e',
    modelKey: 'WEAPON_LAUNCHER_HEAVY',
    sfx: 'missile',
  },
  CRYO_BEAM: {
    id: 'CRYO_BEAM',
    name: 'HAZ CRIOGÉNICO',
    shortName: 'CRIO-HAZ',
    description: 'Flujo criogénico perforante que ralentiza 45% y debilita blindajes.',
    baseDamage: 1,
    ammoCost: 1,
    cooldownMs: 95,
    speedMult: 1.45,
    pellets: 1,
    spreadDeg: 0.6,
    pierce: 2,
    splashRadius: 0,
    splashDamage: 0,
    chillSeconds: 2.5,
    homingStrength: 0,
    projectileColor: '#67e8f9',
    modelKey: 'WEAPON_SNIPER_RAILGUN',
    sfx: 'shoot_cryo',
  },
};

export function getWeaponAccentHex(activePowers: Partial<Record<PowerId, number>>): string {
  if ((activePowers.SMART_AUTOLOCK || 0) > 0) return '#06b6d4';
  if ((activePowers.HEAVY_DAMAGE || 0) > 0) return '#fb7185';
  if ((activePowers.CRITICAL_OPTICS || 0) > 0) return '#facc15';
  if ((activePowers.RICOCHET_ROUNDS || 0) > 0) return '#c084fc';
  if ((activePowers.PIERCING_SHOT || 0) > 0) return '#22d3ee';
  if ((activePowers.EMP_BLAST || 0) > 0) return '#60a5fa';
  if ((activePowers.SLOW_MO_DRONES || 0) > 0) return '#34d399';
  return '#22d3ee';
}
