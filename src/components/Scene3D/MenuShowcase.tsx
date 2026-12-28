import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePreloadedModel } from '../../game/modelLoader';
import { useGameStore } from '../../game/gameState';
import { SKIN_CATALOG } from '../../game/armory';

const MENU_STAR_COUNT = 750;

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
 * Clean, calm 3D hero showcase for the Main Menu.
 * Left half stays dark abyssal blue for the title & vertical menu;
 * Right half frames the well-lit Vanguard MK-IV ship over a subtle planetary horizon.
 */
export const MenuShowcase = () => {
  const shipModel = usePreloadedModel('PLAYER_SHIP');
  const activeSkin = useGameStore((state) => state.armory.activeSkin);
  const skin = SKIN_CATALOG[activeSkin];

  const shipGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  const starGeo = useMemo(() => {
    const rng = makePrng(40917);
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(MENU_STAR_COUNT * 3);
    for (let i = 0; i < MENU_STAR_COUNT; i++) {
      const r = 38 + rng() * 65;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 8;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => () => starGeo.dispose(), [starGeo]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;

    if (shipGroupRef.current) {
      shipGroupRef.current.position.y = 0.1 + Math.sin(t * 0.85) * 0.14;
      shipGroupRef.current.rotation.y = 0.55 + Math.sin(t * 0.25) * 0.16;
      shipGroupRef.current.rotation.z = -0.08 + Math.sin(t * 0.5) * 0.03;
      shipGroupRef.current.rotation.x = 0.1 + Math.cos(t * 0.38) * 0.025;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.12;
    }
    if (starsRef.current) {
      starsRef.current.rotation.y += dt * 0.006;
    }
  });

  const accentHex = skin?.accentColor || '#22d3ee';

  return (
    <group>
      <color attach="background" args={['#040b16']} />
      <fogExp2 attach="fog" args={['#040b16', 0.018]} />

      {/* Calibrated 3-point hero lighting rig */}
      <hemisphereLight args={['#38bdf8', '#040b16', 0.7]} />
      <directionalLight position={[-3, 6, 5]} intensity={2.1} color="#e2f1ff" />
      <directionalLight position={[6, 3, -4]} intensity={1.4} color="#22d3ee" />
      <pointLight position={[3.6, 1.4, -0.4]} intensity={3.2} distance={14} color="#22d3ee" />
      <pointLight position={[1.4, -1.2, -2.0]} intensity={1.1} distance={9} color="#f59e0b" />

      {/* Calm distant starfield */}
      <points ref={starsRef} geometry={starGeo}>
        <pointsMaterial
          color="#cbd5e1"
          size={0.18}
          transparent
          opacity={0.75}
          depthWrite={false}
          fog={false}
        />
      </points>

      {/* Distant planetary horizon on lower-right for sci-fi depth */}
      <group position={[11, -14.5, -26]}>
        <mesh>
          <sphereGeometry args={[14.5, 48, 48]} />
          <meshStandardMaterial color="#08162c" roughness={0.75} metalness={0.15} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[15.1, 48, 48]} />
          <meshBasicMaterial
            color="#22d3ee"
            transparent
            opacity={0.16}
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
              <primitive object={shipModel} scale={[0.72, 0.72, 0.72]} rotation={[0, 0, 0]} />
              {/* Subtle cyan thruster glow */}
              <mesh position={[-0.32, 0.04, -0.92]} rotation={[-Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.11, 0.45, 10]} />
                <meshBasicMaterial color={accentHex} transparent opacity={0.75} toneMapped={false} />
              </mesh>
              <mesh position={[0.32, 0.04, -0.92]} rotation={[-Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.11, 0.45, 10]} />
                <meshBasicMaterial color={accentHex} transparent opacity={0.75} toneMapped={false} />
              </mesh>
            </>
          )}
        </group>

        {/* Minimal orbital holographic ring beneath the ship */}
        <group position={[0, -1.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[1.85, 1.92, 64]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.32} toneMapped={false} />
          </mesh>
          <mesh ref={ringRef}>
            <ringGeometry args={[2.35, 2.38, 64, 1, 0, Math.PI * 1.35]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.18} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
