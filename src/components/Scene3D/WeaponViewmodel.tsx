import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../game/gameState';
import { SceneState } from '../../game/sceneState';
import { playSound } from '../../game/AudioSystem';
import { SKIN_CATALOG } from '../../game/armory';
import { disposeObject3D } from '../../game/disposal';
import { getWeaponAccentHex, WEAPON_SPECS } from '../../game/weaponSpecs';
import type { WeaponArchetype } from '../../types/game';
import { usePreloadedModel } from '../../game/modelLoader';
import type { ModelKey } from '../../game/modelLoader';

interface WeaponViewmodelProps {
  muzzleRef: RefObject<THREE.Mesh | null>;
  muzzleLightRef: RefObject<THREE.PointLight | null>;
}

const ModelGun = ({
  modelKey,
  scale = 0.32,
  position = [0, -0.06, -0.05],
  rotation = [0, -Math.PI / 2, 0],
  skinBodyHex,
  skinAccentHex,
  applyCustomSkin,
}: {
  modelKey: ModelKey;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  skinBodyHex: string;
  skinAccentHex: string;
  applyCustomSkin: boolean;
}) => {
  const model = usePreloadedModel(modelKey);
  const containerRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || !model) return;

    const clonedMaterials: THREE.Material[] = [];
    const bodyCol = new THREE.Color(skinBodyHex);
    const accentCol = new THREE.Color(skinAccentHex);

    root.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const origMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const nextMats = origMats.map((m) => {
        if (!m) return m;
        const cloned = m.clone();
        cloned.userData = { ...m.userData, __sharedCache: false };
        if (applyCustomSkin && cloned instanceof THREE.MeshStandardMaterial) {
          cloned.color.lerp(bodyCol, 0.52);
          if (cloned.emissiveIntensity > 0.1 || cloned.emissive.getHex() !== 0) {
            cloned.emissive.copy(accentCol);
            cloned.emissiveIntensity = Math.max(cloned.emissiveIntensity, 1.4);
          }
          cloned.metalness = Math.min(1, cloned.metalness + 0.12);
        }
        clonedMaterials.push(cloned);
        return cloned;
      });
      mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
    });

    return () => {
      for (const mat of clonedMaterials) {
        mat.dispose();
      }
      disposeObject3D(root);
    };
  }, [model, skinBodyHex, skinAccentHex, applyCustomSkin]);

  if (!model) return null;
  return (
    <group ref={containerRef} scale={scale} position={position} rotation={rotation}>
      <primitive object={model} />
    </group>
  );
};

