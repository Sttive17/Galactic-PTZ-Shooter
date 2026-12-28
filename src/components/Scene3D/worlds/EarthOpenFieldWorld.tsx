import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARENA_CENTER_Z } from '../../../game/config';
import type { MapTheme } from '../../../types/game';
import type { ModelKey } from '../../../game/modelLoader';
import { ModelProp } from './shared';
import { EARTH_SKY_FRAGMENT, SKY_DOME_VERTEX } from './worldConstants';

const EARTH_CLOUD_CLUSTERS = Array.from({ length: 14 }, (_, i) => {
  const ang = (i / 14) * Math.PI * 2;
  const dist = 94 + (i % 3) * 28;
  return {
    x: Math.cos(ang) * dist,
    y: 52 + (i % 4) * 7,
    z: Math.sin(ang) * dist + ARENA_CENTER_Z,
    scale: 1.0 + (i % 3) * 0.45,
    speed: 0.015 + (i % 4) * 0.004,
    phase: ang,
    dist,
  };
});

const EARTH_MOUNTAINS = Array.from({ length: 24 }, (_, i) => {
  const ang = (i / 24) * Math.PI * 2;
  const dist = 118 + (i % 3) * 16;
  return {
    x: Math.cos(ang) * dist,
    z: Math.sin(ang) * dist + ARENA_CENTER_Z,
    radius: 20 + (i % 4) * 5,
    height: 24 + (i % 5) * 7,
    shade: i % 3 === 0 ? '#1e4d38' : i % 3 === 1 ? '#255c42' : '#2d6a4c',
  };
});

const EARTH_TREES = Array.from({ length: 24 }, (_, i) => {
  const ang = (i / 24) * Math.PI * 2 + 0.12;
  // Outer forest ring framing the 72m arena cleanly without crowding central duel lanes
  const dist = i % 2 === 0 ? 58 + (i % 4) * 3.0 : 74 + (i % 3) * 4.5;
  return {
    x: Math.cos(ang) * dist,
    z: Math.sin(ang) * dist + ARENA_CENTER_Z,
    scale: 0.95 + (i % 3) * 0.35,
  };
});

const EARTH_TURBINES = [
  { x: -78, z: -64, rotY: 0.4 },
  { x: 78, z: -64, rotY: -0.4 },
  { x: -82, z: 26, rotY: 0.9 },
  { x: 82, z: 26, rotY: -0.9 },
];

const EARTH_CRYSTALS = [
  { x: -38, z: -34, rotY: 0.3 },
  { x: 40, z: -32, rotY: 1.1 },
  { x: -34, z: 20, rotY: 2.2 },
  { x: 36, z: 22, rotY: 0.7 },
  { x: 0, z: -66, rotY: 1.8 },
  { x: -62, z: -10, rotY: 2.9 },
];

const EARTH_DISHES = [
  { x: -80, z: -15, rotY: 0.6 },
  { x: 80, z: -15, rotY: -0.6 },
];

