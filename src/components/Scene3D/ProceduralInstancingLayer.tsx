import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ARENA_CENTER_Z, ARENA_PERIMETER_RADIUS } from '../../game/config';
import type { MapTheme } from '../../types/game';
import { makeDeterministicPrng } from './worlds/worldConstants';

const PROCEDURAL_COUNT = 108;

/**
 * Procedural GPU-Instanced architectural scatter (single draw call via THREE.InstancedMesh):
 * Generates deterministic perimeter structural pylons, energy bollards, and deck ribs
 * with per-instance color variation via setColorAt().
 */
export const ProceduralInstancingLayer = ({ theme }: { theme: MapTheme }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const { matrices, colors } = useMemo(() => {
    const rng = makeDeterministicPrng(theme.id.length * 1337 + 901);
    const dummy = new THREE.Object3D();
    const matList: THREE.Matrix4[] = [];
    const colList: THREE.Color[] = [];

    const basePalette = [
      new THREE.Color(theme.wallColor),
      new THREE.Color(theme.crateColor),
      new THREE.Color(theme.primaryGlow).lerp(new THREE.Color('#0f172a'), 0.65),
    ];

    for (let i = 0; i < PROCEDURAL_COUNT; i++) {
      const ring = i < 64 ? 0 : 1;
      const angle =
        ring === 0
          ? (i / 64) * Math.PI * 2
          : ((i - 64) / 44) * Math.PI * 2 + 0.07;

      const radius =
        ring === 0
          ? ARENA_PERIMETER_RADIUS - 3.5 + (rng() - 0.5) * 2.2
          : ARENA_PERIMETER_RADIUS - 11.5 + (rng() - 0.5) * 3.0;

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius + ARENA_CENTER_Z;
      const h = ring === 0 ? 1.4 + rng() * 2.8 : 0.45 + rng() * 0.9;
      const w = ring === 0 ? 0.55 + rng() * 0.5 : 0.35 + rng() * 0.35;

      dummy.position.set(x, h / 2, z);
      dummy.rotation.set(0, -angle + Math.PI / 2, 0);
      dummy.scale.set(w, h, w * (1.2 + rng() * 0.5));
      dummy.updateMatrix();
      matList.push(dummy.matrix.clone());

      const c = basePalette[i % basePalette.length].clone();
      c.offsetHSL(0, 0, (rng() - 0.5) * 0.08);
      colList.push(c);
    }

    return { matrices: matList, colors: colList };
  }, [theme.id, theme.wallColor, theme.crateColor, theme.primaryGlow]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < PROCEDURAL_COUNT; i++) {
      mesh.setMatrixAt(i, matrices[i]);
      mesh.setColorAt(i, colors[i]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [matrices, colors]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, PROCEDURAL_COUNT]}
      frustumCulled={false}
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial metalness={0.68} roughness={0.34} />
    </instancedMesh>
  );
};
