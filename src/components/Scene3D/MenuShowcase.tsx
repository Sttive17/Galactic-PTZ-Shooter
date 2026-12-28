import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { usePreloadedModel } from '../../game/modelLoader';
import { useGameStore } from '../../game/gameState';
import { SKIN_CATALOG } from '../../game/armory';
import { VolumetricLightShafts } from './VolumetricLightShafts';

const MENU_STAR_COUNT = 800;
const MENU_DUST_COUNT = 160;

function makePrng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Cinematic, lightweight (<20 draw calls) 3D hero showcase for the Main Menu.
 * Left half stays clean dark abyssal blue for the title & vertical menu;
 * Right half frames the Vanguard MK-IV with animated plasma thrusters, breathing
 * rim lighting, orbital docking rings, drifting space dust, and planetary horizon.
 */
export const MenuShowcase = () => {
  const shipModel = usePreloadedModel('PLAYER_SHIP');
  const activeSkin = useGameStore((state) => state.armory.activeSkin);
  const enableReflections = useGameStore((state) => state.settings.graphics.environmentReflections);
  const skin = SKIN_CATALOG[activeSkin];

  const shipGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);
  const dustRef = useRef<THREE.Points>(null);
  const plumeLeftRef = useRef<THREE.Mesh>(null);
  const plumeRightRef = useRef<THREE.Mesh>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  const { starGeo, dustGeo } = useMemo(() => {
    const rng = makePrng(40917);
    const sGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(MENU_STAR_COUNT * 3);
    for (let i = 0; i < MENU_STAR_COUNT; i++) {
      const r = 38 + rng() * 68;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      sPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      sPos[i * 3 + 1] = r * Math.cos(phi);
      sPos[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 8;
    }
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));

    const dGeo = new THREE.BufferGeometry();
    const dPos = new Float32Array(MENU_DUST_COUNT * 3);
    for (let i = 0; i < MENU_DUST_COUNT; i++) {
      dPos[i * 3] = -2 + rng() * 11;
      dPos[i * 3 + 1] = -2.5 + rng() * 5.5;
      dPos[i * 3 + 2] = -8 + rng() * 7;
    }
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));

    return { starGeo: sGeo, dustGeo: dGeo };
  }, []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
      dustGeo.dispose();
    };
  }, [starGeo, dustGeo]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    if (shipGroupRef.current) {
      shipGroupRef.current.position.y = 0.12 + Math.sin(t * 0.85) * 0.14;
      shipGroupRef.current.rotation.y = 0.55 + Math.sin(t * 0.25) * 0.16;
      shipGroupRef.current.rotation.z = -0.08 + Math.sin(t * 0.5) * 0.032;
      shipGroupRef.current.rotation.x = 0.1 + Math.cos(t * 0.38) * 0.025;
    }

    // Organic pulsing plasma thruster plumes
    const pulse = 0.92 + Math.sin(t * 16.0) * 0.08 + Math.cos(t * 27.0) * 0.04;
    if (plumeLeftRef.current) {
      plumeLeftRef.current.scale.set(1, pulse, 1);
    }
    if (plumeRightRef.current) {
      plumeRightRef.current.scale.set(1, 0.95 + Math.cos(t * 18.0) * 0.09, 1);
    }

    // Subtle dynamic rim-light sweep across Vanguard hull
    if (rimLightRef.current) {
      rimLightRef.current.position.x = 3.4 + Math.sin(t * 0.55) * 0.9;
      rimLightRef.current.intensity = 3.4 + Math.sin(t * 1.4) * 0.45;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.14;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= dt * 0.08;
    }
    if (starsRef.current) {
      starsRef.current.rotation.y += dt * 0.005;
    }
    if (dustRef.current) {
      dustRef.current.position.x = Math.sin(t * 0.15) * 0.35;
      dustRef.current.position.y = Math.cos(t * 0.18) * 0.18;
    }
  });

  const accentHex = skin?.accentColor || '#22d3ee';

  return (
    <group>
      <color attach="background" args={['#040b16']} />
      <fogExp2 attach="fog" args={['#040b16', 0.018]} />

      {/* Calibrated 3-point cinematic lighting rig with Directional Key Light */}
      <hemisphereLight args={['#38bdf8', '#040b16', 0.72]} />
      <directionalLight position={[-3, 6, 5]} intensity={2.2} color="#e2f1ff" />
      <directionalLight position={[6, 3, -4]} intensity={1.5} color="#22d3ee" />
      <pointLight ref={rimLightRef} position={[3.6, 1.4, -2.4]} intensity={3.4} distance={15} color="#22d3ee" />
      <pointLight position={[1.4, -1.2, -3.5]} intensity={1.2} distance={10} color="#f59e0b" />

      {/* Volumetric overhead hangar god-ray illuminating the Vanguard MK-IV */}
      <VolumetricLightShafts
        shafts={[
          {
            position: [2.75, 2.8, -4.6],
            rotation: [0.06, 0, -0.14],
            topRadius: 0.7,
            bottomRadius: 3.4,
            height: 9.5,
            color: '#22d3ee',
            opacity: 0.14,
          },
        ]}
      />

      {/* Calm distant starfield */}
      <points ref={starsRef} geometry={starGeo}>
        <pointsMaterial
          color="#cbd5e1"
          size={0.18}
          transparent
          opacity={0.78}
          depthWrite={false}
          fog={false}
        />
      </points>

      {/* Ambient micro-dust particles drifting in the right showcase volume */}
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial
          color="#22d3ee"
          size={0.055}
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Distant planetary horizon on lower-right with dual atmospheric rim */}
      <group position={[11, -14.5, -26]}>
        <mesh>
          <sphereGeometry args={[14.5, 48, 48]} />
          <meshStandardMaterial color="#08162c" roughness={0.72} metalness={0.18} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[15.1, 48, 48]} />
          <meshBasicMaterial
            color="#22d3ee"
            transparent
            opacity={0.18}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>

      {/* Hero Vanguard MK-IV on the right side of the frame */}
      <group position={[2.75, 0.1, -4.6]}>
        <group ref={shipGroupRef} rotation={[0.1, 0.55, -0.08]}>
          {shipModel && (
            <>
              <primitive object={shipModel} scale={[0.74, 0.74, 0.74]} rotation={[0, 0, 0]} />
              {/* Twin animated plasma thruster plumes */}
              <mesh ref={plumeLeftRef} position={[-0.32, 0.04, -0.98]} rotation={[-Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.12, 0.58, 10]} />
                <meshBasicMaterial
                  color={accentHex}
                  transparent
                  opacity={0.82}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
              <mesh ref={plumeRightRef} position={[0.32, 0.04, -0.98]} rotation={[-Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.12, 0.58, 10]} />
                <meshBasicMaterial
                  color={accentHex}
                  transparent
                  opacity={0.82}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            </>
          )}
        </group>

        {/* Precision orbital docking telemetry rings & Planar Reflection pad beneath the ship */}
        <group position={[0, -1.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {enableReflections && (
            <mesh position={[0, 0, -0.02]}>
              <circleGeometry args={[2.25, 48]} />
              <MeshReflectorMaterial
                blur={[240, 80]}
                resolution={256}
                mixBlur={0.85}
                mixStrength={1.6}
                roughness={0.28}
                depthScale={0.6}
                color="#071324"
                metalness={0.75}
                mirror={0.55}
              />
            </mesh>
          )}
          <mesh>
            <ringGeometry args={[1.82, 1.88, 64]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.36} toneMapped={false} />
          </mesh>
          <mesh ref={ringRef}>
            <ringGeometry args={[2.28, 2.33, 64, 1, 0, Math.PI * 1.25]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.22} toneMapped={false} />
          </mesh>
          <mesh ref={outerRingRef}>
            <ringGeometry args={[2.62, 2.65, 64, 1, 0, Math.PI * 0.7]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.28} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
