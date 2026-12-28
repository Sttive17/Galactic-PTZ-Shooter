import type { BiomeChapter } from '../types/game';

export interface StoryBeat {
  startSec: number;
  speaker: string;
  title: string;
  subtitle: string;
}

export interface ChapterNarrative {
  chapter: BiomeChapter;
  startLevel: number;
  codename: string;
  objectiveSummary: string;
  introDurationSec: number;
  beats: StoryBeat[];
}

export interface BossDossier {
  loreBrief: string;
  tacticalTip: string;
}

/**
 * Connected 5-Chapter Military Sci-Fi Narrative for Galactic PTZ Shooter.
 * Cast:
 * - CMDR. ELENA VANCE (Mando Orbital de la Federación)
 * - IA TÁCTICA AEGIS-7 (Sistema PTZ / Vanguard MK-IV)
 * - ARTILLERO VANGUARD-01 (Jugador)
 */
export const CHAPTER_NARRATIVES: Record<BiomeChapter, ChapterNarrative> = {
  UNDERGROUND_LAB: {
    chapter: 'UNDERGROUND_LAB',
    startLevel: 1,
    codename: 'OPERACIÓN REACTOR OMEGA',
    objectiveSummary: 'ASEGURAR EL REACTOR',
    introDurationSec: 30,
    beats: [
      {
        startSec: 0,
        speaker: 'CMDR. ELENA VANCE // MANDO ORBITAL',
        title: 'CAÍDA DEL HANGAR B-01',
        subtitle:
          'El Enjambre Omega ha tomado el hangar subterráneo y bloqueado las compuertas de evacuación.',
      },
      {
        startSec: 8,
        speaker: 'IA AEGIS-7 // SISTEMA TÁCTICO PTZ',
        title: 'ÚLTIMA LÍNEA DE DEFENSA',
        subtitle:
          'La guarnición cayó en minutos. Eres el último artillero del sistema PTZ con acceso al caza Vanguard MK-IV.',
      },
      {
        startSec: 16,
        speaker: 'ALERTA DE NÚCLEO // REACTOR CUÁNTICO',
        title: 'SECUESTRO DEL REACTOR',
        subtitle:
          'El Enjambre está drenando el reactor para lanzar su flota invasora hacia la órbita terrestre.',
      },
      {
        startSec: 24,
        speaker: 'CMDR. ELENA VANCE // DIRECTIVA PRIORITARIA',
        title: 'RECUPERA EL REACTOR',
        subtitle:
          'Despliegue inmediato. Elimina a los drones de ocupación, derrota al centinela del Enjambre y asegura el núcleo.',
      },
    ],
  },
  EARTH_OPEN_FIELD: {
    chapter: 'EARTH_OPEN_FIELD',
    startLevel: 11,
    codename: 'OPERACIÓN CIELO ROTO',
    objectiveSummary: 'DESPEJAR EL VALLE DE SUPERFICIE',
    introDurationSec: 12,
    beats: [
      {
        startSec: 0,
        speaker: 'CMDR. ELENA VANCE // ENLACE DE SUPERFICIE',
        title: 'CAPÍTULO II · CAMPO ABIERTO',
        subtitle:
          'El reactor está a salvo, pero el Enjambre ya desplegó torres de asalto sobre el valle terrestre.',
      },
      {
        startSec: 6,
        speaker: 'IA AEGIS-7 // ESCÁNER ATMOSFÉRICO',
        title: 'AVANCE HACIA EL COSMÓDROMO',
        subtitle:
          'Destruye las patrullas de superficie y recupera los repetidores tácticos para abrir paso al puerto espacial.',
      },
    ],
  },
  ROCKET_LAUNCH_ZONE: {
    chapter: 'ROCKET_LAUNCH_ZONE',
    startLevel: 21,
    codename: 'OPERACIÓN IGNICIÓN CERO',
    objectiveSummary: 'ASEGURAR LAS PLATAFORMAS APOLO',
    introDurationSec: 12,
    beats: [
      {
        startSec: 0,
        speaker: 'CMDR. ELENA VANCE // COSMÓDROMO APOLO',
        title: 'CAPÍTULO III · ZONA DE LANZAMIENTO',
        subtitle:
          'El Enjambre Omega ha secuestrado los cohetes de carga orbital para transportar su núcleo hacia la estación.',
      },
      {
        startSec: 6,
        speaker: 'IA AEGIS-7 // TELEMETRÍA DE IGNICIÓN',
        title: 'INTERCEPTA LA FLOTA',
        subtitle:
          'Asegura las plataformas de lanzamiento y prepárate para abordar la Estación Estratosférica en el Vanguard MK-IV.',
      },
    ],
  },
  ORBITAL_STRATOSPHERE: {
    chapter: 'ORBITAL_STRATOSPHERE',
    startLevel: 31,
    codename: 'OPERACIÓN HORIZONTE AZUL',
    objectiveSummary: 'DEFENDER LA ESTACIÓN ORBITAL',
    introDurationSec: 12,
    beats: [
      {
        startSec: 0,
        speaker: 'CMDR. ELENA VANCE // ÓRBITA BAJA',
        title: 'CAPÍTULO IV · ESTACIÓN ESTRATOSFÉRICA',
        subtitle:
          'Has alcanzado la órbita baja. El Enjambre está cortando los paneles solares de la estación para dejarnos ciegos.',
      },
      {
        startSec: 6,
        speaker: 'IA AEGIS-7 // ÓPTICA PTZ CALIBRADA',
        title: 'CONTRAATAQUE ORBITAL',
        subtitle:
          'Limpia las pasarelas exteriores y localiza la grieta cuántica que conduce al corazón del Sector Omega.',
      },
    ],
  },
  GALACTIC_ARENA: {
    chapter: 'GALACTIC_ARENA',
    startLevel: 41,
    codename: 'OPERACIÓN NÚCLEO OMEGA',
    objectiveSummary: 'DESTRUIR EL NÚCLEO OMEGA',
    introDurationSec: 12,
    beats: [
      {
        startSec: 0,
        speaker: 'CMDR. ELENA VANCE // TRANSMISIÓN FINAL',
        title: 'CAPÍTULO V · ARENA GALÁCTICA PROFUNDA',
        subtitle:
          'Estás dentro del nexo alienígena del Enjambre Omega. Todo lo que hemos defendido se decide aquí.',
      },
      {
        startSec: 6,
        speaker: 'IA AEGIS-7 // PROTOCOLO VANGUARD',
        title: 'ELIMINACIÓN TOTAL',
        subtitle:
          'Sobrevive a la guardia de élite y destruye al Núcleo Omega en el Nivel 50 para liberar a la humanidad.',
      },
    ],
  },
};

