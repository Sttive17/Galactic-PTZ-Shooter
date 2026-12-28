import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MAX_LEVELS, useGameStore } from '../../game/gameState';
import { playSound } from '../../game/AudioSystem';
import {
  AlertTriangle,
  Radio,
  CheckCircle2,
  Crosshair,
  Award,
  Zap,
  SkipForward,
} from 'lucide-react';

const INTRO_DURATION_MS = 30000;

interface IntroBeat {
  startSec: number;
  speaker: string;
  title: string;
  subtitle: string;
}

const LEVEL_1_INTRO_BEATS: IntroBeat[] = [
  {
    startSec: 0,
    speaker: 'COMANDO ORBITAL // TRANSMISIÓN DE EMERGENCIA',
    title: 'CAÍDA DEL HANGAR B-01',
    subtitle:
      'El Enjambre Omega ha tomado el hangar subterráneo y bloqueado las compuertas de evacuación.',
  },
  {
    startSec: 8,
    speaker: 'SISTEMA TÁCTICO PTZ // ENLACE ACTIVO',
    title: 'ÚLTIMA LÍNEA DE DEFENSA',
    subtitle:
      'La guarnición cayó en minutos. Eres el último artillero del sistema PTZ con acceso a la bahía Vanguard MK-IV.',
  },
  {
    startSec: 16,
    speaker: 'ALERTA DE NÚCLEO // REACTOR CUÁNTICO',
    title: 'SECUESTRO DEL REACTOR',
    subtitle:
      'El Enjambre está sobrecargando el reactor para lanzar su flota invasora hacia la órbita terrestre.',
  },
  {
    startSec: 24,
    speaker: 'DIRECTIVA PRIORITARIA // OPERACIÓN OMEGA',
    title: 'RECUPERA EL REACTOR',
    subtitle:
      'Despliegue inmediato. Elimina a los drones de ocupación, derrota al centinela del Enjambre y asegura el núcleo.',
  },
];

