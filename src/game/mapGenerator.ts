import * as THREE from 'three';
import { ARENA_CENTER_Z, ARENA_MAX_RADIUS, ARENA_PERIMETER_RADIUS } from './config';
import type {
  BiomeArchitecture,
  BiomeChapter,
  BiomeEventType,
  ChapterMeta,
  GeneratedMap,
  InteractiveNode,
  MapBox,
  MapBoxKind,
  MapTheme,
  SecretZone,
  SkyMode,
  WeatherStyle,
} from '../types/game';

export type {
  BiomeArchitecture,
  BiomeChapter,
  BiomeEventType,
  ChapterMeta,
  GeneratedMap,
  InteractiveNode,
  MapBox,
  MapBoxKind,
  MapTheme,
  SecretZone,
  SkyMode,
  WeatherStyle,
};

export const CHAPTER_META: Record<BiomeChapter, ChapterMeta> = {
  UNDERGROUND_LAB: {
    index: 1,
    roman: 'I',
    name: 'LABORATORIO SUBTERRÁNEO',
    rangeLabel: 'NIVELES 1 - 10',
    accentHex: '#22d3ee',
    cinematicQuote: 'COMPLEJO CRIO-BIOMÉDICO B-09 // PROFUNDIDAD -420M',
    skyMode: 'ENCLOSED_BUNKER',
  },
  EARTH_OPEN_FIELD: {
    index: 2,
    roman: 'II',
    name: 'CAMPO ABIERTO TERRESTRE',
    rangeLabel: 'NIVELES 11 - 20',
    accentHex: '#34d399',
    cinematicQuote: 'VALLE VERDE DE SUPERFICIE // ATMÓSFERA DESPEJADA',
    skyMode: 'EARTH_DAY',
  },
  ROCKET_LAUNCH_ZONE: {
    index: 3,
    roman: 'III',
    name: 'ZONA DE LANZAMIENTO ESPACIAL',
    rangeLabel: 'NIVELES 21 - 30',
    accentHex: '#fb923c',
    cinematicQuote: 'PUERTO AEROESPACIAL APOLO // IGNICIÓN EN CUENTA REGRESIVA',
    skyMode: 'LAUNCH_DUSK',
  },
  ORBITAL_STRATOSPHERE: {
    index: 4,
    roman: 'IV',
    name: 'ESTACIÓN ESTRATOSFÉRICA',
    rangeLabel: 'NIVELES 31 - 40',
    accentHex: '#60a5fa',
    cinematicQuote: 'ÓRBITA BAJA TERRESTRE // UMBRAL DEL ESPACIO PROFUNDO',
    skyMode: 'ORBITAL_HORIZON',
  },
  GALACTIC_ARENA: {
    index: 5,
    roman: 'V',
    name: 'ARENA GALÁCTICA PROFUNDA',
    rangeLabel: 'NIVELES 41 - 50',
    accentHex: '#e879f9',
    cinematicQuote: 'CONVERGENCIA CÓSMICA // CONQUISTA EL SECTOR OMEGA',
    skyMode: 'DEEP_SPACE',
  },
};

export function getChapterForLevel(level: number): BiomeChapter {
  const safe = Math.max(1, Math.floor(level));
  if (safe <= 10) return 'UNDERGROUND_LAB';
  if (safe <= 20) return 'EARTH_OPEN_FIELD';
  if (safe <= 30) return 'ROCKET_LAUNCH_ZONE';
  if (safe <= 40) return 'ORBITAL_STRATOSPHERE';
  return 'GALACTIC_ARENA';
}

