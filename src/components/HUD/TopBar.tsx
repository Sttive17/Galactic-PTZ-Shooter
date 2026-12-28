import { useGameStore, isBossRound, isTrainingBossWave, getRoundTotalTargets } from '../../game/gameState';
import { CHAPTER_NARRATIVES } from '../../game/narrative';
import type { BiomeEventType } from '../../types/game';
import { useGamepad } from '../../hooks/useGamepad';
import { initAudio } from '../../game/AudioSystem';
import {
  CampaignIcon,
  OrbitalLinkIcon,
  AudioWaveIcon,
  AudioMutedIcon,
} from './SciFiIcons';

const BIOME_EVENT_LABELS: Record<BiomeEventType, string> = {
  CRYO_SURGE: 'CRIO-OLEADA',
  SOLAR_FLARE: 'LLAMARADA SOLAR',
  ION_STORM: 'TORMENTA IÓNICA',
  GRAVITY_PULSE: 'PULSO GRAV.',
  STEAM_VENT_OVERLOAD: 'VAPOR CRÍTICO',
};

export const TopBar = () => {
  const mode = useGameStore((state) => state.mode);
  const roundState = useGameStore((state) => state.roundState);
  const currentRound = useGameStore((state) => state.currentRound);
  const targetsDestroyed = useGameStore((state) => state.targetsDestroyed);
  const sectorName = useGameStore((state) => state.currentMap.theme.name);
  const currentChapter = useGameStore((state) => state.currentMap.theme.chapter);
  const activeBiomeEvent = useGameStore((state) => state.activeBiomeEvent);
  const muted = useGameStore((state) => state.preferences.muted);
  const setMuted = useGameStore((state) => state.setMuted);
  const { gamepadState } = useGamepad();

  const isWaveMode = mode === 'TRAINING';
  const isBoss = isWaveMode
    ? isTrainingBossWave(currentRound)
    : mode === 'CHALLENGE' && isBossRound(currentRound);
  const totalTargets = getRoundTotalTargets(mode, currentRound);

  const chapterObjective = CHAPTER_NARRATIVES[currentChapter]?.objectiveSummary ?? 'ELIMINAR HOSTILES';
  const objectiveText =
    roundState === 'PORTAL_ACTIVE'
      ? 'OBJETIVO: CRUZAR PORTAL [E]'
      : isBoss
        ? `OBJETIVO: NEUTRALIZAR JEFE (${targetsDestroyed}/${totalTargets})`
        : mode === 'CHALLENGE'
          ? `OBJETIVO: ${chapterObjective} (${targetsDestroyed}/${totalTargets})`
          : `OBJETIVO: ELIMINAR HOSTILES (${targetsDestroyed}/${totalTargets})`;

  const toggleMute = () => {
    initAudio();
    setMuted(!muted);
  };

  return (
    <div className="absolute top-0 left-0 right-0 h-10 bg-[#040b16]/80 backdrop-blur-md border-b border-cyan-400/20 flex items-center justify-between gap-2 px-3 lg:px-5 z-20 pointer-events-none overflow-hidden">
      {/* Left - Brand */}
      <div className="flex items-center gap-2 shrink-0">
        <CampaignIcon size={14} className="text-cyan-400" />
        <span className="text-[11px] font-orbitron font-bold tracking-[0.22em] text-slate-100">
          PTZ
        </span>
      </div>

      {/* Center - Mode, Sector & Active Mission Objective */}
      <div className="min-w-0 flex-1 overflow-hidden flex items-center justify-center gap-2 text-[10px] font-mono">
        <span
          className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border tracking-[0.16em] font-semibold whitespace-nowrap ${
            isBoss
              ? 'bg-amber-950/50 border-amber-400/50 text-amber-300 font-bold'
              : 'bg-[#0a1628]/90 border-cyan-400/25 text-cyan-300'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isBoss ? 'bg-amber-400' : 'bg-cyan-400'}`} />
          {isBoss
            ? `JEFE · ${isWaveMode ? `O${currentRound}` : `N${currentRound}`}`
            : mode === 'CHALLENGE'
              ? `NVL ${currentRound}`
              : `OLEADA ${currentRound}`}
        </span>

        <span className="hidden md:inline-block text-slate-400 tracking-[0.14em] truncate max-w-[180px]">
          {sectorName}
        </span>

        <span
          data-testid="mission-objective"
          className={`truncate max-w-[290px] px-2.5 py-0.5 rounded border font-semibold tracking-[0.12em] ${
            isBoss
              ? 'border-amber-400/50 bg-amber-950/45 text-amber-300'
              : 'border-cyan-400/30 bg-[#0a1628]/90 text-slate-100'
          }`}
        >
          {objectiveText}
        </span>

        {activeBiomeEvent && (
          <span
            className={`hidden md:inline-flex shrink-0 items-center gap-1 px-2.5 py-0.5 rounded border font-bold tracking-[0.12em] whitespace-nowrap ${
              activeBiomeEvent.active
                ? 'border-amber-400/60 bg-amber-950/55 text-amber-300 animate-pulse'
                : 'border-amber-400/30 bg-[#0a1628]/80 text-amber-200/90'
            }`}
          >
            {BIOME_EVENT_LABELS[activeBiomeEvent.type]}{' '}
            {activeBiomeEvent.active
              ? `${Math.max(1, Math.ceil(activeBiomeEvent.countdown))}s`
              : `EN ${Math.max(1, Math.ceil(activeBiomeEvent.countdown))}s`}
          </span>
        )}
      </div>

      {/* Right - Input Link & Compact Mute Button */}
      <div className="flex items-center gap-2 lg:gap-3 text-[10px] font-mono tracking-wider shrink-0">
        <div className="flex items-center gap-1.5">
          <OrbitalLinkIcon
            size={14}
            className={gamepadState.connected ? 'text-cyan-400' : 'text-slate-400'}
          />
          <span className={gamepadState.connected ? 'text-cyan-300 font-semibold' : 'text-slate-400'}>
            {gamepadState.connected ? 'XBOX' : 'PC'}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          title={muted ? 'Activar audio' : 'Silenciar audio'}
          className={`pointer-events-auto p-1.5 rounded border transition-colors cursor-pointer ${
            muted
              ? 'bg-amber-950/50 hover:bg-amber-900/60 border-amber-400/45 text-amber-300'
              : 'bg-[#0a1628]/90 hover:bg-[#0f223d] border-cyan-400/30 text-cyan-300'
          }`}
        >
          {muted ? <AudioMutedIcon size={14} /> : <AudioWaveIcon size={14} />}
        </button>
      </div>
    </div>
  );
};
