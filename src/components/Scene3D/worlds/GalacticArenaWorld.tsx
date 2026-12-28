import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARENA_CENTER_Z, ARENA_PERIMETER_RADIUS } from '../../../game/config';
import { InstancedBoxGroup, ModelProp } from './shared';
import {
  LANDMARK_ANGLES_6,
  LANDMARK_ANGLES_8,
  type InstanceTransform,
  type WorldMaterialProps,
} from './worldConstants';

const PILLAR_COUNT = 16;
const DOME_ARCH_ROTATIONS = [0, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75];
const CONDUIT_TOWER_ANGLES = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];

const BiomeLandmarks = ({
  theme,
  wallMat,
  crateMat,
  primaryGlowMat,
  secondaryGlowMat,
}: WorldMaterialProps) => {
  const centerGroupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    if (centerGroupRef.current) {
      centerGroupRef.current.rotation.y += dt * 0.36;
      centerGroupRef.current.position.y = 32 + Math.sin(t * 1.1) * 0.6;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += dt * 0.65;
    if (ring2Ref.current) ring2Ref.current.rotation.x -= dt * 0.52;
    if (ring3Ref.current) ring3Ref.current.rotation.y += dt * 0.74;
  });

  const rimRadius = ARENA_PERIMETER_RADIUS - 6; // 72m perimeter landmark ring

  switch (theme.architecture) {
    case 'LAB_BUNKER':
    case 'ORBITAL_HANGAR':
      return (
        <group>
          <ModelProp modelKey="HANGAR_WALL" scale={5.2} position={[-66, 0, -40]} rotation={[0, 0.35, 0]} />
          <ModelProp modelKey="HANGAR_WALL" scale={5.2} position={[66, 0, -40]} rotation={[0, -0.35, 0]} />
          <ModelProp modelKey="HANGAR_DOOR" scale={5.0} position={[0, 0, -76]} />
          <ModelProp modelKey="HANGAR_COLUMN" scale={4.2} position={[-44, 0, -24]} />
          <ModelProp modelKey="HANGAR_COLUMN" scale={4.2} position={[44, 0, -24]} />
          <ModelProp modelKey="HANGAR_FLOOR" scale={[3.6, 1, 3.6]} position={[-40, 0.02, -20]} />
          <ModelProp modelKey="HANGAR_FLOOR" scale={[3.6, 1, 3.6]} position={[40, 0.02, -20]} />
          <ModelProp modelKey="CONTAINER" scale={2.4} position={[-58, 0, 14]} rotation={[0, 0.4, 0]} />
          <ModelProp modelKey="CONTAINER_TALL" scale={2.4} position={[58, 0, 14]} rotation={[0, -0.4, 0]} />
          <ModelProp modelKey="TURRET_DEFENSE" scale={2.5} position={[-34, 0.1, -18]} rotation={[0, 0.4, 0]} />
          <ModelProp modelKey="TURRET_DEFENSE" scale={2.5} position={[34, 0.1, -18]} rotation={[0, -0.4, 0]} />
          <ModelProp modelKey="POWER_GENERATOR" scale={2.8} position={[0, 0.1, -64]} />

          <group position={[0, 29, ARENA_CENTER_Z]}>
            <group ref={centerGroupRef} position={[0, 3, 0]}>
              <mesh>
                <icosahedronGeometry args={[4.8, 2]} />
                <meshBasicMaterial
                  color={theme.primaryGlow}
                  wireframe
                  transparent
                  opacity={0.34}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[2.2, 16, 16]} />
                <meshBasicMaterial
                  color={theme.secondaryGlow}
                  transparent
                  opacity={0.28}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            </group>
            <mesh ref={ring1Ref} rotation={[Math.PI * 0.32, 0.4, 0]}>
              <torusGeometry args={[7.2, 0.1, 8, 48]} />
              <meshBasicMaterial color={theme.primaryGlow} transparent opacity={0.62} toneMapped={false} />
            </mesh>
            <mesh ref={ring2Ref} rotation={[-Math.PI * 0.28, -0.3, 0.5]}>
              <torusGeometry args={[8.8, 0.08, 8, 48]} />
              <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.48} toneMapped={false} />
            </mesh>
          </group>
        </group>
      );

    case 'ICE_CITADEL':
      return (
        <group>
          {LANDMARK_ANGLES_8.map((ang, i) => {
            const x = Math.cos(ang) * rimRadius;
            const z = Math.sin(ang) * rimRadius + ARENA_CENTER_Z;
            const rotY = -ang + Math.PI / 2;
            const h = 22 + (i % 3) * 5;
            return (
              <group key={`ice-${i}`} position={[x, 0, z]} rotation={[0.14, rotY, 0]}>
                <mesh position={[0, h / 2, 0]}>
                  <coneGeometry args={[2.8, h, 6]} />
                  <meshStandardMaterial
                    color="#bae6fd"
                    emissive={theme.primaryGlow}
                    emissiveIntensity={0.35}
                    transparent
                    opacity={0.72}
                    roughness={0.1}
                    metalness={0.15}
                  />
                </mesh>
                <mesh position={[0, h * 0.38, 1.3]} material={i % 2 === 0 ? primaryGlowMat : secondaryGlowMat}>
                  <boxGeometry args={[0.22, h * 0.55, 0.14]} />
                </mesh>
              </group>
            );
          })}
          <ModelProp modelKey="CRYSTAL_CLUSTER" scale={3.0} position={[-46, 0, -24]} />
          <ModelProp modelKey="CRYSTAL_CLUSTER" scale={3.0} position={[46, 0, -24]} />
          <group ref={centerGroupRef} position={[0, 32, -18]}>
            <mesh scale={[1, 1.65, 1]}>
              <octahedronGeometry args={[3.6, 0]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive={theme.primaryGlow}
                emissiveIntensity={0.75}
                transparent
                opacity={0.82}
                roughness={0.08}
                metalness={0.15}
              />
            </mesh>
            <mesh ref={ring1Ref} rotation={[Math.PI / 2.2, 0, 0]}>
              <torusGeometry args={[6.8, 0.12, 8, 48]} />
              <meshBasicMaterial color={theme.secondaryGlow} toneMapped={false} />
            </mesh>
          </group>
        </group>
      );

    case 'LAVA_FORTRESS':
      return (
        <group>
          {[
            { pos: [-38, 0.03, ARENA_CENTER_Z] as [number, number, number], args: [1.5, 0.02, 110] as [number, number, number], col: theme.primaryGlow },
            { pos: [38, 0.03, ARENA_CENTER_Z] as [number, number, number], args: [1.5, 0.02, 110] as [number, number, number], col: theme.primaryGlow },
            { pos: [0, 0.03, -52] as [number, number, number], args: [110, 0.02, 1.6] as [number, number, number], col: theme.secondaryGlow },
          ].map((river, idx) => (
            <mesh key={`lava-river-${idx}`} position={river.pos}>
              <boxGeometry args={river.args} />
              <meshBasicMaterial color={river.col} transparent opacity={0.85} toneMapped={false} />
            </mesh>
          ))}
          {LANDMARK_ANGLES_8.map((ang, i) => {
            const x = Math.cos(ang) * rimRadius;
            const z = Math.sin(ang) * rimRadius + ARENA_CENTER_Z;
            const rotY = -ang + Math.PI / 2;
            return (
              <group key={`lava-spire-${i}`} position={[x, 0, z]} rotation={[-0.12, rotY, 0]}>
                <mesh position={[0, 12, 0]} material={wallMat}>
                  <cylinderGeometry args={[1.2, 3.4, 24, 5]} />
                </mesh>
                <mesh position={[0, 10, 1.55]} material={i % 2 === 0 ? primaryGlowMat : secondaryGlowMat}>
                  <boxGeometry args={[0.38, 17, 0.2]} />
                </mesh>
              </group>
            );
          })}
          <group ref={centerGroupRef} position={[0, 32, -18]}>
            <mesh ref={ring1Ref} rotation={[Math.PI * 0.45, 0, 0]} material={primaryGlowMat}>
              <torusGeometry args={[8.8, 0.26, 8, 48]} />
            </mesh>
            <mesh>
              <octahedronGeometry args={[3.0, 0]} />
              <meshBasicMaterial color={theme.secondaryGlow} wireframe toneMapped={false} />
            </mesh>
          </group>
        </group>
      );

    case 'SOLAR_FOUNDRY':
      return (
        <group>
          {LANDMARK_ANGLES_6.map((ang, i) => {
            const x = Math.cos(ang) * (rimRadius - 4);
            const z = Math.sin(ang) * (rimRadius - 4) + ARENA_CENTER_Z;
            const rotY = -ang + Math.PI / 2;
            return (
              <group key={`solar-sail-${i}`} position={[x, 26, z]} rotation={[0.45, rotY, 0]}>
                <mesh material={wallMat}>
                  <boxGeometry args={[13, 6.4, 0.45]} />
                </mesh>
                <mesh position={[0, 0, 0.28]} material={i % 2 === 0 ? primaryGlowMat : secondaryGlowMat}>
                  <boxGeometry args={[11.4, 0.22, 0.12]} />
                </mesh>
                <mesh position={[0, -2.5, 0.28]} material={secondaryGlowMat}>
                  <boxGeometry args={[11.4, 0.18, 0.12]} />
                </mesh>
              </group>
            );
          })}
          <mesh position={[-42, 0.03, ARENA_CENTER_Z]}>
            <boxGeometry args={[0.9, 0.02, 104]} />
            <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.75} toneMapped={false} />
          </mesh>
          <mesh position={[42, 0.03, ARENA_CENTER_Z]}>
            <boxGeometry args={[0.9, 0.02, 104]} />
            <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.75} toneMapped={false} />
          </mesh>
        </group>
      );

    case 'BIO_DOME':
      return (
        <group>
          {LANDMARK_ANGLES_6.map((ang, i) => {
            const x = Math.cos(ang) * rimRadius;
            const z = Math.sin(ang) * rimRadius + ARENA_CENTER_Z;
            const rotY = -ang + Math.PI / 2;
            return (
              <group key={`bio-flora-${i}`} position={[x, 0, z]} rotation={[0.18, rotY, 0]}>
                <mesh position={[0, 10, 0]} material={crateMat}>
                  <cylinderGeometry args={[0.7, 1.8, 20, 8]} />
                </mesh>
                <mesh position={[0, 20.5, 1.5]}>
                  <sphereGeometry args={[2.1, 14, 14]} />
                  <meshStandardMaterial
                    color={theme.secondaryGlow}
                    emissive={theme.primaryGlow}
                    emissiveIntensity={2.4}
                    roughness={0.25}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            );
          })}
          <group ref={centerGroupRef} position={[0, 31, -14]}>
            <mesh>
              <torusKnotGeometry args={[2.6, 0.34, 64, 10]} />
              <meshBasicMaterial color={theme.secondaryGlow} wireframe transparent opacity={0.55} toneMapped={false} />
            </mesh>
          </group>
        </group>
      );

    case 'VOID_MONOLITHS':
      return (
        <group>
          {LANDMARK_ANGLES_8.map((ang, i) => {
            const x = Math.cos(ang) * rimRadius;
            const z = Math.sin(ang) * rimRadius + ARENA_CENTER_Z;
            const rotY = -ang + Math.PI / 2;
            return (
              <group key={`void-mono-${i}`} position={[x, 14 + (i % 2) * 3, z]} rotation={[0.08, rotY, (i % 2 === 0 ? 1 : -1) * 0.08]}>
                <mesh material={wallMat}>
                  <boxGeometry args={[3.4, 17, 1.4]} />
                </mesh>
                <mesh position={[0, 0, 0.78]} material={primaryGlowMat}>
                  <boxGeometry args={[0.25, 14, 0.1]} />
                </mesh>
                <mesh position={[0, -7, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[2.8, 0.1, 8, 28]} />
                  <meshBasicMaterial color={theme.secondaryGlow} toneMapped={false} />
                </mesh>
              </group>
            );
          })}
          <group ref={centerGroupRef} position={[0, 32, -18]}>
            <mesh>
              <dodecahedronGeometry args={[3.4, 0]} />
              <meshBasicMaterial color={theme.primaryGlow} wireframe toneMapped={false} />
            </mesh>
            <mesh ref={ring1Ref} rotation={[Math.PI * 0.35, 0.3, 0]}>
              <torusGeometry args={[7.4, 0.14, 8, 48]} />
              <meshBasicMaterial color={theme.secondaryGlow} toneMapped={false} />
            </mesh>
          </group>
        </group>
      );

    case 'PLASMA_REACTOR':
      return (
        <group>
          <group ref={centerGroupRef} position={[0, 32, -18]}>
            <mesh>
              <sphereGeometry args={[3.0, 20, 20]} />
              <meshBasicMaterial color={theme.primaryGlow} toneMapped={false} />
            </mesh>
            <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]} material={primaryGlowMat}>
              <torusGeometry args={[6.6, 0.25, 10, 48]} />
            </mesh>
            <mesh ref={ring2Ref} rotation={[0.4, Math.PI / 3, 0]} material={secondaryGlowMat}>
              <torusGeometry args={[8.4, 0.22, 10, 48]} />
            </mesh>
            <mesh ref={ring3Ref} rotation={[-0.4, -Math.PI / 3, 0]} material={primaryGlowMat}>
              <torusGeometry args={[10.2, 0.18, 10, 48]} />
            </mesh>
          </group>
          {LANDMARK_ANGLES_6.map((ang, i) => {
            const x = Math.cos(ang) * rimRadius;
            const z = Math.sin(ang) * rimRadius + ARENA_CENTER_Z;
            return (
              <mesh key={`plasma-beam-${i}`} position={[x, 18, z]}>
                <cylinderGeometry args={[0.38, 0.38, 36, 10]} />
                <meshBasicMaterial
                  color={i % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow}
                  transparent
                  opacity={0.55}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
        </group>
      );

    case 'QUANTUM_MATRIX':
      return (
        <group>
          {LANDMARK_ANGLES_8.map((ang, i) => {
            const x = Math.cos(ang) * (rimRadius - 2);
            const z = Math.sin(ang) * (rimRadius - 2) + ARENA_CENTER_Z;
            return (
              <group key={`q-node-${i}`} position={[x, 18 + (i % 2) * 4, z]} rotation={[0.4, ang, 0.4]}>
                <mesh>
                  <octahedronGeometry args={[3.0, 0]} />
                  <meshBasicMaterial
                    color={i % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow}
                    wireframe
                    toneMapped={false}
                  />
                </mesh>
              </group>
            );
          })}
          <group ref={centerGroupRef} position={[0, 32, -18]}>
            <mesh>
              <boxGeometry args={[6.0, 6.0, 6.0]} />
              <meshBasicMaterial color={theme.primaryGlow} wireframe toneMapped={false} />
            </mesh>
            <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
              <boxGeometry args={[4.0, 4.0, 4.0]} />
              <meshBasicMaterial color={theme.secondaryGlow} wireframe toneMapped={false} />
            </mesh>
          </group>
        </group>
      );

    case 'CANYON_OUTPOST':
      return (
        <group>
          {LANDMARK_ANGLES_8.map((ang, i) => {
            const x = Math.cos(ang) * (rimRadius + 2);
            const z = Math.sin(ang) * (rimRadius + 2) + ARENA_CENTER_Z;
            const rotY = -ang + Math.PI / 2;
            return (
              <group key={`mesa-${i}`} position={[x, 0, z]} rotation={[0, rotY, 0]}>
                <mesh position={[0, 4.5, 0]} material={crateMat}>
                  <boxGeometry args={[10.5, 9, 6.5]} />
                </mesh>
                <mesh position={[0, 11.5, -0.8]} material={wallMat}>
                  <boxGeometry args={[7.2, 5, 4.6]} />
                </mesh>
                <mesh position={[0, 16.5, -0.8]}>
                  <cylinderGeometry args={[0.12, 0.24, 5, 6]} />
                  <meshBasicMaterial color={theme.secondaryGlow} toneMapped={false} />
                </mesh>
              </group>
            );
          })}
          <ModelProp modelKey="CONTAINER" scale={2.3} position={[-48, 0, 10]} rotation={[0, 0.5, 0]} />
          <ModelProp modelKey="ROVER" scale={2.5} position={[48, 0, 14]} rotation={[0, -0.5, 0]} />
        </group>
      );

    case 'ASTRAL_TEMPLE':
      return (
        <group>
          {LANDMARK_ANGLES_8.map((ang, i) => {
            const x = Math.cos(ang) * rimRadius;
            const z = Math.sin(ang) * rimRadius + ARENA_CENTER_Z;
            return (
              <group key={`astral-col-${i}`} position={[x, 0, z]}>
                <mesh position={[0, 12, 0]} material={wallMat}>
                  <cylinderGeometry args={[1.45, 1.75, 24, 12]} />
                </mesh>
                <mesh position={[0, 25.8, 0]}>
                  <octahedronGeometry args={[1.7, 0]} />
                  <meshBasicMaterial color={i % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow} toneMapped={false} />
                </mesh>
              </group>
            );
          })}
          <group ref={centerGroupRef} position={[0, 32, -16]}>
            <mesh ref={ring1Ref} rotation={[Math.PI * 0.25, 0.3, 0]}>
              <torusGeometry args={[11.0, 0.22, 10, 64]} />
              <meshBasicMaterial color={theme.primaryGlow} toneMapped={false} />
            </mesh>
            <mesh ref={ring2Ref} rotation={[-Math.PI * 0.35, 0.2, 0.5]}>
              <torusGeometry args={[8.2, 0.18, 10, 64]} />
              <meshBasicMaterial color={theme.secondaryGlow} toneMapped={false} />
            </mesh>
            <mesh ref={ring3Ref}>
              <torusGeometry args={[5.4, 0.14, 10, 48]} />
              <meshBasicMaterial color={theme.primaryGlow} toneMapped={false} />
            </mesh>
          </group>
        </group>
      );

    default:
      return null;
  }
};

export interface GalacticArenaWorldProps extends WorldMaterialProps {
  wireframeMaterial: THREE.MeshBasicMaterial;
  solidMaterial: THREE.MeshStandardMaterial;
}

export const GalacticArenaWorld = ({
  theme,
  wallMat,
  crateMat,
  primaryGlowMat,
  secondaryGlowMat,
  wireframeMaterial,
  solidMaterial,
}: GalacticArenaWorldProps) => {
  const ceilingRingRef = useRef<THREE.Group>(null);
  const radarLeftRef = useRef<THREE.Group>(null);
  const radarRightRef = useRef<THREE.Group>(null);
  const conduitRingRefs = useRef<(THREE.Mesh | null)[]>([]);

  // 105m Geodesic Dome enclosing the expanded 72m/78m arena
  const domeGeometry = useMemo(() => new THREE.IcosahedronGeometry(105, 2), []);
  useEffect(() => () => domeGeometry.dispose(), [domeGeometry]);

  const { pillarBodies, pillarBases, pillarStrips } = useMemo(() => {
    const bodies: InstanceTransform[] = [];
    const bases: InstanceTransform[] = [];
    const strips: InstanceTransform[] = [];
    const radius = ARENA_PERIMETER_RADIUS; // 78m
    for (let i = 0; i < PILLAR_COUNT; i++) {
      const angle = (i / PILLAR_COUNT) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius + ARENA_CENTER_Z;
      const rotY = -angle + Math.PI / 2;
      const fwdX = Math.sin(rotY);
      const fwdZ = Math.cos(rotY);
      bodies.push({ pos: [x, 19, z], scale: [3.4, 38, 4.6], rot: [0, rotY, 0] });
      bases.push({ pos: [x + fwdX * 1.2, 2, z + fwdZ * 1.2], scale: [4.6, 4, 3.4], rot: [0, rotY, 0] });
      strips.push({ pos: [x + fwdX * 2.4, 19, z + fwdZ * 2.4], scale: [0.35, 30, 0.16], rot: [0, rotY, 0] });
    }
    return { pillarBodies: bodies, pillarBases: bases, pillarStrips: strips };
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (ceilingRingRef.current) ceilingRingRef.current.rotation.y += dt * 0.18;
    if (radarLeftRef.current) radarLeftRef.current.rotation.y += dt * 0.65;
    if (radarRightRef.current) radarRightRef.current.rotation.y -= dt * 0.55;

    for (let i = 0; i < conduitRingRefs.current.length; i++) {
      const ring = conduitRingRefs.current[i];
      if (!ring) continue;
      const cycle = (t * 0.38 + i * 0.25) % 1;
      ring.position.y = 2 + cycle * 26;
      ring.scale.setScalar(1 + Math.sin(cycle * Math.PI) * 0.22);
    }
  });

  return (
    <group>
      {/* 105m Geodesic Dome Shell */}
      <mesh geometry={domeGeometry} material={solidMaterial} position={[0, -5, ARENA_CENTER_Z]} />
      <mesh geometry={domeGeometry} material={wireframeMaterial} position={[0, -5, ARENA_CENTER_Z]} scale={0.99} />

      {/* 3 Subtle Angled Volumetric Ceiling Light Shafts */}
      {[
        { pos: [-26, 32, -26] as [number, number, number], rot: [0.18, 0, -0.22] as [number, number, number], color: theme.primaryGlow },
        { pos: [26, 32, -28] as [number, number, number], rot: [0.18, 0, 0.22] as [number, number, number], color: theme.secondaryGlow },
        { pos: [0, 34, -44] as [number, number, number], rot: [-0.2, 0, 0] as [number, number, number], color: theme.primaryGlow },
      ].map((shaft, idx) => (
        <mesh key={`shaft-${idx}`} position={shaft.pos} rotation={shaft.rot}>
          <coneGeometry args={[14, 62, 20, 1, true]} />
          <meshBasicMaterial
            color={shaft.color}
            transparent
            opacity={0.045}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* 4 Glowing Geodesic Dome Arch Ribs (103.5m radius) */}
      {DOME_ARCH_ROTATIONS.map((rotY, idx) => (
        <group key={`arch-${idx}`} position={[0, -5, ARENA_CENTER_Z]} rotation={[0, rotY, 0]}>
          <mesh>
            <torusGeometry args={[103.5, 0.38, 8, 64, Math.PI]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow}
              transparent
              opacity={0.38}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Biome-Specific Signature 3D Architecture & Landmarks */}
      <BiomeLandmarks
        theme={theme}
        wallMat={wallMat}
        crateMat={crateMat}
        primaryGlowMat={primaryGlowMat}
        secondaryGlowMat={secondaryGlowMat}
      />

      {/* Instanced Perimeter Hangar Pillars (78m ring, 3 draw calls total) */}
      <InstancedBoxGroup items={pillarBodies} material={wallMat} castShadow receiveShadow />
      <InstancedBoxGroup items={pillarBases} material={crateMat} />
      <InstancedBoxGroup items={pillarStrips} material={primaryGlowMat} />

      {/* Antigravity Monoliths at 68m radius */}
      {LANDMARK_ANGLES_6.slice(0, 2).map((ang, idx) => {
        const mx = Math.cos(ang + 0.3) * 68;
        const mz = Math.sin(ang + 0.3) * 68 + ARENA_CENTER_Z;
        return (
          <group key={`monolith-${idx}`} position={[mx, 12, mz]} rotation={[0.08, ang, 0.05]}>
            <mesh castShadow>
              <boxGeometry args={[2.4, 13, 1.8]} />
              <meshStandardMaterial color="#090d16" metalness={0.92} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0, 0.95]}>
              <boxGeometry args={[0.3, 11, 0.05]} />
              <meshBasicMaterial color={idx % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow} toneMapped={false} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[2.8, 0.06, 8, 24]} />
              <meshBasicMaterial color={theme.primaryGlow} transparent opacity={0.65} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* Perimeter Energy Conduit Towers at 75m radius */}
      {CONDUIT_TOWER_ANGLES.slice(0, 2).map((angle, idx) => {
        const tx = Math.cos(angle) * 75;
        const tz = Math.sin(angle) * 75 + ARENA_CENTER_Z;
        const ringColor = idx % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow;
        return (
          <group key={`conduit-tower-${idx}`} position={[tx, 0, tz]}>
            <mesh position={[0, 1.4, 0]} material={wallMat} castShadow>
              <cylinderGeometry args={[2.0, 2.6, 2.8, 8]} />
            </mesh>
            <mesh position={[0, 15, 0]}>
              <cylinderGeometry args={[0.55, 0.55, 26, 12]} />
              <meshBasicMaterial color={ringColor} transparent opacity={0.75} toneMapped={false} />
            </mesh>
            <mesh position={[0, 28.5, 0]} material={crateMat}>
              <cylinderGeometry args={[1.6, 1.2, 1.8, 8]} />
            </mesh>
            <mesh
              ref={(el) => {
                conduitRingRefs.current[idx] = el;
              }}
              position={[0, 6, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[1.45, 0.14, 8, 24]} />
              <meshBasicMaterial color={ringColor} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* Elevated Perimeter Catwalk Ring (76m radius) */}
      <mesh position={[0, 24, ARENA_CENTER_Z]} rotation={[Math.PI / 2, 0, 0]} material={wallMat}>
        <torusGeometry args={[76, 0.95, 8, 48]} />
      </mesh>
      <mesh position={[0, 24.8, ARENA_CENTER_Z]} rotation={[Math.PI / 2, 0, 0]} material={primaryGlowMat}>
        <torusGeometry args={[75.0, 0.12, 6, 48]} />
      </mesh>

      {/* Overhead Rotating Holographic Ceiling Core */}
      <group ref={ceilingRingRef} position={[0, 46, -36]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={wallMat}>
          <torusGeometry args={[20, 0.85, 8, 32]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={primaryGlowMat}>
          <torusGeometry args={[17, 0.18, 6, 32]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={secondaryGlowMat}>
          <torusGeometry args={[10, 0.14, 6, 24]} />
        </mesh>
      </group>

      {/* Left & Right Tactical Radar Towers at 60m */}
      <group position={[-56, 0, -54]}>
        <mesh position={[0, 10, 0]} material={wallMat} castShadow>
          <cylinderGeometry args={[1.3, 2.6, 20, 8]} />
        </mesh>
        <group ref={radarLeftRef} position={[0, 21, 0]}>
          <mesh rotation={[0.4, 0, 0]} material={crateMat}>
            <cylinderGeometry args={[4.5, 1.0, 1.4, 12, 1, true]} />
          </mesh>
          <mesh position={[0, 1.2, 0]} material={primaryGlowMat}>
            <sphereGeometry args={[0.45, 10, 10]} />
          </mesh>
        </group>
      </group>
      <group position={[56, 0, -54]}>
        <mesh position={[0, 10, 0]} material={wallMat} castShadow>
          <cylinderGeometry args={[1.3, 2.6, 20, 8]} />
        </mesh>
        <group ref={radarRightRef} position={[0, 21, 0]}>
          <mesh rotation={[0.4, 0, 0]} material={crateMat}>
            <cylinderGeometry args={[4.5, 1.0, 1.4, 12, 1, true]} />
          </mesh>
          <mesh position={[0, 1.2, 0]} material={secondaryGlowMat}>
            <sphereGeometry args={[0.45, 10, 10]} />
          </mesh>
        </group>
      </group>

      {/* CHAPTER V FOCAL POINT: Alien Omega Nexus Crystal Spire */}
      <hemisphereLight args={['#22d3ee', '#040b16', 0.5]} />
      <group position={[0, 0, -66]}>
        <ModelProp modelKey="CRYSTAL_LARGE" scale={4.2} position={[0, 0, 0]} />
        <ModelProp modelKey="CRYSTAL_CLUSTER" scale={3.2} position={[-6.5, 0, 3]} rotation={[0, 0.5, 0]} />
        <ModelProp modelKey="CRYSTAL_CLUSTER" scale={3.2} position={[6.5, 0, 3]} rotation={[0, -0.5, 0]} />
        <mesh position={[0, 14, 0]}>
          <cylinderGeometry args={[0.4, 1.1, 28, 12, 1, true]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <pointLight position={[0, 9, 4]} intensity={45} distance={64} decay={1.5} color="#f59e0b" />
        <pointLight position={[0, 16, 2]} intensity={32} distance={54} decay={1.6} color="#22d3ee" />
      </group>
    </group>
  );
};
