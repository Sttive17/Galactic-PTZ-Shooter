import { motion } from 'framer-motion';
import { useGameStore, MAX_LEVELS, isTrainingBossWave } from '../../game/gameState';
import { ShieldAlert, Crosshair, Target, Play, Map, XOctagon, AlertTriangle } from 'lucide-react';
import { playSound } from '../../game/AudioSystem';
import { useEffect } from 'react';

export const RoundTransition = () => {
  const mode = useGameStore((state) => state.mode);
  const currentRound = useGameStore((state) => state.currentRound);
  const score = useGameStore((state) => state.score);
  const hits = useGameStore((state) => state.hits);
  const shots = useGameStore((state) => state.shots);
  const roundState = useGameStore((state) => state.roundState);
  const nextRound = useGameStore((state) => state.nextRound);
  const setMode = useGameStore((state) => state.setMode);

  // We only reset checking state when leaving transition
  useEffect(() => {
    // If we want to automatically focus a button for Gamepad, we could do it here
  }, [roundState]);

  if (roundState !== 'TRANSITION') return null;

  const accuracy = shots > 0 ? Math.min(100, (hits / shots) * 100).toFixed(1) : '0.0';

  const isWaveMode = mode === 'TRAINING';
  const isCampaignFinished = mode === 'CHALLENGE' && currentRound >= MAX_LEVELS;
  const nextWave = currentRound + 1;
  const nextWaveIsBoss = isWaveMode && isTrainingBossWave(nextWave);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#040b16]/88 backdrop-blur-md font-mono pointer-events-auto p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="glass-panel p-6 sm:p-8 tech-border bg-[#0a1628]/92 border border-cyan-400/40 max-w-lg w-full max-h-[92dvh] overflow-y-auto text-center"
      >
        <div className="flex justify-center mb-3">
          <ShieldAlert size={38} className="text-cyan-400" />
        </div>
        
        <h2 className="text-xs text-cyan-400 font-bold tracking-[0.35em] mb-1">
          {isWaveMode ? 'SUPERVIVENCIA POR OLEADAS' : 'SISTEMA TÁCTICO PTZ'}
        </h2>
        <h1 className="text-2xl sm:text-3xl font-orbitron font-black text-slate-100 mb-5 tracking-[0.14em]">
          {isWaveMode
            ? `OLEADA ${currentRound} SUPERADA`
            : isCampaignFinished
              ? '¡CAMPAÑA COMPLETADA!'
              : `NIVEL ${currentRound} COMPLETADO`}
        </h1>

        {isWaveMode && (
          <div
            className={`mb-6 px-4 py-2.5 border text-xs font-bold tracking-widest flex items-center justify-center gap-2 ${
              nextWaveIsBoss
                ? 'bg-rose-950/55 border-rose-500/70 text-rose-300 animate-pulse'
                : 'bg-amber-950/40 border-amber-500/50 text-amber-300'
            }`}
          >
            <AlertTriangle size={15} />
            <span>
              {nextWaveIsBoss
                ? `ALERTA: OLEADA ${nextWave} — JEFE + ESCOLTA`
                : `DIFICULTAD EN AUMENTO · OLEADA ${nextWave}`}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-950/50 p-4 border border-slate-800 tech-border">
            <div className="text-[10px] text-cyan-500 mb-2 flex items-center justify-center gap-2"><Target size={14}/> PUNTUACIÓN</div>
            <div className="text-2xl font-orbitron font-bold text-white">{score.toLocaleString()}</div>
          </div>
          <div className="bg-slate-950/50 p-4 border border-slate-800 tech-border">
            <div className="text-[10px] text-cyan-500 mb-2 flex items-center justify-center gap-2"><Crosshair size={14}/> PRECISIÓN</div>
            <div className={`text-2xl font-orbitron font-bold ${parseFloat(accuracy) >= 80 ? 'text-green-400' : 'text-amber-400'}`}>{accuracy}%</div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {!isCampaignFinished ? (
            <button 
              type="button"
              onClick={() => { playSound('ui'); nextRound(); }}
              className="w-full py-3 bg-cyan-400 hover:bg-cyan-300 text-[#040b16] font-orbitron font-black text-xs tracking-[0.2em] tech-border transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play size={16} /> {isWaveMode ? `SIGUIENTE OLEADA (${nextWave})` : 'SIGUIENTE NIVEL'}
            </button>
          ) : (
            <div className="text-xs text-green-400 font-bold tracking-widest mb-2 py-2 bg-green-950/30 border border-green-800">
              ¡FELICITACIONES! HAS SUPERADO LOS {MAX_LEVELS} NIVELES
            </div>
          )}
          
          {!isWaveMode && (
            <button 
              onClick={() => { playSound('ui'); setMode('LEVEL_MAP'); }}
              className="w-full py-3 bg-slate-800/40 hover:bg-slate-700 text-slate-300 font-bold tracking-[0.2em] border border-slate-700 hover:border-slate-400 transition-colors flex items-center justify-center gap-2"
            >
              <Map size={16} /> MAPA DE NIVELES
            </button>
          )}
          
          <button 
            onClick={() => { playSound('ui'); setMode('MENU'); }}
            className="w-full py-3 bg-red-950/40 hover:bg-red-900 text-red-400 font-bold tracking-[0.2em] border border-red-900 hover:border-red-500 transition-colors flex items-center justify-center gap-2"
          >
            <XOctagon size={16} /> ABORTAR MISIÓN
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
