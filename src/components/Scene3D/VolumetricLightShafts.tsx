import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const VOLUMETRIC_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const VOLUMETRIC_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    // Soft Fresnel edge attenuation so cone borders never look sharp
    float ndotv = abs(dot(normalize(vNormalWorld), normalize(vViewDir)));
    float edgeFade = pow(ndotv, 1.65);

    // Smooth vertical falloff from light source (top) to floor (bottom)
    float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);

    // Animated subtle atmospheric dust-shimmer bands inside the light shaft
    float dust = 0.82 + 0.18 * sin(vUv.y * 18.0 - uTime * 0.9 + sin(vUv.x * 12.0 + uTime * 0.35));

    float alpha = edgeFade * verticalFade * dust * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export interface VolumetricShaftSpec {
  position: [number, number, number];
  rotation?: [number, number, number];
  topRadius?: number;
  bottomRadius?: number;
  height?: number;
  color?: string;
  opacity?: number;
}

const SingleVolumetricShaft = ({
  position,
  rotation = [0, 0, 0],
  topRadius = 0.9,
  bottomRadius = 4.2,
  height = 18,
  color = '#22d3ee',
  opacity = 0.16,
}: VolumetricShaftSpec) => {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const shaderArgs = useMemo<THREE.ShaderMaterialParameters>(
    () => ({
      vertexShader: VOLUMETRIC_VERTEX,
      fragmentShader: VOLUMETRIC_FRAGMENT,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
        uTime: { value: 0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (!matRef.current) return;
    matRef.current.uniforms.uColor.value.set(color);
    matRef.current.uniforms.uOpacity.value = opacity;
  }, [color, opacity]);

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return (
    <mesh position={position} rotation={rotation}>
      <cylinderGeometry args={[topRadius, bottomRadius, height, 24, 1, true]} />
      <shaderMaterial ref={matRef} args={[shaderArgs]} />
    </mesh>
  );
};

export const VolumetricLightShafts = ({ shafts }: { shafts: VolumetricShaftSpec[] }) => {
  return (
    <group>
      {shafts.map((shaft, idx) => (
        <SingleVolumetricShaft key={`vshaft-${idx}`} {...shaft} />
      ))}
    </group>
  );
};
