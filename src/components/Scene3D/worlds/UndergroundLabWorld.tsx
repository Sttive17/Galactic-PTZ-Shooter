import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InstancedBoxGroup, ModelProp } from './shared';
import type { InstanceTransform, WorldMaterialProps } from './worldConstants';

const LAB_STEAM_VENTS: [number, number, number][] = [
  [-22, 0, -50],
  [22, 0, -50],
  [-30, 0, -14],
  [30, 0, -14],
  [-22, 0, 18],
  [22, 0, 18],
];
const LAB_TRUSS_ZS = [-72, -52, -32, -12, 8, 28];
const FLANK_WALL_ZS = [-68, -52, -36, -20, -4, 12, 28, 44];
const FLANK_COL_ZS = [-74, -58, -42, -26, -10, 6, 22, 38];

export const UndergroundLabWorld = ({
  theme,
  wallMat,
  crateMat,
  primaryGlowMat,
  secondaryGlowMat,
}: WorldMaterialProps) => {
  const steamVentRefs = useRef<(THREE.Mesh | null)[]>([]);
  const drone1Ref = useRef<THREE.Group>(null);
  const drone2Ref = useRef<THREE.Group>(null);
  const reactorCoreRef = useRef<THREE.Mesh>(null);
  const reactorRing1Ref = useRef<THREE.Mesh>(null);
  const reactorRing2Ref = useRef<THREE.Mesh>(null);
  const holoGlobeRef = useRef<THREE.Group>(null);
  const dishRefs = useRef<(THREE.Group | null)[]>([]);
  const serverBlinkRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  const { girderInstances, strutInstances, floodInstances, chevronInstances } = useMemo(() => {
    const girders: InstanceTransform[] = [];
    const struts: InstanceTransform[] = [];
    const floods: InstanceTransform[] = [];
    const chevrons: InstanceTransform[] = [];

    for (const tz of LAB_TRUSS_ZS) {
      girders.push({ pos: [0, 22.5, tz], scale: [148, 1.3, 2.0] });
      for (const tx of [-56, -38, -20, 0, 20, 38, 56]) {
        struts.push({
          pos: [tx, 21.4, tz],
          scale: [0.5, 2.5, 1.2],
          rot: [0, 0, tx >= 0 ? 0.35 : -0.35],
        });
      }
      for (const lx of [-50, -25, 0, 25, 50]) {
        floods.push({ pos: [lx, 21.75, tz], scale: [4.8, 0.25, 1.4] });
      }
    }

    for (const cz of [-62, -52, -42, -32, -22, -12, -2, 8, 18, 28]) {
      chevrons.push({ pos: [0, 0.03, cz], scale: [2.8, 0.02, 0.45] });
    }

    return {
      girderInstances: girders,
      strutInstances: struts,
      floodInstances: floods,
      chevronInstances: chevrons,
    };
  }, []);

  const floodMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#fef08a', toneMapped: false }),
    []
  );
  const chevronMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.6, toneMapped: false }),
    []
  );

  useEffect(() => {
    return () => {
      floodMat.dispose();
      chevronMat.dispose();
    };
  }, [floodMat, chevronMat]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    for (let i = 0; i < steamVentRefs.current.length; i++) {
      const vent = steamVentRefs.current[i];
      if (!vent) continue;
      const cycle = (t * 0.65 + i * 0.22) % 1;
      vent.position.y = 0.6 + cycle * 4.8;
      vent.scale.setScalar(0.85 + cycle * 2.5);
      const mat = vent.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * 0.28;
    }

    if (drone1Ref.current) {
      const a1 = t * 0.28;
      drone1Ref.current.position.set(
        Math.cos(a1) * 44,
        13.5 + Math.sin(t * 0.7) * 1.4,
        -22 + Math.sin(a1 * 2) * 24
      );
      drone1Ref.current.rotation.y = -a1 + Math.PI / 2;
      drone1Ref.current.rotation.z = Math.sin(a1) * 0.22;
    }
    if (drone2Ref.current) {
      const a2 = t * 0.22 + 2.8;
      drone2Ref.current.position.set(
        Math.sin(a2) * 48,
        15.0 + Math.cos(t * 0.6) * 1.6,
        -28 + Math.cos(a2 * 2) * 26
      );
      drone2Ref.current.rotation.y = a2;
      drone2Ref.current.rotation.z = -Math.cos(a2) * 0.2;
    }

    if (reactorCoreRef.current) {
      reactorCoreRef.current.rotation.y += 0.02;
      reactorCoreRef.current.position.y = 3.8 + Math.sin(t * 2.4) * 0.35;
    }
    if (reactorRing1Ref.current) {
      reactorRing1Ref.current.rotation.x += 0.018;
      reactorRing1Ref.current.rotation.y += 0.012;
    }
    if (reactorRing2Ref.current) {
      reactorRing2Ref.current.rotation.z -= 0.022;
      reactorRing2Ref.current.rotation.x += 0.015;
    }

    if (holoGlobeRef.current) {
      holoGlobeRef.current.rotation.y += 0.015;
    }

    for (let i = 0; i < dishRefs.current.length; i++) {
      const d = dishRefs.current[i];
      if (d) d.rotation.y = Math.sin(t * 0.4 + i * 1.5) * 0.6;
    }

    for (let i = 0; i < serverBlinkRefs.current.length; i++) {
      const mat = serverBlinkRefs.current[i];
      if (!mat) continue;
      mat.opacity = Math.sin(t * 8.2 + i * 1.7) > 0.15 ? 1.0 : 0.25;
    }
  });

  return (
    <group>
      {/* Grand Industrial Titanium Ceiling (y: 23.5m, covering 78m perimeter) */}
      <mesh position={[0, 23.5, -10]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[168, 168]} />
        <meshStandardMaterial color="#090d14" roughness={0.75} metalness={0.4} />
      </mesh>

      {/* Instanced Overhead Trusses, Struts, Flood Panels & Runway Chevrons */}
      <InstancedBoxGroup items={girderInstances} material={wallMat} />
      <InstancedBoxGroup items={strutInstances} material={crateMat} />
      <InstancedBoxGroup items={floodInstances} material={floodMat} />
      <InstancedBoxGroup items={chevronInstances} material={chevronMat} />

      {/* North Armored Blast Gate Bastion (z: -86m, clear outside 78m arena perimeter) */}
      <ModelProp modelKey="HANGAR_DOOR" scale={6.2} position={[0, 0, -86]} />
      {[-18, -36, -54, 18, 36, 54].map((wx) => (
        <ModelProp key={`nwall-${wx}`} modelKey="HANGAR_WALL" scale={5.0} position={[wx, 0, -86]} />
      ))}
      {[-9, 9, -27, 27, -45, 45].map((cx) => (
        <ModelProp key={`ncol-${cx}`} modelKey="HANGAR_COLUMN" scale={5.0} position={[cx, 0, -86]} />
      ))}
      <ModelProp modelKey="TURRET_DEFENSE" scale={2.6} position={[-18, 6.2, -84]} rotation={[0, 0.25, 0]} />
      <ModelProp modelKey="TURRET_DEFENSE" scale={2.6} position={[18, 6.2, -84]} rotation={[0, -0.25, 0]} />

      {/* West & East Flank Perimeter Walls & Columns (x: ±76m) */}
      {FLANK_WALL_ZS.map((wz) => (
        <ModelProp key={`wwall-${wz}`} modelKey="HANGAR_WALL" scale={5.0} position={[-76, 0, wz]} rotation={[0, Math.PI / 2, 0]} />
      ))}
      {FLANK_COL_ZS.map((cz) => (
        <ModelProp key={`wcol-${cz}`} modelKey="HANGAR_COLUMN" scale={5.0} position={[-75, 0, cz]} />
      ))}
      {FLANK_WALL_ZS.map((wz) => (
        <ModelProp key={`ewall-${wz}`} modelKey="HANGAR_WALL" scale={5.0} position={[76, 0, wz]} rotation={[0, -Math.PI / 2, 0]} />
      ))}
      {FLANK_COL_ZS.map((cz) => (
        <ModelProp key={`ecol-${cz}`} modelKey="HANGAR_COLUMN" scale={5.0} position={[75, 0, cz]} />
      ))}

      {/* South Wall Enclosure (z: +66m) */}
      {[-54, -36, -18, 0, 18, 36, 54].map((sx) => (
        <ModelProp key={`swall-${sx}`} modelKey="HANGAR_WALL" scale={5.0} position={[sx, 0, 66]} />
      ))}
      {[-45, -27, -9, 9, 27, 45].map((scx) => (
        <ModelProp key={`scol-${scx}`} modelKey="HANGAR_COLUMN" scale={5.0} position={[scx, 0, 66]} />
      ))}

      {/* Multi-Level Observation Catwalk Gantries along outer perimeter (x: ±70m) */}
      {[-70, 70].map((gx, gIdx) => (
        <group key={`gantry-${gx}`} position={[gx, 6.0, -10]}>
          <mesh material={wallMat}>
            <boxGeometry args={[4.6, 0.5, 118]} />
          </mesh>
          <mesh position={[gx > 0 ? -2.3 : 2.3, 0.7, 0]} material={gIdx === 0 ? primaryGlowMat : secondaryGlowMat}>
            <boxGeometry args={[0.08, 0.95, 118]} />
          </mesh>
          {[-34, 34].map((dz, dIdx) => (
            <group
              key={`dish-${dIdx}`}
              ref={(el) => {
                dishRefs.current[gIdx * 2 + dIdx] = el;
              }}
              position={[0, 1.3, dz]}
            >
              <ModelProp modelKey="SATELLITE_DISH" scale={0.95} />
            </group>
          ))}
        </group>
      ))}

      {/* Access Stairs & Modular Hangar Deck Floor Plates */}
      <ModelProp modelKey="HANGAR_STAIRS" scale={2.6} position={[-67, 0, 14]} rotation={[0, Math.PI / 2, 0]} />
      <ModelProp modelKey="HANGAR_STAIRS" scale={2.6} position={[67, 0, 14]} rotation={[0, -Math.PI / 2, 0]} />
      <ModelProp modelKey="HANGAR_FLOOR" scale={[3.4, 1, 3.4]} position={[-46, 0.02, -32]} />
      <ModelProp modelKey="HANGAR_FLOOR" scale={[3.4, 1, 3.4]} position={[46, 0.02, -32]} />

      {/* ZONE ALPHA: FLIGHT DECK (West Wing: x = -54m, z = -34m) */}
      <group position={[-54, 0, -34]}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[18, 22]} />
          <meshBasicMaterial color="#0284c7" transparent opacity={0.2} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[7.5, 7.9, 48]} />
          <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.6} toneMapped={false} />
        </mesh>
        <ModelProp modelKey="FIGHTER_INTERCEPTOR" scale={2.0} position={[0, 1.4, 0]} rotation={[0, 0.45, 0]} />
        <ModelProp modelKey="CONTAINER" scale={2.2} position={[-7.5, 0, 6]} rotation={[0, 0.3, 0]} />
        <ModelProp modelKey="POWER_GENERATOR" scale={2.5} position={[-7.5, 0.1, -4]} rotation={[0, 0.6, 0]} />
        <ModelProp modelKey="COMPUTER_TERMINAL" scale={2.0} position={[6.5, 0, -5]} rotation={[0, -1.8, 0]} />
      </group>

      {/* ZONE BETA: HYPER-CORE QUANTUM REACTOR (Center-North: x = 0, z = -66m) */}
      <group position={[0, 0, -66]}>
        <mesh position={[0, 0.4, 0]} material={wallMat}>
          <cylinderGeometry args={[6.2, 6.8, 0.85, 8]} />
        </mesh>
        <mesh position={[0, 0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[5.5, 24]} />
          <meshBasicMaterial color="#10b981" transparent opacity={0.88} toneMapped={false} />
        </mesh>
        <mesh ref={reactorCoreRef} position={[0, 3.8, 0]}>
          <octahedronGeometry args={[1.7, 0]} />
          <meshBasicMaterial color="#34d399" toneMapped={false} />
        </mesh>
        <mesh ref={reactorRing1Ref} position={[0, 3.8, 0]}>
          <torusGeometry args={[3.4, 0.14, 8, 32]} />
          <meshBasicMaterial color={theme.primaryGlow} transparent opacity={0.8} toneMapped={false} />
        </mesh>
        <mesh ref={reactorRing2Ref} position={[0, 3.8, 0]}>
          <torusGeometry args={[4.4, 0.12, 8, 32]} />
          <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.7} toneMapped={false} />
        </mesh>
        {[-3.8, 3.8].map((px) => (
          <mesh key={`pipe-${px}`} position={[px, 1.8, -4.5]} rotation={[0.4, 0, 0]} material={crateMat}>
            <cylinderGeometry args={[0.35, 0.35, 6.5, 12]} />
          </mesh>
        ))}
        <ModelProp modelKey="POWER_GENERATOR" scale={3.0} position={[-12, 0.1, 0]} rotation={[0, 0.5, 0]} />
        <ModelProp modelKey="POWER_GENERATOR" scale={3.0} position={[12, 0.1, 0]} rotation={[0, -0.5, 0]} />
      </group>

      {/* ZONE GAMMA: LOGISTICS & VEHICLE DEPOT (East Wing: x = +54m, z = -34m) */}
      <group position={[54, 0, -34]}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[18, 22]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.2} toneMapped={false} />
        </mesh>
        <ModelProp modelKey="ROVER" scale={2.8} position={[0, 0, 0]} rotation={[0, -0.4, 0]} />
        <ModelProp modelKey="CONTAINER_TALL" scale={2.2} position={[6.5, 0, 5.5]} rotation={[0, -0.2, 0]} />
        <ModelProp modelKey="COMPUTER_TERMINAL" scale={2.4} position={[6.5, 0, -4.5]} rotation={[0, -1.2, 0]} />
        <ModelProp modelKey="SCIFI_CRATE" scale={2.6} position={[5.5, 0, 9.5]} />
        <ModelProp modelKey="SCIFI_CAPSULE" scale={2.4} position={[-6, 0, 4.5]} />
        <ModelProp modelKey="TURRET_DEFENSE" scale={2.2} position={[-6.5, 0.1, -9]} rotation={[0, 0.4, 0]} />
      </group>

      {/* ZONE DELTA: COMMAND & TACTICAL OPS (South-West: x = -50m, z = +24m) */}
      <group position={[-50, 0, 24]}>
        <ModelProp modelKey="HOLOGRAM_TABLE" scale={2.6} position={[0, 0, 0]} />
        <group ref={holoGlobeRef} position={[0, 2.8, 0]}>
          <mesh>
            <icosahedronGeometry args={[1.3, 1]} />
            <meshBasicMaterial color={theme.primaryGlow} wireframe transparent opacity={0.65} toneMapped={false} />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[2.0, 0.04, 6, 24]} />
            <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.7} toneMapped={false} />
          </mesh>
        </group>
        <ModelProp modelKey="COMPUTER_TERMINAL" scale={2.2} position={[-4.5, 0, -3]} rotation={[0, 1.2, 0]} />
        {[-3, 0, 3].map((sx, sIdx) => (
          <group key={`srv-${sIdx}`} position={[sx, 0, 4.5]}>
            <mesh position={[0, 3.2, 0]} material={wallMat}>
              <boxGeometry args={[2.4, 6.4, 1.4]} />
            </mesh>
            {[-1.8, 0, 1.8].map((sy, lIdx) => (
              <mesh key={`led-${lIdx}`} position={[0, 3.2 + sy, 0.72]}>
                <boxGeometry args={[1.8, 0.14, 0.04]} />
                <meshBasicMaterial
                  ref={(el) => {
                    serverBlinkRefs.current[sIdx * 3 + lIdx] = el;
                  }}
                  color={lIdx % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow}
                  transparent
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Logistics Cargo Depot (South-East: x = +50m, z = +24m) */}
      <group position={[50, 0, 24]}>
        <ModelProp modelKey="CONTAINER" scale={2.2} position={[0, 0, 0]} rotation={[0, 0.25, 0]} />
        <ModelProp modelKey="SCIFI_CRATE" scale={2.8} position={[5, 0, 0]} rotation={[0, 0.2, 0]} />
        <ModelProp modelKey="SCIFI_CAPSULE" scale={2.4} position={[-5, 0, 2]} />
      </group>

      {/* Overhead Patrol Drones */}
      <group ref={drone1Ref} position={[0, 14, -26]}>
        <ModelProp modelKey="DRONE_SCOUT" scale={1.4} />
        <mesh position={[0, -4.5, 0]}>
          <coneGeometry args={[3.2, 9, 16, 1, true]} />
          <meshBasicMaterial
            color={theme.primaryGlow}
            transparent
            opacity={0.06}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      <group ref={drone2Ref} position={[0, 15, -32]}>
        <ModelProp modelKey="DRONE_SCOUT" scale={1.4} />
        <mesh position={[0, -5.0, 0]}>
          <coneGeometry args={[3.6, 10, 16, 1, true]} />
          <meshBasicMaterial
            color={theme.secondaryGlow}
            transparent
            opacity={0.06}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Central Floor Stencil */}
      <group position={[0, 0.03, -14]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.5, 6.9, 48]} />
          <meshBasicMaterial color={theme.primaryGlow} transparent opacity={0.55} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[9.8, 10.2, 56]} />
          <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.4} toneMapped={false} />
        </mesh>
      </group>

      {/* 6 Active Floor Steam Vent Grates */}
      {LAB_STEAM_VENTS.map(([vx, vy, vz], i) => (
        <group key={`steam-vent-${i}`} position={[vx, vy, vz]}>
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.5, 16]} />
            <meshStandardMaterial color="#0b0f17" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.3, 1.5, 16]} />
            <meshBasicMaterial color="#f59e0b" toneMapped={false} />
          </mesh>
          <mesh
            ref={(el) => {
              steamVentRefs.current[i] = el;
            }}
            position={[0, 1.2, 0]}
          >
            <cylinderGeometry args={[1.5, 0.55, 2.6, 12, 1, true]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.25} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
