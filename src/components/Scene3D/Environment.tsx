import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import { ARENA_CENTER_Z, ARENA_MAX_RADIUS } from '../../game/config';
import { disposeObject3D } from '../../game/disposal';
import { useGameStore } from '../../game/gameState';
import { getArmorTextures, getCrateTextures, getFloorTextures } from '../../game/proceduralTextures';
import type { MapTheme, WeatherStyle } from '../../types/game';
import { SpaceBackdrop } from './SpaceBackdrop';
import { ProceduralInstancingLayer } from './ProceduralInstancingLayer';
import { VolumetricLightShafts } from './VolumetricLightShafts';
import {
  LivingAirborneFlock,
} from './worlds/ArenaAtmosphere';
import { EarthOpenFieldWorld } from './worlds/EarthOpenFieldWorld';
import { GalacticArenaWorld } from './worlds/GalacticArenaWorld';
import { InteractiveNodesLayer } from './worlds/InteractiveNodesLayer';
import { OrbitalStratosphereWorld } from './worlds/OrbitalStratosphereWorld';
import { RocketLaunchWorld } from './worlds/RocketLaunchWorld';
import { InstancedBoxGroup, ModelProp } from './worlds/shared';
import { makeDeterministicPrng, type InstanceTransform } from './worlds/worldConstants';
import { UndergroundLabWorld } from './worlds/UndergroundLabWorld';

const DUST_COUNT = 550;
const HOLO_PYLON_ANGLES = [Math.PI * 0.22, Math.PI * 0.78, Math.PI * 1.22, Math.PI * 1.78];

const CARGO_DRONE_CONFIGS = [
  { rx: 46, rz: 36, y: 28, speed: 0.22, phase: 0.0 },
  { rx: 56, rz: 46, y: 32, speed: -0.18, phase: 2.1 },
  { rx: 34, rz: 30, y: 36, speed: 0.28, phase: 4.2 },
];

function getWeatherVisual(weather: WeatherStyle, theme: MapTheme): { color: string; size: number; opacity: number } {
  switch (weather) {
    case 'SNOW_CRYSTALS':
      return { color: '#e0f2fe', size: 0.36, opacity: 0.82 };
    case 'DUST_STORM':
      return { color: '#fbbf24', size: 0.34, opacity: 0.52 };
    case 'SOLAR_ASH':
      return { color: theme.primaryGlow, size: 0.32, opacity: 0.74 };
    case 'BIO_SPORES':
      return { color: theme.secondaryGlow, size: 0.38, opacity: 0.78 };
    case 'PLASMA_SPARKS':
      return { color: theme.primaryGlow, size: 0.3, opacity: 0.82 };
    case 'STAR_EMBERS':
      return { color: theme.secondaryGlow, size: 0.34, opacity: 0.75 };
    default:
      return { color: theme.primaryGlow, size: 0.28, opacity: 0.65 };
  }
}

