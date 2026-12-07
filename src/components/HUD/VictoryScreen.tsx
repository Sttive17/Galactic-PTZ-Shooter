import { motion } from 'framer-motion';
import { Award, CheckCircle2, Crosshair, Map, RotateCcw, Sparkles, Target, Trophy } from 'lucide-react';
import { MAX_LEVELS, useGameStore } from '../../game/gameState';
import { TACTICAL_CHALLENGES } from '../../game/challenges';
import { playSound } from '../../game/AudioSystem';
import { useGamepad } from '../../hooks/useGamepad';
import { useGamepadMenu } from '../../hooks/useGamepadMenu';

export const VictoryScreen = () => {
  const score = useGameStore((state) => state.score);
  const shots = useGameStore((state) => state.shots);
  const hits = useGameStore((state) => state.hits);
  const targetsDestroyed = useGameStore((state) => state.targetsDestroyed);
  const nanites = useGameStore((state) => state.nanites);
  const pilotStats = useGameStore((state) => state.pilotStats);
  const completedChallenges = useGameStore((state) => state.completedChallenges);
  const setMode = useGameStore((state) => state.setMode);
  const resetGame = useGameStore((state) => state.resetGame);
  const { gamepadState } = useGamepad();

  const accuracy = shots > 0 ? Math.min(100, (hits / shots) * 100).toFixed(1) : '0.0';

  const handleSelect = (idx: number) => {
    playSound('ui');
    if (idx === 0) {
      setMode('LEVEL_MAP');
    } else {
      resetGame('MENU');
    }
  };

  const { selectedIndex } = useGamepadMenu({
    enabled: true,
    itemCount: 2,
    onSelect: handleSelect,
    axis: 'horizontal',
  });

  return (
    <motion.div
      data-testid="victory-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-4 sm:p-6 font-mono overflow-y-auto"
    >
      <div className="absolute inset-0 pointer-events-none scanlines opacity-35" />

      <motion.div
        initial={{ y: 24, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative w-full max-w-2xl glass-panel tech-border border border-amber-400/50 bg-slate-950/85 p-6 sm:p-8 shadow-[0_0_60px_rgba(251,191,36,0.22)] text-center"
      >
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-400/80" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-400/80" />

        <div className="flex justify-center mb-3">
          <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/70 text-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.35)]">
            <Trophy size={42} />
          </div>
        </div>

        <div className="text-[11px] font-bold tracking-[0.35em] text-amber-300 uppercase mb-1">
          SECTOR OMEGA LIBERADO // {MAX_LEVELS} / {MAX_LEVELS} SECTORES
        </div>

        <h1 className="text-3xl sm:text-4xl font-orbitron font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-cyan-200 to-emerald-300 tracking-[0.14em] mb-6">
          VICTORIA DE CAMPAÑA
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 text-left">
          <div className="p-3.5 rounded-xl bg-slate-900/75 border border-amber-500/30">
            <div className="text-[10px] text-amber-300/80 flex items-center gap-1.5 mb-1">
              <Award size={13} /> PUNTUACIÓN
            </div>
            <div className="text-xl font-orbitron font-black text-white">{score.toLocaleString()}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/75 border border-cyan-500/30">
            <div className="text-[10px] text-cyan-300/80 flex items-center gap-1.5 mb-1">
              <Crosshair size={13} /> PRECISIÓN
            </div>
            <div className="text-xl font-orbitron font-black text-cyan-300">{accuracy}%</div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/75 border border-emerald-500/30">
            <div className="text-[10px] text-emerald-300/80 flex items-center gap-1.5 mb-1">
              <Target size={13} /> BAJAS MISIÓN
            </div>
            <div className="text-xl font-orbitron font-black text-emerald-300">
              {targetsDestroyed}
              <span className="text-[10px] text-slate-400 ml-1 font-mono">({pilotStats.killsTotal} tot.)</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/75 border border-fuchsia-500/30">
            <div className="text-[10px] text-fuchsia-300/80 flex items-center gap-1.5 mb-1">
              <Sparkles size={13} /> NANITAS
            </div>
            <div className="text-xl font-orbitron font-black text-fuchsia-300">{nanites}</div>
          </div>
        </div>

        {/* Tactical Challenges Summary */}
        <div className="mb-6 p-4 rounded-xl bg-slate-900/65 border border-white/10 text-left">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-orbitron font-bold tracking-[0.2em] text-cyan-300">
              DESAFÍOS TÁCTICOS COMPLETADOS
            </span>
            <span className="text-xs font-orbitron font-bold text-amber-300">
              {completedChallenges.length} / {TACTICAL_CHALLENGES.length}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TACTICAL_CHALLENGES.map((ch) => {
              const done = completedChallenges.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[10px] ${
                    done
                      ? 'bg-emerald-950/45 border-emerald-400/45 text-emerald-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <CheckCircle2 size={12} className={done ? 'text-emerald-400 shrink-0' : 'text-slate-600 shrink-0'} />
                    <span className="truncate font-bold">{ch.title}</span>
                  </span>
                  <span className="text-[9px] font-orbitron shrink-0 text-amber-300">+{ch.rewardNanites}N</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelect(0)}
            className={`w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:brightness-110 text-slate-950 font-orbitron font-black text-xs tracking-[0.22em] transition-all flex items-center justify-center gap-2 cursor-pointer ${
              gamepadState.connected && selectedIndex === 0 ? 'ring-2 ring-emerald-400 scale-[1.02]' : ''
            }`}
          >
            <Map size={16} />
            <span>MAPA ESTELAR</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect(1)}
            className={`w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-orbitron font-bold text-xs tracking-[0.22em] border border-slate-700 hover:border-cyan-400/60 transition-all flex items-center justify-center gap-2 cursor-pointer ${
              gamepadState.connected && selectedIndex === 1 ? 'ring-2 ring-emerald-400 scale-[1.02]' : ''
            }`}
          >
            <RotateCcw size={16} />
            <span>MENÚ PRINCIPAL</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
