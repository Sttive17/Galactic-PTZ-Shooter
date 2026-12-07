import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment as DreiEnvironment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { audioSystem } from '../../game/AudioSystem';
import { useGameStore } from '../../game/gameState';
import { Environment } from './Environment';
import { PTZCamera } from './PTZCamera';
import { Targets } from './Targets';
import { AllyDrones } from './AllyDrones';
import { Projectiles } from './Projectiles';
import { InputManager } from './InputManager';
import { RaycasterSystem } from './RaycasterSystem';
import { GameManager } from './GameManager';
import { BiomePortal } from './BiomePortal';
import { CombatDrops } from './CombatDrops';

function ExposureController({
  brightness,
  rendererRef,
}: {
  brightness: number;
  rendererRef: { current: THREE.WebGLRenderer | null };
}) {
  useEffect(() => {
    const gl = rendererRef.current;
    if (gl) {
      gl.toneMappingExposure = 1.22 * brightness;
    }
  }, [brightness, rendererRef]);
  return null;
}

const AUTO_DPR_STEPS = [1.0, 0.85, 0.75] as const;

function AutoQualityScaler({
  enabled,
  baseDpr,
  onStepDown,
}: {
  enabled: boolean;
  baseDpr: number;
  onStepDown: (nextDpr: number, nextDustScale: number) => void;
}) {
  const { setDpr } = useThree();
  const sampleFramesRef = useRef(0);
  const sampleElapsedRef = useRef(0);
  const lowFpsStreakRef = useRef(0);
  const stepIndexRef = useRef(0);

  useEffect(() => {
    stepIndexRef.current = 0;
    sampleFramesRef.current = 0;
    sampleElapsedRef.current = 0;
    lowFpsStreakRef.current = 0;
    setDpr(baseDpr);
  }, [enabled, baseDpr, setDpr]);

  useFrame((_state, delta) => {
    if (!enabled) return;
    sampleFramesRef.current += 1;
    sampleElapsedRef.current += Math.min(delta, 0.25);

    // Evaluate rolling 2-second FPS window
    if (sampleElapsedRef.current >= 2.0) {
      const avgFps = sampleFramesRef.current / sampleElapsedRef.current;
      const windowSec = sampleElapsedRef.current;
      sampleFramesRef.current = 0;
      sampleElapsedRef.current = 0;

      if (avgFps < 28) {
        lowFpsStreakRef.current += windowSec;
        if (lowFpsStreakRef.current >= 3.0) {
          lowFpsStreakRef.current = 0;
          const nextIdx = Math.min(AUTO_DPR_STEPS.length - 1, stepIndexRef.current + 1);
          if (nextIdx !== stepIndexRef.current) {
            stepIndexRef.current = nextIdx;
            const nextDpr = Math.max(0.75, Math.min(baseDpr, AUTO_DPR_STEPS[nextIdx]));
            const nextDustScale = nextIdx === 1 ? 0.65 : 0.4;
            setDpr(nextDpr);
            onStepDown(nextDpr, nextDustScale);
          }
        }
      } else {
        lowFpsStreakRef.current = 0;
      }
    }
  });

  return null;
}

export const GameEngine = () => {
  const graphics = useGameStore((state) => state.settings.graphics);
  const mode = useGameStore((state) => state.mode);
  const isPaused = useGameStore((state) => state.isPaused);
  const isArmoryOpen = useGameStore((state) => state.isArmoryOpen);
  const isSettingsOpen = useGameStore((state) => state.isSettingsOpen);
  const opticalMode = useGameStore((state) => state.opticalMode);
  const brightness = graphics.brightness ?? 1.0;
  const baseDpr = graphics.dpr || 1.0;

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const isActiveCombat = mode === 'CHALLENGE' || mode === 'TRAINING';
  const autoQualityActive = Boolean(graphics.autoQuality) && isActiveCombat && !isPaused && !isArmoryOpen;
  const scaleKey = `${mode}:${baseDpr}:${autoQualityActive}`;
  const [scaledDust, setScaledDust] = useState<{ key: string; value: number }>({ key: scaleKey, value: 1 });
  const runtimeDustScale = autoQualityActive && scaledDust.key === scaleKey ? scaledDust.value : 1;

  useEffect(() => {
    return () => {
      audioSystem.stopCombatLoopSfx();
    };
  }, []);

  const normalBrightnessFilter =
    opticalMode === 'NORMAL' && Math.abs(brightness - 1) > 0.01
      ? `brightness(${(0.55 + brightness * 0.45).toFixed(3)})`
      : undefined;

  return (
    <div
      style={normalBrightnessFilter ? { filter: normalBrightnessFilter } : undefined}
      className={`absolute inset-0 bg-slate-950 ${
        opticalMode === 'THERMAL'
          ? 'transition-[filter] duration-300 brightness-125 contrast-150 saturate-200 hue-rotate-180 invert-[0.85]'
          : opticalMode === 'NIGHT_VISION'
            ? 'transition-[filter] duration-300 brightness-125 contrast-150 sepia hue-rotate-[75deg] saturate-[300%]'
            : ''
      }`}
    >
      <Canvas
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        frameloop={isArmoryOpen || isSettingsOpen ? 'never' : 'always'}
        dpr={baseDpr}
        shadows={graphics.shadows}
        camera={{ position: [0, 0, 0], fov: 60 }}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.22 * brightness,
        }}
        onCreated={({ gl }) => {
          rendererRef.current = gl;
          gl.toneMappingExposure = 1.22 * brightness;
        }}
      >
        <ExposureController brightness={brightness} rendererRef={rendererRef} />
        <AutoQualityScaler
          enabled={autoQualityActive}
          baseDpr={baseDpr}
          onStepDown={(_nextDpr, nextDust) => setScaledDust({ key: scaleKey, value: nextDust })}
        />
        <ambientLight intensity={0.55 * brightness} color="#94a3b8" />

        {/* Dynamic IBL Reflections - Wrapped in Suspense to prevent blocking Canvas mount */}
        {graphics.environmentReflections && (
          <Suspense fallback={null}>
            <DreiEnvironment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={2.6}
                color="#ecfeff"
                position={[0, 14, -4]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[24, 6, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.6}
                color="#fde68a"
                position={[20, 14, -20]}
                rotation={[0.3, -Math.PI * 0.72, 0]}
                scale={[16, 8, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.4}
                color="#38bdf8"
                position={[-12, 4, -8]}
                rotation={[0, Math.PI / 3, 0]}
                scale={[12, 6, 1]}
              />
            </DreiEnvironment>
          </Suspense>
        )}

        <InputManager />
        <PTZCamera />
        <GameManager />
        <Environment dustScale={runtimeDustScale} />
        <BiomePortal />
        <Targets />
        <AllyDrones />
        <Projectiles />
        <CombatDrops />
        <RaycasterSystem />
      </Canvas>
    </div>
  );
};
