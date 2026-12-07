import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { usePreloadedModel } from '../../../game/modelLoader';
import type { ModelKey } from '../../../game/modelLoader';
import type { InstanceTransform } from './worldConstants';

export const ModelProp = ({
  modelKey,
  scale = 1,
  rotation = [0, 0, 0],
  position = [0, 0, 0],
}: {
  modelKey: ModelKey;
  scale?: number | [number, number, number];
  rotation?: [number, number, number];
  position?: [number, number, number];
}) => {
  const model = usePreloadedModel(modelKey);
  if (!model) return null;
  const s: [number, number, number] = Array.isArray(scale) ? scale : [scale, scale, scale];
  return <primitive object={model} scale={s} rotation={rotation} position={position} />;
};

const _instDummy = new THREE.Object3D();

export const InstancedBoxGroup = ({
  items,
  material,
  castShadow = false,
  receiveShadow = false,
}: {
  items: readonly InstanceTransform[];
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      _instDummy.position.set(it.pos[0], it.pos[1], it.pos[2]);
      if (it.rot) {
        _instDummy.rotation.set(it.rot[0], it.rot[1], it.rot[2]);
      } else {
        _instDummy.rotation.set(0, 0, 0);
      }
      _instDummy.scale.set(it.scale[0], it.scale[1], it.scale[2]);
      _instDummy.updateMatrix();
      mesh.setMatrixAt(i, _instDummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      key={items.length}
      ref={meshRef}
      args={[undefined, undefined, items.length]}
      material={material}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
};

export const InstancedCylinderGroup = ({
  items,
  material,
  radialSegments = 8,
  castShadow = false,
  receiveShadow = false,
}: {
  items: readonly InstanceTransform[];
  material: THREE.Material;
  radialSegments?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      _instDummy.position.set(it.pos[0], it.pos[1], it.pos[2]);
      if (it.rot) {
        _instDummy.rotation.set(it.rot[0], it.rot[1], it.rot[2]);
      } else {
        _instDummy.rotation.set(0, 0, 0);
      }
      _instDummy.scale.set(it.scale[0], it.scale[1], it.scale[2]);
      _instDummy.updateMatrix();
      mesh.setMatrixAt(i, _instDummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      key={items.length}
      ref={meshRef}
      args={[undefined, undefined, items.length]}
      material={material}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <cylinderGeometry args={[0.5, 0.5, 1, radialSegments]} />
    </instancedMesh>
  );
};
