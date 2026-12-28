import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InstancedBoxGroup, ModelProp } from './shared';
import type { InstanceTransform, WorldMaterialProps } from './worldConstants';

const LAB_STEAM_VENTS: [number, number, number][] = [
  [-22, 0, -44],
  [22, 0, -44],
  [-26, 0, -8],
  [26, 0, -8],
];
const LAB_TRUSS_ZS = [-68, -48, -28, -8, 12, 32];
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
  const reactorCoreRef = useRef<THREE.Mesh>(null);
  const reactorRing1Ref = useRef<THREE.Mesh>(null);
  const reactorRing2Ref = useRef<THREE.Mesh>(null);
  const beaconMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const dishRefs = useRef<(THREE.Group | null)[]>([]);

  const { girderInstances, strutInstances, floodInstances, chevronInstances } = useMemo(() => {
    const girders: InstanceTransform[] = [];
    const struts: InstanceTransform[] = [];
    const floods: InstanceTransform[] = [];
    const chevrons: InstanceTransform[] = [];

    for (const tz of LAB_TRUSS_ZS) {
      girders.push({ pos: [0, 22.5, tz], scale: [148, 1.2, 1.8] });
      for (const tx of [-52, -26, 0, 26, 52]) {
        struts.push({
          pos: [tx, 21.4, tz],
          scale: [0.45, 2.3, 1.1],
          rot: [0, 0, tx >= 0 ? 0.32 : -0.32],
        });
      }
      // Subtle recessed cool-cyan bay light bars
      for (const lx of [-34, 0, 34]) {
        floods.push({ pos: [lx, 21.85, tz], scale: [6.0, 0.16, 0.55] });
      }
    }

    // Clear central guidance chevrons from Spawn (z=+14) toward the Reactor (z=-56)
    for (const cz of [-46, -36, -26, -16, -6, 4]) {
      chevrons.push({ pos: [0, 0.035, cz], scale: [3.2, 0.02, 0.35] });
    }

    return {
      girderInstances: girders,
      strutInstances: struts,
      floodInstances: floods,
      chevronInstances: chevrons,
    };
  }, []);

  const floodMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.78 }),
    []
  );
  const chevronMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.55, toneMapped: false }),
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
      const cycle = (t * 0.55 + i * 0.25) % 1;
      vent.position.y = 0.6 + cycle * 4.2;
      vent.scale.setScalar(0.8 + cycle * 2.1);
      const mat = vent.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * 0.2;
    }

    if (reactorCoreRef.current) {
      reactorCoreRef.current.rotation.y += 0.018;
      reactorCoreRef.current.position.y = 6.2 + Math.sin(t * 2.0) * 0.35;
    }
    if (reactorRing1Ref.current) {
      reactorRing1Ref.current.rotation.x += 0.014;
      reactorRing1Ref.current.rotation.y += 0.01;
    }
    if (reactorRing2Ref.current) {
      reactorRing2Ref.current.rotation.z -= 0.016;
      reactorRing2Ref.current.rotation.x += 0.012;
    }
    if (beaconMatRef.current) {
      beaconMatRef.current.opacity = 0.35 + Math.max(0, Math.sin(t * 3.2)) * 0.65;
    }
    for (let i = 0; i < dishRefs.current.length; i++) {
      const dish = dishRefs.current[i];
      if (dish) dish.rotation.y = Math.sin(t * 0.42 + i * 1.6) * 0.7;
    }
  });

  return (
    <group>
      {/* Coherent Hangar Hemisphere Fill + Reactor Focal Lighting */}
      <hemisphereLight args={['#38bdf8', '#060d19', 0.55]} />
      <pointLight position={[0, 8.5, -54]} intensity={42} distance={58} decay={1.6} color="#22d3ee" />
      <pointLight position={[0, 4.5, -54]} intensity={14} distance={26} decay={1.8} color="#f59e0b" />

      {/* Industrial Hangar Ceiling (y: 23.5m) */}
      <mesh position={[0, 23.5, -10]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[168, 168]} />
        <meshStandardMaterial color="#091220" roughness={0.78} metalness={0.35} />
      </mesh>

      {/* Instanced Overhead Trusses, Struts, Recessed Lights & Central Guidance Chevrons */}
      <InstancedBoxGroup items={girderInstances} material={wallMat} />
      <InstancedBoxGroup items={strutInstances} material={crateMat} />
      <InstancedBoxGroup items={floodInstances} material={floodMat} />
      <InstancedBoxGroup items={chevronInstances} material={chevronMat} />

      {/* North Armored Blast Gate Bastion (z: -86m, perimeter framing behind Reactor) */}
      <ModelProp modelKey="HANGAR_DOOR" scale={6.2} position={[0, 0, -86]} />
      {[-18, -36, -54, 18, 36, 54].map((wx) => (
        <ModelProp key={`nwall-${wx}`} modelKey="HANGAR_WALL" scale={5.0} position={[wx, 0, -86]} />
      ))}
      {[-9, 9, -27, 27, -45, 45].map((cx) => (
        <ModelProp key={`ncol-${cx}`} modelKey="HANGAR_COLUMN" scale={5.0} position={[cx, 0, -86]} />
      ))}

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

      {/* Perimeter Catwalk Gantries (x: ±70m) — Structural framing, rotating telemetry dishes & emergency beacons */}
      {[-70, 70].map((gx, gIdx) => (
        <group key={`gantry-${gx}`} position={[gx, 6.0, -10]}>
          <mesh material={wallMat}>
            <boxGeometry args={[4.4, 0.5, 118]} />
          </mesh>
          <mesh position={[gx > 0 ? -2.2 : 2.2, 0.65, 0]} material={gIdx === 0 ? primaryGlowMat : secondaryGlowMat}>
            <boxGeometry args={[0.08, 0.55, 118]} />
          </mesh>
          <group
            ref={(el) => {
              dishRefs.current[gIdx] = el;
            }}
            position={[0, 1.25, -24]}
          >
            <ModelProp modelKey="SATELLITE_DISH" scale={0.95} />
          </group>
        </group>
      ))}

      {/* Emergency Amber Blast-Gate Status Beacons */}
      {[-14, 14].map((bx) => (
        <mesh key={`gate-beacon-${bx}`} position={[bx, 11.5, -83.5]}>
          <boxGeometry args={[1.4, 0.35, 0.35]} />
          <meshBasicMaterial ref={bx === -14 ? beaconMatRef : undefined} color="#f59e0b" transparent opacity={0.85} toneMapped={false} />
        </mesh>
      ))}

      {/* Perimeter Access Stairs & Modular Floor Plates */}
      <ModelProp modelKey="HANGAR_STAIRS" scale={2.6} position={[-67, 0, 14]} rotation={[0, Math.PI / 2, 0]} />
      <ModelProp modelKey="HANGAR_STAIRS" scale={2.6} position={[67, 0, 14]} rotation={[0, -Math.PI / 2, 0]} />

      {/* PRIMARY FOCAL POINT: HANGAR QUANTUM REACTOR (Center-North: x = 0, z = -56m) */}
      <group position={[0, 0, -56]}>
        {/* Armored Octagonal Plinth */}
        <mesh position={[0, 0.6, 0]} material={wallMat}>
          <cylinderGeometry args={[7.4, 8.2, 1.2, 8]} />
        </mesh>
        <mesh position={[0, 1.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.4, 7.1, 32]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} toneMapped={false} />
        </mesh>

        {/* Tall Vertical Energy Conduit Column connecting Reactor to Ceiling */}
        <mesh position={[0, 12.2, 0]}>
          <cylinderGeometry args={[0.95, 1.25, 22, 20, 1, true]} />
          <meshBasicMaterial
            color="#22d3ee"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 12.2, 0]}>
          <cylinderGeometry args={[0.32, 0.42, 22, 12]} />
          <meshBasicMaterial color="#e0f2fe" transparent opacity={0.65} toneMapped={false} />
        </mesh>

        {/* Reactor Core & Containment Rings */}
        <mesh ref={reactorCoreRef} position={[0, 6.2, 0]}>
          <octahedronGeometry args={[2.1, 0]} />
          <meshBasicMaterial color="#22d3ee" toneMapped={false} />
        </mesh>
        <mesh ref={reactorRing1Ref} position={[0, 6.2, 0]}>
          <torusGeometry args={[4.2, 0.16, 10, 36]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} toneMapped={false} />
        </mesh>
        <mesh ref={reactorRing2Ref} position={[0, 6.2, 0]}>
          <torusGeometry args={[5.4, 0.12, 10, 36]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.75} toneMapped={false} />
        </mesh>

        {/* Flanking Containment Pylons & Power Generators */}
        <ModelProp modelKey="POWER_GENERATOR" scale={2.6} position={[-11.5, 0.1, 1]} rotation={[0, 0.45, 0]} />
        <ModelProp modelKey="POWER_GENERATOR" scale={2.6} position={[11.5, 0.1, 1]} rotation={[0, -0.45, 0]} />
      </group>

      {/* WEST FLIGHT BAY: Docked Vanguard Interceptor (Story ambience, outside main combat lane) */}
      <group position={[-54, 0, -32]}>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[7.2, 7.6, 48]} />
          <meshBasicMaterial color={theme.primaryGlow} transparent opacity={0.45} toneMapped={false} />
        </mesh>
        <ModelProp modelKey="FIGHTER_INTERCEPTOR" scale={1.65} position={[0, 1.2, 0]} rotation={[0, 0.45, 0]} />
        <ModelProp modelKey="CONTAINER" scale={2.0} position={[-7.5, 0, 6]} rotation={[0, 0.3, 0]} />
      </group>

      {/* EAST LOGISTICS BAY: Cover Containers & Rover */}
      <group position={[54, 0, -32]}>
        <ModelProp modelKey="ROVER" scale={2.4} position={[0, 0, 0]} rotation={[0, -0.4, 0]} />
        <ModelProp modelKey="CONTAINER_TALL" scale={2.0} position={[6.5, 0, 5.5]} rotation={[0, -0.2, 0]} />
        <ModelProp modelKey="SCIFI_CRATE" scale={2.2} position={[-5.5, 0, 6]} />
      </group>

      {/* Central Tactical Route Guide Ring */}
      <group position={[0, 0.03, -14]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.6, 6.95, 48]} />
          <meshBasicMaterial color={theme.primaryGlow} transparent opacity={0.42} toneMapped={false} />
        </mesh>
      </group>

      {/* 4 Active Floor Steam Vent Grates (Subtle environmental atmosphere) */}
      {LAB_STEAM_VENTS.map(([vx, vy, vz], i) => (
        <group key={`steam-vent-${i}`} position={[vx, vy, vz]}>
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.4, 16]} />
            <meshStandardMaterial color="#0b1322" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.25, 1.4, 16]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.7} toneMapped={false} />
          </mesh>
          <mesh
            ref={(el) => {
              steamVentRefs.current[i] = el;
            }}
            position={[0, 1.1, 0]}
          >
            <cylinderGeometry args={[1.3, 0.5, 2.4, 12, 1, true]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
