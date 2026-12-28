import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment as DreiEnvironment } from '@react-three/drei';
import * as THREE from 'three';
import { audioSystem } from '../../game/AudioSystem';
import { useGameStore } from '../../game/gameState';
import { getModelUrl, preloadModels } from '../../game/modelLoader';
import { Environment } from './Environment';
import { MenuShowcase } from './MenuShowcase';
import { PostProcessingPipeline } from './PostProcessingPipeline';
import { PTZCamera } from './PTZCamera';
import { Targets } from './Targets';
import { AllyDrones } from './AllyDrones';
import { Projectiles } from './Projectiles';
import { InputManager } from './InputManager';
import { RaycasterSystem } from './RaycasterSystem';
import { GameManager } from './GameManager';
import { BiomePortal } from './BiomePortal';
import { CombatDrops } from './CombatDrops';

declare global {
  interface Window {
    __PERF_STATS__?: {
      drawCalls: number;
      triangles: number;
      geometries: number;
      textures: number;
      fps: number;
      dpr: number;
      far: number;
      mode: string;
      frameloop: string;
    };
  }
}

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
      gl.toneMappingExposure = 1.12 * brightness;
    }
  }, [brightness, rendererRef]);
  return null;
}

const AUTO_DPR_STEPS = [1.0, 0.85, 0.75] as const;
const AUTO_FAR_STEPS = [580, 380, 260] as const;

function applyCameraFar(cam: THREE.Camera, far: number) {
  if (cam instanceof THREE.PerspectiveCamera && cam.far !== far) {
    cam.far = far;
    cam.updateProjectionMatrix();
  }
}

function AutoQualityAndTelemetry({
  enabled,
  baseDpr,
  mode,
  frameloop,
  onStepChange,
}: {
  enabled: boolean;
  baseDpr: number;
  mode: string;
  frameloop: string;
  onStepChange: (nextDpr: number, nextDustScale: number) => void;
}) {
  const { gl, setDpr } = useThree();
  const sampleFramesRef = useRef(0);
  const sampleElapsedRef = useRef(0);
  const lowFpsStreakRef = useRef(0);
  const highFpsStreakRef = useRef(0);
  const stepIndexRef = useRef(0);
  const currentDprRef = useRef(baseDpr);

  useEffect(() => {
    stepIndexRef.current = 0;
    sampleFramesRef.current = 0;
    sampleElapsedRef.current = 0;
    lowFpsStreakRef.current = 0;
    highFpsStreakRef.current = 0;
    currentDprRef.current = baseDpr;
    setDpr(baseDpr);
  }, [enabled, baseDpr, setDpr]);

  useFrame((state, delta) => {
    sampleFramesRef.current += 1;
    sampleElapsedRef.current += Math.min(delta, 0.25);

    // Evaluate rolling 1.5-second window for telemetry + adaptive quality
    if (sampleElapsedRef.current >= 1.5) {
      const avgFps = sampleFramesRef.current / sampleElapsedRef.current;
      const windowSec = sampleElapsedRef.current;
      sampleFramesRef.current = 0;
      sampleElapsedRef.current = 0;

      const cam = state.camera;
      applyCameraFar(cam, AUTO_FAR_STEPS[stepIndexRef.current]);

      // Publish lightweight read-only WebGL performance snapshot for QA & profiling
      if (typeof window !== 'undefined') {
        window.__PERF_STATS__ = {
          drawCalls: gl.info.render.calls,
          triangles: gl.info.render.triangles,
          geometries: gl.info.memory.geometries,
          textures: gl.info.memory.textures,
          fps: Math.round(avgFps * 10) / 10,
          dpr: currentDprRef.current,
          far: cam instanceof THREE.PerspectiveCamera ? cam.far : 580,
          mode,
          frameloop,
        };
      }

      if (!enabled) return;

      if (avgFps < 28) {
        highFpsStreakRef.current = 0;
        lowFpsStreakRef.current += windowSec;
        if (lowFpsStreakRef.current >= 2.5) {
          lowFpsStreakRef.current = 0;
          const nextIdx = Math.min(AUTO_DPR_STEPS.length - 1, stepIndexRef.current + 1);
          if (nextIdx !== stepIndexRef.current) {
            stepIndexRef.current = nextIdx;
            const nextDpr = Math.max(0.75, Math.min(baseDpr, AUTO_DPR_STEPS[nextIdx]));
            const nextDustScale = nextIdx === 1 ? 0.6 : 0.35;
            currentDprRef.current = nextDpr;
            setDpr(nextDpr);
            applyCameraFar(cam, AUTO_FAR_STEPS[nextIdx]);
            onStepChange(nextDpr, nextDustScale);
          }
        }
      } else if (avgFps >= 52 && stepIndexRef.current > 0) {
        lowFpsStreakRef.current = 0;
        highFpsStreakRef.current += windowSec;
        if (highFpsStreakRef.current >= 4.5) {
          highFpsStreakRef.current = 0;
          const nextIdx = Math.max(0, stepIndexRef.current - 1);
          stepIndexRef.current = nextIdx;
          const nextDpr = Math.max(0.75, Math.min(baseDpr, AUTO_DPR_STEPS[nextIdx]));
          const nextDustScale = nextIdx === 0 ? 1.0 : 0.6;
          currentDprRef.current = nextDpr;
          setDpr(nextDpr);
          applyCameraFar(cam, AUTO_FAR_STEPS[nextIdx]);
          onStepChange(nextDpr, nextDustScale);
        }
      } else {
        lowFpsStreakRef.current = 0;
        highFpsStreakRef.current = 0;
      }
    }
  });

  return null;
}

