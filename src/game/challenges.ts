export type ChallengeMetric = 'kills' | 'crits' | 'secrets' | 'relays' | 'bosses' | 'combo';

export interface TacticalChallenge {
  id: string;
  title: string;
  description: string;
  metric: ChallengeMetric;
  targetValue: number;
  rewardNanites: number;
}

export type ChallengeProgressMap = Record<ChallengeMetric, number>;

export const DEFAULT_CHALLENGE_PROGRESS: ChallengeProgressMap = {
  kills: 0,
  crits: 0,
  secrets: 0,
  relays: 0,
  bosses: 0,
  combo: 1,
};

export const TACTICAL_CHALLENGES: TacticalChallenge[] = [
  {
    id: 'CHALLENGE_HUNTER_50',
    title: 'CAZADOR ORBITAL',
    description: 'Elimina 50 unidades hostiles en combate activo.',
    metric: 'kills',
    targetValue: 50,
    rewardNanites: 60,
  },
  {
    id: 'CHALLENGE_SURGICAL_15',
    title: 'PRECISIÓN LETAL',
    description: 'Consigue 15 impactos críticos sobre núcleos enemigos.',
    metric: 'crits',
    targetValue: 15,
    rewardNanites: 75,
  },
  {
    id: 'CHALLENGE_EXPLORER_3',
    title: 'RASTREADOR DE SECTORES',
    description: 'Descubre 3 alijos o zonas secretas en los biomas.',
    metric: 'secrets',
    targetValue: 3,
    rewardNanites: 90,
  },
  {
    id: 'CHALLENGE_OPERATOR_4',
    title: 'ENLACE TÁCTICO',
    description: 'Activa 4 repetidores tácticos durante tus misiones.',
    metric: 'relays',
    targetValue: 4,
    rewardNanites: 70,
  },
  {
    id: 'CHALLENGE_TITAN_SLAYER_3',
    title: 'CAÍDA DE COLOSOS',
    description: 'Derrota 3 jefes de sector o comandantes supremos.',
    metric: 'bosses',
    targetValue: 3,
    rewardNanites: 120,
  },
  {
    id: 'CHALLENGE_COMBO_20',
    title: 'CADENA DE FUEGO',
    description: 'Alcanza un multiplicador de combo de x20.',
    metric: 'combo',
    targetValue: 20,
    rewardNanites: 85,
  },
];

export function evaluateChallenges(
  progress: ChallengeProgressMap,
  completedIds: readonly string[]
): { newlyCompleted: TacticalChallenge[]; rewardNanites: number } {
  const completedSet = new Set(completedIds);
  const newlyCompleted: TacticalChallenge[] = [];
  let rewardNanites = 0;

  for (const ch of TACTICAL_CHALLENGES) {
    if (completedSet.has(ch.id)) continue;
    const current = progress[ch.metric] ?? 0;
    if (current >= ch.targetValue) {
      newlyCompleted.push(ch);
      rewardNanites += ch.rewardNanites;
    }
  }

  return { newlyCompleted, rewardNanites };
}