export const EarthOpenFieldWorld = ({ theme }: { theme: MapTheme }) => {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const rotorRefs = useRef<(THREE.Group | null)[]>([]);
  const cloudRefs = useRef<(THREE.Group | null)[]>([]);
  const dishRefs = useRef<(THREE.Group | null)[]>([]);
  const flybyRef = useRef<THREE.Group>(null);

  const skyShaderArgs = useMemo<THREE.ShaderMaterialParameters>(
    () => ({
      vertexShader: SKY_DOME_VERTEX,
      fragmentShader: EARTH_SKY_FRAGMENT,
      uniforms: {
        uZenith: { value: new THREE.Color(...theme.skyTintA) },
        uHorizon: { value: new THREE.Color(...theme.skyTintB) },
        uSunGlow: { value: new THREE.Color(...theme.skyTintC) },
      },
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (!skyMatRef.current) return;
    skyMatRef.current.uniforms.uZenith.value.setRGB(...theme.skyTintA);
    skyMatRef.current.uniforms.uHorizon.value.setRGB(...theme.skyTintB);
    skyMatRef.current.uniforms.uSunGlow.value.setRGB(...theme.skyTintC);
  }, [theme]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    for (let i = 0; i < rotorRefs.current.length; i++) {
      const r = rotorRefs.current[i];
      if (r) r.rotation.z -= dt * (1.8 + i * 0.22);
    }
    for (let i = 0; i < cloudRefs.current.length; i++) {
      const c = cloudRefs.current[i];
      const cfg = EARTH_CLOUD_CLUSTERS[i];
      if (!c || !cfg) continue;
      const a = cfg.phase + t * cfg.speed;
      c.position.x = Math.cos(a) * cfg.dist;
      c.position.z = Math.sin(a) * cfg.dist + ARENA_CENTER_Z;
    }
    for (let i = 0; i < dishRefs.current.length; i++) {
      const d = dishRefs.current[i];
      if (d) d.rotation.y = (EARTH_DISHES[i]?.rotY ?? 0) + Math.sin(t * 0.35 + i) * 0.35;
    }
    if (flybyRef.current) {
      const ang = t * 0.14;
      flybyRef.current.position.set(
        Math.cos(ang) * 98,
        38 + Math.sin(t * 0.6) * 2.5,
        Math.sin(ang) * 98 + ARENA_CENTER_Z
      );
      flybyRef.current.rotation.y = -ang;
      flybyRef.current.rotation.z = 0.22;
    }
  });

  return (
    <group>
      {/* Daylight / Golden-Hour Earth Sky Dome */}
      <mesh>
        <sphereGeometry args={[380, 32, 24]} />
        <shaderMaterial ref={skyMatRef} args={[skyShaderArgs]} />
      </mesh>

      {/* Warm Glowing Sun & Atmospheric Halo */}
      <group position={[120, 130, -195]}>
        <mesh>
          <sphereGeometry args={[14, 24, 24]} />
          <meshBasicMaterial color="#fffbeb" fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[23, 24, 24]} />
          <meshBasicMaterial
            color={theme.keyLightColor}
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>

      {/* 14 Drifting Puffy White Clouds */}
      {EARTH_CLOUD_CLUSTERS.map((c, i) => (
        <group
          key={`cloud-${i}`}
          ref={(el) => {
            cloudRefs.current[i] = el;
          }}
          position={[c.x, c.y, c.z]}
          scale={c.scale}
        >
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[5.5, 10, 10]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.86} fog={false} />
          </mesh>
          <mesh position={[-4.5, -0.8, 0.8]}>
            <sphereGeometry args={[4.1, 10, 10]} />
            <meshBasicMaterial color="#f8fafc" transparent opacity={0.82} fog={false} />
          </mesh>
          <mesh position={[4.6, -0.6, -0.6]}>
            <sphereGeometry args={[4.4, 10, 10]} />
            <meshBasicMaterial color="#f8fafc" transparent opacity={0.82} fog={false} />
          </mesh>
        </group>
      ))}

      {/* Distant Rolling Valley Mountain Ring */}
      {EARTH_MOUNTAINS.map((m, i) => (
        <mesh key={`mtn-${i}`} position={[m.x, m.height / 2 - 1, m.z]}>
          <coneGeometry args={[m.radius, m.height, 7]} />
          <meshStandardMaterial color={m.shade} roughness={0.92} metalness={0.02} />
        </mesh>
      ))}

      {/* 24 3D Forest Trees & Foliage Framing the Expanded Valley */}
      {EARTH_TREES.map((tr, i) => {
        const treeKeys: ModelKey[] = ['TREE_PINE', 'TREE_OAK', 'TREE_PALM', 'TREE_DEFAULT'];
        const mKey = treeKeys[i % treeKeys.length];
        return (
          <group key={`tree-${i}`} position={[tr.x, 0, tr.z]}>
            <ModelProp
              modelKey={mKey}
              scale={tr.scale * 3.4}
              position={[0, 0, 0]}
              rotation={[0, (i * 1.3) % (Math.PI * 2), 0]}
            />
            <ModelProp
              modelKey="PLANT_BUSH"
              scale={tr.scale * 1.6}
              position={[1.4, 0, 0.8]}
              rotation={[0, i * 0.7, 0]}
            />
          </group>
        );
      })}

      {/* Field Research Outpost (Containers, Rover & Terminal) */}
      <group position={[34, 0.05, -20]} rotation={[0, -0.5, 0]}>
        <ModelProp modelKey="ROVER" scale={2.4} position={[0, 0, 0]} />
        <ModelProp modelKey="CONTAINER" scale={2.0} position={[6, 0, -4]} rotation={[0, 0.4, 0]} />
      </group>

      {/* Natural Tall Rock Pillars & Foliage framing the valley flanks */}
      <group>
        <ModelProp modelKey="ROCK_TALL" scale={3.4} position={[-62, 0, -32]} rotation={[0, 0.4, 0]} />
        <ModelProp modelKey="ROCK_TALL" scale={3.0} position={[64, 0, -28]} rotation={[0, -0.8, 0]} />
        <ModelProp modelKey="ROCK_TALL" scale={2.8} position={[-56, 0, 24]} rotation={[0, 1.2, 0]} />
        <ModelProp modelKey="PLANT_BUSH" scale={2.2} position={[-58, 0, -24]} />
        <ModelProp modelKey="PLANT_BUSH" scale={2.2} position={[60, 0, -20]} />
        <ModelProp modelKey="PLANT_BUSH" scale={2.0} position={[42, 0, 12]} />
      </group>

      {/* 4 Spinning Green-Energy Wind Turbines */}
      {EARTH_TURBINES.map((wt, i) => (
        <group key={`turbine-${i}`} position={[wt.x, 0, wt.z]} rotation={[0, wt.rotY, 0]}>
          <mesh position={[0, 12, 0]} castShadow>
            <cylinderGeometry args={[0.45, 0.9, 24, 10]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} metalness={0.25} />
          </mesh>
          <mesh position={[0, 24.2, 0.3]}>
            <boxGeometry args={[1.4, 1.4, 2.8]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
          </mesh>
          <group
            ref={(el) => {
              rotorRefs.current[i] = el;
            }}
            position={[0, 24.2, 1.8]}
          >
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((bAng, bIdx) => (
              <group key={bIdx} rotation={[0, 0, bAng]}>
                <mesh position={[0, 4.8, 0]}>
                  <boxGeometry args={[0.45, 9.6, 0.14]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.3} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      ))}

      {/* 6 Bioluminescent Quartz Crystal Formations (emissive without redundant pointLights) */}
      {EARTH_CRYSTALS.map((cry, i) => (
        <group key={`crystal-${i}`} position={[cry.x, 0, cry.z]} rotation={[0, cry.rotY, 0]}>
          <ModelProp modelKey="CRYSTAL_CLUSTER" scale={2.2} position={[0, 0, 0]} />
        </group>
      ))}

      {/* 2 Tracking Satellite Radar Comms Dishes */}
      {EARTH_DISHES.map((dish, i) => (
        <group
          key={`dish-${i}`}
          ref={(el) => {
            dishRefs.current[i] = el;
          }}
          position={[dish.x, 0, dish.z]}
        >
          <mesh position={[0, 6, 0]}>
            <cylinderGeometry args={[1.2, 1.8, 12, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
          <group position={[0, 12.5, 0]} rotation={[0.45, 0, 0]}>
            <mesh>
              <sphereGeometry args={[4.2, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.6} roughness={0.35} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0, 2.5]}>
              <cylinderGeometry args={[0.15, 0.25, 2.2, 8]} />
              <meshBasicMaterial color={theme.primaryGlow} toneMapped={false} />
            </mesh>
          </group>
        </group>
      ))}

      {/* CHAPTER II FOCAL POINT: Fallen Orbital Relay Beacon & Abandoned Military Outpost */}
      <hemisphereLight args={['#93c5fd', '#1e293b', 0.55]} />
      <group position={[0, 0, -60]}>
        <ModelProp modelKey="HANGAR" scale={3.6} position={[0, 0, -4]} rotation={[0, 0, 0]} />
        <ModelProp modelKey="SATELLITE_LARGE" scale={3.4} position={[0, 6.2, -2]} rotation={[0.35, 0.2, 0.12]} />
        <mesh position={[0, 14, -2]}>
          <cylinderGeometry args={[0.18, 0.45, 22, 10, 1, true]} />
          <meshBasicMaterial
            color="#22d3ee"
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <pointLight position={[0, 8, 2]} intensity={24} distance={48} decay={1.7} color="#22d3ee" />
        <pointLight position={[0, 4, 4]} intensity={10} distance={24} decay={1.8} color="#f59e0b" />
      </group>
      {/* Distant High-Altitude Allied Patrol Flyby */}
      <group ref={flybyRef} position={[98, 38, ARENA_CENTER_Z]}>
        <ModelProp modelKey="FIGHTER_INTERCEPTOR" scale={0.95} />
      </group>
    </group>
  );
};