function ShaderPrecompiler({ activeKey }: { activeKey: string }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore if context is lost during teardown
      }
    }, 60);
    return () => window.clearTimeout(id);
  }, [gl, scene, camera, activeKey]);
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
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const onVisChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  const isActiveCombat = mode === 'CHALLENGE' || mode === 'TRAINING';
  const isStaticOverlayScreen =
    mode === 'GAMEOVER' || mode === 'LEVEL_MAP' || mode === 'VICTORY';

  // Halt WebGL frameloop completely whenever paused, in modals, on static overlays, or tab hidden
  const frameloop: 'always' | 'never' =
    isTabHidden || isPaused || isArmoryOpen || isSettingsOpen || isStaticOverlayScreen
      ? 'never'
      : 'always';

  const autoQualityActive =
    graphics.autoQuality !== false && isActiveCombat && frameloop === 'always';
  const scaleKey = `${mode}:${baseDpr}:${autoQualityActive}`;
  const [scaledDust, setScaledDust] = useState<{ key: string; value: number }>({
    key: scaleKey,
    value: 1,
  });
  const runtimeDustScale = autoQualityActive && scaledDust.key === scaleKey ? scaledDust.value : 1;

  useEffect(() => {
    // Preload core combat crafts in the background once the menu is idle so Level 1 spawns smoothly
    const timer = window.setTimeout(() => {
      preloadModels(['DRONE_SCOUT', 'DRONE_GUNNER', 'WEAPON_RIFLE_PLASMA', 'SCIFI_CRATE']);
    }, 900);
    return () => {
      window.clearTimeout(timer);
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
      className={`absolute inset-0 bg-[#040b16] ${
        opticalMode === 'THERMAL'
          ? 'transition-[filter] duration-300 brightness-125 contrast-150 saturate-200 hue-rotate-180 invert-[0.85]'
          : opticalMode === 'NIGHT_VISION'
            ? 'transition-[filter] duration-300 brightness-125 contrast-150 sepia hue-rotate-[75deg] saturate-[300%]'
            : ''
      }`}
    >
      <Canvas
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        frameloop={frameloop}
        dpr={baseDpr}
        shadows={isActiveCombat && graphics.shadows}
        camera={{ position: [0, 0, 0], fov: 60 }}
        gl={{
          antialias: Boolean(graphics.antialias),
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12 * brightness,
        }}
        onCreated={({ gl }) => {
          rendererRef.current = gl;
          gl.toneMappingExposure = 1.12 * brightness;
        }}
      >
        <ExposureController brightness={brightness} rendererRef={rendererRef} />
        <ShaderPrecompiler activeKey={`${mode}:${isActiveCombat}`} />
        <AutoQualityAndTelemetry
          enabled={autoQualityActive}
          baseDpr={baseDpr}
          mode={mode}
          frameloop={frameloop}
          onStepChange={(_nextDpr, nextDust) => setScaledDust({ key: scaleKey, value: nextDust })}
        />
        <ambientLight intensity={0.55 * brightness} color="#94a3b8" />

        {/* Only load heavy HDRI IBL during active 3D combat when enabled */}
        {isActiveCombat && graphics.environmentReflections && (
          <Suspense fallback={null}>
            <DreiEnvironment
              files={getModelUrl('hdri/dikhololo_night_1k.hdr')}
              environmentIntensity={0.75}
            />
          </Suspense>
        )}

        <PTZCamera />

        {/* Mode-aware scene mounting: Menu never allocates combat systems or arena textures */}
        {mode === 'MENU' ? (
          <MenuShowcase />
        ) : isActiveCombat ? (
          <>
            <InputManager />
            <GameManager />
            <Environment dustScale={runtimeDustScale} />
            <BiomePortal />
            <Targets />
            <AllyDrones />
            <Projectiles />
            <CombatDrops />
            <RaycasterSystem />
          </>
        ) : null}

        {/* Native Three.js EffectComposer: Emissive Bloom + Filmic Color Grading */}
        <PostProcessingPipeline
          enabled={Boolean(graphics.complexShaders) && frameloop === 'always'}
          brightness={brightness}
        />
      </Canvas>
    </div>
  );
};
