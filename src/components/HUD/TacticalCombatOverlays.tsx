import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../game/gameState';
import { SceneState } from '../../game/sceneState';
import type { CombatFeedEntry } from '../../game/sceneState';

const CARDINALS = [
  { deg: 0, label: 'N' },
  { deg: 45, label: 'NE' },
  { deg: 90, label: 'E' },
  { deg: 135, label: 'SE' },
  { deg: 180, label: 'S' },
  { deg: -135, label: 'SW' },
  { deg: -90, label: 'W' },
  { deg: -45, label: 'NW' },
];

function wrapAngleDeg(deg: number): number {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a < -180) a += 360;
  return a;
}

/**
 * Lightweight 60fps Tactical Compass + Auto-fading Combat Kill Feed.
 * Zero 3D draw calls; compass needle & threat pips update via direct DOM transforms.
 */
export const TacticalCombatOverlays = () => {
  const playerHealth = useGameStore((state) => state.playerHealth);
  const maxPlayerHealth = useGameStore((state) => state.maxPlayerHealth);
  const isLowHealth = maxPlayerHealth > 0 && playerHealth / maxPlayerHealth < 0.35;
  const headingRef = useRef<HTMLSpanElement>(null);
  const objPipRef = useRef<HTMLDivElement>(null);
  const threatPipRef = useRef<HTMLDivElement>(null);
  const [feedItems, setFeedItems] = useState<CombatFeedEntry[]>([]);
  const lastFeedSigRef = useRef('');

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const now = performance.now();
      const gs = useGameStore.getState();
      const yawDeg = gs.ptz.pan;

      // 1. Update heading readout
      if (headingRef.current) {
        const norm = ((Math.round(yawDeg) % 360) + 360) % 360;
        let card = 'N';
        let bestDist = 999;
        for (const c of CARDINALS) {
          const d = Math.abs(wrapAngleDeg(yawDeg - c.deg));
          if (d < bestDist) {
            bestDist = d;
            card = c.label;
          }
        }
        const txt = `${card} ${norm.toString().padStart(3, '0')}°`;
        if (headingRef.current.textContent !== txt) {
          headingRef.current.textContent = txt;
        }
      }

      // 2. Objective pip (Reactor at [0, -56] or Portal at [0, -10])
      if (objPipRef.current) {
        const objZ = gs.roundState === 'PORTAL_ACTIVE' ? -10 : -56;
        const dx = 0 - SceneState.playerPosition.x;
        const dz = objZ - SceneState.playerPosition.z;
        const bearingDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;
        const rel = wrapAngleDeg(bearingDeg - yawDeg);
        const clamped = Math.max(-75, Math.min(75, rel));
        objPipRef.current.style.left = `${50 + (clamped / 75) * 44}%`;
      }

      // 3. Nearest active Boss or Enemy threat pip
      if (threatPipRef.current) {
        let bestTarget = null;
        let bestDistSq = Infinity;
        for (const t of SceneState.targets) {
          if (!t.active || t.isCrate) continue;
          if (t.isBoss) {
            bestTarget = t;
            break;
          }
          const dx = t.position[0] - SceneState.playerPosition.x;
          const dz = t.position[2] - SceneState.playerPosition.z;
          const dSq = dx * dx + dz * dz;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestTarget = t;
          }
        }
        if (bestTarget) {
          const dx = bestTarget.position[0] - SceneState.playerPosition.x;
          const dz = bestTarget.position[2] - SceneState.playerPosition.z;
          const bearingDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;
          const rel = wrapAngleDeg(bearingDeg - yawDeg);
          const clamped = Math.max(-75, Math.min(75, rel));
          threatPipRef.current.style.opacity = '1';
          threatPipRef.current.style.left = `${50 + (clamped / 75) * 44}%`;
        } else {
          threatPipRef.current.style.opacity = '0';
        }
      }

      // 4. Sync auto-fading combat feed (only triggers React setState when active list changes)
      const activeFeed = SceneState.combatFeed.filter((f) => now - f.time < 3200);
      if (activeFeed.length !== SceneState.combatFeed.length) {
        SceneState.combatFeed = activeFeed;
      }
      const sig = activeFeed.map((f) => f.id).join(',');
      if (sig !== lastFeedSigRef.current) {
        lastFeedSigRef.current = sig;
        setFeedItems([...activeFeed]);
      }

      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <>
      {/* Diegetic Low-Health Pulsing Crimson Vignette */}
      {isLowHealth && (
        <div
          className="absolute inset-0 pointer-events-none z-10 animate-pulse"
          style={{
            background:
              'radial-gradient(circle, rgba(220,38,38,0) 56%, rgba(220,38,38,0.34) 100%)',
          }}
        />
      )}

      {/* Sleek Top Tactical Compass Strip */}
      <div className="hidden md:flex absolute top-11 left-1/2 -translate-x-1/2 z-15 pointer-events-none flex-col items-center">
        <div className="relative w-64 h-4 bg-[#0a1628]/70 border border-cyan-400/20 rounded-full backdrop-blur-sm overflow-hidden flex items-center justify-center">
          <div className="absolute inset-x-3 top-1/2 h-px bg-cyan-400/20" />
          {/* Objective Diamond Pip (Cyan) */}
          <div
            ref={objPipRef}
            style={{ left: '50%' }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-cyan-400 shadow-[0_0_6px_#22d3ee]"
          />
          {/* Threat Triangle Pip (Amber) */}
          <div
            ref={threatPipRef}
            style={{ left: '50%', opacity: 0 }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#f59e0b]"
          />
          <span
            ref={headingRef}
            className="relative z-10 px-2 bg-[#040b16]/90 text-[9px] font-orbitron font-bold tracking-[0.16em] text-slate-200 rounded"
          >
            N 000°
          </span>
        </div>
      </div>

      {/* Minimalist Tactical Combat Kill Feed (mid-left, auto-fades) */}
      {feedItems.length > 0 && (
        <div className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 z-15 pointer-events-none flex-col gap-1 max-w-[230px]">
          {feedItems.map((item) => (
            <div
              key={item.id}
              className={`px-2.5 py-1 rounded bg-[#0a1628]/82 border-l-2 backdrop-blur-sm text-[10px] font-mono tracking-wider truncate ${
                item.accent === 'amber'
                  ? 'border-amber-400 text-amber-200'
                  : 'border-cyan-400 text-cyan-200'
              }`}
            >
              {item.text}
            </div>
          ))}
        </div>
      )}
    </>
  );
};