export const Environment = ({ dustScale = 1 }: { dustScale?: number }) => {
  const currentMap = useGameStore((state) => state.currentMap);
  const mode = useGameStore((state) => state.mode);
  const graphics = useGameStore((state) => state.settings.graphics);
  const { theme, obstacles, interactiveNodes = [], secretZones = [], biomeEvent } = currentMap;
  const baseDustCount = graphics?.dustCount ?? 80;
  const currentDustCount = Math.max(16, Math.round(baseDustCount * dustScale));
  const enableShadows = graphics?.shadows ?? false;
  const shadowMapSize = graphics?.shadowMapSize ?? 512;

  const envRootRef = useRef<THREE.Group>(null);
  const sweepRef = useRef<THREE.Mesh>(null);
  const dustRef = useRef<THREE.Points>(null);
  const ambientDroneRefs = useRef<(THREE.Group | null)[]>([]);
  const gantryLeftRef = useRef<THREE.Group>(null);
  const gantryRightRef = useRef<THREE.Group>(null);
  const holoBeaconRefs = useRef<(THREE.Mesh | null)[]>([]);
  const jumpGateRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Singleton procedural PBR textures (marked __sharedCache = true; never disposed here)
  const floorTex = useMemo(() => getFloorTextures(), []);
  const armorTex = useMemo(() => getArmorTextures(), []);
  const crateTex = useMemo(() => getCrateTextures(), []);

  // Theme-driven materials with clean disposal on theme change & unmount
  const materials = useMemo(() => {
    return {
      wireframeMaterial: new THREE.MeshBasicMaterial({
        color: theme.primaryGlow,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      }),
      solidMaterial: new THREE.MeshStandardMaterial({
        color: theme.bgColor,
        side: THREE.BackSide,
        roughness: 0.4,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      }),
      floorMaterial: new THREE.MeshStandardMaterial({
        color: theme.floorColor,
        map: floorTex.map,
        normalMap: floorTex.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: floorTex.roughnessMap,
        metalnessMap: floorTex.metalnessMap,
        roughness: Math.max(0.35, theme.floorRoughness),
        metalness: Math.min(0.68, theme.floorMetalness),
        envMapIntensity: 1.15,
      }),
      wallMat: new THREE.MeshStandardMaterial({
        color: theme.wallColor,
        map: armorTex.map,
        normalMap: armorTex.normalMap,
        normalScale: new THREE.Vector2(0.9, 0.9),
        roughness: 0.32,
        metalness: 0.62,
        envMapIntensity: 1.35,
      }),
      crateMat: new THREE.MeshStandardMaterial({
        color: theme.crateColor,
        map: crateTex.map,
        normalMap: crateTex.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.44,
        metalness: 0.45,
      }),
      primaryGlowMat: new THREE.MeshStandardMaterial({
        color: theme.primaryGlow,
        emissive: theme.primaryGlow,
        emissiveIntensity: 3.0,
        roughness: 0.2,
        toneMapped: false,
      }),
      secondaryGlowMat: new THREE.MeshStandardMaterial({
        color: theme.secondaryGlow,
        emissive: theme.secondaryGlow,
        emissiveIntensity: 3.0,
        roughness: 0.2,
        toneMapped: false,
      }),
      secretGlowMat: new THREE.MeshBasicMaterial({
        color: '#fbbf24',
        toneMapped: false,
      }),
      runwayLineMat: new THREE.MeshBasicMaterial({
        color: '#f8fafc',
        transparent: true,
        opacity: 0.65,
      }),
      chevronMat: new THREE.MeshBasicMaterial({
        color: '#facc15',
        transparent: true,
        opacity: 0.75,
        toneMapped: false,
      }),
      hazardMat: new THREE.MeshBasicMaterial({
        color: '#eab308',
        transparent: true,
        opacity: 0.8,
      }),
    };
  }, [theme, floorTex, armorTex, crateTex]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((mat) => mat.dispose());
    };
  }, [materials]);

  // Dispose any locally created non-cached procedural geometries/materials on unmount
  useEffect(() => {
    const root = envRootRef.current;
    return () => {
      disposeObject3D(root);
    };
  }, []);

  // Batch static obstacle geometries into InstancedMeshes to cut draw calls drastically
  const {
    wallBodies,
    crateBodies,
    primaryTrimBoxes,
    secondaryTrimBoxes,
    secretTrimBoxes,
    runwayStripes,
    chevronBoxes,
    hazardBoxes,
    towerProps,
    crateProps,
    jumppadProps,
  } = useMemo(() => {
    const walls: InstanceTransform[] = [];
    const crates: InstanceTransform[] = [];
    const pTrims: InstanceTransform[] = [];
    const sTrims: InstanceTransform[] = [];
    const secTrims: InstanceTransform[] = [];
    const towers: typeof obstacles = [];
    const crateList: typeof obstacles = [];
    const jumpPads: typeof obstacles = [];

    for (const prop of obstacles) {
      const targetTrim = prop.accent === 'primary' ? pTrims : sTrims;
      if (prop.kind === 'platform' || prop.kind === 'bridge') {
        walls.push({ pos: prop.pos, scale: prop.size });
        crates.push({
          pos: [prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.03, prop.pos[2]],
          scale: [prop.size[0] * 0.94, 0.05, prop.size[2] * 0.94],
        });
        targetTrim.push(
          { pos: [prop.pos[0], prop.pos[1], prop.pos[2] + prop.size[2] / 2 + 0.01], scale: [prop.size[0], 0.08, 0.02] },
          { pos: [prop.pos[0], prop.pos[1], prop.pos[2] - prop.size[2] / 2 - 0.01], scale: [prop.size[0], 0.08, 0.02] },
          { pos: [prop.pos[0] + prop.size[0] / 2 + 0.01, prop.pos[1], prop.pos[2]], scale: [0.02, 0.08, prop.size[2]] },
          { pos: [prop.pos[0] - prop.size[0] / 2 - 0.01, prop.pos[1], prop.pos[2]], scale: [0.02, 0.08, prop.size[2]] }
        );
        if (prop.kind === 'bridge') {
          // Guardrail accent posts on bridge edges
          crates.push(
            { pos: [prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.35, prop.pos[2] + prop.size[2] / 2 - 0.12], scale: [prop.size[0] * 0.95, 0.1, 0.1] },
            { pos: [prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.35, prop.pos[2] - prop.size[2] / 2 + 0.12], scale: [prop.size[0] * 0.95, 0.1, 0.1] }
          );
        }
      } else if (prop.kind === 'ramp') {
        walls.push({ pos: prop.pos, scale: prop.size });
        targetTrim.push({
          pos: [prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.02, prop.pos[2]],
          scale: [prop.size[0] * 0.88, 0.04, prop.size[2] * 0.88],
        });
      } else if (prop.kind === 'jumppad') {
        jumpPads.push(prop);
      } else if (prop.kind === 'crate') {
        crateList.push(prop);
      } else if (prop.kind === 'secret_wall') {
        walls.push({ pos: prop.pos, scale: prop.size });
        crates.push({
          pos: [prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.12, prop.pos[2]],
          scale: [prop.size[0] * 0.92, 0.24, prop.size[2] * 0.92],
        });
        secTrims.push({
          pos: [prop.pos[0], prop.pos[1] - prop.size[1] / 2 + 0.18, prop.pos[2]],
          scale: [prop.size[0] + 0.05, 0.12, prop.size[2] + 0.05],
        });
      } else if (prop.kind === 'wall' || prop.kind === 'tower' || prop.kind === 'bunker') {
        walls.push({ pos: prop.pos, scale: prop.size });
        crates.push({
          pos: [prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.14, prop.pos[2]],
          scale: [prop.size[0] * 0.9, 0.28, prop.size[2] * 0.9],
        });
        targetTrim.push(
          { pos: [prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.3, prop.pos[2]], scale: [prop.size[0] * 0.82, 0.08, prop.size[2] * 0.24] },
          { pos: [prop.pos[0], prop.pos[1] - prop.size[1] / 2 + 0.15, prop.pos[2]], scale: [prop.size[0] + 0.04, 0.12, prop.size[2] + 0.04] }
        );
        if (prop.kind === 'tower') {
          targetTrim.push(
            { pos: [prop.pos[0], prop.pos[1], prop.pos[2] + prop.size[2] / 2 + 0.03], scale: [0.16, prop.size[1] * 0.8, 0.06] },
            { pos: [prop.pos[0], prop.pos[1], prop.pos[2] - prop.size[2] / 2 - 0.03], scale: [0.16, prop.size[1] * 0.8, 0.06] }
          );
          towers.push(prop);
        }
      } else {
        // barrier
        crates.push({ pos: prop.pos, scale: prop.size });
        targetTrim.push({
          pos: [prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.04, prop.pos[2]],
          scale: [prop.size[0] * 0.82, 0.08, prop.size[2] * 0.24],
        });
      }
    }

    const rStripes: InstanceTransform[] = [
      { pos: [-8.5, 0.03, ARENA_CENTER_Z], scale: [0.3, 0.02, 110] },
      { pos: [8.5, 0.03, ARENA_CENTER_Z], scale: [0.3, 0.02, 110] },
    ];
    const chevrons: InstanceTransform[] = [];
    for (const cz of [-56, -42, -28, -14, 0, 14, 28]) {
      chevrons.push(
        { pos: [-1.2, 0.035, cz + 0.8], scale: [0.45, 0.02, 2.8], rot: [0, 0.65, 0] },
        { pos: [1.2, 0.035, cz + 0.8], scale: [0.45, 0.02, 2.8], rot: [0, -0.65, 0] }
      );
    }
    const hazards: InstanceTransform[] = [];
    for (const hx of [-48, 48]) {
      hazards.push(
        { pos: [hx, 0.035, -18], scale: [16, 0.02, 0.4] },
        { pos: [hx, 0.035, 16], scale: [16, 0.02, 0.4] }
      );
    }

    return {
      wallBodies: walls,
      crateBodies: crates,
      primaryTrimBoxes: pTrims,
      secondaryTrimBoxes: sTrims,
      secretTrimBoxes: secTrims,
      runwayStripes: rStripes,
      chevronBoxes: chevrons,
      hazardBoxes: hazards,
      towerProps: towers,
      crateProps: crateList,
      jumppadProps: jumpPads,
    };
  }, [obstacles]);

  // Deterministic floating atmospheric weather / energy particles covering the 72m arena
  const dustGeo = useMemo(() => {
    const rng = makeDeterministicPrng(currentDustCount * 3571 + 99);
    const geo = new THREE.BufferGeometry();
    const count = Math.min(DUST_COUNT, currentDustCount);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() - 0.5) * (ARENA_MAX_RADIUS * 2);
      positions[i * 3 + 1] = 1 + rng() * 42;
      positions[i * 3 + 2] = ARENA_CENTER_Z + (rng() - 0.5) * (ARENA_MAX_RADIUS * 2);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [currentDustCount]);

  useEffect(() => {
    return () => {
      dustGeo.dispose();
    };
  }, [dustGeo]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (sweepRef.current) {
      sweepRef.current.rotation.z -= dt * 0.35;
    }

    if (dustRef.current) {
      const posAttr = dustRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const weather = theme.weather;
      const count = Math.min(DUST_COUNT, currentDustCount);
      const minZ = ARENA_CENTER_Z - ARENA_MAX_RADIUS;
      const maxZ = ARENA_CENTER_Z + ARENA_MAX_RADIUS;

      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        const iy = ix + 1;
        const iz = ix + 2;
        if (weather === 'SNOW_CRYSTALS') {
          arr[iy] -= dt * (2.6 + (i % 5) * 0.45);
          arr[ix] += Math.sin(t * 1.4 + i) * dt * 1.2;
          if (arr[iy] < 0.8) arr[iy] = 43;
          if (arr[ix] > ARENA_MAX_RADIUS) arr[ix] = -ARENA_MAX_RADIUS;
          if (arr[ix] < -ARENA_MAX_RADIUS) arr[ix] = ARENA_MAX_RADIUS;
        } else if (weather === 'DUST_STORM') {
          arr[ix] += dt * (9.5 + (i % 4) * 1.8);
          arr[iz] += dt * 2.8;
          arr[iy] += Math.sin(t * 2.2 + i) * dt * 0.7;
          if (arr[ix] > ARENA_MAX_RADIUS) arr[ix] = -ARENA_MAX_RADIUS;
          if (arr[iz] > maxZ) arr[iz] = minZ;
          if (arr[iy] < 0.8) arr[iy] = 43;
          if (arr[iy] > 43) arr[iy] = 1;
        } else if (weather === 'SOLAR_ASH' || weather === 'BIO_SPORES' || weather === 'PLASMA_SPARKS') {
          const rise = weather === 'PLASMA_SPARKS' ? 4.4 : weather === 'SOLAR_ASH' ? 3.2 : 2.1;
          arr[iy] += dt * (rise + (i % 4) * 0.35);
          arr[ix] += Math.cos(t * 1.1 + i) * dt * 0.9;
          arr[iz] += Math.sin(t * 0.9 + i) * dt * 0.9;
          if (arr[iy] > 43) arr[iy] = 0.8;
        } else {
          arr[iy] += dt * 0.85;
          if (arr[iy] > 43) arr[iy] = 0.8;
        }
      }
      posAttr.needsUpdate = true;
      dustRef.current.rotation.y = weather === 'DATA_MOTES' || weather === 'STAR_EMBERS' ? t * 0.04 : 0;
    }

    for (let i = 0; i < jumpGateRefs.current.length; i++) {
      const gate = jumpGateRefs.current[i];
      if (!gate) continue;
      gate.position.y = 1.35 + Math.sin(t * 3.1 + i * 1.1) * 0.2;
      gate.rotation.z += dt * 1.2;
    }

    for (let i = 0; i < CARGO_DRONE_CONFIGS.length; i++) {
      const grp = ambientDroneRefs.current[i];
      if (!grp) continue;
      const cfg = CARGO_DRONE_CONFIGS[i];
      const ang = t * cfg.speed + cfg.phase;
      grp.position.set(Math.cos(ang) * cfg.rx, cfg.y + Math.sin(t * 1.3 + i) * 1.1, ARENA_CENTER_Z + Math.sin(ang) * cfg.rz);
      grp.rotation.y = -ang + (cfg.speed > 0 ? Math.PI : 0);
    }

    if (gantryLeftRef.current) {
      gantryLeftRef.current.position.z = ARENA_CENTER_Z + Math.sin(t * 0.28) * 32;
      gantryLeftRef.current.rotation.z = Math.sin(t * 0.7) * 0.14;
    }
    if (gantryRightRef.current) {
      gantryRightRef.current.position.z = ARENA_CENTER_Z + Math.cos(t * 0.24) * 32;
      gantryRightRef.current.rotation.z = -Math.sin(t * 0.65) * 0.14;
    }

    for (let i = 0; i < HOLO_PYLON_ANGLES.length; i++) {
      const beam = holoBeaconRefs.current[i];
      if (!beam) continue;
      const mat = beam.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.22 + Math.sin(t * 2.5 + i * 1.4) * 0.1;
    }
  });

  const weatherVisual = getWeatherVisual(theme.weather, theme);
  const isDeepSpace = theme.skyMode === 'DEEP_SPACE';
  const isEarthDay = theme.skyMode === 'EARTH_DAY';

  return (
    <group ref={envRootRef}>
      {/* Dynamic Sector Atmospheric Background & Biome Fog */}
      <color attach="background" args={[theme.bgColor]} />
      <fogExp2 attach="fog" args={[theme.fogColor, theme.fogDensity]} />

      {/* Chapter-Specific World Skies & Macro Scenery */}
      {isDeepSpace && <SpaceBackdrop />}
      {theme.skyMode === 'ENCLOSED_BUNKER' && (
        <UndergroundLabWorld
          theme={theme}
          wallMat={materials.wallMat}
          crateMat={materials.crateMat}
          primaryGlowMat={materials.primaryGlowMat}
          secondaryGlowMat={materials.secondaryGlowMat}
        />
      )}
      {isEarthDay && <EarthOpenFieldWorld theme={theme} />}
      {theme.skyMode === 'LAUNCH_DUSK' && (
        <RocketLaunchWorld theme={theme} wallMat={materials.wallMat} crateMat={materials.crateMat} />
      )}
      {theme.skyMode === 'ORBITAL_HORIZON' && (
        <OrbitalStratosphereWorld
          theme={theme}
          wallMat={materials.wallMat}
          primaryGlowMat={materials.primaryGlowMat}
          secondaryGlowMat={materials.secondaryGlowMat}
        />
      )}
      {isDeepSpace && (
        <GalacticArenaWorld
          theme={theme}
          wallMat={materials.wallMat}
          crateMat={materials.crateMat}
          primaryGlowMat={materials.primaryGlowMat}
          secondaryGlowMat={materials.secondaryGlowMat}
          wireframeMaterial={materials.wireframeMaterial}
          solidMaterial={materials.solidMaterial}
        />
      )}

      {/* Balanced Chapter-Aware Lighting */}
      <hemisphereLight args={[theme.keyLightColor, theme.floorColor, isEarthDay ? 1.75 : 1.35]} />
      <ambientLight intensity={isEarthDay ? 0.85 : 0.68} color="#cbd5e1" />
      <directionalLight
        position={[30, 65, 12]}
        intensity={isEarthDay ? 3.25 : 2.8}
        color={theme.keyLightColor}
        castShadow={enableShadows}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-far={210}
        shadow-camera-left={-78}
        shadow-camera-right={78}
        shadow-camera-top={78}
        shadow-camera-bottom={-78}
      />
      <directionalLight position={[-35, 40, -60]} intensity={isEarthDay ? 1.15 : 1.55} color={theme.rimLightColor} />

      <pointLight position={[-38, 12, -22]} intensity={isEarthDay ? 0.6 : 1.2} color={theme.primaryGlow} distance={68} decay={2} />
      <pointLight position={[38, 12, -22]} intensity={isEarthDay ? 0.6 : 1.1} color={theme.secondaryGlow} distance={68} decay={2} />

      {/* Instanced Static Arena Obstacles (Platforms, Bridges, Ramps, Walls, Towers, Bunkers, Secret Walls) */}
      <InstancedBoxGroup items={wallBodies} material={materials.wallMat} castShadow receiveShadow />
      <InstancedBoxGroup items={crateBodies} material={materials.crateMat} castShadow receiveShadow />
      <InstancedBoxGroup items={primaryTrimBoxes} material={materials.primaryGlowMat} />
      <InstancedBoxGroup items={secondaryTrimBoxes} material={materials.secondaryGlowMat} />
      <InstancedBoxGroup items={secretTrimBoxes} material={materials.secretGlowMat} />

      {/* Tower Radar Dishes */}
      {towerProps.map((prop) => (
        <ModelProp
          key={`tdish-${prop.id}`}
          modelKey="SATELLITE_DISH"
          scale={0.7}
          position={[prop.pos[0], prop.pos[1] + prop.size[1] / 2 + 0.45, prop.pos[2]]}
        />
      ))}

      {/* High-Detail 3D Sci-Fi Crates */}
      {crateProps.map((prop) => (
        <group key={prop.id} position={prop.pos}>
          <ModelProp
            modelKey="SCIFI_CRATE"
            scale={[prop.size[0] * 0.95, prop.size[1] * 0.95, prop.size[2] * 0.95]}
            position={[0, -prop.size[1] * 0.45, 0]}
          />
          <mesh
            position={[0, prop.size[1] / 2 + 0.02, 0]}
            material={prop.accent === 'primary' ? materials.primaryGlowMat : materials.secondaryGlowMat}
          >
            <boxGeometry args={[prop.size[0] * 0.8, 0.04, prop.size[2] * 0.8]} />
          </mesh>
        </group>
      ))}

      {/* Interactive Jump Pads */}
      {jumppadProps.map((prop, gateIdx) => {
        const glowColor = prop.accent === 'primary' ? theme.primaryGlow : theme.secondaryGlow;
        return (
          <group key={prop.id} position={prop.pos}>
            <mesh material={materials.wallMat} receiveShadow>
              <cylinderGeometry args={[1.2, 1.35, 0.16, 16]} />
            </mesh>
            <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.85, 1.05, 24]} />
              <meshBasicMaterial color="#22d3ee" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.5, 24]} />
              <meshBasicMaterial color="#34d399" toneMapped={false} />
            </mesh>
            <mesh
              ref={(el) => {
                jumpGateRefs.current[gateIdx] = el;
              }}
              position={[0, 0.5, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[0.9, 0.04, 8, 24]} />
              <meshBasicMaterial color={glowColor} transparent opacity={0.6} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* Interactive Nodes (Barrels, Tactical Relays, Secret Caches), Secret Zones & Dynamic Biome Event VFX */}
      <InteractiveNodesLayer
        nodes={interactiveNodes}
        secretZones={secretZones}
        fallbackBiomeEvent={biomeEvent}
      />

      {/* Ambient Hangar Drones, Gantries & Holographic Pylons on Level Map Showcase */}
      {mode === 'LEVEL_MAP' && (isDeepSpace || theme.skyMode === 'ORBITAL_HORIZON') && (
        <>
          {CARGO_DRONE_CONFIGS.map((cfg, idx) => (
            <group
              key={`cargo-${idx}`}
              ref={(el) => {
                ambientDroneRefs.current[idx] = el;
              }}
              position={[cfg.rx, cfg.y, ARENA_CENTER_Z]}
            >
              <ModelProp
                modelKey={idx % 2 === 0 ? 'DRONE_SCOUT' : 'DRONE_GUNNER'}
                scale={idx % 2 === 0 ? 1.65 : 1.45}
                rotation={[0, Math.PI / 2, 0]}
              />
              {[-1.3, 1.3].map((tx, tIdx) => (
                <mesh key={tIdx} position={[tx, 0.1, -1.2]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.22, 0.35, 1.2, 8]} />
                  <meshBasicMaterial color={idx % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow} toneMapped={false} />
                </mesh>
              ))}
            </group>
          ))}

          <group position={[0, 0.02, -8]}>
            <ModelProp modelKey="HOLOGRAM_TABLE" scale={1.4} position={[0, 0.45, 0]} />
            <ModelProp modelKey="COMPUTER_TERMINAL" scale={1.2} position={[-3.6, 0.5, 0.4]} rotation={[0, 0.45, 0]} />
            <ModelProp modelKey="COMPUTER_TERMINAL" scale={1.2} position={[3.6, 0.5, 0.4]} rotation={[0, -0.45, 0]} />
          </group>

          <group>
            <ModelProp modelKey="METEOR" scale={3.8} position={[54, 20, -56]} rotation={[0.4, 0.8, 0.2]} />
            <ModelProp modelKey="METEOR" scale={4.6} position={[-58, 26, -50]} rotation={[-0.3, 1.2, 0.5]} />
            <ModelProp modelKey="SCIFI_CRATE" scale={2.4} position={[-22, 0.1, -8]} rotation={[0, 0.4, 0]} />
            <ModelProp modelKey="SCIFI_CAPSULE" scale={2.2} position={[24, 0.1, -9]} rotation={[0, -0.6, 0]} />
            <ModelProp modelKey="CRYSTAL_LARGE" scale={3.8} position={[-44, 0.2, -38]} rotation={[0.1, 0.6, 0]} />
            <ModelProp modelKey="CRYSTAL_LARGE" scale={3.4} position={[46, 0.2, -36]} rotation={[-0.1, -0.7, 0]} />
            <ModelProp modelKey="CRYSTAL_CLUSTER" scale={2.8} position={[-30, 0.2, -22]} rotation={[0, 0.3, 0]} />
            <ModelProp modelKey="CRYSTAL_CLUSTER" scale={2.8} position={[32, 0.2, -20]} rotation={[0, -0.4, 0]} />
          </group>

          {HOLO_PYLON_ANGLES.map((angle, idx) => {
            const px = Math.cos(angle) * 68;
            const pz = Math.sin(angle) * 68 + ARENA_CENTER_Z;
            const rotY = -angle + Math.PI / 2;
            return (
              <group key={`holo-${idx}`} position={[px, 0, pz]} rotation={[0, rotY, 0]}>
                <mesh position={[0, 1.1, 0]} material={materials.wallMat}>
                  <cylinderGeometry args={[0.9, 1.3, 2.2, 8]} />
                </mesh>
                <mesh position={[0, 4.2, 0]}>
                  <planeGeometry args={[2.6, 3.4]} />
                  <meshBasicMaterial
                    color={idx % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow}
                    transparent
                    opacity={0.22}
                    side={THREE.DoubleSide}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                    toneMapped={false}
                  />
                </mesh>
                <mesh
                  ref={(el) => {
                    holoBeaconRefs.current[idx] = el;
                  }}
                  position={[0, 6.5, 0]}
                >
                  <cylinderGeometry args={[0.16, 0.35, 9, 10, 1, true]} />
                  <meshBasicMaterial
                    color={idx % 2 === 0 ? theme.primaryGlow : theme.secondaryGlow}
                    transparent
                    opacity={0.22}
                    blending={THREE.AdditiveBlending}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            );
          })}
        </>
      )}

      {/* 2 Gliding Overhead Searchlight Beams */}
      {(isDeepSpace || theme.skyMode === 'LAUNCH_DUSK') && (
        <>
          <group ref={gantryLeftRef} position={[-30, 35, ARENA_CENTER_Z]}>
            <mesh material={materials.wallMat}>
              <boxGeometry args={[2.8, 0.8, 1.8]} />
            </mesh>
            <mesh position={[0, -14, 0]}>
              <coneGeometry args={[8.0, 28, 16, 1, true]} />
              <meshBasicMaterial
                color={theme.primaryGlow}
                transparent
                opacity={0.07}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>

          <group ref={gantryRightRef} position={[30, 35, ARENA_CENTER_Z]}>
            <mesh material={materials.wallMat}>
              <boxGeometry args={[2.8, 0.8, 1.8]} />
            </mesh>
            <mesh position={[0, -14, 0]}>
              <coneGeometry args={[8.0, 28, 16, 1, true]} />
              <meshBasicMaterial
                color={theme.secondaryGlow}
                transparent
                opacity={0.07}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        </>
      )}

      {/* Instanced Floor Energy Conduit Strips & Tactical Runway Markings */}
      {!isEarthDay && (
        <>
          <InstancedBoxGroup items={runwayStripes} material={materials.runwayLineMat} />
          <InstancedBoxGroup items={chevronBoxes} material={materials.chevronMat} />
          <InstancedBoxGroup items={hazardBoxes} material={materials.hazardMat} />

          {[
            { pos: [-22, 0.03, 18] as [number, number, number], args: [26, 0.02, 0.28] as [number, number, number] },
            { pos: [22, 0.03, 18] as [number, number, number], args: [26, 0.02, 0.28] as [number, number, number] },
            { pos: [0, 0.03, ARENA_CENTER_Z] as [number, number, number], args: [0.32, 0.02, 72] as [number, number, number] },
          ].map((conduit, idx) => (
            <mesh key={`conduit-${idx}`} position={conduit.pos}>
              <boxGeometry args={conduit.args} />
              <meshBasicMaterial
                color={idx === 2 ? theme.secondaryGlow : theme.primaryGlow}
                transparent
                opacity={0.52}
                toneMapped={false}
              />
            </mesh>
          ))}
        </>
      )}

      {/* Glowing Tactical Spawn Pad under Player Start (0, 0.05, 14) */}
      <group position={[0, 0.05, 14]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.1, 2.35, 48]} />
          <meshBasicMaterial color={theme.primaryGlow} transparent opacity={0.7} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.1, 1.25, 32]} />
          <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={materials.crateMat}>
          <circleGeometry args={[2.1, 32]} />
        </mesh>
      </group>

      {/* Main Expanded Arena Floor (340x340) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[340, 340]} />
        <primitive object={materials.floorMaterial} attach="material" />
      </mesh>

      {/* Planar Reflections Central Tactical Runway Strip (enabled when environmentReflections is active) */}
      {graphics.environmentReflections && !isEarthDay && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, ARENA_CENTER_Z]}>
          <planeGeometry args={[16, 74]} />
          <MeshReflectorMaterial
            blur={[280, 90]}
            resolution={256}
            mixBlur={0.9}
            mixStrength={1.25}
            roughness={0.32}
            depthScale={0.5}
            color={theme.floorColor}
            metalness={0.72}
            mirror={0.45}
          />
        </mesh>
      )}

      {/* Visible Tactical Arena Perimeter Boundary Ring (1 draw call, clear limits in all 5 biomes) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, ARENA_CENTER_Z]}>
        <ringGeometry args={[ARENA_MAX_RADIUS - 0.35, ARENA_MAX_RADIUS + 0.15, 72]} />
        <meshBasicMaterial color={theme.secondaryGlow} transparent opacity={0.55} toneMapped={false} />
      </mesh>

      {/* Procedural GPU-Instanced Perimeter Structural Bollards (108 instances, 1 draw call) */}
      <ProceduralInstancingLayer theme={theme} />

      {/* Volumetric Overhead Skylight Shafts */}
      {!isEarthDay && (
        <VolumetricLightShafts
          shafts={[
            {
              position: [0, 12, -56],
              topRadius: 1.4,
              bottomRadius: 6.2,
              height: 23,
              color: theme.primaryGlow,
              opacity: 0.13,
            },
            {
              position: [-26, 12, -18],
              rotation: [0, 0, -0.12],
              topRadius: 0.9,
              bottomRadius: 4.0,
              height: 22,
              color: theme.primaryGlow,
              opacity: 0.09,
            },
            {
              position: [26, 12, -18],
              rotation: [0, 0, 0.12],
              topRadius: 0.9,
              bottomRadius: 4.0,
              height: 22,
              color: theme.secondaryGlow,
              opacity: 0.08,
            },
          ]}
        />
      )}

      {/* Floor Grid Overlay (220x110) */}
      <gridHelper
        key={theme.id}
        args={[220, 110, theme.gridPrimary, theme.gridSecondary]}
        position={[0, 0.04, ARENA_CENTER_Z]}
        material-opacity={isEarthDay ? 0.05 : 0.22}
        material-transparent
      />

      {/* Concentric Range Distance Rings & Radar Sweep covering 72m Arena */}
      {!isEarthDay && (
        <>
          {[20, 42, 66].map((r, i) => (
            <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, ARENA_CENTER_Z]}>
              <ringGeometry args={[r - 0.16, r, 64]} />
              <meshBasicMaterial color={i === 1 ? theme.secondaryGlow : theme.primaryGlow} transparent opacity={0.35} />
            </mesh>
          ))}

          <mesh ref={sweepRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, ARENA_CENTER_Z]}>
            <ringGeometry args={[2, ARENA_MAX_RADIUS, 48, 1, 0, 0.12]} />
            <meshBasicMaterial color={theme.primaryGlow} transparent opacity={0.14} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}

      {/* Living Arena Subsystems (single lightweight flock on Earth/Bio biomes; keeps combat < 200 draw calls) */}
      {(isEarthDay || theme.architecture === 'BIO_DOME') && (
        <LivingAirborneFlock color={isEarthDay ? '#f8fafc' : theme.primaryGlow} />
      )}

      {/* Dynamic Biome Weather & Energy Particles */}
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial
          color={weatherVisual.color}
          size={weatherVisual.size}
          transparent
          opacity={weatherVisual.opacity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
};