export function getBiomeEventForChapter(chapter: BiomeChapter): BiomeEventType {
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

const LAB_THEMES: MapTheme[] = [
  {
    id: 'LAB_CRYO_VAULT',
    name: 'LABORATORIO CRIO-BÚNKER B-01',
    ambientSubtitle: 'INSTALACIÓN SUBTERRÁNEA · CÁMARA DE CONTENCIÓN',
    chapter: 'UNDERGROUND_LAB',
    skyMode: 'ENCLOSED_BUNKER',
    architecture: 'LAB_BUNKER',
    weather: 'DATA_MOTES',
    bgColor: '#0c131d',
    fogColor: '#121d2b',
    fogDensity: 0.0036,
    floorColor: '#1f2b3a',
    wallColor: '#37485e',
    crateColor: '#2a3748',
    primaryGlow: '#38bdf8',
    secondaryGlow: '#fbbf24',
    gridPrimary: 0x0ea5e9,
    gridSecondary: 0x1e293b,
    keyLightColor: '#e2e8f0',
    rimLightColor: '#38bdf8',
    skyTintA: [0.06, 0.1, 0.18],
    skyTintB: [0.16, 0.45, 0.72],
    skyTintC: [0.22, 0.78, 0.92],
    floorRoughness: 0.34,
    floorMetalness: 0.58,
    floorClearcoat: 0.65,
  },
  {
    id: 'LAB_HAZARD_WING',
    name: 'ALA DE PRUEBAS BALÍSTICAS R-4',
    ambientSubtitle: 'BÚNKER SUBTERRÁNEO · CONDUCTOS INDUSTRIALES',
    chapter: 'UNDERGROUND_LAB',
    skyMode: 'ENCLOSED_BUNKER',
    architecture: 'LAB_BUNKER',
    weather: 'PLASMA_SPARKS',
    bgColor: '#12151c',
    fogColor: '#1a1f29',
    fogDensity: 0.0038,
    floorColor: '#242933',
    wallColor: '#404754',
    crateColor: '#313742',
    primaryGlow: '#fbbf24',
    secondaryGlow: '#22d3ee',
    gridPrimary: 0xf59e0b,
    gridSecondary: 0x334155,
    keyLightColor: '#fef3c7',
    rimLightColor: '#fbbf24',
    skyTintA: [0.1, 0.12, 0.16],
    skyTintB: [0.65, 0.45, 0.14],
    skyTintC: [0.14, 0.74, 0.88],
    floorRoughness: 0.4,
    floorMetalness: 0.62,
    floorClearcoat: 0.48,
  },
  {
    id: 'LAB_XENO_BIO',
    name: 'NÚCLEO BIO-QUÍMICO G-9',
    ambientSubtitle: 'LABORATORIO PROFUNDO · REACTORES DE SÍNTESIS',
    chapter: 'UNDERGROUND_LAB',
    skyMode: 'ENCLOSED_BUNKER',
    architecture: 'LAB_BUNKER',
    weather: 'BIO_SPORES',
    bgColor: '#081716',
    fogColor: '#0e2422',
    fogDensity: 0.0037,
    floorColor: '#18302e',
    wallColor: '#2d4f4b',
    crateColor: '#213d3a',
    primaryGlow: '#34d399',
    secondaryGlow: '#67e8f9',
    gridPrimary: 0x10b981,
    gridSecondary: 0x134e4a,
    keyLightColor: '#ecfeff',
    rimLightColor: '#34d399',
    skyTintA: [0.05, 0.14, 0.13],
    skyTintB: [0.1, 0.58, 0.46],
    skyTintC: [0.35, 0.88, 0.94],
    floorRoughness: 0.3,
    floorMetalness: 0.55,
    floorClearcoat: 0.72,
  },
];

const EARTH_THEMES: MapTheme[] = [
  {
    id: 'EARTH_MORNING_MEADOW',
    name: 'PRADERA TERRESTRE DEL ALBA',
    ambientSubtitle: 'CAMPO ABIERTO · CIELO DESPEJADO MATINAL',
    chapter: 'EARTH_OPEN_FIELD',
    skyMode: 'EARTH_DAY',
    architecture: 'EARTH_VALLEY',
    weather: 'BIO_SPORES',
    bgColor: '#56a8e8',
    fogColor: '#9ad0f5',
    fogDensity: 0.0018,
    floorColor: '#2f6b3f',
    wallColor: '#6b7280',
    crateColor: '#57534e',
    primaryGlow: '#34d399',
    secondaryGlow: '#facc15',
    gridPrimary: 0x4ade80,
    gridSecondary: 0x166534,
    keyLightColor: '#fffbeb',
    rimLightColor: '#7dd3fc',
    skyTintA: [0.22, 0.56, 0.92],
    skyTintB: [0.52, 0.8, 0.98],
    skyTintC: [0.95, 0.96, 0.88],
    floorRoughness: 0.78,
    floorMetalness: 0.08,
    floorClearcoat: 0.05,
  },
  {
    id: 'EARTH_GOLDEN_PLAINS',
    name: 'VALLE VERDE CENTRAL',
    ambientSubtitle: 'CAMPO ABIERTO · ENERGÍA EÓLICA DE SUPERFICIE',
    chapter: 'EARTH_OPEN_FIELD',
    skyMode: 'EARTH_DAY',
    architecture: 'EARTH_VALLEY',
    weather: 'DATA_MOTES',
    bgColor: '#3c91df',
    fogColor: '#8fc8f2',
    fogDensity: 0.0017,
    floorColor: '#3b7a38',
    wallColor: '#64748b',
    crateColor: '#78624e',
    primaryGlow: '#fde047',
    secondaryGlow: '#22d3ee',
    gridPrimary: 0x86efac,
    gridSecondary: 0x15803d,
    keyLightColor: '#fef9c3',
    rimLightColor: '#38bdf8',
    skyTintA: [0.16, 0.48, 0.88],
    skyTintB: [0.46, 0.78, 0.96],
    skyTintC: [1.0, 0.92, 0.65],
    floorRoughness: 0.76,
    floorMetalness: 0.08,
    floorClearcoat: 0.05,
  },
  {
    id: 'EARTH_SUNSET_RIDGE',
    name: 'COLINAS DEL OCASO TERRESTRE',
    ambientSubtitle: 'CAMPO ABIERTO · ATARDECER DORADO EN LA TIERRA',
    chapter: 'EARTH_OPEN_FIELD',
    skyMode: 'EARTH_DAY',
    architecture: 'EARTH_VALLEY',
    weather: 'DUST_STORM',
    bgColor: '#b85a3a',
    fogColor: '#e3966d',
    fogDensity: 0.0021,
    floorColor: '#3d5e31',
    wallColor: '#69564e',
    crateColor: '#54433b',
    primaryGlow: '#fb923c',
    secondaryGlow: '#34d399',
    gridPrimary: 0xfb923c,
    gridSecondary: 0x3f6212,
    keyLightColor: '#fed7aa',
    rimLightColor: '#fde047',
    skyTintA: [0.24, 0.3, 0.62],
    skyTintB: [0.88, 0.44, 0.28],
    skyTintC: [1.0, 0.78, 0.42],
    floorRoughness: 0.74,
    floorMetalness: 0.1,
    floorClearcoat: 0.08,
  },
];

const LAUNCH_THEMES: MapTheme[] = [
  {
    id: 'LAUNCH_DUSK_ALPHA',
    name: 'PLATAFORMA DE LANZAMIENTO APOLO',
    ambientSubtitle: 'BASE ESPACIAL · COHETES EN CUENTA REGRESIVA',
    chapter: 'ROCKET_LAUNCH_ZONE',
    skyMode: 'LAUNCH_DUSK',
    architecture: 'ROCKET_PAD',
    weather: 'SOLAR_ASH',
    bgColor: '#1d2647',
    fogColor: '#333b5e',
    fogDensity: 0.0026,
    floorColor: '#2c3442',
    wallColor: '#4c576b',
    crateColor: '#3b4354',
    primaryGlow: '#fb923c',
    secondaryGlow: '#38bdf8',
    gridPrimary: 0xf97316,
    gridSecondary: 0x334155,
    keyLightColor: '#ffedd5',
    rimLightColor: '#38bdf8',
    skyTintA: [0.1, 0.14, 0.34],
    skyTintB: [0.58, 0.3, 0.24],
    skyTintC: [0.96, 0.56, 0.24],
    floorRoughness: 0.5,
    floorMetalness: 0.45,
    floorClearcoat: 0.28,
  },
  {
    id: 'LAUNCH_CRYO_TANK',
    name: 'TORRE CRIOGÉNICA DE DESPEGUE',
    ambientSubtitle: 'PUERTO ORBITAL · PRESURIZACIÓN DE PROPELENTE',
    chapter: 'ROCKET_LAUNCH_ZONE',
    skyMode: 'LAUNCH_DUSK',
    architecture: 'ROCKET_PAD',
    weather: 'PLASMA_SPARKS',
    bgColor: '#14203b',
    fogColor: '#243659',
    fogDensity: 0.0028,
    floorColor: '#232f42',
    wallColor: '#435570',
    crateColor: '#314057',
    primaryGlow: '#67e8f9',
    secondaryGlow: '#f97316',
    gridPrimary: 0x06b6d4,
    gridSecondary: 0x1e293b,
    keyLightColor: '#e0f2fe',
    rimLightColor: '#fb923c',
    skyTintA: [0.08, 0.13, 0.3],
    skyTintB: [0.24, 0.42, 0.68],
    skyTintC: [0.92, 0.52, 0.28],
    floorRoughness: 0.42,
    floorMetalness: 0.52,
    floorClearcoat: 0.42,
  },
  {
    id: 'LAUNCH_IGNITION_NIGHT',
    name: 'ZONA DE IGNICIÓN NOCTURNA',
    ambientSubtitle: 'DESPEGUE INMINENTE · REFLECTORES DE TORRE',
    chapter: 'ROCKET_LAUNCH_ZONE',
    skyMode: 'LAUNCH_DUSK',
    architecture: 'ROCKET_PAD',
    weather: 'SOLAR_ASH',
    bgColor: '#111629',
    fogColor: '#1e2642',
    fogDensity: 0.0028,
    floorColor: '#1f2536',
    wallColor: '#3f4863',
    crateColor: '#2e364d',
    primaryGlow: '#f97316',
    secondaryGlow: '#fde047',
    gridPrimary: 0xfb923c,
    gridSecondary: 0x1e293b,
    keyLightColor: '#fef3c7',
    rimLightColor: '#f97316',
    skyTintA: [0.07, 0.09, 0.24],
    skyTintB: [0.34, 0.2, 0.42],
    skyTintC: [0.95, 0.48, 0.18],
    floorRoughness: 0.44,
    floorMetalness: 0.5,
    floorClearcoat: 0.36,
  },
];

const ORBITAL_THEMES: MapTheme[] = [
  {
    id: 'ORBITAL_EXOSPHERE',
    name: 'MIRADOR ESTRATOSFÉRICO ZENIT',
    ambientSubtitle: 'ÓRBITA BAJA · HORIZONTE DEL PLANETA TIERRA',
    chapter: 'ORBITAL_STRATOSPHERE',
    skyMode: 'ORBITAL_HORIZON',
    architecture: 'ORBITAL_STATION',
    weather: 'STAR_EMBERS',
    bgColor: '#061329',
    fogColor: '#0b1e40',
    fogDensity: 0.002,
    floorColor: '#1e3554',
    wallColor: '#46658c',
    crateColor: '#314b6e',
    primaryGlow: '#60a5fa',
    secondaryGlow: '#fcd34d',
    gridPrimary: 0x38bdf8,
    gridSecondary: 0x1e3a8a,
    keyLightColor: '#f0f9ff',
    rimLightColor: '#fde047',
    skyTintA: [0.04, 0.11, 0.3],
    skyTintB: [0.12, 0.42, 0.84],
    skyTintC: [0.46, 0.85, 0.98],
    floorRoughness: 0.24,
    floorMetalness: 0.74,
    floorClearcoat: 0.78,
  },
  {
    id: 'ORBITAL_SOLAR_WING',
    name: 'ANILLO SOLAR EXOSFÉRICO',
    ambientSubtitle: 'ESTACIÓN ORBITAL · PANELES FOTOVOLTAICOS',
    chapter: 'ORBITAL_STRATOSPHERE',
    skyMode: 'ORBITAL_HORIZON',
    architecture: 'ORBITAL_STATION',
    weather: 'DATA_MOTES',
    bgColor: '#051024',
    fogColor: '#091b38',
    fogDensity: 0.0021,
    floorColor: '#1a2e4a',
    wallColor: '#3d5880',
    crateColor: '#2b4263',
    primaryGlow: '#38bdf8',
    secondaryGlow: '#fbbf24',
    gridPrimary: 0x0ea5e9,
    gridSecondary: 0x172554,
    keyLightColor: '#ecfeff',
    rimLightColor: '#fbbf24',
    skyTintA: [0.05, 0.1, 0.28],
    skyTintB: [0.14, 0.36, 0.76],
    skyTintC: [0.96, 0.78, 0.32],
    floorRoughness: 0.26,
    floorMetalness: 0.76,
    floorClearcoat: 0.8,
  },
  {
    id: 'ORBITAL_AURORA_DECK',
    name: 'MUELLE IONOSFÉRICO AURORA',
    ambientSubtitle: 'ESTRATOSFERA SUPERIOR · AURORAS POLARES',
    chapter: 'ORBITAL_STRATOSPHERE',
    skyMode: 'ORBITAL_HORIZON',
    architecture: 'ORBITAL_STATION',
    weather: 'STAR_EMBERS',
    bgColor: '#061224',
    fogColor: '#0b2038',
    fogDensity: 0.0022,
    floorColor: '#18334a',
    wallColor: '#355c78',
    crateColor: '#25455e',
    primaryGlow: '#34d399',
    secondaryGlow: '#60a5fa',
    gridPrimary: 0x2dd4bf,
    gridSecondary: 0x164e63,
    keyLightColor: '#e0f2fe',
    rimLightColor: '#34d399',
    skyTintA: [0.04, 0.12, 0.28],
    skyTintB: [0.1, 0.65, 0.58],
    skyTintC: [0.28, 0.68, 0.96],
    floorRoughness: 0.22,
    floorMetalness: 0.7,
    floorClearcoat: 0.84,
  },
];

const GALACTIC_THEMES: MapTheme[] = [
  {
    id: 'CYBER_HANGAR',
    name: 'HANGAR CIBER-TÁCTICO',
    ambientSubtitle: 'ESTACIÓN ORBITAL · HOLOGRAMA CENTRAL',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'ORBITAL_HANGAR',
    weather: 'DATA_MOTES',
    bgColor: '#091529',
    fogColor: '#0d1b33',
    fogDensity: 0.003,
    floorColor: '#1a2b46',
    wallColor: '#334866',
    crateColor: '#263954',
    primaryGlow: '#22d3ee',
    secondaryGlow: '#f59e0b',
    gridPrimary: 0x0891b2,
    gridSecondary: 0x164e63,
    keyLightColor: '#e0f2fe',
    rimLightColor: '#fbbf24',
    skyTintA: [0.09, 0.14, 0.42],
    skyTintB: [0.55, 0.18, 0.8],
    skyTintC: [0.08, 0.76, 0.9],
    floorRoughness: 0.32,
    floorMetalness: 0.68,
    floorClearcoat: 0.7,
  },
  {
    id: 'MARS_OUTPOST',
    name: 'BASE MARCIANA ALFA',
    ambientSubtitle: 'CAÑÓN ROJO · TORMENTA DE POLVO FÉRRICO',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'CANYON_OUTPOST',
    weather: 'DUST_STORM',
    bgColor: '#24110c',
    fogColor: '#2a150f',
    fogDensity: 0.0044,
    floorColor: '#3b211a',
    wallColor: '#5c362c',
    crateColor: '#4a2b22',
    primaryGlow: '#fb923c',
    secondaryGlow: '#facc15',
    gridPrimary: 0xea580c,
    gridSecondary: 0x7c2d12,
    keyLightColor: '#ffedd5',
    rimLightColor: '#38bdf8',
    skyTintA: [0.28, 0.1, 0.08],
    skyTintB: [0.76, 0.28, 0.14],
    skyTintC: [0.96, 0.62, 0.22],
    floorRoughness: 0.56,
    floorMetalness: 0.35,
    floorClearcoat: 0.25,
  },
  {
    id: 'CRYO_SECTOR',
    name: 'SECTOR CRIOGÉNICO 09',
    ambientSubtitle: 'CIUDADELA GLACIAL · NEVADA DE CRISTAL',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'ICE_CITADEL',
    weather: 'SNOW_CRYSTALS',
    bgColor: '#091d29',
    fogColor: '#0d2534',
    fogDensity: 0.0036,
    floorColor: '#1b3e52',
    wallColor: '#396178',
    crateColor: '#294c61',
    primaryGlow: '#67e8f9',
    secondaryGlow: '#34d399',
    gridPrimary: 0x06b6d4,
    gridSecondary: 0x155e75,
    keyLightColor: '#ecfeff',
    rimLightColor: '#2dd4bf',
    skyTintA: [0.07, 0.22, 0.38],
    skyTintB: [0.24, 0.72, 0.92],
    skyTintC: [0.65, 0.95, 1.0],
    floorRoughness: 0.18,
    floorMetalness: 0.52,
    floorClearcoat: 0.92,
  },
  {
    id: 'NEON_CORE',
    name: 'NÚCLEO REACTOR OMEGA',
    ambientSubtitle: 'CÁMARA DE CONFINAMIENTO · ARCOS DE PLASMA',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'PLASMA_REACTOR',
    weather: 'PLASMA_SPARKS',
    bgColor: '#150b29',
    fogColor: '#19102b',
    fogDensity: 0.0033,
    floorColor: '#271a42',
    wallColor: '#422e6b',
    crateColor: '#342357',
    primaryGlow: '#e879f9',
    secondaryGlow: '#22d3ee',
    gridPrimary: 0xc026d3,
    gridSecondary: 0x581c87,
    keyLightColor: '#fae8ff',
    rimLightColor: '#22d3ee',
    skyTintA: [0.16, 0.08, 0.36],
    skyTintB: [0.85, 0.22, 0.88],
    skyTintC: [0.12, 0.84, 0.94],
    floorRoughness: 0.26,
    floorMetalness: 0.78,
    floorClearcoat: 0.8,
  },
  {
    id: 'VOID_NEBULA',
    name: 'NEBULOSA DEL VACÍO',
    ambientSubtitle: 'ABISMO ESTELAR · MONOLITOS GRAVITATORIOS',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'VOID_MONOLITHS',
    weather: 'STAR_EMBERS',
    bgColor: '#0d0924',
    fogColor: '#110d29',
    fogDensity: 0.0026,
    floorColor: '#1e1945',
    wallColor: '#352d70',
    crateColor: '#292259',
    primaryGlow: '#a855f7',
    secondaryGlow: '#38bdf8',
    gridPrimary: 0x9333ea,
    gridSecondary: 0x3b0764,
    keyLightColor: '#ede9fe',
    rimLightColor: '#38bdf8',
    skyTintA: [0.1, 0.07, 0.3],
    skyTintB: [0.58, 0.22, 0.92],
    skyTintC: [0.22, 0.64, 0.98],
    floorRoughness: 0.28,
    floorMetalness: 0.72,
    floorClearcoat: 0.75,
  },
  {
    id: 'SOLAR_FORGE',
    name: 'FORJA SOLAR HELIOS',
    ambientSubtitle: 'CRISOL DE FUSIÓN · CENIZA INCANDESCENTE',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'SOLAR_FOUNDRY',
    weather: 'SOLAR_ASH',
    bgColor: '#211307',
    fogColor: '#26170a',
    fogDensity: 0.0042,
    floorColor: '#382412',
    wallColor: '#593b1f',
    crateColor: '#472f18',
    primaryGlow: '#f97316',
    secondaryGlow: '#fde047',
    gridPrimary: 0xf97316,
    gridSecondary: 0x7c2d12,
    keyLightColor: '#fef3c7',
    rimLightColor: '#fb923c',
    skyTintA: [0.26, 0.12, 0.05],
    skyTintB: [0.88, 0.36, 0.08],
    skyTintC: [0.98, 0.82, 0.26],
    floorRoughness: 0.42,
    floorMetalness: 0.65,
    floorClearcoat: 0.4,
  },
  {
    id: 'EMERALD_BIOME',
    name: 'BIOMA ESMERALDA X-7',
    ambientSubtitle: 'DOMO XENO-VERDE · ESPORAS BIOLUMINISCENTES',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'BIO_DOME',
    weather: 'BIO_SPORES',
    bgColor: '#071b18',
    fogColor: '#091f1c',
    fogDensity: 0.004,
    floorColor: '#133832',
    wallColor: '#235950',
    crateColor: '#1b4740',
    primaryGlow: '#10b981',
    secondaryGlow: '#34d399',
    gridPrimary: 0x10b981,
    gridSecondary: 0x064e3b,
    keyLightColor: '#d1fae5',
    rimLightColor: '#22d3ee',
    skyTintA: [0.05, 0.22, 0.18],
    skyTintB: [0.1, 0.72, 0.5],
    skyTintC: [0.24, 0.88, 0.82],
    floorRoughness: 0.38,
    floorMetalness: 0.45,
    floorClearcoat: 0.55,
  },
  {
    id: 'QUANTUM_CITADEL',
    name: 'CIUDADELA CUÁNTICA',
    ambientSubtitle: 'MATRIZ DIGITAL · NODOS HIPERESPACIALES',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'QUANTUM_MATRIX',
    weather: 'DATA_MOTES',
    bgColor: '#091022',
    fogColor: '#0b1224',
    fogDensity: 0.0029,
    floorColor: '#162340',
    wallColor: '#293e6b',
    crateColor: '#1f3054',
    primaryGlow: '#06b6d4',
    secondaryGlow: '#f43f5e',
    gridPrimary: 0x06b6d4,
    gridSecondary: 0x1e3a8a,
    keyLightColor: '#e0f2fe',
    rimLightColor: '#f43f5e',
    skyTintA: [0.06, 0.14, 0.34],
    skyTintB: [0.08, 0.68, 0.86],
    skyTintC: [0.94, 0.24, 0.46],
    floorRoughness: 0.24,
    floorMetalness: 0.8,
    floorClearcoat: 0.85,
  },
  {
    id: 'VOLCANIC_CALDERA',
    name: 'CALDERA MAGMA VULCANO',
    ambientSubtitle: 'FORTALEZA BASÁLTICA · CANALES DE LAVA',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'LAVA_FORTRESS',
    weather: 'SOLAR_ASH',
    bgColor: '#1f0907',
    fogColor: '#290d0a',
    fogDensity: 0.0046,
    floorColor: '#2d1311',
    wallColor: '#4a211c',
    crateColor: '#3a1915',
    primaryGlow: '#ff4500',
    secondaryGlow: '#fbbf24',
    gridPrimary: 0xf97316,
    gridSecondary: 0x7f1d1d,
    keyLightColor: '#ffedd5',
    rimLightColor: '#ef4444',
    skyTintA: [0.28, 0.05, 0.05],
    skyTintB: [0.92, 0.22, 0.08],
    skyTintC: [0.98, 0.66, 0.18],
    floorRoughness: 0.48,
    floorMetalness: 0.55,
    floorClearcoat: 0.35,
  },
  {
    id: 'ASTRAL_SANCTUARY',
    name: 'SANTUARIO ASTRAL ZENIT',
    ambientSubtitle: 'TEMPLO CELESTIAL · ASTROLABIO DORADO',
    chapter: 'GALACTIC_ARENA',
    skyMode: 'DEEP_SPACE',
    architecture: 'ASTRAL_TEMPLE',
    weather: 'STAR_EMBERS',
    bgColor: '#0c112b',
    fogColor: '#0e1433',
    fogDensity: 0.0025,
    floorColor: '#19224d',
    wallColor: '#2f3d7a',
    crateColor: '#232f61',
    primaryGlow: '#fcd34d',
    secondaryGlow: '#60a5fa',
    gridPrimary: 0xf59e0b,
    gridSecondary: 0x1e3a8a,
    keyLightColor: '#fef9c3',
    rimLightColor: '#60a5fa',
    skyTintA: [0.09, 0.13, 0.4],
    skyTintB: [0.24, 0.46, 0.9],
    skyTintC: [0.98, 0.8, 0.32],
    floorRoughness: 0.22,
    floorMetalness: 0.72,
    floorClearcoat: 0.82,
  },
];

export const THEMES: MapTheme[] = [
  ...LAB_THEMES,
  ...EARTH_THEMES,
  ...LAUNCH_THEMES,
  ...ORBITAL_THEMES,
  ...GALACTIC_THEMES,
];

type LayoutArchetype =
  | 'PASARELAS GEMELAS'
  | 'ASCENSO ESPIRAL'
  | 'ANILLO REACTOR'
  | 'FORTALEZA CRUZADA'
  | 'PUENTES COLGANTES'
  | 'TERRAZAS ESCALONADAS';

const LAYOUTS: LayoutArchetype[] = [
  'PASARELAS GEMELAS',
  'ASCENSO ESPIRAL',
  'ANILLO REACTOR',
  'FORTALEZA CRUZADA',
  'PUENTES COLGANTES',
  'TERRAZAS ESCALONADAS',
];

function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randRange(min: number, max: number, rng: () => number) {
  return min + rng() * (max - min);
}

function createMapBox(
  id: string,
  kind: MapBoxKind,
  x: number,
  minY: number,
  z: number,
  w: number,
  h: number,
  d: number,
  accent: 'primary' | 'secondary'
): MapBox {
  const minX = x - w / 2;
  const maxX = x + w / 2;
  const maxY = minY + h;
  const minZ = z - d / 2;
  const maxZ = z + d / 2;

  return {
    id,
    kind,
    pos: [x, minY + h / 2, z],
    size: [w, h, d],
    accent,
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    box3: new THREE.Box3(
      new THREE.Vector3(minX, minY, minZ),
      new THREE.Vector3(maxX, maxY, maxZ)
    ),
  };
}

function isInsideArenaBounds(x: number, z: number, w: number, d: number, margin = 3.5): boolean {
  const limit = ARENA_MAX_RADIUS - margin;
  const hw = w * 0.5;
  const hd = d * 0.5;
  const corners: [number, number][] = [
    [x - hw, z - hd],
    [x + hw, z - hd],
    [x - hw, z + hd],
    [x + hw, z + hd],
  ];
  for (const [cx, cz] of corners) {
    if (Math.hypot(cx, cz - ARENA_CENTER_Z) > limit) {
      return false;
    }
  }
  return true;
}

function isClearOfCriticalZones(x: number, minY: number, z: number, w: number, d: number): boolean {
  const halfExtent = Math.hypot(w * 0.5, d * 0.5);
  // Keep player spawn [0, 2, 14] unobstructed
  const distToSpawn = Math.hypot(x - 0, z - 14);
  if (distToSpawn < 10.5 + halfExtent && minY < 4.5) return false;

  // Keep central chapter portal plaza [0, 0, -10] clear
  const distToPortal = Math.hypot(x - 0, z - ARENA_CENTER_Z);
  if (distToPortal < 7.0 + halfExtent && minY < 5.0) return false;

  // Keep central duel sightline (x: -10..+10, z: -26..+18) open at eye level
  if (minY < 4.2 && Math.abs(x) - w * 0.5 < 10.5 && z + d * 0.5 > -26 && z - d * 0.5 < 18) {
    return false;
  }

  return true;
}

function addSteppedRamp(
  idPrefix: string,
  obstacles: MapBox[],
  startX: number,
  startZ: number,
  dirX: number,
  dirZ: number,
  stepCount: number,
  stepHeight: number,
  stepWidth: number,
  stepDepth: number,
  accent: 'primary' | 'secondary'
) {
  // Stepped height <= 0.34m lets InputManager walk smoothly up without getting blocked by AABB pushout
  const safeStepH = Math.min(0.34, stepHeight);
  for (let i = 0; i < stepCount; i++) {
    const sx = startX + dirX * (i * stepDepth);
    const sz = startZ + dirZ * (i * stepDepth);
    const topY = (i + 1) * safeStepH;
    const isXAxis = Math.abs(dirX) > Math.abs(dirZ);
    const w = isXAxis ? stepDepth : stepWidth;
    const d = isXAxis ? stepWidth : stepDepth;
    if (!isInsideArenaBounds(sx, sz, w, d, 2.5)) continue;
    obstacles.push(
      createMapBox(`${idPrefix}-s${i}`, 'ramp', sx, 0, sz, w, topY, d, accent)
    );
  }
}

export function buildParkourLayout(
  layoutName: LayoutArchetype,
  seed: number,
  obstacles: MapBox[],
  rng: () => number
) {
  if (layoutName === 'PASARELAS GEMELAS') {
    // Scaled out across the 72m arena with twin outer elevated corridors + connecting bridges
    const leftSteps = [1.8, 3.6, 5.4, 6.8];
    const rightSteps = [1.8, 3.6, 5.4, 6.8];
    const leftBaseX = randRange(-36, -31, rng);
    const rightBaseX = randRange(31, 36, rng);

    leftSteps.forEach((stepY, idx) => {
      const px = leftBaseX + (idx === 3 ? 4.0 : randRange(-2.0, 2.0, rng));
      const pz = 14 - idx * 12.5 + randRange(-1.2, 1.2, rng);
      obstacles.push(
        createMapBox(
          `plat-l-${seed}-${idx}`,
          'platform',
          px,
          stepY,
          pz,
          randRange(6.2, 7.6, rng),
          0.6,
          randRange(5.8, 7.0, rng),
          idx % 2 === 0 ? 'primary' : 'secondary'
        )
      );
    });

    rightSteps.forEach((stepY, idx) => {
      const px = rightBaseX + (idx === 3 ? -4.0 : randRange(-2.0, 2.0, rng));
      const pz = 14 - idx * 12.5 + randRange(-1.2, 1.2, rng);
      obstacles.push(
        createMapBox(
          `plat-r-${seed}-${idx}`,
          'platform',
          px,
          stepY,
          pz,
          randRange(6.2, 7.6, rng),
          0.6,
          randRange(5.8, 7.0, rng),
          idx % 2 === 0 ? 'secondary' : 'primary'
        )
      );
    });

    // High overhead tactical skybridges spanning the north lane
    const bridgeZ = -34 + randRange(-2.5, 2.5, rng);
    obstacles.push(
      createMapBox(`bridge-n1-${seed}`, 'bridge', -14, 6.8, bridgeZ, 12.0, 0.6, 4.8, 'primary'),
      createMapBox(`bridge-n2-${seed}`, 'bridge', 0, 6.8, bridgeZ, 11.0, 0.6, 4.8, 'secondary'),
      createMapBox(`bridge-n3-${seed}`, 'bridge', 14, 6.8, bridgeZ, 12.0, 0.6, 4.8, 'primary')
    );

    // Accessible flank ramps leading onto the first west/east platforms
    addSteppedRamp(`ramp-l-${seed}`, obstacles, leftBaseX, 24, 0, -1, 6, 0.32, 4.4, 1.35, 'primary');
    addSteppedRamp(`ramp-r-${seed}`, obstacles, rightBaseX, 24, 0, -1, 6, 0.32, 4.4, 1.35, 'secondary');

    const jumpPadSpots: [number, number][] = [
      [-23 + randRange(-1.5, 1.5, rng), 18 + randRange(-1.5, 1.5, rng)],
      [23 + randRange(-1.5, 1.5, rng), 18 + randRange(-1.5, 1.5, rng)],
      [-46 + randRange(-1.5, 1.5, rng), -12 + randRange(-2.0, 2.0, rng)],
      [46 + randRange(-1.5, 1.5, rng), -12 + randRange(-2.0, 2.0, rng)],
      [randRange(-6.0, 6.0, rng), -46 + randRange(-2.0, 2.0, rng)],
    ];
    jumpPadSpots.forEach(([jx, jz], idx) => {
      obstacles.push(
        createMapBox(
          `jpad-${seed}-${idx}`,
          'jumppad',
          jx,
          0,
          jz,
          2.8,
          0.25,
          2.8,
          idx % 2 === 0 ? 'primary' : 'secondary'
        )
      );
    });
    return;
  }

  if (layoutName === 'ASCENSO ESPIRAL') {
    const startAngle = 2.35 + randRange(-0.25, 0.25, rng);
    const stepCount = 10;
    for (let i = 0; i < stepCount; i++) {
      const angle = startAngle + i * 0.48;
      const radius = 38.0 - i * 1.6;
      const px = Math.cos(angle) * radius;
      const pz = ARENA_CENTER_Z + Math.sin(angle) * radius;
      const py = 1.8 + i * 0.72;
      obstacles.push(
        createMapBox(
          `plat-sp-${seed}-${i}`,
          i % 3 === 2 ? 'bridge' : 'platform',
          px,
          py,
          pz,
          6.8,
          0.6,
          6.2,
          i % 2 === 0 ? 'primary' : 'secondary'
        )
      );
    }

    // Elevated north command overlook bridge
    obstacles.push(
      createMapBox(`bridge-sp-hub-${seed}`, 'bridge', 0, 8.2, -38, 12.0, 0.65, 6.4, 'primary')
    );
    addSteppedRamp(`ramp-sp-w-${seed}`, obstacles, -44, 16, 1, 0, 6, 0.32, 4.2, 1.4, 'primary');
    addSteppedRamp(`ramp-sp-e-${seed}`, obstacles, 44, 16, -1, 0, 6, 0.32, 4.2, 1.4, 'secondary');

    const jumpPadSpots: [number, number][] = [
      [-26 + randRange(-1.2, 1.2, rng), 14 + randRange(-1.2, 1.2, rng)],
      [26 + randRange(-1.2, 1.2, rng), 14 + randRange(-1.2, 1.2, rng)],
      [-38, -32],
      [38, -32],
      [0, -52 + randRange(-1.5, 1.5, rng)],
    ];
    jumpPadSpots.forEach(([jx, jz], idx) => {
      obstacles.push(
        createMapBox(
          `jpad-${seed}-${idx}`,
          'jumppad',
          jx,
          0,
          jz,
          2.8,
          0.25,
          2.8,
          idx % 2 === 0 ? 'primary' : 'secondary'
        )
      );
    });
    return;
  }

  if (layoutName === 'ANILLO REACTOR') {
    const ringCount = 10;
    const ringRadius = 39.5;
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2 + Math.PI / 10;
      const px = Math.cos(angle) * ringRadius;
      const pz = ARENA_CENTER_Z + Math.sin(angle) * ringRadius;
      const py = i % 2 === 0 ? 3.2 : 5.2;
      obstacles.push(
        createMapBox(
          `plat-ring-${seed}-${i}`,
          i % 2 === 1 ? 'bridge' : 'platform',
          px,
          py,
          pz,
          7.4,
          0.6,
          6.4,
          i % 2 === 0 ? 'primary' : 'secondary'
        )
      );
    }

    // Flank skybridges linking outer ring to inner overlooks
    obstacles.push(
      createMapBox(`bridge-rc-n-${seed}`, 'bridge', 0, 5.8, -36, 13.0, 0.6, 5.4, 'primary'),
      createMapBox(`plat-rl-${seed}`, 'platform', -24, 5.2, -10, 7.8, 0.6, 5.8, 'secondary'),
      createMapBox(`plat-rr-${seed}`, 'platform', 24, 5.2, -10, 7.8, 0.6, 5.8, 'secondary')
    );

    addSteppedRamp(`ramp-ring-w-${seed}`, obstacles, -50, -10, 1, 0, 6, 0.32, 4.4, 1.4, 'primary');
    addSteppedRamp(`ramp-ring-e-${seed}`, obstacles, 50, -10, -1, 0, 6, 0.32, 4.4, 1.4, 'secondary');

    const diagRadius = 26;
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const jx = Math.cos(angle) * diagRadius;
      const jz = ARENA_CENTER_Z + Math.sin(angle) * diagRadius;
      obstacles.push(
        createMapBox(
          `jpad-${seed}-${i}`,
          'jumppad',
          jx,
          0,
          jz,
          2.8,
          0.25,
          2.8,
          i % 2 === 0 ? 'primary' : 'secondary'
        )
      );
    }
    return;
  }

  if (layoutName === 'PUENTES COLGANTES') {
    const spanX = [-34, -18, 0, 18, 34];
    spanX.forEach((sx, idx) => {
      const archY = idx === 2 ? 6.6 : idx === 1 || idx === 3 ? 5.2 : 3.4;
      obstacles.push(
        createMapBox(
          `bridge-sky-n-${seed}-${idx}`,
          'bridge',
          sx,
          archY,
          -38 + randRange(-1.0, 1.0, rng),
          11.2,
          0.6,
          5.2,
          idx % 2 === 0 ? 'primary' : 'secondary'
        ),
        createMapBox(
          `plat-sky-f-${seed}-${idx}`,
          idx === 2 ? 'bridge' : 'platform',
          sx,
          archY - 0.5,
          24 + randRange(-1.0, 1.0, rng),
          9.8,
          0.6,
          4.8,
          idx % 2 === 0 ? 'secondary' : 'primary'
        )
      );
    });

    // Lateral flank connecting bridges on West & East
    obstacles.push(
      createMapBox(`bridge-west-link-${seed}`, 'bridge', -36, 4.6, -10, 5.4, 0.6, 18.0, 'primary'),
      createMapBox(`bridge-east-link-${seed}`, 'bridge', 36, 4.6, -10, 5.4, 0.6, 18.0, 'secondary')
    );

    addSteppedRamp(`ramp-sky-w-${seed}`, obstacles, -45, 22, 1, 0, 6, 0.32, 4.2, 1.35, 'primary');
    addSteppedRamp(`ramp-sky-e-${seed}`, obstacles, 45, 22, -1, 0, 6, 0.32, 4.2, 1.35, 'secondary');

    const bridgePads: [number, number][] = [
      [-28, 12],
      [28, 12],
      [-28, -32],
      [28, -32],
      [0, -52],
    ];
    bridgePads.forEach(([jx, jz], idx) => {
      obstacles.push(
        createMapBox(
          `jpad-${seed}-${idx}`,
          'jumppad',
          jx,
          0,
          jz,
          2.8,
          0.25,
          2.8,
          idx % 2 === 0 ? 'primary' : 'secondary'
        )
      );
    });
    return;
  }

  if (layoutName === 'TERRAZAS ESCALONADAS') {
    const tiers = [
      { x: -32, y: 2.0, z: 12, w: 8.6, d: 6.4, kind: 'platform' as MapBoxKind },
      { x: 32, y: 2.0, z: 12, w: 8.6, d: 6.4, kind: 'platform' as MapBoxKind },
      { x: -40, y: 4.0, z: -10, w: 8.4, d: 7.4, kind: 'platform' as MapBoxKind },
      { x: 40, y: 4.0, z: -10, w: 8.4, d: 7.4, kind: 'platform' as MapBoxKind },
      { x: -26, y: 5.8, z: -32, w: 9.2, d: 6.4, kind: 'bridge' as MapBoxKind },
      { x: 26, y: 5.8, z: -32, w: 9.2, d: 6.4, kind: 'bridge' as MapBoxKind },
      { x: 0, y: 7.4, z: -46, w: 13.0, d: 6.6, kind: 'bridge' as MapBoxKind },
      { x: -18, y: 3.6, z: -10, w: 6.8, d: 5.6, kind: 'platform' as MapBoxKind },
      { x: 18, y: 3.6, z: -10, w: 6.8, d: 5.6, kind: 'platform' as MapBoxKind },
    ];
    tiers.forEach((tier, idx) => {
      obstacles.push(
        createMapBox(
          `plat-ter-${seed}-${idx}`,
          tier.kind,
          tier.x + randRange(-1.2, 1.2, rng),
          tier.y,
          tier.z + randRange(-1.0, 1.0, rng),
          tier.w,
          0.6,
          tier.d,
          idx % 2 === 0 ? 'primary' : 'secondary'
        )
      );
    });

    addSteppedRamp(`ramp-ter-w-${seed}`, obstacles, -32, 23, 0, -1, 6, 0.32, 4.4, 1.35, 'primary');
    addSteppedRamp(`ramp-ter-e-${seed}`, obstacles, 32, 23, 0, -1, 6, 0.32, 4.4, 1.35, 'secondary');

    const terracePads: [number, number][] = [
      [-18, 18],
      [18, 18],
      [-36, -24],
      [36, -24],
      [0, -56],
    ];
    terracePads.forEach(([jx, jz], idx) => {
      obstacles.push(
        createMapBox(
          `jpad-${seed}-${idx}`,
          'jumppad',
          jx,
          0,
          jz,
          2.8,
          0.25,
          2.8,
          idx % 2 === 0 ? 'secondary' : 'primary'
        )
      );
    });
    return;
  }

  // FORTALEZA CRUZADA (72m expanded)
  const corners: [number, number][] = [
    [-34, 12],
    [34, 12],
    [-34, -36],
    [34, -36],
  ];
  corners.forEach(([cx, cz], idx) => {
    obstacles.push(
      createMapBox(
        `plat-bastion-${seed}-${idx}`,
        'platform',
        cx,
        5.0,
        cz,
        8.8,
        0.65,
        8.8,
        idx % 2 === 0 ? 'primary' : 'secondary'
      ),
      createMapBox(
        `plat-step-${seed}-${idx}`,
        'platform',
        cx,
        2.4,
        cz > -10 ? cz + 10.2 : cz - 10.2,
        6.4,
        0.6,
        5.4,
        idx % 2 === 0 ? 'secondary' : 'primary'
      )
    );
  });

  obstacles.push(
    createMapBox(`bridge-chub-${seed}`, 'bridge', 0, 5.8, -36, 14.0, 0.6, 6.2, 'primary'),
    createMapBox(`bridge-cleft-${seed}`, 'bridge', -19, 5.8, -12, 8.6, 0.6, 5.4, 'secondary'),
    createMapBox(`bridge-cright-${seed}`, 'bridge', 19, 5.8, -12, 8.6, 0.6, 5.4, 'secondary'),
    createMapBox(`plat-cback-${seed}`, 'platform', 0, 5.8, -50, 9.2, 0.6, 6.8, 'primary')
  );

  addSteppedRamp(`ramp-fort-w-${seed}`, obstacles, -45, 12, 1, 0, 6, 0.32, 4.4, 1.35, 'primary');
  addSteppedRamp(`ramp-fort-e-${seed}`, obstacles, 45, 12, -1, 0, 6, 0.32, 4.4, 1.35, 'secondary');

  const fortressPads: [number, number][] = [
    [-20, 14],
    [20, 14],
    [-20, -44],
    [20, -44],
  ];
  fortressPads.forEach(([jx, jz], idx) => {
    obstacles.push(
      createMapBox(
        `jpad-${seed}-${idx}`,
        'jumppad',
        jx,
        0,
        jz,
        2.8,
        0.25,
        2.8,
        idx % 2 === 0 ? 'primary' : 'secondary'
      )
    );
  });
}

