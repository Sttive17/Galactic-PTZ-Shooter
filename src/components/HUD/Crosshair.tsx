import { useEffect, useRef } from 'react';
import { useGameStore } from '../../game/gameState';
import { BALANCE } from '../../game/balance';
import { SceneState } from '../../game/sceneState';
import { motion, AnimatePresence } from 'framer-motion';

export const Crosshair = () => {
  const currentTarget = useGameStore((state) => state.currentTarget);
  const ptz = useGameStore((state) => state.ptz);
  const activePowers = useGameStore((state) => state.activePowers);
  const isTargeted = !!currentTarget;
  const autoLockStacks = activePowers.SMART_AUTOLOCK || 0;

  const hitmarkerRef = useRef<HTMLDivElement>(null);
  const dmgArcRef = useRef<HTMLDivElement>(null);
  const reloadRingRef = useRef<SVGSVGElement>(null);
  const reloadCircleRef = useRef<SVGCircleElement>(null);
  const tickLeftRef = useRef<HTMLDivElement>(null);
  const tickRightRef = useRef<HTMLDivElement>(null);
  const tickTopRef = useRef<HTMLDivElement>(null);
  const tickBottomRef = useRef<HTMLDivElement>(null);

  // Zero-GC 60fps loop: Hitmarker + Dynamic Recoil Spread Bloom + Directional Damage Arc
  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const now = performance.now();

      // 1. Tactile Hitmarker X
      const hm = hitmarkerRef.current;
      if (hm) {
        const ageMs = now - SceneState.lastHitTime;
        const duration = BALANCE.combat.hitmarkerDurationMs;
        if (SceneState.lastHitTime > 0 && ageMs >= 0 && ageMs < duration) {
          const progress = ageMs / duration;
          const opacity = Math.max(0, 1 - progress);
          const scale = SceneState.lastHitKill ? 1.25 - progress * 0.2 : 1.05 - progress * 0.12;
          hm.style.opacity = opacity.toFixed(2);
          hm.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          hm.style.color = SceneState.lastHitKill || SceneState.lastHitCrit ? '#f59e0b' : '#22d3ee';
        } else if (hm.style.opacity !== '0') {
          hm.style.opacity = '0';
        }
      }

      // 2. Dynamic Recoil Spread Bloom on the 4 crosshair ticks
      const spreadPx = Math.min(18, SceneState.weaponRecoil * 14);
      if (tickLeftRef.current) tickLeftRef.current.style.transform = `translate(${-spreadPx.toFixed(1)}px, -50%)`;
      if (tickRightRef.current) tickRightRef.current.style.transform = `translate(${spreadPx.toFixed(1)}px, -50%)`;
      if (tickTopRef.current) tickTopRef.current.style.transform = `translate(-50%, ${-spreadPx.toFixed(1)}px)`;
      if (tickBottomRef.current) tickBottomRef.current.style.transform = `translate(-50%, ${spreadPx.toFixed(1)}px)`;

      // 3. Directional Damage Indicator Arc pointing toward attacker bearing
      const arc = dmgArcRef.current;
      if (arc) {
        const dmgAge = now - SceneState.lastDamageTime;
        if (SceneState.lastDamageTime > 0 && dmgAge >= 0 && dmgAge < 650) {
          const alpha = Math.max(0, 1 - dmgAge / 650);
          const playerYawRad = (useGameStore.getState().ptz.pan * Math.PI) / 180;
          const relDeg = ((SceneState.lastDamageWorldAngle - playerYawRad) * 180) / Math.PI;
          arc.style.opacity = alpha.toFixed(2);
          arc.style.transform = `translate(-50%, -50%) rotate(${relDeg.toFixed(1)}deg)`;
        } else if (arc.style.opacity !== '0') {
          arc.style.opacity = '0';
        }
      }

      // 4. Circular Reload Progress Ring around Crosshair (zero-GC 60fps)
      const rRing = reloadRingRef.current;
      const rCirc = reloadCircleRef.current;
      if (rRing && rCirc) {
        if (SceneState.isReloading) {
          const prog = Math.max(0, Math.min(1, SceneState.reloadProgress));
          const circum = 138.23; // 2 * PI * 22
          rRing.style.opacity = '1';
          rCirc.style.strokeDashoffset = (circum * (1 - prog)).toFixed(1);
        } else if (rRing.style.opacity !== '0') {
          rRing.style.opacity = '0';
        }
      }

      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none font-mono">
      {/* Central Tactical Reticle */}
      <motion.div
        animate={{ scale: isTargeted ? 0.84 : 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className="relative"
      >
        {/* Smart-Lock Autonomous Target Acquisition HUD Badge */}
        {autoLockStacks > 0 && (
          <div className="absolute -top-14 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 rounded-full bg-[#0a1628]/90 border border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.45)] whitespace-nowrap">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
            </span>
            <span className="text-[10px] font-orbitron font-extrabold text-cyan-300 tracking-widest uppercase">
              SMART-LOCK AUTO-AIM {autoLockStacks >= 3 ? 'MK-III CORE' : autoLockStacks === 2 ? 'MK-II' : 'ONLINE'}
            </span>
            <span className="text-[8px] bg-cyan-400/20 text-cyan-200 px-1.5 py-0.2 rounded border border-cyan-400/40">
              AUTO-FIRE
            </span>
          </div>
        )}

        {/* Outer Tech Ring */}
        <div
          className={`w-36 h-36 max-lg:w-28 max-lg:h-28 border border-dashed rounded-full transition-colors duration-200 ${
            isTargeted
              ? 'border-amber-400/60 animate-[spin_5s_linear_infinite]'
              : 'border-cyan-400/25 animate-[spin_12s_linear_infinite]'
          }`}
        />

        {/* Directional Damage Indicator Arc (rotates toward attacker bearing) */}
        <div
          ref={dmgArcRef}
          data-testid="damage-direction-arc"
          style={{ opacity: 0 }}
          className="absolute top-1/2 left-1/2 w-44 h-44 max-lg:w-32 max-lg:h-32 rounded-full border-t-[4px] border-t-amber-400 border-x-transparent border-b-transparent pointer-events-none drop-shadow-[0_0_10px_rgba(245,158,11,0.85)]"
        />

        {/* Inner Tech Ring */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 max-lg:w-12 max-lg:h-12 border-t-2 border-b-2 ${
            isTargeted ? 'border-amber-400/85' : 'border-cyan-400/45'
          } rounded-full opacity-70 transition-colors duration-150`}
        />

        {/* Center Dot */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 ${
            isTargeted ? 'bg-amber-400' : 'bg-cyan-400'
          } rounded-full shadow-[0_0_8px_currentColor]`}
        />

        {/* Dynamic Precision Crosshair Lines (expand with weaponRecoil) */}
        <div
          ref={tickLeftRef}
          className={`absolute top-1/2 -left-16 max-lg:-left-12 w-12 max-lg:w-8 h-[1px] ${
            isTargeted ? 'bg-amber-400' : 'bg-cyan-400/75'
          }`}
        />
        <div
          ref={tickRightRef}
          className={`absolute top-1/2 -right-16 max-lg:-right-12 w-12 max-lg:w-8 h-[1px] ${
            isTargeted ? 'bg-amber-400' : 'bg-cyan-400/75'
          }`}
        />
        <div
          ref={tickTopRef}
          className={`absolute -top-16 max-lg:-top-12 left-1/2 w-[1px] h-12 max-lg:h-8 ${
            isTargeted ? 'bg-amber-400' : 'bg-cyan-400/75'
          }`}
        />
        <div
          ref={tickBottomRef}
          className={`absolute -bottom-16 max-lg:-bottom-12 left-1/2 w-[1px] h-12 max-lg:h-8 ${
            isTargeted ? 'bg-amber-400' : 'bg-cyan-400/75'
          }`}
        />

        {/* 60fps Circular Reload Progress Ring around center reticle */}
        <svg
          ref={reloadRingRef}
          viewBox="0 0 52 52"
          style={{ opacity: 0 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 -rotate-90 pointer-events-none transition-opacity duration-100"
        >
          <circle cx="26" cy="26" r="22" fill="none" stroke="rgba(10,22,40,0.65)" strokeWidth="2.5" />
          <circle
            ref={reloadCircleRef}
            cx="26"
            cy="26"
            r="22"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="138.23"
            strokeDashoffset="138.23"
          />
        </svg>

        {/* Tactile Hitmarker X (ref-driven, 60fps zero-re-render) */}
        <div
          ref={hitmarkerRef}
          data-testid="hitmarker"
          style={{ opacity: 0, color: '#22d3ee' }}
          className="absolute top-1/2 left-1/2 w-10 h-10 pointer-events-none"
        >
          <span className="absolute top-1 left-1 w-3 h-0.5 bg-current rotate-45 origin-left rounded-full" />
          <span className="absolute top-1 right-1 w-3 h-0.5 bg-current -rotate-45 origin-right rounded-full" />
          <span className="absolute bottom-1 left-1 w-3 h-0.5 bg-current -rotate-45 origin-left rounded-full" />
          <span className="absolute bottom-1 right-1 w-3 h-0.5 bg-current rotate-45 origin-right rounded-full" />
        </div>
      </motion.div>

      {/* Target Info Floating (Lock-on HUD) */}
      <AnimatePresence>
        {isTargeted && currentTarget && (
          <motion.div
            initial={{ opacity: 0, x: 16, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="absolute top-1/2 left-1/2 ml-20 max-lg:ml-14 -mt-14 w-44 max-lg:w-36 glass-panel tech-border bg-[#0a1628]/88 p-2.5 text-[10px] border border-amber-400/50 text-slate-100"
          >
            <div className="font-bold border-b border-amber-400/30 pb-1 mb-1.5 flex items-center justify-between text-amber-400 tracking-widest">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                LOCK_ON
              </div>
              <span>TGT_{currentTarget.id.slice(-2)}</span>
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">INTEGRIDAD:</span>
              <span className="font-orbitron font-bold text-slate-100">{Math.round(currentTarget.health * 100)}%</span>
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-400">DISTANCIA:</span>
              <span className="font-orbitron text-cyan-300">{currentTarget.distance.toFixed(1)}m</span>
            </div>
            <div className="flex justify-between text-amber-300 font-bold mt-1.5 pt-1 border-t border-cyan-400/20">
              <span>PUNTOS:</span> <span className="font-orbitron">+{currentTarget.points}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic PTZ Indicators */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5">
        <div className="flex gap-4 lg:gap-8 text-[10px] text-cyan-300/80 font-mono tracking-widest">
          <div>AZIMUTH: {ptz.pan.toFixed(1)}°</div>
          <div>ELEV: {ptz.tilt.toFixed(1)}°</div>
          <div>MAG: {ptz.zoom.toFixed(1)}X</div>
        </div>
        <div className="hidden lg:block whitespace-nowrap text-[9px] text-slate-400/75 tracking-[0.18em] bg-[#0a1628]/70 px-3 py-0.5 border border-cyan-400/20 rounded">
          {autoLockStacks > 0
            ? 'WASD MOVER • ESPACIO SALTAR • Z/X ZOOM • [E] INTERACTUAR • AUTO-AIM ACTIVO • ESC PAUSA'
            : 'WASD MOVER • ESPACIO SALTAR • Z/X ZOOM • [E] INTERACTUAR • [V] ÓPTICA • ESC PAUSA'}
        </div>
      </div>
    </div>
  );
};