export const BOSS_DOSSIERS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, BossDossier> = {
  1: {
    loreBrief: 'Interceptor comandante enviado por el Enjambre para sellar el Reactor del Hangar B-01.',
    tacticalTip: 'Evita sus ráfagas de flanco y dispara al núcleo frontal expuesto (CRIT 2.5X).',
  },
  2: {
    loreBrief: 'Dreadnought blindado de asedio desplegado para aplastar la resistencia subterránea.',
    tacticalTip: 'Destruye sus generadores de escudo antes de concentrar fuego pesado.',
  },
  3: {
    loreBrief: 'Batería pesada de doble cañón que controla los corredores aéreos del valle.',
    tacticalTip: 'Usa coberturas sólidas durante sus descargas de plasma y ataca al sobrecalentarse.',
  },
  4: {
    loreBrief: 'Nave insignia de sigilo cuántico capaz de distorsionar sensores PTZ.',
    tacticalTip: 'Activa la óptica térmica [V] o mantén el seguimiento continuo durante sus saltos.',
  },
  5: {
    loreBrief: 'Crucero artillado de defensa del cosmódromo con escudos de fase.',
    tacticalTip: 'Neutraliza los generadores perimetrales y aprovecha la ventana de vulnerabilidad.',
  },
  6: {
    loreBrief: 'Caza de asalto vórtice que coordina los ataques sobre la Estación Estratosférica.',
    tacticalTip: 'Desplázate lateralmente con el propulsor [C] para esquivar su anillo nova.',
  },
  7: {
    loreBrief: 'Mecha colosal de la guardia imperial del Enjambre en las puertas del Sector Omega.',
    tacticalTip: 'Mantén distancia media, elimina a sus escoltas en Fase II y apunta al reactor pectoral.',
  },
  8: {
    loreBrief: 'La inteligencia central del Enjambre Omega. Destruirla colapsará toda la flota invasora.',
    tacticalTip: 'Fases I-III activas: sobrevive a sus barridos láser y descarga todo el arsenal al exponerse el núcleo.',
  },
};