export function getLevelMapPreview(level: number): { theme: MapTheme; layoutName: LayoutArchetype } {
  const safeLevel = Math.max(1, Math.floor(level));
  const chapter = getChapterForLevel(safeLevel);
  const subIndex = (safeLevel - 1) % 10;

  let theme: MapTheme;
  if (chapter === 'UNDERGROUND_LAB') {
    theme = LAB_THEMES[subIndex % LAB_THEMES.length];
  } else if (chapter === 'EARTH_OPEN_FIELD') {
    theme = EARTH_THEMES[subIndex % EARTH_THEMES.length];
  } else if (chapter === 'ROCKET_LAUNCH_ZONE') {
    theme = LAUNCH_THEMES[subIndex % LAUNCH_THEMES.length];
  } else if (chapter === 'ORBITAL_STRATOSPHERE') {
    theme = ORBITAL_THEMES[subIndex % ORBITAL_THEMES.length];
  } else {
    theme = GALACTIC_THEMES[subIndex % GALACTIC_THEMES.length];
  }

  const layoutIdx = ((safeLevel - 1) * 3 + Math.floor((safeLevel - 1) / 5)) % LAYOUTS.length;
  return {
    theme,
    layoutName: LAYOUTS[layoutIdx],
  };
}

function addFlankBunker(
  idPrefix: string,
  obstacles: MapBox[],
  x: number,
  z: number,
  facingSignX: 1 | -1,
  accent: 'primary' | 'secondary'
) {
  // Open-front tactical bunker with side cheek walls and walkable rooftop (h=3.2m)
  const roofY = 3.2;
  const sideWallX = x - facingSignX * 2.4;
  obstacles.push(
    createMapBox(`${idPrefix}-back`, 'bunker', sideWallX, 0, z, 1.4, roofY, 8.2, accent),
    createMapBox(`${idPrefix}-north`, 'bunker', x, 0, z - 3.6, 5.2, roofY, 1.2, accent),
    createMapBox(`${idPrefix}-south`, 'bunker', x, 0, z + 3.6, 5.2, roofY, 1.2, accent),
    createMapBox(`${idPrefix}-roof`, 'platform', x, roofY, z, 6.2, 0.5, 8.6, accent)
  );
}

