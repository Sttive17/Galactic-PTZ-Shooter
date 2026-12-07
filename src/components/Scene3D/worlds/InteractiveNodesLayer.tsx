import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARENA_CENTER_Z } from '../../../game/config';
import { useGameStore } from '../../../game/gameState';
import { SceneState } from '../../../game/sceneState';
import type { ActiveBiomeEvent, BiomeEventType, InteractiveNode, SecretZone } from '../../../types/game';
import { ModelProp } from './shared';

const EVENT_COLORS: Record<BiomeEventType, string> = {
  STEAM_VENT_OVERLOAD: '#38bdf8',
  ION_STORM: '#60a5fa',
  SOLAR_FLARE: '#fb923c',
  GRAVITY_PULSE: '#a855f7',
  CRYO_SURGE: '#67e8f9',
};

const EVENT_PILLAR_OFFSETS: [number, number][] = [
  [-36, -32],
  [36, -32],
  [-36, 16],
  [36, 16],
  [0, -48],
  [0, 26],
];

const BiomeEventVfx = ({
  event,
  fallbackType,
}: {
  event: ActiveBiomeEvent | null;
  fallbackType?: BiomeEventType;
}) => {
  const pillarRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);

  const activeType = event?.type ?? fallbackType ?? 'CRYO_SURGE';
  const color = EVENT_COLORS[activeType];
  const isActive = Boolean(event?.active);
  const isWarning = Boolean(event && !event.active && event.countdown <= 3);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (pulseRingRef.current) {
      const visible = isActive || isWarning;
      pulseRingRef.current.visible = visible;
      if (visible) {
        const cycle = (t * (isActive ? 0.9 : 1.6)) % 1;
        const scale = isActive ? 4 + cycle * 64 : 6 + Math.sin(t * 8) * 2.5;
        pulseRingRef.current.scale.set(scale, scale, 1);
        const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = isActive ? (1 - cycle) * 0.45 : 0.25 + Math.sin(t * 10) * 0.12;
      }
    }

    for (let i = 0; i < pillarRefs.current.length; i++) {
      const m = pillarRefs.current[i];
      if (!m) continue;
      m.visible = isActive;
      if (isActive) {
        const phase = (t * 1.4 + i * 0.22) % 1;
        m.scale.set(1 + phase * 0.8, 0.6 + Math.sin(phase * Math.PI) * 1.1, 1 + phase * 0.8);
        const mat = m.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(phase * Math.PI) * 0.34;
      }
    }

    for (let i = 0; i < shardRefs.current.length; i++) {
      const shard = shardRefs.current[i];
      if (!shard) continue;
      shard.visible = isActive;
      if (isActive) {
        shard.rotation.y += dt * 1.8;
        shard.rotation.x += dt * 1.1;
        const angle = t * 0.45 + (i / EVENT_PILLAR_OFFSETS.length) * Math.PI * 2;
        const rad = 28 + Math.sin(t * 1.5 + i) * 6;
        shard.position.set(
          Math.cos(angle) * rad,
          activeType === 'GRAVITY_PULSE' ? 10 + Math.sin(t * 2.4 + i) * 5 : 6 + Math.cos(t * 2 + i) * 2,
          ARENA_CENTER_Z + Math.sin(angle) * rad
        );
      }
    }
  });

  return (
    <group>
      {/* Expanding Arena-Wide Event Pulse Ring */}
      <mesh
        ref={pulseRingRef}
        position={[0, 0.14, ARENA_CENTER_Z]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[0.92, 1.0, 48]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Biome Event Energy Columns (Steam Vents / Ion Arcs / Solar Columns / Cryo Shards) */}
      {EVENT_PILLAR_OFFSETS.map(([px, pz], idx) => (
        <mesh
          key={`ev-pillar-${idx}`}
          ref={(el) => {
            pillarRefs.current[idx] = el;
          }}
          position={[px, 12, pz]}
          visible={false}
        >
          <cylinderGeometry args={[activeType === 'ION_STORM' ? 0.45 : 1.8, 2.6, 24, 12, 1, true]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Orbiting Event Anomalies */}
      {EVENT_PILLAR_OFFSETS.map((_, idx) => (
        <mesh
          key={`ev-shard-${idx}`}
          ref={(el) => {
            shardRefs.current[idx] = el;
          }}
          position={[0, 8, ARENA_CENTER_Z]}
          visible={false}
        >
          {activeType === 'GRAVITY_PULSE' ? (
            <torusGeometry args={[1.8, 0.2, 8, 20]} />
          ) : (
            <octahedronGeometry args={[1.4, 0]} />
          )}
          <meshBasicMaterial color={color} wireframe toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

export const InteractiveNodesLayer = ({
  nodes,
  secretZones,
  fallbackBiomeEvent,
}: {
  nodes: InteractiveNode[];
  secretZones: SecretZone[];
  fallbackBiomeEvent?: BiomeEventType;
}) => {
  const activeBiomeEvent = useGameStore((state) => state.activeBiomeEvent);
  const discoveredSecrets = useGameStore((state) => state.discoveredSecrets);

  const nodeGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ringMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const beamMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const secretRingRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const liveNodes = SceneState.interactiveNodes;

    for (let i = 0; i < nodes.length; i++) {
      const live = liveNodes[i] ?? nodes[i];
      const grp = nodeGroupRefs.current[i];
      const beacon = beaconRefs.current[i];
      const ringMat = ringMatRefs.current[i];
      const beamMat = beamMatRefs.current[i];
      if (!live) continue;

      if (live.kind === 'BARREL') {
        if (grp) grp.visible = !live.activated;
        if (ringMat) {
          ringMat.opacity = live.activated ? 0 : 0.45 + Math.sin(t * 5 + i) * 0.2;
        }
      } else if (live.kind === 'RELAY') {
        if (beacon) {
          beacon.rotation.y += dt * (live.activated ? 0.8 : 2.6);
          beacon.position.y = 3.2 + Math.sin(t * 2.5 + i) * 0.25;
        }
        if (ringMat) {
          ringMat.color.set(live.activated ? '#34d399' : '#22d3ee');
          ringMat.opacity = live.activated ? 0.35 : 0.72 + Math.sin(t * 4 + i) * 0.18;
        }
        if (beamMat) {
          beamMat.color.set(live.activated ? '#34d399' : '#22d3ee');
          beamMat.opacity = live.activated ? 0.08 : 0.22;
        }
      } else if (live.kind === 'SECRET_CACHE') {
        if (beacon) {
          beacon.rotation.y += dt * 2.1;
          beacon.position.y = 2.2 + Math.sin(t * 2.8 + i) * 0.22;
          beacon.visible = !live.activated;
        }
        if (ringMat) {
          ringMat.opacity = live.activated ? 0.18 : 0.75 + Math.sin(t * 3.5 + i) * 0.2;
        }
        if (beamMat) {
          beamMat.opacity = live.activated ? 0.04 : 0.18;
        }
      }
    }

    for (let i = 0; i < secretZones.length; i++) {
      const ring = secretRingRefs.current[i];
      if (!ring) continue;
      const sz = secretZones[i];
      const isFound = sz.discovered || discoveredSecrets.includes(sz.id);
      ring.visible = !isFound;
      if (!isFound) {
        const s = 1 + Math.sin(t * 2.2 + i) * 0.04;
        ring.scale.set(s, s, 1);
      }
    }
  });

  return (
    <group>
      {/* Interactive Nodes (Barrels, Relays, Secret Caches) */}
      {nodes.map((node, idx) => {
        if (node.kind === 'BARREL') {
          return (
            <group
              key={node.id}
              ref={(el) => {
                nodeGroupRefs.current[idx] = el;
              }}
              position={node.pos}
            >
              <ModelProp modelKey="PLASMA_BARREL" scale={2.4} position={[0, 0, 0]} />
              <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.15, 1.45, 24]} />
                <meshBasicMaterial
                  ref={(el) => {
                    ringMatRefs.current[idx] = el;
                  }}
                  color="#f97316"
                  transparent
                  opacity={0.6}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[0, 2.4, 0]}>
                <octahedronGeometry args={[0.28, 0]} />
                <meshBasicMaterial color="#ef4444" wireframe toneMapped={false} />
              </mesh>
            </group>
          );
        }

        if (node.kind === 'RELAY') {
          return (
            <group
              key={node.id}
              ref={(el) => {
                nodeGroupRefs.current[idx] = el;
              }}
              position={node.pos}
            >
              <ModelProp modelKey="HOLOGRAM_TABLE" scale={1.9} position={[0, 0, 0]} />
              <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.8, 2.2, 32]} />
                <meshBasicMaterial
                  ref={(el) => {
                    ringMatRefs.current[idx] = el;
                  }}
                  color="#22d3ee"
                  transparent
                  opacity={0.75}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                />
              </mesh>
              <mesh
                ref={(el) => {
                  beaconRefs.current[idx] = el;
                }}
                position={[0, 3.2, 0]}
              >
                <octahedronGeometry args={[0.65, 0]} />
                <meshBasicMaterial color="#22d3ee" wireframe toneMapped={false} />
              </mesh>
              <mesh position={[0, 7.5, 0]}>
                <cylinderGeometry args={[0.22, 0.85, 15, 12, 1, true]} />
                <meshBasicMaterial
                  ref={(el) => {
                    beamMatRefs.current[idx] = el;
                  }}
                  color="#22d3ee"
                  transparent
                  opacity={0.22}
                  blending={THREE.AdditiveBlending}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        }

        // SECRET_CACHE
        return (
          <group
            key={node.id}
            ref={(el) => {
              nodeGroupRefs.current[idx] = el;
            }}
            position={node.pos}
          >
            <ModelProp modelKey="PICKUP_LOOTBOX" scale={2.2} position={[0, 0.1, 0]} />
            <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.6, 2.0, 24]} />
              <meshBasicMaterial
                ref={(el) => {
                  ringMatRefs.current[idx] = el;
                }}
                color="#fbbf24"
                transparent
                opacity={0.75}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>
            <mesh
              ref={(el) => {
                beaconRefs.current[idx] = el;
              }}
              position={[0, 2.2, 0]}
            >
              <octahedronGeometry args={[0.55, 0]} />
              <meshBasicMaterial color="#fde047" wireframe toneMapped={false} />
            </mesh>
            <mesh position={[0, 5.5, 0]}>
              <cylinderGeometry args={[0.18, 0.65, 11, 10, 1, true]} />
              <meshBasicMaterial
                ref={(el) => {
                  beamMatRefs.current[idx] = el;
                }}
                color="#fbbf24"
                transparent
                opacity={0.18}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Secret Zone Perimeter Shimmer Rings */}
      {secretZones.map((sz, idx) => (
        <mesh
          key={sz.id}
          ref={(el) => {
            secretRingRefs.current[idx] = el;
          }}
          position={[sz.pos[0], 0.05, sz.pos[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[sz.radius - 0.25, sz.radius, 36]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.32}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Active Dynamic Biome Event Visual Effects */}
      <BiomeEventVfx event={activeBiomeEvent} fallbackType={fallbackBiomeEvent} />
    </group>
  );
};
