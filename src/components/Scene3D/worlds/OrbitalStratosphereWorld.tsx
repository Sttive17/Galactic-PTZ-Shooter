import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARENA_CENTER_Z, ARENA_PERIMETER_RADIUS } from '../../../game/config';
import type { MapTheme } from '../../../types/game';
import { InstancedCylinderGroup, ModelProp } from './shared';
import {
  LANDMARK_ANGLES_6,
  makeDeterministicPrng,
  type InstanceTransform,
} from './worldConstants';

const ORBITAL_STAR_COUNT = 1600;

const SOLAR_WING_SPOTS = [
  { x: -82, y: 14, z: -12, rotY: 0.25 },
  { x: 82, y: 14, z: -12, rotY: -0.25 },
  { x: -70, y: 21, z: -60, rotY: 0.65 },
  { x: 70, y: 21, z: -60, rotY: -0.65 },
];

const ORBITAL_BUOYS = [
  { x: -56, y: 24, z: -32 },
  { x: 56, y: 24, z: -32 },
  { x: -52, y: 18, z: 20 },
  { x: 52, y: 18, z: 20 },
];

export const OrbitalStratosphereWorld = ({
  theme,
  wallMat,
  primaryGlowMat,
  secondaryGlowMat,
}: {
  theme: MapTheme;
  wallMat: THREE.MeshStandardMaterial;
  primaryGlowMat: THREE.MeshStandardMaterial;
  secondaryGlowMat: THREE.MeshStandardMaterial;
}) => {
  const starGeo = useMemo(() => {
    const rng = makeDeterministicPrng(910421);
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(ORBITAL_STAR_COUNT * 3);
    for (let i = 0; i < ORBITAL_STAR_COUNT; i++) {
      const u = rng();
      const v = rng();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = 250 + rng() * 140;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => () => starGeo.dispose(), [starGeo]);

  const dockColumnMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.65, roughness: 0.28 }),
    []
  );
  useEffect(() => () => dockColumnMat.dispose(), [dockColumnMat]);

  const dockColumnInstances = useMemo<InstanceTransform[]>(() => {
    const radius = ARENA_PERIMETER_RADIUS - 2;
    return LANDMARK_ANGLES_6.map((ang) => ({
      pos: [Math.cos(ang) * radius, 4.5, Math.sin(ang) * radius + ARENA_CENTER_Z],
      scale: [4.6, 9, 4.6],
      rot: [0, -ang + Math.PI / 2, 0],
    }));
  }, []);

  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const buoyRefs = useRef<(THREE.Group | null)[]>([]);
  const focalRingRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    if (earthRef.current) earthRef.current.rotation.y += dt * 0.008;
    if (cloudsRef.current) cloudsRef.current.rotation.y += dt * 0.014;
    for (let i = 0; i < buoyRefs.current.length; i++) {
      const b = buoyRefs.current[i];
      if (!b) continue;
      b.rotation.x += dt * 0.8;
      b.rotation.y += dt * 1.2;
      b.position.y = ORBITAL_BUOYS[i].y + Math.sin(t * 1.6 + i) * 1.2;
    }
    if (focalRingRef.current) {
      focalRingRef.current.rotation.z += dt * 0.18;
    }
  });

  return (
    <group>
      {/* Crisp High-Orbit Starfield */}
      <points geometry={starGeo}>
        <pointsMaterial color="#e0f2fe" size={1.35} transparent opacity={0.85} fog={false} depthWrite={false} />
      </points>

      {/* Giant Curved Planet Earth Horizon Below/Behind Station */}
      <group position={[0, -172, -135]}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[182, 48, 48]} />
          <meshStandardMaterial
            color="#1d4ed8"
            emissive="#0c4a6e"
            emissiveIntensity={0.42}
            roughness={0.55}
            metalness={0.12}
            fog={false}
          />
        </mesh>
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[183.8, 36, 36]} />
          <meshBasicMaterial
            color="#e0f2fe"
            wireframe
            transparent
            opacity={0.12}
            depthWrite={false}
            fog={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[189.5, 48, 48]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            depthWrite={false}
            fog={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[191.5, 36, 36]} />
          <meshBasicMaterial
            color={theme.primaryGlow}
            transparent
            opacity={0.1}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>

      {/* 4 Huge Photovoltaic Solar Array Wings Extending into Orbit */}
      {SOLAR_WING_SPOTS.map((wing, idx) => (
        <group key={`solar-wing-${idx}`} position={[wing.x, wing.y, wing.z]} rotation={[0.25, wing.rotY, 0]}>
          <mesh material={wallMat}>
            <boxGeometry args={[28, 0.35, 0.7]} />
          </mesh>
          <mesh position={[0, 0, 4.2]}>
            <boxGeometry args={[24, 0.14, 6.2]} />
            <meshStandardMaterial color="#1e3a8a" metalness={0.82} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, -4.2]}>
            <boxGeometry args={[24, 0.14, 6.2]} />
            <meshStandardMaterial color="#1e3a8a" metalness={0.82} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.2, 0]} material={idx % 2 === 0 ? primaryGlowMat : secondaryGlowMat}>
            <boxGeometry args={[24, 0.08, 0.25]} />
          </mesh>
        </group>
      ))}

      {/* Instanced Perimeter Orbital Docking Airlocks */}
      <InstancedCylinderGroup items={dockColumnInstances} material={dockColumnMat} radialSegments={12} />
      {LANDMARK_ANGLES_6.map((ang, i) => {
        const radius = ARENA_PERIMETER_RADIUS - 2;
        const x = Math.cos(ang) * radius;
        const z = Math.sin(ang) * radius + ARENA_CENTER_Z;
        const rotY = -ang + Math.PI / 2;
        return (
          <mesh
            key={`orb-ring-${i}`}
            position={[x, 9.5, z]}
            rotation={[0, rotY, 0]}
            material={i % 2 === 0 ? primaryGlowMat : secondaryGlowMat}
          >
            <torusGeometry args={[2.2, 0.16, 8, 24]} />
          </mesh>
        );
      })}

      {/* 4 Floating Holographic Telemetry Navigation Buoys */}
      {ORBITAL_BUOYS.map((buoy, i) => (
        <group
          key={`buoy-${i}`}
          ref={(el) => {
            buoyRefs.current[i] = el;
          }}
          position={[buoy.x, buoy.y, buoy.z]}
        >
          <mesh>
            <octahedronGeometry args={[1.5, 0]} />
            <meshBasicMaterial color={i % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow} toneMapped={false} />
          </mesh>
          <mesh>
            <torusGeometry args={[2.6, 0.07, 8, 24]} />
            <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.6} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* 3D Orbital Hangar Floor Plates, Containers & Telemetry Tracking Arrays */}
      <group>
        <ModelProp modelKey="HANGAR_FLOOR" scale={[3.8, 1, 3.8]} position={[-46, 0.02, -26]} />
        <ModelProp modelKey="HANGAR_FLOOR" scale={[3.8, 1, 3.8]} position={[46, 0.02, -26]} />
        <ModelProp modelKey="CONTAINER" scale={2.2} position={[-58, 0, 12]} rotation={[0, 0.4, 0]} />
        <ModelProp modelKey="CONTAINER_TALL" scale={2.2} position={[58, 0, 12]} rotation={[0, -0.4, 0]} />
        <ModelProp modelKey="SATELLITE_LARGE" scale={3.6} position={[-66, 14, -56]} rotation={[0.4, 0.75, 0]} />
        <ModelProp modelKey="SATELLITE_LARGE" scale={3.6} position={[66, 14, -56]} rotation={[0.4, -0.75, 0]} />
      </group>

      {/* CHAPTER IV FOCAL POINT: Animated High-Orbit Telemetry Ring Framing the Curved Earth Horizon */}
      <hemisphereLight args={['#38bdf8', '#040b16', 0.6]} />
      <group ref={focalRingRef} position={[0, 10, -64]}>
        <mesh>
          <torusGeometry args={[8.5, 0.24, 10, 48]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.75} toneMapped={false} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[10.2, 0.12, 8, 48]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.55} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 2, 4]} intensity={28} distance={54} decay={1.6} color="#22d3ee" />
      </group>
    </group>
  );
};
