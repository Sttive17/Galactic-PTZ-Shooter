import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MapTheme } from '../../../types/game';
import { InstancedBoxGroup, ModelProp } from './shared';
import { LAUNCH_SKY_FRAGMENT, SKY_DOME_VERTEX, type InstanceTransform } from './worldConstants';

const ROCKET_PADS = [
  { x: -66, z: -58, rotY: 0.55 },
  { x: 0, z: -82, rotY: 0 },
  { x: 66, z: -58, rotY: -0.55 },
];

export const RocketLaunchWorld = ({
  theme,
  wallMat,
  crateMat,
}: {
  theme: MapTheme;
  wallMat: THREE.MeshStandardMaterial;
  crateMat: THREE.MeshStandardMaterial;
}) => {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const steamRefs = useRef<(THREE.Mesh | null)[]>([]);
  const strobeRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const patrolRoverRef = useRef<THREE.Group>(null);

  // Pack 15 gantry service arms + 3 launch pad slabs into 2 single instanced draw calls (-16 draw calls)
  const { padSlabInstances, gantryArmInstances } = useMemo(() => {
    const slabs: InstanceTransform[] = [];
    const arms: InstanceTransform[] = [];
    for (const pad of ROCKET_PADS) {
      slabs.push({ pos: [pad.x, 1.5, pad.z], scale: [20, 3, 20], rot: [0, pad.rotY, 0] });
      const cos = Math.cos(pad.rotY);
      const sin = Math.sin(pad.rotY);
      const localX = -4.0;
      const localZ = 0.0;
      const wx = pad.x + localX * cos - localZ * sin;
      const wz = pad.z + localX * sin + localZ * cos;
      for (const armY of [8, 18, 28, 38, 48]) {
        arms.push({ pos: [wx, armY, wz], scale: [4.5, 0.7, 1.2], rot: [0, pad.rotY, 0] });
      }
    }
    return { padSlabInstances: slabs, gantryArmInstances: arms };
  }, []);

  const skyShaderArgs = useMemo<THREE.ShaderMaterialParameters>(
    () => ({
      vertexShader: SKY_DOME_VERTEX,
      fragmentShader: LAUNCH_SKY_FRAGMENT,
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

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (let i = 0; i < steamRefs.current.length; i++) {
      const m = steamRefs.current[i];
      if (!m) continue;
      const cycle = (t * 0.45 + i * 0.27) % 1;
      m.position.y = 2.5 + cycle * 9;
      m.scale.setScalar(1 + cycle * 2.2);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * 0.28;
    }
    const blink = Math.sin(t * 5.0) > 0.2 ? 1.0 : 0.15;
    for (let i = 0; i < strobeRefs.current.length; i++) {
      const mat = strobeRefs.current[i];
      if (mat) mat.opacity = blink;
    }
    if (patrolRoverRef.current) {
      const cycle = Math.sin(t * 0.18);
      patrolRoverRef.current.position.x = cycle * 44;
      patrolRoverRef.current.rotation.y = Math.cos(t * 0.18) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  return (
    <group>
      {/* Dusk Aerospace Twilight Sky Dome */}
      <mesh>
        <sphereGeometry args={[380, 32, 24]} />
        <shaderMaterial ref={skyMatRef} args={[skyShaderArgs]} />
      </mesh>

      {/* GPU-Instanced Launch Pad Concrete Slabs & 15 Umbilical Gantry Arms (2 draw calls total) */}
      <InstancedBoxGroup items={padSlabInstances} material={wallMat} />
      <InstancedBoxGroup items={gantryArmInstances} material={crateMat} />

      {/* 3 Colossal Multi-Stage Rockets on Outer Launch Pads */}
      {ROCKET_PADS.map((pad, idx) => (
        <group key={`rocket-pad-${idx}`} position={[pad.x, 0, pad.z]} rotation={[0, pad.rotY, 0]}>
          {/* Red/White Umbilical Service Gantry Tower */}
          <group position={[-6.8, 0, -1]}>
            <mesh position={[0, 27, 0]}>
              <boxGeometry args={[4.2, 54, 4.2]} />
              <meshStandardMaterial color="#dc2626" wireframe />
            </mesh>
            <mesh position={[0, 55.2, 0]}>
              <sphereGeometry args={[0.7, 8, 8]} />
              <meshBasicMaterial
                ref={(el) => {
                  strobeRefs.current[idx] = el;
                }}
                color="#ef4444"
                transparent
                toneMapped={false}
              />
            </mesh>
          </group>

          {/* Main Space Rocket Assembly Body */}
          <group position={[1.8, 3, 0]}>
            <ModelProp modelKey="ROCKET_BASE" scale={4.4} position={[0, 4.2, 0]} />
            <ModelProp modelKey="ROCKET_FINS" scale={4.4} position={[0, 4.2, 0]} />
            <ModelProp modelKey="ROCKET_FUEL" scale={4.4} position={[0, 16.2, 0]} />
            <ModelProp modelKey="ROCKET_FUEL" scale={4.1} position={[0, 25.4, 0]} />
            <ModelProp modelKey="ROCKET_TOP" scale={4.4} position={[0, 34.6, 0]} />

            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[1.6, 2.3, 1.6, 12]} />
              <meshBasicMaterial color={theme.primaryGlow} toneMapped={false} />
            </mesh>
            <mesh
              ref={(el) => {
                steamRefs.current[idx * 2] = el;
              }}
              position={[0, 3, 2.5]}
            >
              <sphereGeometry args={[3.4, 10, 10]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.22} depthWrite={false} />
            </mesh>
            <mesh
              ref={(el) => {
                steamRefs.current[idx * 2 + 1] = el;
              }}
              position={[0, 5, -2.5]}
            >
              <sphereGeometry args={[3.0, 10, 10]} />
              <meshBasicMaterial color="#cbd5e1" transparent opacity={0.2} depthWrite={false} />
            </mesh>
          </group>
        </group>
      ))}

      {/* 3D Giant Spacecraft Assembly Hangars & Logistics Containers */}
      <group>
        <ModelProp modelKey="HANGAR" scale={5.8} position={[-68, 0, -48]} rotation={[0, 0.42, 0]} />
        <ModelProp modelKey="HANGAR" scale={5.8} position={[68, 0, -48]} rotation={[0, -0.42, 0]} />
        <ModelProp modelKey="HANGAR_FLOOR" scale={[4.0, 1, 4.0]} position={[-42, 0.02, -16]} />
        <ModelProp modelKey="HANGAR_FLOOR" scale={[4.0, 1, 4.0]} position={[42, 0.02, -16]} />
        <ModelProp modelKey="CONTAINER" scale={2.4} position={[-58, 0, 8]} rotation={[0, 0.25, 0]} />
        <ModelProp modelKey="CONTAINER_TALL" scale={2.4} position={[58, 0, 8]} rotation={[0, -0.25, 0]} />
      </group>

      {/* Deep-Space Telemetry Radar Tracking Dishes */}
      <group>
        <ModelProp modelKey="SATELLITE_LARGE" scale={3.8} position={[-60, 0, -18]} rotation={[0, 0.55, 0]} />
        <ModelProp modelKey="SATELLITE_LARGE" scale={3.8} position={[60, 0, -18]} rotation={[0, -0.55, 0]} />
      </group>

      {/* Surface Logistics Support Rover */}
      <group position={[-24, 0.05, 22]} rotation={[0, 0.35, 0]}>
        <ModelProp modelKey="ROVER" scale={2.4} position={[0, 0, 0]} />
      </group>

      {/* 2 Spherical Cryogenic LOX Storage Tanks */}
      {[-66, 66].map((tx, idx) => (
        <group key={`fuel-tank-${idx}`} position={[tx, 0, 26]}>
          <mesh position={[0, 3, 0]}>
            <cylinderGeometry args={[5, 6, 6, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 9.5, 0]}>
            <sphereGeometry args={[6.8, 20, 20]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0, 9.5, 0]}>
            <torusGeometry args={[7.0, 0.25, 8, 32]} />
            <meshBasicMaterial color="#f59e0b" toneMapped={false} />
          </mesh>
          <mesh position={[idx === 0 ? 15 : -15, 1.2, -18]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.65, 0.65, 34, 10]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* 4 Launch Complex Perimeter Floodlight Towers */}
      {[
        { x: -58, z: -26, rotY: 0.8 },
        { x: 58, z: -26, rotY: -0.8 },
        { x: -58, z: 32, rotY: 1.8 },
        { x: 58, z: 32, rotY: -1.8 },
      ].map((fl, i) => (
        <group key={`floodlight-${i}`} position={[fl.x, 0, fl.z]} rotation={[0, fl.rotY, 0]}>
          <mesh position={[0, 10, 0]}>
            <cylinderGeometry args={[0.5, 0.9, 20, 8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, 20.2, 0.4]} rotation={[0.4, 0, 0]}>
            <boxGeometry args={[3.2, 1.4, 0.8]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 20.2, 0.8]} rotation={[0.4, 0, 0]}>
            <boxGeometry args={[2.8, 1.1, 0.1]} />
            <meshBasicMaterial color="#bae6fd" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* CHAPTER III FOCAL LIGHTING: Warm Cosmodrome Ignition Underglow on Central Apollo Rocket */}
      <hemisphereLight args={['#38bdf8', '#1c1917', 0.55]} />
      <pointLight position={[0, 10, -76]} intensity={55} distance={75} decay={1.5} color="#f59e0b" />
      <pointLight position={[0, 26, -78]} intensity={30} distance={60} decay={1.6} color="#22d3ee" />
      {/* Animated Cosmodrome Perimeter Logistics Rover */}
      <group ref={patrolRoverRef} position={[0, 0.05, 42]} rotation={[0, Math.PI / 2, 0]}>
        <ModelProp modelKey="ROVER" scale={2.2} position={[0, 0, 0]} />
      </group>
    </group>
  );
};
