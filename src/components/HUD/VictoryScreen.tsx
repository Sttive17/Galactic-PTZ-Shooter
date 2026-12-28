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
      className="absolute inset-0 z-50 flex items-center justify-center bg-[#040b16]/92 backdrop-blur-xl p-3 sm:p-6 font-mono overflow-y-auto"
    >
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="relative w-full max-w-2xl max-h-[92dvh] overflow-y-auto glass-panel tech-border border border-cyan-400/40 bg-[#0a1628]/92 p-5 sm:p-7 text-center"
      >
        <div className="flex justify-center mb-3">
          <div className="p-3 rounded-xl bg-cyan-400/12 border border-cyan-400/50 text-cyan-300">
            <Trophy size={34} />
          </div>
        </div>

        <div className="text-[10px] font-bold tracking-[0.32em] text-cyan-400 uppercase mb-1">
          REACTOR ASEGURADO // SECTOR OMEGA LIBERADO ({MAX_LEVELS}/{MAX_LEVELS})
        </div>

        <h1 className="text-2xl sm:text-4xl font-orbitron font-black text-slate-100 tracking-[0.14em] mb-5">
          VICTORIA DE MISIÓN
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 text-left">
          <div className="p-3 rounded-lg bg-[#040b16]/80 border border-cyan-400/20">
            <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mb-1">
              <Award size={12} className="text-cyan-400" /> PUNTUACIÓN
            </div>
            <div className="text-lg font-orbitron font-black text-slate-100">{score.toLocaleString()}</div>
          </div>

          <div className="p-3 rounded-lg bg-[#040b16]/80 border border-cyan-400/20">
            <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mb-1">
              <Crosshair size={12} className="text-cyan-400" /> PRECISIÓN
            </div>
            <div className="text-lg font-orbitron font-black text-cyan-300">{accuracy}%</div>
          </div>

          <div className="p-3 rounded-lg bg-[#040b16]/80 border border-cyan-400/20">
            <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mb-1">
              <Target size={12} className="text-cyan-400" /> BAJAS MISIÓN
            </div>
            <div className="text-lg font-orbitron font-black text-slate-100">
              {targetsDestroyed}
              <span className="text-[10px] text-slate-400 ml-1 font-mono">({pilotStats.killsTotal})</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#040b16]/80 border border-amber-400/25">
            <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mb-1">
              <Sparkles size={12} className="text-amber-400" /> NANITAS
            </div>
            <div className="text-lg font-orbitron font-black text-amber-300">{nanites}</div>
          </div>
        </div>

        {/* Tactical Challenges Summary */}
        <div className="mb-5 p-3.5 rounded-lg bg-[#040b16]/75 border border-cyan-400/15 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-orbitron font-bold tracking-[0.2em] text-cyan-300">
              OBJETIVOS TÁCTICOS
            </span>
            <span className="text-xs font-orbitron font-bold text-amber-300">
              {completedChallenges.length} / {TACTICAL_CHALLENGES.length}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {TACTICAL_CHALLENGES.map((ch) => {
              const done = completedChallenges.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-[10px] ${
                    done
                      ? 'bg-cyan-950/45 border-cyan-400/40 text-cyan-200'
                      : 'bg-[#0a1628]/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <CheckCircle2 size={12} className={done ? 'text-cyan-400 shrink-0' : 'text-slate-600 shrink-0'} />
                    <span className="truncate font-bold">{ch.title}</span>
                  </span>
                  <span className="text-[9px] font-orbitron shrink-0 text-amber-300">+{ch.rewardNanites}N</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelect(0)}
            className={`w-full py-3 px-4 tech-border bg-cyan-400 hover:bg-cyan-300 text-[#040b16] font-orbitron font-black text-xs tracking-[0.2em] transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              gamepadState.connected && selectedIndex === 0 ? 'ring-2 ring-amber-400' : ''
            }`}
          >
            <Map size={15} />
            <span>MAPA ESTELAR</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect(1)}
            className={`w-full py-3 px-4 tech-border bg-[#040b16]/85 hover:bg-[#0f223d] text-slate-100 font-orbitron font-bold text-xs tracking-[0.2em] border border-cyan-400/30 hover:border-cyan-400/70 transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              gamepadState.connected && selectedIndex === 1 ? 'ring-2 ring-amber-400' : ''
            }`}
          >
            <RotateCcw size={15} />
            <span>MENÚ PRINCIPAL</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
