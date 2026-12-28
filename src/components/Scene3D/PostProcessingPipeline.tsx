import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Custom Filmic Color Grading ShaderPass:
 * - Subtle S-curve contrast
 * - Sci-fi split toning (cool abyssal-blue shadows, warm neutral/amber highlights)
 * - Balanced saturation lift & gentle lens vignette
 */
const ColorGradingShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uExposure: { value: 1.0 },
    uContrast: { value: 1.06 },
    uSaturation: { value: 1.08 },
    uShadowTint: { value: new THREE.Color('#0c2342') },
    uHighlightTint: { value: new THREE.Color('#fff4e0') },
    uVignette: { value: 0.22 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uExposure;
    uniform float uContrast;
    uniform float uSaturation;
    uniform vec3 uShadowTint;
    uniform vec3 uHighlightTint;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb * uExposure;

      // Filmic contrast around mid-gray
      col = (col - 0.5) * uContrast + 0.5;
      col = max(col, 0.0);

      // Luminance & controlled saturation
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, uSaturation);

      // Subtle cinematic split-toning: cool shadows + warm highlights
      float shadowMask = 1.0 - smoothstep(0.05, 0.45, luma);
      float highlightMask = smoothstep(0.55, 0.95, luma);
      col = mix(col, col * (0.88 + uShadowTint * 0.45), shadowMask * 0.22);
      col = mix(col, col * uHighlightTint, highlightMask * 0.14);

      // Soft cinematic lens vignette
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * uVignette * 2.0;
      col *= clamp(vig, 0.65, 1.0);

      gl_FragColor = vec4(col, tex.a);
    }
  `,
};

interface PostProcessingPipelineProps {
  enabled: boolean;
  bloomStrength?: number;
  bloomThreshold?: number;
  bloomRadius?: number;
  brightness?: number;
}

/**
 * Three.js native EffectComposer pipeline:
 * RenderPass -> UnrealBloomPass (Emissive Bloom) -> ColorGradingShader (Color Grading) -> OutputPass
 * Uses priority=1 in useFrame only when enabled, taking over final frame composition cleanly.
 */
export const PostProcessingPipeline = ({
  enabled,
  bloomStrength = 0.38,
  bloomThreshold = 0.86,
  bloomRadius = 0.52,
  brightness = 1.0,
}: PostProcessingPipelineProps) => {
  const { gl, scene, camera, size } = useThree();
  const pipelineRef = useRef<{
    composer: EffectComposer;
    renderPass: RenderPass;
    bloomPass: UnrealBloomPass;
    colorGradePass: ShaderPass;
  } | null>(null);

  useEffect(() => {
    if (!enabled) {
      pipelineRef.current = null;
      return;
    }

    const composer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, size.width), Math.max(1, size.height)),
      bloomStrength,
      bloomRadius,
      bloomThreshold
    );
    const colorGradePass = new ShaderPass(ColorGradingShader);
    const outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(colorGradePass);
    composer.addPass(outputPass);
    composer.setSize(Math.max(1, size.width), Math.max(1, size.height));

    pipelineRef.current = { composer, renderPass, bloomPass, colorGradePass };

    return () => {
      pipelineRef.current = null;
      bloomPass.dispose();
      composer.dispose();
    };
  }, [enabled, gl, scene, camera, bloomStrength, bloomRadius, bloomThreshold, size.width, size.height]);

  useEffect(() => {
    const p = pipelineRef.current;
    if (!p) return;
    p.colorGradePass.uniforms.uExposure.value = Math.max(0.6, Math.min(1.4, brightness));
  }, [brightness, enabled]);

  useFrame((state) => {
    const p = pipelineRef.current;
    if (!p) return;
    p.renderPass.camera = state.camera;
    p.composer.render();
  }, enabled ? 1 : 0);

  return null;
};
