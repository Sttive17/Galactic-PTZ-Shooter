import type * as THREE from 'three';
import type { MapTheme } from '../../../types/game';

export const LANDMARK_ANGLES_8 = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
export const LANDMARK_ANGLES_6 = Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2);

export function makeDeterministicPrng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WorldMaterialProps {
  theme: MapTheme;
  wallMat: THREE.MeshStandardMaterial;
  crateMat: THREE.MeshStandardMaterial;
  primaryGlowMat: THREE.MeshStandardMaterial;
  secondaryGlowMat: THREE.MeshStandardMaterial;
}

export interface InstanceTransform {
  pos: [number, number, number];
  scale: [number, number, number];
  rot?: [number, number, number];
}

export const SKY_DOME_VERTEX = `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const EARTH_SKY_FRAGMENT = `
  varying vec3 vWorldDir;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSunGlow;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float up = clamp(dir.y, 0.0, 1.0);
    vec3 sky = mix(uHorizon, uZenith, pow(up, 0.55));
    vec3 sunDir = normalize(vec3(0.45, 0.48, -0.75));
    float sunAmt = max(0.0, dot(dir, sunDir));
    sky += uSunGlow * pow(sunAmt, 8.0) * 0.42;
    gl_FragColor = vec4(sky, 1.0);
  }
`;

export const LAUNCH_SKY_FRAGMENT = `
  varying vec3 vWorldDir;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSunGlow;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = smoothstep(-0.08, 0.58, dir.y);
    vec3 sky = mix(uHorizon, uZenith, h);
    float band = exp(-abs(dir.y - 0.04) * 7.5);
    sky += uSunGlow * band * 0.52;
    gl_FragColor = vec4(sky, 1.0);
  }
`;