function addSecretAlcove(
  idPrefix: string,
  obstacles: MapBox[],
  cx: number,
  cz: number,
  outwardDirX: 1 | -1,
  accent: 'primary' | 'secondary'
) {
  // Secret alcove framed on 3 sides by weathered 'secret_wall' blocks, leaving the inward side open to enter
  obstacles.push(
    createMapBox(`${idPrefix}-back`, 'secret_wall', cx + outwardDirX * 3.8, 0, cz, 1.2, 4.2, 8.4, accent),
    createMapBox(`${idPrefix}-n`, 'secret_wall', cx, 0, cz - 3.8, 7.6, 3.8, 1.2, accent),
    createMapBox(`${idPrefix}-s`, 'secret_wall', cx, 0, cz + 3.8, 7.6, 3.8, 1.2, accent)
  );
}

function canPlaceNonOverlapping(
  obstacles: MapBox[],
  x: number,
  minY: number,
  z: number,
  w: number,
  d: number,
  pad = 2.0
): boolean {
  if (!isInsideArenaBounds(x, z, w, d, 3.5)) return false;
  if (!isClearOfCriticalZones(x, minY, z, w, d)) return false;

  const minX = x - w / 2;
  const maxX = x + w / 2;
  const minZ = z - d / 2;
  const maxZ = z + d / 2;

  for (const other of obstacles) {
    if (
      minX - pad < other.maxX &&
      maxX + pad > other.minX &&
      minZ - pad < other.maxZ &&
      maxZ + pad > other.minZ &&
      minY < other.maxY + 0.5
    ) {
      return false;
    }
  }
  return true;
}