export const WeaponViewmodel = ({ muzzleRef, muzzleLightRef }: WeaponViewmodelProps) => {
  const activePowers = useGameStore((s) => s.activePowers);
  const selectedWeapon = useGameStore((s) => s.selectedWeapon);
  const activeSkinId = useGameStore((s) => s.armory.activeSkin);

  const rootGroupRef = useRef<THREE.Group>(null);
  const coilRef = useRef<THREE.Mesh>(null);
  const haloRingRef = useRef<THREE.Group>(null);

  // Smooth Weapon Swap State
  const [displayedWeapon, setDisplayedWeapon] = useState<WeaponArchetype>(selectedWeapon);
  const swapPhaseRef = useRef<'IDLE' | 'LOWERING' | 'RAISING'>('IDLE');
  const swapProgressRef = useRef<number>(1);
  const targetWeaponRef = useRef<WeaponArchetype>(selectedWeapon);
  const heatLevelRef = useRef<number>(0);

  const skin = SKIN_CATALOG[activeSkinId] ?? SKIN_CATALOG.DEFAULT;
  const applyCustomSkin = activeSkinId !== 'DEFAULT';
  const weaponSpec = WEAPON_SPECS[displayedWeapon] ?? WEAPON_SPECS.PLASMA_RIFLE;
  const powerAccentHex = getWeaponAccentHex(activePowers);
  const accentHex = applyCustomSkin ? skin.accentColor : weaponSpec.projectileColor || powerAccentHex;
  const muzzleColor = weaponSpec.projectileColor || accentHex;

  const hasAutoLock = (activePowers.SMART_AUTOLOCK || 0) > 0;
  const hasOverdrive = (activePowers.RAPID_FIRE || 0) > 0 || (activePowers.HEAVY_DAMAGE || 0) > 0;

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Detect weapon switch request and animate lower-and-raise
    if (selectedWeapon !== targetWeaponRef.current) {
      targetWeaponRef.current = selectedWeapon;
      swapPhaseRef.current = 'LOWERING';
    }

    if (swapPhaseRef.current === 'LOWERING') {
      swapProgressRef.current = Math.max(0, swapProgressRef.current - dt * 8.5);
      if (swapProgressRef.current <= 0) {
        setDisplayedWeapon(targetWeaponRef.current);
        swapPhaseRef.current = 'RAISING';
        playSound('ui');
      }
    } else if (swapPhaseRef.current === 'RAISING') {
      swapProgressRef.current = Math.min(1, swapProgressRef.current + dt * 7.5);
      if (swapProgressRef.current >= 1) {
        swapPhaseRef.current = 'IDLE';
      }
    }

    // Dynamic Overheat & Thermal Vent Dissipation
    if (SceneState.weaponRecoil > 0.05) {
      heatLevelRef.current = Math.min(1, heatLevelRef.current + dt * 1.8);
    } else {
      heatLevelRef.current = Math.max(0, heatLevelRef.current - dt * 0.55);
    }

    if (rootGroupRef.current) {
      const dip = 1 - swapProgressRef.current;
      const reloadDip = SceneState.isReloading ? Math.sin(SceneState.reloadProgress * Math.PI) * 0.12 : 0;
      rootGroupRef.current.position.y = -dip * 0.22 - reloadDip;
      rootGroupRef.current.position.z = dip * 0.1;
      rootGroupRef.current.rotation.x = -dip * 0.38 - reloadDip * 0.6;
    }

    // Dynamic barrel muzzle tip position matching current 3D archetype
    const muzzleZ =
      displayedWeapon === 'HEAVY_RAILGUN' || displayedWeapon === 'CRYO_BEAM'
        ? -0.58
        : displayedWeapon === 'SCATTER_SHOTGUN' || displayedWeapon === 'MICRO_MISSILES'
          ? -0.44
          : -0.50;

    const muzzleY =
      displayedWeapon === 'HEAVY_RAILGUN' ? 0.02 : displayedWeapon === 'SCATTER_SHOTGUN' ? 0.03 : 0.02;

    if (muzzleRef.current) {
      muzzleRef.current.position.set(0, muzzleY, muzzleZ);
    }
    if (muzzleLightRef.current) {
      muzzleLightRef.current.position.set(0, muzzleY + 0.01, muzzleZ - 0.04);
    }

    if (coilRef.current) {
      coilRef.current.rotation.z += dt * (hasOverdrive ? 6.0 : 2.0);
    }
    if (haloRingRef.current) {
      haloRingRef.current.rotation.z -= dt * 3.0;
    }
  });

  return (
    <group ref={rootGroupRef}>
      {/* Real 3D Weapon Models mounted according to active archetype */}
      {displayedWeapon === 'PLASMA_RIFLE' && (
        <group>
          <ModelGun
            modelKey="WEAPON_RIFLE_PLASMA"
            scale={0.32}
            position={[0, -0.06, -0.05]}
            rotation={[0, -Math.PI / 2, 0]}
            skinBodyHex={skin.bodyColor}
            skinAccentHex={skin.accentColor}
            applyCustomSkin={applyCustomSkin}
          />
          {/* Plasma Side Emitter Strips */}
          <mesh position={[0, 0.032, -0.25]}>
            <boxGeometry args={[0.024, 0.008, 0.22]} />
            <meshBasicMaterial color={accentHex} toneMapped={false} />
          </mesh>
        </group>
      )}

      {displayedWeapon === 'SCATTER_SHOTGUN' && (
        <group>
          <ModelGun
            modelKey="WEAPON_LAUNCHER_HEAVY"
            scale={0.30}
            position={[0, -0.07, -0.03]}
            rotation={[0, -Math.PI / 2, 0]}
            skinBodyHex={skin.bodyColor}
            skinAccentHex={skin.accentColor}
            applyCustomSkin={applyCustomSkin}
          />
          {/* Twin Spread Choke Barrels & Amber Heat Shield */}
          {[-0.022, 0.022].map((bx) => (
            <mesh key={bx} position={[bx, 0.025, -0.34]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.014, 0.016, 0.22, 8]} />
              <meshStandardMaterial color={skin.bodyColor} metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
          <mesh position={[0, 0.042, -0.24]}>
            <boxGeometry args={[0.065, 0.012, 0.14]} />
            <meshBasicMaterial color={accentHex} toneMapped={false} />
          </mesh>
        </group>
      )}

      {displayedWeapon === 'HEAVY_RAILGUN' && (
        <group>
          <ModelGun
            modelKey="WEAPON_SNIPER_RAILGUN"
            scale={0.28}
            position={[0, -0.05, -0.08]}
            rotation={[0, -Math.PI / 2, 0]}
            skinBodyHex={skin.bodyColor}
            skinAccentHex={skin.accentColor}
            applyCustomSkin={applyCustomSkin}
          />
          {/* Twin Electromagnetic Rail Accelerator Coils */}
          {[-0.28, -0.38, -0.48].map((rz) => (
            <mesh key={rz} ref={rz === -0.38 ? coilRef : undefined} position={[0, 0.02, rz]}>
              <torusGeometry args={[0.036, 0.004, 6, 16]} />
              <meshBasicMaterial color={accentHex} toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}

      {displayedWeapon === 'MICRO_MISSILES' && (
        <group>
          <ModelGun
            modelKey="WEAPON_LAUNCHER_HEAVY"
            scale={0.32}
            position={[0, -0.07, -0.03]}
            rotation={[0, -Math.PI / 2, 0]}
            skinBodyHex={skin.bodyColor}
            skinAccentHex={skin.accentColor}
            applyCustomSkin={applyCustomSkin}
          />
          {/* Quad Micro-Missile Rack Pod */}
          <group position={[0, 0.055, -0.22]}>
            <mesh>
              <boxGeometry args={[0.085, 0.052, 0.16]} />
              <meshStandardMaterial color={skin.bodyColor} metalness={0.8} roughness={0.28} />
            </mesh>
            {[
              [-0.02, 0.012],
              [0.02, 0.012],
              [-0.02, -0.012],
              [0.02, -0.012],
            ].map(([mx, my], idx) => (
              <mesh key={idx} position={[mx, my, -0.082]}>
                <circleGeometry args={[0.009, 10]} />
                <meshBasicMaterial color={accentHex} toneMapped={false} />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {displayedWeapon === 'CRYO_BEAM' && (
        <group>
          <ModelGun
            modelKey="WEAPON_SNIPER_RAILGUN"
            scale={0.28}
            position={[0, -0.05, -0.08]}
            rotation={[0, -Math.PI / 2, 0]}
            skinBodyHex={skin.bodyColor}
            skinAccentHex={skin.accentColor}
            applyCustomSkin={applyCustomSkin}
          />
          {/* Cryo Liquid Nitrogen Tank & Frost Cooling Fins */}
          <mesh position={[0.045, 0.01, -0.24]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.18, 10]} />
            <meshBasicMaterial color="#67e8f9" transparent opacity={0.85} toneMapped={false} />
          </mesh>
          <mesh position={[-0.045, 0.01, -0.24]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.18, 10]} />
            <meshBasicMaterial color={accentHex} transparent opacity={0.85} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Active Skin Chassis Accent Trim Bar */}
      <mesh position={[0, -0.025, -0.18]}>
        <boxGeometry args={[0.055, 0.008, 0.16]} />
        <meshBasicMaterial color={skin.accentColor} toneMapped={false} />
      </mesh>

      {/* Futuristic Holographic Power Accents (Optics & Targeting Emitter) */}
      {hasAutoLock && (
        <group position={[0, 0.055, -0.22]}>
          <mesh>
            <ringGeometry args={[0.015, 0.02, 16]} />
            <meshBasicMaterial color="#06b6d4" transparent opacity={0.85} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, -0.04]}>
            <cylinderGeometry args={[0.001, 0.001, 0.1, 6]} />
            <meshBasicMaterial color="#06b6d4" transparent opacity={0.5} toneMapped={false} />
          </mesh>
        </group>
      )}

      {hasOverdrive && (
        <group ref={haloRingRef} position={[0, 0.02, -0.38]}>
          <mesh>
            <torusGeometry args={[0.045, 0.003, 8, 24]} />
            <meshBasicMaterial color={powerAccentHex} transparent opacity={0.65} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Muzzle Flash Marker (Preserves Raycast & Exact World Coordinates) */}
      <mesh ref={muzzleRef} position={[0, 0.02, -0.50]} visible={false}>
        <octahedronGeometry args={[0.05, 0]} />
        <meshBasicMaterial color={muzzleColor} transparent opacity={0.92} toneMapped={false} />
      </mesh>

      {/* Dynamic Muzzle Flash Point Light */}
      <pointLight
        ref={muzzleLightRef}
        position={[0, 0.03, -0.54]}
        color={muzzleColor}
        intensity={0}
        distance={8}
        decay={2}
      />
    </group>
  );
};
