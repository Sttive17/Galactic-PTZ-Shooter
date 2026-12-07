import { useGameStore, isBossRound, isTrainingBossWave, getRoundTotalTargets } from '../../game/gameState';
import { TACTICAL_CHALLENGES } from '../../game/challenges';
import type { BiomeEventType } from '../../types/game';
import { useGamepad } from '../../hooks/useGamepad';
import { initAudio } from '../../game/AudioSystem';
import {
  IconBadge,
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
  const activeBiomeEvent = useGameStore((state) => state.activeBiomeEvent);
  const completedChallenges = useGameStore((state) => state.completedChallenges);
  const muted = useGameStore((state) => state.preferences.muted);
  const setMuted = useGameStore((state) => state.setMuted);
  const { gamepadState } = useGamepad();

  const isWaveMode = mode === 'TRAINING';
  const isBoss = isWaveMode
    ? isTrainingBossWave(currentRound)
    : mode === 'CHALLENGE' && isBossRound(currentRound);
  const totalTargets = getRoundTotalTargets(mode, currentRound);
  const objectiveText =
    roundState === 'PORTAL_ACTIVE'
      ? 'CRUZAR PORTAL [E]'
      : isBoss
        ? `NEUTRALIZAR JEFE (${targetsDestroyed}/${totalTargets})`
        : `ELIMINAR HOSTILES (${targetsDestroyed}/${totalTargets})`;

  const toggleMute = () => {
    initAudio();
    setMuted(!muted);
  };

  const waveBadge =
    currentRound >= 12
      ? { cls: 'border-fuchsia-400/35 text-fuchsia-300 bg-fuchsia-950/35', label: `OLEADA ${currentRound}` }
      : currentRound >= 8
        ? { cls: 'border-red-400/35 text-red-300 bg-red-950/35', label: `OLEADA ${currentRound}` }
        : currentRound >= 5
          ? { cls: 'border-amber-400/35 text-amber-300 bg-amber-950/35', label: `OLEADA ${currentRound}` }
          : { cls: 'border-emerald-400/35 text-emerald-300 bg-emerald-950/35', label: `OLEADA ${currentRound}` };

  return (
    <div className="absolute top-0 left-0 right-0 h-10 bg-slate-950/45 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-2 px-2 lg:px-5 z-20 pointer-events-none overflow-hidden">
      {/* Left - Brand */}
      <div className="flex items-center gap-2 shrink-0">
        <IconBadge accent="cyan" size="sm" shape="hex">
          <CampaignIcon size={13} />
        </IconBadge>
        <span className="text-[11px] font-orbitron font-bold tracking-[0.22em] text-slate-100">
          PTZ
        </span>
      </div>

      {/* Center - Mode, Sector & Status */}
      <div className="min-w-0 flex-1 overflow-hidden flex items-center justify-center gap-2 text-[10px] font-mono">
        <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-cyan-200 tracking-[0.18em] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          {mode === 'CHALLENGE' ? 'CAMPAÑA' : 'OLEADAS'}
        </span>

        <span className="hidden md:inline-block text-slate-400 tracking-[0.14em] truncate max-w-[160px]">
          {sectorName}
        </span>

        {isBoss ? (
          <span className="hidden sm:inline-block shrink-0 px-2.5 py-0.5 rounded-full border border-rose-400/45 bg-rose-950/45 text-rose-300 font-bold tracking-[0.16em] whitespace-nowrap">
            JEFE · {isWaveMode ? `O${currentRound}` : `N${currentRound}`}
          </span>
        ) : isWaveMode ? (
          <span className={`hidden sm:inline-block shrink-0 px-2.5 py-0.5 rounded-full border font-bold tracking-[0.16em] whitespace-nowrap ${waveBadge.cls}`}>
            {waveBadge.label}
          </span>
        ) : (
          <span className="hidden sm:inline-block shrink-0 px-2.5 py-0.5 rounded-full border border-white/10 bg-white/5 text-slate-200 font-semibold tracking-[0.16em] whitespace-nowrap">
            NVL {currentRound}
          </span>
        )}

        <span className="hidden lg:inline-block truncate max-w-[220px] px-2.5 py-0.5 rounded-full border border-cyan-500/25 bg-cyan-950/35 text-cyan-200 font-semibold tracking-[0.12em]">
          {objectiveText}
        </span>

        {activeBiomeEvent && (
          <span
            className={`hidden md:inline-flex shrink-0 items-center gap-1 px-2.5 py-0.5 rounded-full border font-bold tracking-[0.12em] whitespace-nowrap ${
              activeBiomeEvent.active
                ? 'border-amber-400/60 bg-amber-950/55 text-amber-300 animate-pulse'
                : 'border-amber-500/35 bg-slate-900/60 text-amber-200/90'
            }`}
          >
            {BIOME_EVENT_LABELS[activeBiomeEvent.type]}{' '}
            {activeBiomeEvent.active
              ? `${Math.max(1, Math.ceil(activeBiomeEvent.countdown))}s`
              : `EN ${Math.max(1, Math.ceil(activeBiomeEvent.countdown))}s`}
          </span>
        )}

        <span className="hidden xl:inline-flex shrink-0 items-center px-2 py-0.5 rounded-full border border-emerald-500/25 bg-emerald-950/30 text-emerald-300 font-semibold tracking-[0.12em] whitespace-nowrap">
          RETOS {completedChallenges.length}/{TACTICAL_CHALLENGES.length}
        </span>
      </div>

      {/* Right - Input Link & Compact Mute Button */}
      <div className="flex items-center gap-1.5 lg:gap-3 text-[10px] font-mono tracking-wider shrink-0">
        <div className="flex items-center gap-1.5">
          <OrbitalLinkIcon
            size={14}
            className={
              gamepadState.connected
                ? 'text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.7)]'
                : 'text-slate-400'
            }
          />
          <span className={gamepadState.connected ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
            {gamepadState.connected ? 'XBOX' : 'PC'}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          title={muted ? 'Activar audio' : 'Silenciar audio'}
          className={`pointer-events-auto p-1.5 rounded-lg border transition-all cursor-pointer ${
            muted
              ? 'bg-rose-950/50 hover:bg-rose-900/60 border-rose-400/40 text-rose-300 shadow-[0_0_10px_rgba(251,113,133,0.2)]'
              : 'bg-cyan-950/40 hover:bg-cyan-900/50 border-cyan-400/35 text-cyan-200 hover:text-cyan-100 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
          }`}
        >
          {muted ? <AudioMutedIcon size={14} /> : <AudioWaveIcon size={14} />}
        </button>
      </div>
    </div>
  );
};
