import { useGameStore } from '../../game/gameState';
import { useGamepad } from '../../hooks/useGamepad';
import { useGamepadMenu } from '../../hooks/useGamepadMenu';
import { Target, Crosshair, AlertTriangle, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { playSound } from '../../game/AudioSystem';

export const GameOver = () => {
  const score = useGameStore((state) => state.score);
  const shots = useGameStore((state) => state.shots);
  const hits = useGameStore((state) => state.hits);
  const targetsDestroyed = useGameStore((state) => state.targetsDestroyed);
  const currentRound = useGameStore((state) => state.currentRound);
  const lastPlayedMode = useGameStore((state) => state.lastPlayedMode);
  const resetGame = useGameStore((state) => state.resetGame);
  const startRound = useGameStore((state) => state.startRound);
  const accuracy = shots > 0 ? Math.min(100, (hits / shots) * 100).toFixed(1) : '0.0';
  const isWaveMode = lastPlayedMode === 'TRAINING';
  const { gamepadState } = useGamepad();

  const handleSelect = (idx: number) => {
    playSound('ui');
    if (idx === 0) {
      if (isWaveMode) {
        resetGame('TRAINING');
      } else {
        startRound(currentRound);
      }
    } else {
      resetGame('MENU');
    }
  };

  const { selectedIndex } = useGamepadMenu({
    enabled: true,
    itemCount: 2,
    onSelect: handleSelect,
    axis: 'vertical',
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 flex items-center justify-center bg-[#040b16]/92 backdrop-blur-xl z-50 font-mono p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div
        initial={{ y: 24, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="glass-panel tech-border p-6 sm:p-8 bg-[#0a1628]/92 max-w-lg w-full max-h-[92dvh] overflow-y-auto text-center border border-amber-400/45 relative"
      >
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-xl bg-amber-400/12 border border-amber-400/50 text-amber-400">
            <AlertTriangle size={38} strokeWidth={1.7} />
          </div>
        </div>

        <div className="text-[10px] font-bold tracking-[0.32em] text-amber-400 uppercase mb-1">
          SISTEMA PTZ FUERA DE LÍNEA
        </div>

        <h1 className="text-2xl sm:text-3xl font-orbitron font-black text-slate-100 mb-6 tracking-[0.16em]">
          {isWaveMode ? `CAÍSTE EN LA OLEADA ${currentRound}` : 'MISIÓN FALLIDA'}
        </h1>

        <div className="flex flex-col gap-3 text-left mb-6">
          <div className="flex justify-between items-center bg-[#040b16]/80 px-5 py-4 border border-amber-400/25 rounded-lg">
            <span className="text-slate-400 text-xs font-bold tracking-widest">PUNTUACIÓN</span>
            <span className="text-3xl sm:text-4xl font-orbitron font-black text-slate-100">
              {score.toLocaleString()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#040b16]/80 p-4 rounded-lg border border-cyan-400/20 text-center">
              <div className="text-[10px] text-slate-400 mb-1.5 flex items-center justify-center gap-1.5 tracking-widest">
                <Target size={13} className="text-cyan-400" /> DESTRUIDOS
              </div>
              <div className="text-2xl font-orbitron font-bold text-cyan-300">{targetsDestroyed}</div>
            </div>
            <div className="bg-[#040b16]/80 p-4 rounded-lg border border-cyan-400/20 text-center">
              <div className="text-[10px] text-slate-400 mb-1.5 flex items-center justify-center gap-1.5 tracking-widest">
                <Crosshair size={13} className="text-cyan-400" /> PRECISIÓN
              </div>
              <div className="text-2xl font-orbitron font-bold text-amber-300">{accuracy}%</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => handleSelect(0)}
            className={`w-full py-3.5 bg-cyan-400 hover:bg-cyan-300 text-[#040b16] font-orbitron font-black text-xs tracking-[0.22em] tech-border transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              gamepadState.connected && selectedIndex === 0 ? 'ring-2 ring-amber-400' : ''
            }`}
          >
            <RotateCcw size={15} /> {isWaveMode ? 'REINTENTAR OLEADAS' : `REINTENTAR NIVEL ${currentRound}`}
            {gamepadState.connected && selectedIndex === 0 && (
              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#040b16] font-bold text-[10px]">
                A
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleSelect(1)}
            className={`w-full py-3 bg-[#040b16]/85 hover:bg-[#0f223d] text-slate-200 font-orbitron font-bold text-xs tracking-[0.24em] tech-border transition-colors border border-cyan-400/30 hover:border-cyan-400/70 flex items-center justify-center gap-2 cursor-pointer ${
              gamepadState.connected && selectedIndex === 1 ? 'ring-2 ring-amber-400' : ''
            }`}
          >
            <span>MENÚ PRINCIPAL</span>
            {gamepadState.connected && selectedIndex === 1 && (
              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#040b16] font-bold text-[10px]">
                A
              </span>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