export function generateMapForLevel(level: number, randomizeSalt = false): GeneratedMap {
  const safeLevel = Math.max(1, Math.floor(level));
  const { theme, layoutName } = getLevelMapPreview(safeLevel);
  const baseSeed = ((safeLevel * 2654435761) ^ 0x9e3779b9) >>> 0;
  const salt = randomizeSalt ? Math.floor(Math.random() * 1_000_000_000) : 0;
  const seed = (baseSeed ^ salt) >>> 0;
  const rng = createSeededRng(seed || 1337);
  const obstacles: MapBox[] = [];

  // 1. Expanded 72m radius tactical cover ring: keeps central duel corridor clear while creating
  // rich mid-range cover, flank bunkers, outer watchtowers, and crate clusters.
  const authoredCover = [
    // Mid-field flank cover walls & barriers (20m - 36m)
    { id: 'cover-nw', kind: 'wall' as MapBoxKind, x: -25, z: -30, w: 8.2, h: 4.5, d: 2.0, accent: 'primary' as const },
    { id: 'cover-ne', kind: 'wall' as MapBoxKind, x: 25, z: -30, w: 8.2, h: 4.5, d: 2.0, accent: 'secondary' as const },
    { id: 'cover-sw', kind: 'barrier' as MapBoxKind, x: -24, z: 8, w: 7.0, h: 1.7, d: 1.8, accent: 'secondary' as const },
    { id: 'cover-se', kind: 'barrier' as MapBoxKind, x: 24, z: 8, w: 7.0, h: 1.7, d: 1.8, accent: 'primary' as const },
    { id: 'cover-mid-w', kind: 'barrier' as MapBoxKind, x: -17, z: -12, w: 5.5, h: 1.8, d: 1.6, accent: 'secondary' as const },
    { id: 'cover-mid-e', kind: 'barrier' as MapBoxKind, x: 17, z: -12, w: 5.5, h: 1.8, d: 1.6, accent: 'primary' as const },

    // Outer-ring watchtowers & flank defensive walls (40m - 64m)
    { id: 'tower-nw', kind: 'tower' as MapBoxKind, x: -42, z: -50, w: 4.4, h: 10.5, d: 4.4, accent: 'primary' as const },
    { id: 'tower-ne', kind: 'tower' as MapBoxKind, x: 42, z: -50, w: 4.4, h: 10.5, d: 4.4, accent: 'secondary' as const },
    { id: 'tower-sw', kind: 'tower' as MapBoxKind, x: -42, z: 30, w: 4.2, h: 9.5, d: 4.2, accent: 'secondary' as const },
    { id: 'tower-se', kind: 'tower' as MapBoxKind, x: 42, z: 30, w: 4.2, h: 9.5, d: 4.2, accent: 'primary' as const },

    // North-perimeter heavy cover line
    { id: 'cover-north-c', kind: 'wall' as MapBoxKind, x: 0, z: -60, w: 12.0, h: 4.2, d: 2.2, accent: 'primary' as const },
    { id: 'cover-north-w', kind: 'barrier' as MapBoxKind, x: -18, z: -56, w: 7.5, h: 2.0, d: 1.8, accent: 'secondary' as const },
    { id: 'cover-north-e', kind: 'barrier' as MapBoxKind, x: 18, z: -56, w: 7.5, h: 2.0, d: 1.8, accent: 'secondary' as const },
  ];

  for (const cover of authoredCover) {
    if (isInsideArenaBounds(cover.x, cover.z, cover.w, cover.d, 2.5)) {
      obstacles.push(
        createMapBox(
          `authored-${seed}-${cover.id}`,
          cover.kind,
          cover.x,
          0,
          cover.z,
          cover.w,
          cover.h,
          cover.d,
          cover.accent
        )
      );
    }
  }

  // 2. Outer Flank Bunkers (West & East wings at ~52m from arena center)
  addFlankBunker(`bunker-w-${seed}`, obstacles, -50, -14, -1, 'primary');
  addFlankBunker(`bunker-e-${seed}`, obstacles, 50, -14, 1, 'secondary');

  // 3. Secret Alcoves in the 50m-62m outer flank ring (varied slightly by level parity/seed)
  const westSecretZ = safeLevel % 2 === 0 ? -36 : 16;
  const eastSecretZ = safeLevel % 2 === 0 ? 16 : -36;
  const westSecretPos: [number, number, number] = [-52 + randRange(-1.5, 1.5, rng), 0, westSecretZ];
  const eastSecretPos: [number, number, number] = [52 + randRange(-1.5, 1.5, rng), 0, eastSecretZ];

  addSecretAlcove(`secret-alcove-w-${seed}`, obstacles, westSecretPos[0], westSecretPos[2], -1, 'secondary');
  addSecretAlcove(`secret-alcove-e-${seed}`, obstacles, eastSecretPos[0], eastSecretPos[2], 1, 'primary');

  // 4. Wire multi-tier parkour verticality, bridges, ramps & jumppads into ALL 50 levels!
  buildParkourLayout(layoutName, seed, obstacles, rng);

  // 5. Outer-ring procedural crate clusters & tactical flank barriers (keeps center clear)
  const outerAnchors: [number, number][] = [
    [-34, 4], [34, 4],
    [-36, -24], [36, -24],
    [-26, -48], [26, -48],
    [-24, 34], [24, 34],
    [-54, 4], [54, 4],
    [-16, 38], [16, 38],
  ];

  let outerCreated = 0;
  for (let i = 0; i < outerAnchors.length && outerCreated < 8; i++) {
    const [ax, az] = outerAnchors[(i + safeLevel) % outerAnchors.length];
    const x = ax + randRange(-2.4, 2.4, rng);
    const z = az + randRange(-2.4, 2.4, rng);
    const roll = rng();
    const kind: MapBoxKind = roll < 0.5 ? 'crate' : roll < 0.8 ? 'barrier' : 'wall';
    const w = kind === 'crate' ? randRange(2.8, 3.8, rng) : randRange(5.0, 7.5, rng);
    const d = kind === 'crate' ? randRange(2.8, 3.8, rng) : randRange(1.5, 2.0, rng);
    const h = kind === 'crate' ? randRange(1.6, 2.4, rng) : kind === 'barrier' ? randRange(1.4, 1.9, rng) : randRange(3.2, 4.2, rng);

    if (!canPlaceNonOverlapping(obstacles, x, 0, z, w, d, 2.2)) continue;
    obstacles.push(
      createMapBox(
        `outer-${seed}-${outerCreated}`,
        kind,
        x,
        0,
        z,
        w,
        h,
        d,
        rng() > 0.5 ? 'primary' : 'secondary'
      )
    );
    outerCreated++;
  }

  // 6. Interactive Nodes: 3 Destructible Plasma Barrels + 2 Tactical Relays + 2 Secret Caches
  const barrelSpots: [number, number, number][] = [
    [-21 + randRange(-1.5, 1.5, rng), 0, -18 + randRange(-1.5, 1.5, rng)],
    [21 + randRange(-1.5, 1.5, rng), 0, -18 + randRange(-1.5, 1.5, rng)],
    [randRange(-5, 5, rng), 0, -44 + randRange(-2, 2, rng)],
  ];

  const relaySpots: [number, number, number][] = [
    [-47, 0, -14],
    [47, 0, -14],
  ];

  const interactiveNodes: InteractiveNode[] = [
    ...barrelSpots.map((pos, idx) => ({
      id: `barrel-${seed}-${idx}`,
      kind: 'BARREL' as const,
      pos,
      activated: false,
      label: 'BARRIL DE PLASMA',
    })),
    ...relaySpots.map((pos, idx) => ({
      id: `relay-${seed}-${idx}`,
      kind: 'RELAY' as const,
      pos,
      activated: false,
      label: idx === 0 ? 'REPETIDOR TÁCTICO OESTE' : 'REPETIDOR TÁCTICO ESTE',
    })),
    {
      id: `secret-cache-${seed}-w`,
      kind: 'SECRET_CACHE' as const,
      pos: [westSecretPos[0], 0, westSecretPos[2]],
      activated: false,
      label: 'ALIJO SECRETO OESTE',
      rewardNanites: 25 + Math.floor(safeLevel / 5) * 5,
    },
    {
      id: `secret-cache-${seed}-e`,
      kind: 'SECRET_CACHE' as const,
      pos: [eastSecretPos[0], 0, eastSecretPos[2]],
      activated: false,
      label: 'ALIJO SECRETO ESTE',
      rewardNanites: 25 + Math.floor(safeLevel / 5) * 5,
    },
  ];

  // 7. Secret Zones matching the 2 secret flank alcoves
  const secretZones: SecretZone[] = [
    {
      id: `secret-zone-${seed}-w`,
      pos: [westSecretPos[0], 0, westSecretPos[2]],
      radius: 4.8,
      discovered: false,
      rewardLabel: 'BÓVEDA DE FLANCO OESTE',
    },
    {
      id: `secret-zone-${seed}-e`,
      pos: [eastSecretPos[0], 0, eastSecretPos[2]],
      radius: 4.8,
      discovered: false,
      rewardLabel: 'BÓVEDA DE FLANCO ESTE',
    },
  ];

  const biomeEvent = getBiomeEventForChapter(theme.chapter);
  const routesSummary = `ARENA ${ARENA_MAX_RADIUS * 2}M (PERÍMETRO ${ARENA_PERIMETER_RADIUS}M) · CORREDOR CENTRAL · FLANCOS CON BÚNKERES Y PUENTES (${layoutName}) · 2 ZONAS SECRETAS`;

  return {
    seed,
    layoutName,
    theme,
    obstacles,
    interactiveNodes,
    secretZones,
    biomeEvent,
    routesSummary,
  };
}

export function generateRandomMap(): GeneratedMap {
  // Sample iconic Galactic Arena levels (41-50) for the Main Menu orbital showcase
  return generateMapForLevel(41 + Math.floor(Math.random() * 10), true);
}
