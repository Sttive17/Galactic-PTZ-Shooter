import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CombatDropKind } from '../../types/game';
import { SceneState } from '../../game/sceneState';
import { useGameStore } from '../../game/gameState';
import { applyCombatDrop } from '../../game/combatDrops';
import { playSound } from '../../game/AudioSystem';
import { triggerHaptic } from '../../game/haptics';
import { preloadModels, usePreloadedModel } from '../../game/modelLoader';
import type { ModelKey } from '../../game/modelLoader';

const _distVec = new THREE.Vector3();
const _playerCenter = new THREE.Vector3();

interface RenderedDrop {
  id: string;
  kind: CombatDropKind;
}

const PICKUP_MODEL_MAP: Record<CombatDropKind, { key: ModelKey; color: string; scale: number }> = {
  SHIELD: { key: 'PICKUP_SHIELD', color: '#38bdf8', scale: 0.75 },
  AMMO: { key: 'PICKUP_CORE', color: '#fbbf24', scale: 0.72 },
  NANITE: { key: 'PICKUP_LOOTBOX', color: '#c084fc', scale: 0.65 },
};

const PickupModel = ({ kind }: { kind: CombatDropKind }) => {
  const cfg = PICKUP_MODEL_MAP[kind];
  const model = usePreloadedModel(cfg.key);

  if (model) {
    return <primitive object={model} scale={cfg.scale} />;
  }

  return (
    <mesh>
      {kind === 'SHIELD' ? (
        <octahedronGeometry args={[0.28, 0]} />
      ) : kind === 'AMMO' ? (
        <cylinderGeometry args={[0.13, 0.13, 0.4, 8]} />
      ) : (
        <dodecahedronGeometry args={[0.25, 0]} />
      )}
      <meshStandardMaterial
        color={cfg.color}
        emissive={cfg.color}
        emissiveIntensity={1.8}
        roughness={0.2}
        metalness={0.8}
      />
    </mesh>
  );
};

export const CombatDrops = () => {
  const [renderedDrops, setRenderedDrops] = useState<RenderedDrop[]>([]);
  const dropGroupRefs = useRef<Record<string, THREE.Group | null>>({});
  const renderedSignatureRef = useRef('');

  useEffect(() => {
    preloadModels(['PICKUP_SHIELD', 'PICKUP_CORE', 'PICKUP_LOOTBOX']);
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const drops = SceneState.drops;

    const store = useGameStore.getState();
    const magnetLevel = store.armory.magnetLevel;
    const magnetBonus = magnetLevel === 1 ? 3 : magnetLevel === 2 ? 6 : magnetLevel >= 3 ? 10 : 0;
    const magnetRadius = 8.5 + magnetBonus;

    _playerCenter.copy(SceneState.playerPosition);
    _playerCenter.y -= 0.6;

    for (let i = drops.length - 1; i >= 0; i--) {
      const drop = drops[i];
      if (!drop || !drop.active) {
        drops.splice(i, 1);
        continue;
      }

      drop.age += dt;
      if (drop.age >= drop.maxAge) {
        drop.active = false;
        drops.splice(i, 1);
        continue;
      }

      // Physics: fall to floor level y ~ 0.65 and hover
      if (drop.position.y > 0.65) {
        drop.velocity.y -= 14 * dt;
        drop.position.addScaledVector(drop.velocity, dt);
        if (drop.position.y < 0.65) {
          drop.position.y = 0.65;
          drop.velocity.set(0, 0, 0);
        }
      } else {
        drop.position.y = 0.65 + Math.sin(t * 3.5 + i) * 0.12;
      }

      // Player magnet & collection respecting armory.magnetLevel
      _distVec.subVectors(_playerCenter, drop.position);
      const dist = _distVec.length();

      if (dist < magnetRadius) {
        const pullSpeed = Math.min(24, 14 / Math.max(0.35, dist));
        drop.position.lerp(_playerCenter, dt * pullSpeed);
      }

      if (dist < 1.55) {
        drop.active = false;
        drops.splice(i, 1);
        triggerHaptic('hit');
        if (drop.kind !== 'SHIELD') {
          playSound('zoom');
        }
        applyCombatDrop(drop, store);
        continue;
      }

      const grp = dropGroupRefs.current[drop.id];
      if (grp) {
        grp.position.copy(drop.position);
        grp.rotation.y = drop.age * 2.4;
      }
    }

    // Sync React list ONLY when active drop IDs change
    let nextSig = '';
    for (let i = 0; i < drops.length; i++) {
      if (drops[i]?.active) {
        nextSig += `${drops[i].id}|`;
      }
    }
    if (nextSig !== renderedSignatureRef.current) {
      renderedSignatureRef.current = nextSig;
      setRenderedDrops(
        drops.filter((d) => d.active).map((d) => ({ id: d.id, kind: d.kind }))
      );
    }
  });

  return (
    <group>
      {renderedDrops.map((drop) => {
        const color = PICKUP_MODEL_MAP[drop.kind].color;
        return (
          <group
            key={drop.id}
            ref={(el) => {
              dropGroupRefs.current[drop.id] = el;
            }}
          >
            {/* Outer glowing aura */}
            <mesh>
              <sphereGeometry args={[0.42, 12, 12]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={0.28}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Ground ring beacon */}
            <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.35, 0.48, 20]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={0.65}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
            <PickupModel kind={drop.kind} />
          </group>
        );
      })}
    </group>
  );
};
