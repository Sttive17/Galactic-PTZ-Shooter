import { useRef, useEffect, useMemo } from 'react';
import type { RefObject } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { EnemyArchetype } from '../../types/game';
import { usePreloadedModel } from '../../game/modelLoader';
import type { ModelKey } from '../../game/modelLoader';
import { disposeMixer } from '../../game/disposal';

const ModelCraft = ({
  modelKey,
  scale = 1.0,
  rotation = [0, 0, 0],
  position = [0, 0, 0],
}: {
  modelKey: ModelKey;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
}) => {
  const model = usePreloadedModel(modelKey);
  const isDrone = modelKey === 'DRONE_GUNNER' || modelKey === 'DRONE_SCOUT' || modelKey === 'CRAFT_SCOUT';
  const isHeavyUnit =
    modelKey === 'ROBOT_WALKER' ||
    modelKey === 'HEAVY_CYBORG' ||
    modelKey === 'CRAFT_TANK' ||
    modelKey === 'TURRET_HEAVY';
  const craftRef = useRef<THREE.Group>(null);
  const motionPhase = modelKey.length * 0.61;

  // Set up animation mixer for rigged units (drones, cyborgs, walkers)
  const mixer = useMemo(() => {
    if (!model) return null;
    const anims = model.userData?.animations as THREE.AnimationClip[] | undefined;
    if (!anims || anims.length === 0) return null;
    const m = new THREE.AnimationMixer(model);
    const clip =
      anims.find((a) => /idle/i.test(a.name)) ||
      anims.find((a) => /run|walk|fly/i.test(a.name)) ||
      anims[0];
    if (clip) {
      const action = m.clipAction(clip);
      action.play();
    }
    return m;
  }, [model]);

  useEffect(() => {
    return () => {
      disposeMixer(mixer, model);
    };
  }, [mixer, model]);

  // The GLB stays inside the moving target's transform. This local motion only
  // adds organic hover/float to the craft; the parent owns world coordinates.
  useFrame(({ clock }, delta) => {
    if (mixer) {
      mixer.update(Math.min(delta, 0.05));
    }
    if (!craftRef.current) return;
    const t = clock.elapsedTime + motionPhase;
    craftRef.current.position.y = position[1] + (isDrone ? Math.sin(t * 3.2) * 0.11 : Math.sin(t * 1.8) * 0.025);
    craftRef.current.rotation.z = rotation[2] + (isDrone ? Math.sin(t * 2.1) * 0.07 : 0);
    craftRef.current.rotation.x = rotation[0] + (isDrone ? Math.cos(t * 1.65) * 0.035 : 0);
    if (isHeavyUnit) {
      craftRef.current.rotation.y = rotation[1] + Math.sin(t * 1.1) * 0.035;
    }
  });

  if (!model) return null;

  return (
    <group ref={craftRef} scale={scale} rotation={rotation} position={position}>
      <primitive object={model} />
      {isDrone && (
        <>
          <mesh position={[0, 0.06, -0.62]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshBasicMaterial color="#fb7185" toneMapped={false} />
          </mesh>
          {[-0.28, 0.28].map((x) => (
            <mesh key={x} position={[x, -0.12, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.08, 0.36, 8]} />
              <meshBasicMaterial color="#22d3ee" transparent opacity={0.82} toneMapped={false} />
            </mesh>
          ))}
        </>
      )}
      {isHeavyUnit && (
        <>
          <mesh position={[0, 0.6, 0.12]}>
            <boxGeometry args={[0.07, 0.52, 0.05]} />
            <meshBasicMaterial color="#f59e0b" toneMapped={false} />
          </mesh>
          {[-0.32, 0.32].map((x) => (
            <mesh key={x} position={[x, 0.72, -0.08]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshBasicMaterial color="#ef4444" toneMapped={false} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
};

const BOSS_RIGS = {
  1: { color: '#22d3ee', accent: '#f59e0b', radius: 2.2, batteries: 2, modelKey: 'BOSS_RACER' as ModelKey, modelScale: 1.25 },
  2: { color: '#22d3ee', accent: '#f59e0b', radius: 2.4, batteries: 3, modelKey: 'BOSS_BEHEMOTH' as ModelKey, modelScale: 0.85 },
  3: { color: '#f59e0b', accent: '#22d3ee', radius: 2.5, batteries: 4, modelKey: 'TURRET_HEAVY' as ModelKey, modelScale: 1.35 },
  4: { color: '#22d3ee', accent: '#f59e0b', radius: 2.2, batteries: 2, modelKey: 'CRAFT_BOSS' as ModelKey, modelScale: 1.35 },
  5: { color: '#f59e0b', accent: '#fbbf24', radius: 2.65, batteries: 4, modelKey: 'BOSS_TITAN' as ModelKey, modelScale: 1.35 },
  6: { color: '#22d3ee', accent: '#f59e0b', radius: 2.7, batteries: 3, modelKey: 'BOSS_VORTEX' as ModelKey, modelScale: 1.4 },
  7: { color: '#f59e0b', accent: '#22d3ee', radius: 2.85, batteries: 4, modelKey: 'BOSS_MECHA_TITAN' as ModelKey, modelScale: 1.0 },
  8: { color: '#f59e0b', accent: '#ef4444', radius: 3.1, batteries: 4, modelKey: 'BOSS_OMEGA' as ModelKey, modelScale: 1.55 },
} as const;

/** Visible weak-core and weapon silhouette shared by every boss family. */
const BossThreatRig = ({
  tier,
  isTargeted,
  isShielded,
  isVulnerable,
  isChilled,
  bossPhase = 1,
  telegraphRingRef,
  telegraphBeamRef,
}: {
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  isTargeted: boolean;
  isShielded: boolean;
  isVulnerable?: boolean;
  isChilled?: boolean;
  bossPhase?: 1 | 2 | 3;
  telegraphRingRef?: RefObject<THREE.Mesh | null>;
  telegraphBeamRef?: RefObject<THREE.Mesh | null>;
}) => {
  const coreRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const config = BOSS_RIGS[tier];

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const pulseBase = isVulnerable ? 1.45 : isTargeted ? 1.0 : 1.0;
    const pulse = pulseBase + Math.sin(clock.elapsedTime * (isVulnerable ? 14 : isTargeted ? 10 : 4)) * (isVulnerable ? 0.18 : 0.09);
    const rotMult = bossPhase === 3 ? 2.2 : bossPhase === 2 ? 1.5 : 1.0;
    if (coreRef.current) {
      coreRef.current.scale.setScalar(pulse);
      coreRef.current.rotation.y += dt * 1.8 * rotMult;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x += dt * 1.25 * rotMult;
      innerRingRef.current.rotation.z -= dt * 0.8 * rotMult;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y -= dt * 0.95 * rotMult;
      outerRingRef.current.rotation.x += dt * 0.45 * rotMult;
    }
  });

  const coreColor = isVulnerable ? '#facc15' : isChilled ? '#67e8f9' : config.color;
  const ringColor = isVulnerable ? '#67e8f9' : bossPhase === 3 ? '#f43f5e' : bossPhase === 2 ? '#f59e0b' : config.accent;

  return (
    <group position={[0, 1.25, 0]}>
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.45, 1]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={coreColor}
          emissiveIntensity={isVulnerable ? 7.5 : isTargeted ? 5.5 : 3.2}
          metalness={0.7}
          roughness={0.18}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={innerRingRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.78, 0.048, 8, 24]} />
        <meshBasicMaterial color={ringColor} toneMapped={false} />
      </mesh>
      <mesh ref={outerRingRef} rotation={[0.65, 0, 0.3]}>
        <torusGeometry args={[1.1, 0.03, 8, 28]} />
        <meshBasicMaterial color={coreColor} transparent opacity={0.82} toneMapped={false} />
      </mesh>

      {/* Overheat Exposed Vulnerability Core Shell */}
      {isVulnerable && (
        <mesh>
          <icosahedronGeometry args={[1.45, 1]} />
          <meshBasicMaterial
            color="#facc15"
            wireframe
            transparent
            opacity={0.48}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Phase 2/3 Enraged Aura Ring */}
      {bossPhase >= 2 && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}>
          <ringGeometry args={[config.radius * 0.85, config.radius * 0.96, 32]} />
          <meshBasicMaterial
            color={bossPhase === 3 ? '#ef4444' : '#f59e0b'}
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Telegraphed Danger Nova Ring & Laser Charge Line */}
      <mesh ref={telegraphRingRef} visible={false} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.75, 1.0, 36]} />
        <meshBasicMaterial
          color="#ff2a55"
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={telegraphBeamRef} visible={false} position={[0, 0, 14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.22, 28, 8]} />
        <meshBasicMaterial
          color="#facc15"
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {Array.from({ length: config.batteries }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        const row = Math.floor(index / 2);
        return (
          <group key={index} position={[side * (1.35 + row * 0.26), 0.9 + row * 0.45, -0.15]} rotation={[0, side * 0.32, 0]}>
            <mesh>
              <boxGeometry args={[0.5, 0.36, 1.15]} />
              <meshStandardMaterial color="#111827" metalness={0.9} roughness={0.23} />
            </mesh>
            <mesh position={[0, 0, -0.59]}>
              <circleGeometry args={[0.13, 12]} />
              <meshBasicMaterial color={config.accent} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {isShielded && (
        <mesh scale={[1, 0.76, 1]}>
          <sphereGeometry args={[config.radius, 22, 16]} />
          <meshBasicMaterial
            color={config.color}
            wireframe
            transparent
            opacity={0.22}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
};

export interface BossHullProps {
  isTargeted: boolean;
  isShielded: boolean;
  isVulnerable?: boolean;
  isChilled?: boolean;
  bossPhase?: 1 | 2 | 3;
  coreRef: RefObject<THREE.Mesh | null>;
  ring1Ref: RefObject<THREE.Mesh | null>;
  ring2Ref: RefObject<THREE.Mesh | null>;
  ring3Ref?: RefObject<THREE.Mesh | null>;
  telegraphRingRef?: RefObject<THREE.Mesh | null>;
  telegraphBeamRef?: RefObject<THREE.Mesh | null>;
}

export const BossVisual = ({
  tier,
  isTargeted,
  isShielded,
  isVulnerable,
  isChilled,
  bossPhase = 1,
  coreRef,
  ring1Ref,
  ring2Ref,
  ring3Ref,
  telegraphRingRef,
  telegraphBeamRef,
}: BossHullProps & { tier: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 }) => {
  const cfg = BOSS_RIGS[tier] ?? BOSS_RIGS[1];
  return (
    <>
      <ModelCraft
        modelKey={cfg.modelKey}
        scale={cfg.modelScale}
        rotation={[0, Math.PI, 0]}
        position={[0, -0.45, 0]}
      />
      <mesh ref={coreRef} visible={false}>
        <sphereGeometry args={[0.5, 8, 8]} />
      </mesh>
      <mesh ref={ring1Ref} visible={false} />
      <mesh ref={ring2Ref} visible={false} />
      {ring3Ref && <mesh ref={ring3Ref} visible={false} />}

      {isShielded && (
        <mesh>
          <sphereGeometry args={[cfg.radius + 1.0, 20, 20]} />
          <meshBasicMaterial
            color={cfg.color}
            wireframe
            transparent
            opacity={0.35}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {isChilled && (
        <mesh>
          <sphereGeometry args={[cfg.radius + 0.65, 16, 16]} />
          <meshBasicMaterial
            color="#67e8f9"
            wireframe
            transparent
            opacity={0.34}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {isTargeted && (
        <mesh position={[0, 3.3, 0]}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshBasicMaterial color="#ef4444" wireframe toneMapped={false} />
        </mesh>
      )}

      <BossThreatRig
        tier={tier}
        isTargeted={isTargeted}
        isShielded={isShielded}
        isVulnerable={isVulnerable}
        isChilled={isChilled}
        bossPhase={bossPhase}
        telegraphRingRef={telegraphRingRef}
        telegraphBeamRef={telegraphBeamRef}
      />
    </>
  );
};

export interface DroneVisualProps {
  archetype: EnemyArchetype;
  isTargeted: boolean;
  isDamaged: boolean;
  isChilled?: boolean;
  coreRef: RefObject<THREE.Mesh | null>;
  shieldRef: RefObject<THREE.Mesh | null>;
  ring1Ref: RefObject<THREE.Group | null>;
  ring2Ref: RefObject<THREE.Group | null>;
  telegraphRef?: RefObject<THREE.Mesh | null>;
  tetherRef?: RefObject<THREE.Mesh | null>;
}

const ARCHETYPE_MODEL_MAP: Record<
  EnemyArchetype,
  { key: ModelKey; scale: number; yOffset: number; auraColor: string; auraRadius: number }
> = {
  SCOUT: { key: 'DRONE_SCOUT', scale: 1.15, yOffset: -0.05, auraColor: '#22d3ee', auraRadius: 0.9 },
  STRIKER: { key: 'DRONE_GUNNER', scale: 1.25, yOffset: -0.05, auraColor: '#f59e0b', auraRadius: 1.0 },
  FLANKER: { key: 'FIGHTER_INTERCEPTOR', scale: 0.42, yOffset: -0.06, auraColor: '#22d3ee', auraRadius: 1.05 },
  SNIPER: { key: 'CRAFT_SNIPER', scale: 1.25, yOffset: -0.06, auraColor: '#f59e0b', auraRadius: 1.0 },
  PHANTOM_SNIPER: { key: 'ROBOT_WALKER', scale: 1.45, yOffset: -0.06, auraColor: '#22d3ee', auraRadius: 1.1 },
  TACTICIAN: { key: 'DRONE_GUNNER', scale: 1.35, yOffset: -0.05, auraColor: '#f59e0b', auraRadius: 1.1 },
  SWARMER: { key: 'CRAFT_SCOUT', scale: 1.05, yOffset: -0.04, auraColor: '#22d3ee', auraRadius: 0.85 },
  ARTILLERY: { key: 'CRAFT_TANK', scale: 1.35, yOffset: -0.08, auraColor: '#f59e0b', auraRadius: 1.2 },
  JUGGERNAUT: { key: 'HEAVY_CYBORG', scale: 1.65, yOffset: -0.08, auraColor: '#ef4444', auraRadius: 1.25 },
  KAMIKAZE: { key: 'CRAFT_KAMIKAZE', scale: 1.15, yOffset: -0.05, auraColor: '#f59e0b', auraRadius: 0.95 },
  HEALER: { key: 'DRONE_SCOUT', scale: 1.2, yOffset: -0.05, auraColor: '#22d3ee', auraRadius: 0.95 },
};

export const DroneVisual = ({
  archetype,
  isTargeted,
  isDamaged,
  isChilled,
  coreRef,
  shieldRef,
  ring1Ref,
  ring2Ref,
  telegraphRef,
  tetherRef,
}: DroneVisualProps) => {
  const cfg = ARCHETYPE_MODEL_MAP[archetype] ?? ARCHETYPE_MODEL_MAP.SCOUT;
  const isSniperClass = archetype === 'SNIPER' || archetype === 'PHANTOM_SNIPER';

  return (
    <>
      <ModelCraft
        modelKey={cfg.key}
        scale={cfg.scale}
        rotation={[0, Math.PI, 0]}
        position={[0, cfg.yOffset, 0]}
      />
      <mesh ref={coreRef} visible={false}>
        <sphereGeometry args={[0.2, 8, 8]} />
      </mesh>
      <mesh ref={shieldRef} visible={isTargeted || isDamaged || archetype === 'TACTICIAN'}>
        <sphereGeometry args={[cfg.auraRadius, 16, 16]} />
        <meshBasicMaterial
          color={isTargeted ? '#ff3b5c' : cfg.auraColor}
          transparent
          opacity={archetype === 'TACTICIAN' ? 0.3 : 0.24}
          wireframe={archetype === 'TACTICIAN'}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Cryo Beam Chill Frost Aura */}
      {isChilled && (
        <mesh>
          <sphereGeometry args={[cfg.auraRadius + 0.14, 14, 14]} />
          <meshBasicMaterial
            color="#67e8f9"
            wireframe
            transparent
            opacity={0.45}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Tactician Squad Shield Halo */}
      {archetype === 'TACTICIAN' && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
          <ringGeometry args={[1.45, 1.65, 24]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Healer Emerald Support Halo + Healing Tether Beam */}
      {archetype === 'HEALER' && (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.55, 0]}>
            <torusGeometry args={[0.55, 0.04, 8, 20]} />
            <meshBasicMaterial color="#10b981" toneMapped={false} />
          </mesh>
          <mesh ref={tetherRef} visible={false}>
            <cylinderGeometry args={[0.045, 0.045, 1, 6]} />
            <meshBasicMaterial
              color="#34d399"
              transparent
              opacity={0.82}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </>
      )}

      {/* Sniper / Phantom Sniper Laser Sight Telegraph OR Artillery/Kamikaze Telegraph */}
      {isSniperClass && (
        <mesh ref={telegraphRef} visible={false} position={[0, 0, 14]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 28, 6]} />
          <meshBasicMaterial
            color="#fb7185"
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {archetype === 'ARTILLERY' && (
        <mesh ref={telegraphRef} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.2, 2.8, 28]} />
          <meshBasicMaterial
            color="#f97316"
            transparent
            opacity={0.78}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {archetype === 'KAMIKAZE' && (
        <mesh ref={telegraphRef} visible={false}>
          <sphereGeometry args={[1.35, 14, 14]} />
          <meshBasicMaterial
            color="#ff1e1e"
            transparent
            opacity={0.45}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      <group ref={ring1Ref} />
      <group ref={ring2Ref} />

      {isTargeted && (
        <mesh position={[0, 1.32, 0]}>
          <octahedronGeometry args={[0.17, 0]} />
          <meshBasicMaterial color={archetype === 'KAMIKAZE' ? '#ff1e1e' : '#ef4444'} wireframe toneMapped={false} />
        </mesh>
      )}
    </>
  );
};