export const CinematicDirector = () => {
  const mode = useGameStore((state) => state.mode);
  const currentRound = useGameStore((state) => state.currentRound);
  const cinematicState = useGameStore((state) => state.cinematicState);
  const activeBossIntro = useGameStore((state) => state.activeBossIntro);
  const finishBossIntro = useGameStore((state) => state.finishBossIntro);
  const finishDeploymentCinematic = useGameStore((state) => state.finishDeploymentCinematic);
  const finishBossVictory = useGameStore((state) => state.finishBossVictory);

  const [bootStep, setBootStep] = useState(0);
  const [introElapsedSec, setIntroElapsedSec] = useState(0);

  const isStoryIntro =
    cinematicState === 'DEPLOYMENT' && mode === 'CHALLENGE' && currentRound === 1;

  // Auto-advance & duration timers
  useEffect(() => {
    if (cinematicState === 'DEPLOYMENT') {
      if (isStoryIntro) {
        const startTime = performance.now();
        let rafId = 0;
        const tick = () => {
          const elapsed = (performance.now() - startTime) / 1000;
          setIntroElapsedSec(elapsed);
          if (elapsed * 1000 >= INTRO_DURATION_MS) {
            finishDeploymentCinematic();
          } else {
            rafId = requestAnimationFrame(tick);
          }
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
      }

      const s0 = setTimeout(() => setBootStep(0), 0);
      const s1 = setTimeout(() => setBootStep(1), 500);
      const s2 = setTimeout(() => setBootStep(2), 1100);
      const s3 = setTimeout(() => setBootStep(3), 1700);
      const finishTimer = setTimeout(() => {
        finishDeploymentCinematic();
      }, 2600);

      return () => {
        clearTimeout(s0);
        clearTimeout(s1);
        clearTimeout(s2);
        clearTimeout(s3);
        clearTimeout(finishTimer);
      };
    }

    if (cinematicState === 'BOSS_INTRO') {
      const finishTimer = setTimeout(() => {
        finishBossIntro();
      }, 3600);
      return () => clearTimeout(finishTimer);
    }

    if (cinematicState === 'BOSS_VICTORY') {
      const finishTimer = setTimeout(() => {
        finishBossVictory();
      }, 2800);
      return () => clearTimeout(finishTimer);
    }
  }, [
    cinematicState,
    isStoryIntro,
    finishBossIntro,
    finishDeploymentCinematic,
    finishBossVictory,
  ]);

  // Release pointer lock while a cinematic is active so the Skip button is clickable
  useEffect(() => {
    if (cinematicState !== 'NONE' && document.pointerLockElement && document.exitPointerLock) {
      try {
        document.exitPointerLock();
      } catch {
        // Ignore
      }
    }
  }, [cinematicState]);

  const handleSkip = () => {
    playSound('ui');
    if (cinematicState === 'DEPLOYMENT') finishDeploymentCinematic();
    else if (cinematicState === 'BOSS_INTRO') finishBossIntro();
    else if (cinematicState === 'BOSS_VICTORY') finishBossVictory();
  };

  // Skip controls (Space, Enter, or Gamepad A)
  useEffect(() => {
    if (cinematicState === 'NONE') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        if (cinematicState === 'DEPLOYMENT') finishDeploymentCinematic();
        else if (cinematicState === 'BOSS_INTRO') finishBossIntro();
        else if (cinematicState === 'BOSS_VICTORY') finishBossVictory();
      }
    };

    let rafId = 0;
    let wasPressed = false;
    const pollGamepad = () => {
      const gamepads =
        typeof navigator !== 'undefined' && navigator.getGamepads
          ? navigator.getGamepads()
          : [];
      for (let i = 0; i < gamepads.length; i++) {
        const gp = gamepads[i];
        if (gp) {
          const aBtn = gp.buttons[0]?.pressed || false;
          if (aBtn && !wasPressed) {
            wasPressed = true;
            if (cinematicState === 'DEPLOYMENT') finishDeploymentCinematic();
            else if (cinematicState === 'BOSS_INTRO') finishBossIntro();
            else if (cinematicState === 'BOSS_VICTORY') finishBossVictory();
          } else if (!aBtn) {
            wasPressed = false;
          }
        }
      }
      rafId = requestAnimationFrame(pollGamepad);
    };

    window.addEventListener('keydown', handleKeyDown);
    rafId = requestAnimationFrame(pollGamepad);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      cancelAnimationFrame(rafId);
    };
  }, [cinematicState, finishDeploymentCinematic, finishBossIntro, finishBossVictory]);

  if (cinematicState === 'NONE') return null;

  const isBossIntro = cinematicState === 'BOSS_INTRO';
  const isDeployment = cinematicState === 'DEPLOYMENT';
  const isBossVictory = cinematicState === 'BOSS_VICTORY';
  const isFinalCampaignVictory =
    isBossVictory && mode === 'CHALLENGE' && currentRound >= MAX_LEVELS;

  let activeBeat = LEVEL_1_INTRO_BEATS[0];
  for (const beat of LEVEL_1_INTRO_BEATS) {
    if (introElapsedSec >= beat.startSec) {
      activeBeat = beat;
    }
  }
  const introProgressPct = Math.min(100, (introElapsedSec / (INTRO_DURATION_MS / 1000)) * 100);

  return (
    <div className="fixed inset-0 z-40 pointer-events-none select-none flex flex-col justify-between overflow-hidden">
      {/* 21:9 Widescreen Cinematic Letterbox Top Bar */}
      <motion.div
        initial={{ y: -90 }}
        animate={{ y: 0 }}
        exit={{ y: -90 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        className="w-full h-14 sm:h-16 bg-[#040b16]/95 border-b border-cyan-400/25 flex items-center justify-between px-4 sm:px-8 text-[10px] sm:text-[11px] font-mono tracking-[0.22em]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isBossIntro ? 'bg-amber-400 animate-ping' : 'bg-cyan-400 animate-pulse'
            }`}
          />
          <span
            className={`truncate font-bold ${
              isBossIntro || isBossVictory ? 'text-amber-400' : 'text-cyan-300'
            }`}
          >
            {isBossIntro
              ? 'ALERTA DE AMENAZA PRIORITARIA'
              : isBossVictory
                ? 'SECTOR ASEGURADO'
                : isStoryIntro
                  ? 'TRANSMISIÓN TÁCTICA // OPERACIÓN REACTOR OMEGA'
                  : 'SECUENCIA DE DESPLIEGUE TÁCTICO'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0a1628] hover:bg-cyan-400 hover:text-[#040b16] border border-cyan-400/40 text-cyan-300 text-[10px] font-orbitron font-bold tracking-[0.18em] transition-colors cursor-pointer shrink-0"
        >
          <SkipForward size={12} />
          <span>[ESPACIO] / (A) SALTAR</span>
        </button>
      </motion.div>

      {/* Center Cinematic Action, Story Subtitles & Title Cards */}
      <div className="flex-1 flex flex-col items-center justify-end sm:justify-center p-4 sm:p-6 text-center">
        <AnimatePresence mode="wait">
          {/* 1A. 30-Second Story Intro Subtitles (Level 1 Campaign) */}
          {isStoryIntro && (
            <motion.div
              key={activeBeat.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4 }}
              className="mt-auto mb-2 sm:mb-4 w-full max-w-2xl px-5 py-4 rounded-xl bg-[#040b16]/82 border border-cyan-400/30 backdrop-blur-md text-left"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-mono tracking-[0.26em] text-cyan-400 font-bold uppercase">
                  {activeBeat.speaker}
                </span>
                <span className="text-[10px] font-orbitron text-slate-400">
                  {Math.min(30, Math.floor(introElapsedSec)).toString().padStart(2, '0')}s / 30s
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-orbitron font-black text-slate-100 tracking-[0.14em] mb-1.5">
                {activeBeat.title}
              </h2>
              <p className="text-xs sm:text-sm font-mono text-slate-200 leading-relaxed">
                {activeBeat.subtitle}
              </p>
            </motion.div>
          )}

          {/* 1B. Standard Tactical Deployment Boot (Levels 2+ / Wave Mode) */}
          {isDeployment && !isStoryIntro && (
            <motion.div
              key="deployment"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center gap-3.5 max-w-lg p-5 sm:p-6 rounded-xl bg-[#0a1628]/88 border border-cyan-400/35 backdrop-blur-md"
            >
              <div className="p-2.5 rounded-lg bg-cyan-400/12 border border-cyan-400/50 text-cyan-300">
                <Crosshair size={28} className="animate-spin" style={{ animationDuration: '6s' }} />
              </div>

              <div>
                <div className="text-[10px] font-mono font-bold tracking-[0.32em] text-cyan-400 uppercase">
                  DESPLIEGUE TÁCTICO // VANGUARD MK-IV
                </div>
                <h2 className="text-2xl sm:text-3xl font-orbitron font-black text-slate-100 tracking-[0.14em] mt-1">
                  SISTEMA PTZ EN LÍNEA
                </h2>
              </div>

              <div className="w-full space-y-1.5 font-mono text-xs text-left bg-[#040b16]/75 p-3.5 rounded-lg border border-cyan-400/20">
                <div
                  className={`flex items-center gap-2 transition-opacity ${
                    bootStep >= 1 ? 'opacity-100 text-cyan-300' : 'opacity-30 text-slate-500'
                  }`}
                >
                  <CheckCircle2 size={15} />
                  <span>ÓPTICA PTZ: CALIBRADA (100%)</span>
                </div>
                <div
                  className={`flex items-center gap-2 transition-opacity ${
                    bootStep >= 2 ? 'opacity-100 text-cyan-300' : 'opacity-30 text-slate-500'
                  }`}
                >
                  <CheckCircle2 size={15} />
                  <span>PROPULSORES VECTORIALES: LISTOS</span>
                </div>
                <div
                  className={`flex items-center gap-2 transition-opacity ${
                    bootStep >= 3 ? 'opacity-100 text-amber-300' : 'opacity-30 text-slate-500'
                  }`}
                >
                  <Zap size={15} />
                  <span>ARSENAL DE PLASMA: ACTIVADO</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. Boss Presentation Card */}
          {isBossIntro && activeBossIntro && (
            <motion.div
              key="boss-intro"
              initial={{ opacity: 0, scale: 0.9, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.06, y: -16 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="flex flex-col items-center text-center max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded bg-amber-950/85 border border-amber-400/70 text-amber-300 font-mono text-[11px] font-bold tracking-[0.28em] mb-3">
                <AlertTriangle size={15} />
                <span>AMENAZA PRIORITARIA // ENJAMBRE OMEGA</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-orbitron font-black tracking-[0.14em] text-slate-100 drop-shadow-[0_0_24px_rgba(245,158,11,0.45)] uppercase">
                {activeBossIntro.name}
              </h1>

              <div className="mt-3 px-5 py-2.5 rounded-lg bg-[#040b16]/88 border border-amber-400/40 backdrop-blur-md max-w-xl">
                <p className="text-xs sm:text-sm font-mono font-bold tracking-[0.18em] text-amber-300">
                  {activeBossIntro.subtitle}
                </p>
                <p className="mt-1 text-[11px] font-mono text-slate-300">
                  Unidad comandante desplegada para proteger el reactor. Apunta al núcleo frontal expuesto (CRIT 2.5X).
                </p>
              </div>
            </motion.div>
          )}

          {/* 3. Boss Victory Slow-Mo Scene */}
          {isBossVictory && (
            <motion.div
              key="boss-victory"
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center text-center max-w-xl p-6 sm:p-8 rounded-xl bg-[#0a1628]/90 border border-cyan-400/50 backdrop-blur-md"
            >
              <div className="p-3 rounded-xl bg-cyan-400/15 border border-cyan-400/60 text-cyan-300 mb-3">
                <Award size={36} />
              </div>

              <div className="text-[10px] font-mono font-bold tracking-[0.32em] text-cyan-400 uppercase">
                {isFinalCampaignVictory
                  ? 'CAMPAÑA COMPLETADA // FLOTA OMEGA DETENIDA'
                  : 'REACTOR ESTABILIZADO // AMENAZA NEUTRALIZADA'}
              </div>

              <h2 className="text-3xl sm:text-5xl font-orbitron font-black text-slate-100 tracking-[0.14em] mt-1">
                {isFinalCampaignVictory ? 'VICTORIA FINAL' : 'JEFE NEUTRALIZADO'}
              </h2>

              <p className="mt-2.5 text-xs sm:text-sm font-mono text-slate-300 tracking-wide">
                {isFinalCampaignVictory
                  ? 'El Enjambre Omega ha sido expulsado del sector. La Tierra está a salvo.'
                  : 'Señal de lanzamiento bloqueada. Atraviesa el portal táctico para continuar el avance.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 21:9 Widescreen Cinematic Letterbox Bottom Bar */}
      <motion.div
        initial={{ y: 90 }}
        animate={{ y: 0 }}
        exit={{ y: 90 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        className="relative w-full h-14 sm:h-16 bg-[#040b16]/95 border-t border-cyan-400/25 flex items-center justify-between px-4 sm:px-8 text-[10px] sm:text-[11px] font-mono tracking-[0.22em]"
      >
        {isStoryIntro && (
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-slate-800">
            <div
              className="h-full bg-cyan-400 transition-[width] duration-100"
              style={{ width: `${introProgressPct}%` }}
            />
          </div>
        )}

        <div className="text-slate-400 font-bold flex items-center gap-2">
          <Radio size={13} className="text-cyan-400 animate-pulse" />
          <span>CANAL TÁCTICO // VANGUARD 01</span>
        </div>

        <div className="text-cyan-400 font-bold">
          <span>ENLACE PTZ ACTIVO</span>
        </div>
      </motion.div>
    </div>
  );
};
