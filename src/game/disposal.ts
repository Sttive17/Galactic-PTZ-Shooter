import * as THREE from 'three';

const TEXTURE_KEYS = [
  'map',
  'bumpMap',
  'roughnessMap',
  'metalnessMap',
  'normalMap',
  'emissiveMap',
  'alphaMap',
  'aoMap',
  'lightMap',
  'envMap',
] as const;

function isSharedCacheResource(resource: { userData?: Record<string, unknown> } | null | undefined): boolean {
  return Boolean(resource?.userData?.__sharedCache);
}

function disposeMaterial(mat: THREE.Material): void {
  if (isSharedCacheResource(mat)) return;

  const matRecord = mat as unknown as Record<string, unknown>;
  for (const key of TEXTURE_KEYS) {
    const tex = matRecord[key];
    if (tex && typeof tex === 'object' && (tex as THREE.Texture).isTexture) {
      const texture = tex as THREE.Texture;
      if (!isSharedCacheResource(texture)) {
        texture.dispose();
      }
    }
  }

  mat.dispose();
}

export function disposeObject3D(root: THREE.Object3D | null | undefined): void {
  if (!root) return;

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !isSharedCacheResource(mesh.geometry)) {
      mesh.geometry.dispose();
    }

    const material = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (!material) return;

    if (Array.isArray(material)) {
      for (const m of material) {
        if (m) disposeMaterial(m);
      }
    } else {
      disposeMaterial(material);
    }
  });
}

export function disposeMixer(
  mixer: THREE.AnimationMixer | null | undefined,
  root?: THREE.Object3D | null
): void {
  if (!mixer) return;
  mixer.stopAllAction();
  const targetRoot = root ?? mixer.getRoot();
  if (targetRoot) {
    mixer.uncacheRoot(targetRoot);
  }
}
