import { useEffect, useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { SceneState } from '../../game/sceneState';
import { ENEMY_REGISTRY } from '../../game/enemyRegistry';
import { useGameStore } from '../../game/gameState';
import { ARENA_CENTER_Z, ARENA_MAX_RADIUS, GAME_CONFIG } from '../../game/config';
import { WEAPON_SPECS } from '../../game/weaponSpecs';
import type { MapBox } from '../../game/mapGenerator';
import type { PowerId } from '../../game/powers';
import type { Target, WeaponArchetype } from '../../types/game';
import * as THREE from 'three';
import { audioSystem, playSound } from '../../game/AudioSystem';
import { triggerHaptic } from '../../game/haptics';
import { spawnCombatDrop } from '../../game/combatDrops';
import { unlockAchievement } from '../../game/achievements';
import { speakTacticalCue } from '../../game/tacticalVoice';

function getPlayerBoltPalette(activePowers: Partial<Record<PowerId, number>>): { bolt: string; tracer: string } {
  if ((activePowers.SMART_AUTOLOCK || 0) > 0) return { bolt: '#06b6d4', tracer: '#67e8f9' };
  if ((activePowers.HEAVY_DAMAGE || 0) > 0) return { bolt: '#fb7185', tracer: '#fda4af' };
  if ((activePowers.CRITICAL_OPTICS || 0) > 0) return { bolt: '#facc15', tracer: '#fde047' };
  if ((activePowers.RICOCHET_ROUNDS || 0) > 0) return { bolt: '#c084fc', tracer: '#e879f9' };
  if ((activePowers.PIERCING_SHOT || 0) > 0) return { bolt: '#22d3ee', tracer: '#67e8f9' };
  if ((activePowers.EMP_BLAST || 0) > 0) return { bolt: '#60a5fa', tracer: '#93c5fd' };
  return { bolt: '#38bdf8', tracer: '#7dd3fc' };
}

const MAX_PARTICLES = 800;
const MAX_SHOCKWAVES = 32;
const MAX_BOSS_PROJ = 80;
const MAX_PLAYER_PROJ = 256;
const MAX_TRACERS = 64;

// Stable module-level args/indices so R3F never recreates InstancedMeshes on re-render
const PARTICLES_ARGS: [THREE.BufferGeometry | undefined, THREE.Material | undefined, number] = [undefined, undefined, MAX_PARTICLES];
const PLAYER_PROJ_ARGS: [THREE.BufferGeometry | undefined, THREE.Material | undefined, number] = [undefined, undefined, MAX_PLAYER_PROJ];
const BOSS_PROJ_ARGS: [THREE.BufferGeometry | undefined, THREE.Material | undefined, number] = [undefined, undefined, MAX_BOSS_PROJ];
const TRACER_INDICES = Array.from({ length: MAX_TRACERS }, (_, i) => i);
const SHOCKWAVE_INDICES = Array.from({ length: MAX_SHOCKWAVES }, (_, i) => i);

const setUnitYQuaternion = (quat: THREE.Quaternion, dir: THREE.Vector3) => {
  if (dir.y < -0.9999) {
    quat.set(1, 0, 0, 0);
  } else {
    quat.setFromUnitVectors(UP_AXIS, dir);
  }
};

const syncBossPoolLength = (slots: BossProjectileSlot[]) => {
  while (slots.length < MAX_BOSS_PROJ) {
    slots.push({
      active: false,
      hiddenSynced: false,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      life: 0,
      damage: 12,
    });
  }
};

// Reusable static calculation objects to avoid GC pressure
const UP_AXIS = new THREE.Vector3(0, 1, 0);
const _projDir = new THREE.Vector3();
const _prevPos = new THREE.Vector3();
const _lineSegment = new THREE.Line3();
const _closestPoint = new THREE.Vector3();
const _targetCenter = new THREE.Vector3();
const _hitPos = new THREE.Vector3();
const _ray = new THREE.Ray();
const _rayDir = new THREE.Vector3();
const _boxHitPoint = new THREE.Vector3();
const _worldHitPos = new THREE.Vector3();
const _bossPrevPos = new THREE.Vector3();
const _homingDir = new THREE.Vector3();
const _nodePos = new THREE.Vector3();
const _splashPos = new THREE.Vector3();

// Fire-time convergence & tracer helpers
const _camDir = new THREE.Vector3();
const _camRay = new THREE.Ray();
const _aimSphere = new THREE.Sphere();
const _aimPoint = new THREE.Vector3();
const _startPos = new THREE.Vector3();
const _boltDir = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _spreadQuat = new THREE.Quaternion();
const _tracerDir = new THREE.Vector3();
const _tracerMid = new THREE.Vector3();
const _tracerEnd = new THREE.Vector3();

interface ShockwaveSlot {
  active: boolean;
  life: number;
  maxLife: number;
  maxRadius: number;
}

interface TracerSlot {
  active: boolean;
  life: number;
  maxLife: number;
}

interface PlayerProjectileSlot {
  active: boolean;
  hiddenSynced: boolean;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  age: number;
  pierceLeft: number;
  bouncesLeft: number;
  lastHitTargetId: string | null;
  weapon: WeaponArchetype;
  baseDamage: number;
  splashRadius: number;
  splashDamage: number;
  chillSeconds: number;
  homingStrength: number;
}

interface BossProjectileSlot {
  active: boolean;
  hiddenSynced: boolean;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number;
  damage: number;
}

export const Projectiles = () => {
  const { camera } = useThree();
  const mode = useGameStore((state) => state.mode);
  const roundState = useGameStore((state) => state.roundState);

  // Particle System Refs
  const particlesMesh = useRef<THREE.InstancedMesh>(null);
  const particleData = useRef(
    Array.from({ length: MAX_PARTICLES }, () => ({ velocity: new THREE.Vector3(), life: 0 }))
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Zero-Latency Player Projectile InstancedMesh Pool
  const playerProjMesh = useRef<THREE.InstancedMesh>(null);
  const playerProjMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lastBoltColorRef = useRef<string>('#38bdf8');
  const playerProjSlots = useRef<PlayerProjectileSlot[]>(
    Array.from({ length: MAX_PLAYER_PROJ }, () => ({
      active: false,
      hiddenSynced: false,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      age: 0,
      pierceLeft: 0,
      bouncesLeft: 0,
      lastHitTargetId: null,
      weapon: 'PLASMA_RIFLE',
      baseDamage: 1,
      splashRadius: 0,
      splashDamage: 0,
      chillSeconds: 0,
      homingStrength: 0,
    }))
  );
  const playerProjCursor = useRef(0);

  // Instant Laser Tracer Beam Pool
  const tracerMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const tracerSlots = useRef<TracerSlot[]>(
    Array.from({ length: MAX_TRACERS }, () => ({
      active: false,
      life: 0,
      maxLife: 0.15,
    }))
  );
  const tracerCursor = useRef(0);

  // Pooled Shockwave Rings Refs (declared BEFORE useEffect to satisfy React Compiler immutability rules)
  const shockwaveMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const explosionLightRef = useRef<THREE.PointLight>(null);
  const explosionLightLifeRef = useRef(0);
  const shockwaveSlots = useRef<ShockwaveSlot[]>(
    Array.from({ length: MAX_SHOCKWAVES }, () => ({
      active: false,
      life: 0,
      maxLife: 0.4,
      maxRadius: 3,
    }))
  );
  const shockwaveCursor = useRef(0);

  // Pooled Boss Projectiles Refs
  const bossProjMesh = useRef<THREE.InstancedMesh>(null);
  const bossProjSlots = useRef<BossProjectileSlot[]>(
    Array.from({ length: MAX_BOSS_PROJ }, () => ({
      active: false,
      hiddenSynced: false,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      life: 0,
      damage: 12,
    }))
  );
  const bossProjCursor = useRef(0);

  // Initialize pooled tracer & shockwave meshes hidden once on mount
  useEffect(() => {
    for (let i = 0; i < MAX_TRACERS; i++) {
      const m = tracerMeshes.current[i];
      if (m) m.visible = false;
    }
    for (let i = 0; i < MAX_SHOCKWAVES; i++) {
      const m = shockwaveMeshes.current[i];
      if (m) m.visible = false;
    }
  }, []);

  // Clear player & boss projectiles and tracers when leaving active gameplay
  useEffect(() => {
    if (mode === 'MENU' || mode === 'LEVEL_MAP' || mode === 'GAMEOVER' || mode === 'VICTORY' || roundState !== 'PLAYING') {
      SceneState.projectiles = [];
      for (const slot of playerProjSlots.current) {
        slot.active = false;
        slot.hiddenSynced = false;
      }
      for (const slot of bossProjSlots.current) {
        slot.active = false;
        slot.hiddenSynced = false;
      }
      for (let i = 0; i < MAX_TRACERS; i++) {
        tracerSlots.current[i].active = false;
        const m = tracerMeshes.current[i];
        if (m) m.visible = false;
      }
      for (let i = 0; i < MAX_SHOCKWAVES; i++) {
        shockwaveSlots.current[i].active = false;
        const m = shockwaveMeshes.current[i];
        if (m) m.visible = false;
      }
    }
  }, [mode, roundState]);

  const spawnExplosion = (position: THREE.Vector3, countTotal = 30) => {
    let count = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (particleData.current[i].life <= 0) {
        particleData.current[i].life = 1.0;
        particleData.current[i].velocity.set(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 20
        );
        dummy.position.copy(position);
        dummy.quaternion.identity();
        dummy.scale.setScalar(Math.random() * 0.5 + 0.2);
        dummy.updateMatrix();
        particlesMesh.current?.setMatrixAt(i, dummy.matrix);
        count++;
        if (count >= countTotal) break;
      }
    }
    if (particlesMesh.current) {
      particlesMesh.current.instanceMatrix.needsUpdate = true;
    }
    if (explosionLightRef.current) {
      explosionLightRef.current.position.copy(position);
      explosionLightRef.current.intensity = countTotal >= 25 ? 26 : 14;
      explosionLightLifeRef.current = 0.22;
    }
  };

  const spawnShockwave = (position: THREE.Vector3, maxRadius: number, colorHex: string, duration = 0.42) => {
    const idx = shockwaveCursor.current;
    shockwaveCursor.current = (idx + 1) % MAX_SHOCKWAVES;

    const slot = shockwaveSlots.current[idx];
    slot.active = true;
    slot.life = duration;
    slot.maxLife = duration;
    slot.maxRadius = maxRadius;

    const mesh = shockwaveMeshes.current[idx];
    if (mesh) {
      mesh.position.copy(position);
      mesh.scale.setScalar(0.2);
      mesh.visible = true;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.color.set(colorHex);
      mat.opacity = 0.9;
    }
  };

  const spawnTracer = (start: THREE.Vector3, end: THREE.Vector3, colorHex: string) => {
    _tracerDir.subVectors(end, start);
    const dist = _tracerDir.length();
    if (dist < 0.05) return;
    _tracerDir.divideScalar(dist);

    const idx = tracerCursor.current;
    tracerCursor.current = (idx + 1) % MAX_TRACERS;

    const slot = tracerSlots.current[idx];
    slot.active = true;
    slot.life = 0.22;
    slot.maxLife = 0.22;

    const mesh = tracerMeshes.current[idx];
    if (mesh) {
      _tracerMid.addVectors(start, end).multiplyScalar(0.5);
      mesh.position.copy(_tracerMid);
      setUnitYQuaternion(mesh.quaternion, _tracerDir);
      mesh.scale.set(1, dist, 1);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.color.set(colorHex);
      mat.opacity = 0.95;
      mesh.visible = true;
    }
  };

  useEffect(() => {
    const handleFire = (e?: Event) => {
      const storeState = useGameStore.getState();
      const { activePowers } = storeState;

      const tripleStacks = activePowers.TRIPLE_SHOT || 0;
      const railgunStacks = activePowers.RAILGUN_SPEED || 0;
      const bigHitbox = activePowers.BIG_HITBOX || 0;
      const pierceStacks = activePowers.PIERCING_SHOT || 0;
      const ricochetStacks = activePowers.RICOCHET_ROUNDS || 0;
      const speed = GAME_CONFIG.projectile.speed * (1 + railgunStacks * 0.45);
      const boltScale = 1 + bigHitbox * 0.6;

      // 1. Cast crosshair ray using actual camera world direction for pinpoint convergence
      camera.getWorldDirection(_camDir);
      _camRay.set(camera.position, _camDir);

      let rawHitDist = Infinity;
      for (const target of SceneState.targets) {
        if (!target.active) continue;
        _targetCenter.set(target.position[0], target.position[1], target.position[2]);
        _aimSphere.set(_targetCenter, target.scale * 0.65);
        if (_camRay.intersectSphere(_aimSphere, _boxHitPoint)) {
          const d = camera.position.distanceTo(_boxHitPoint);
          if (d < rawHitDist) rawHitDist = d;
        }
      }
      for (const box of SceneState.colliders) {
        if (_camRay.intersectBox(box.box3, _boxHitPoint)) {
          const d = camera.position.distanceTo(_boxHitPoint);
          if (d < rawHitDist) rawHitDist = d;
        }
      }

      const aimDist = Math.max(6, rawHitDist === Infinity ? 65 : rawHitDist);
      _aimPoint.copy(camera.position).addScaledVector(_camDir, aimDist);

      // 2. Spawn from live 3D muzzle position, unless standing flush against an obstacle
      _startPos.copy(SceneState.muzzlePosition);
      const muzzleDist = camera.position.distanceTo(SceneState.muzzlePosition);
      if (muzzleDist > 0.001) {
        _rayDir.subVectors(SceneState.muzzlePosition, camera.position).divideScalar(muzzleDist);
        _ray.set(camera.position, _rayDir);
        for (const box of SceneState.colliders) {
          if (_ray.intersectBox(box.box3, _boxHitPoint)) {
            if (camera.position.distanceTo(_boxHitPoint) < muzzleDist) {
              _startPos.copy(camera.position).addScaledVector(_camDir, 0.15);
              break;
            }
          }
        }
      }

      const customEvt = e as CustomEvent<{ ptz?: { pan: number; tilt: number; zoom: number }; weapon?: WeaponArchetype }>;
      const weapon = customEvt.detail?.weapon || storeState.selectedWeapon || 'PLASMA_RIFLE';
      const spec = WEAPON_SPECS[weapon] ?? WEAPON_SPECS.PLASMA_RIFLE;

      const totalBolts =
        weapon === 'SCATTER_SHOTGUN'
          ? spec.pellets + tripleStacks * 2
          : weapon === 'MICRO_MISSILES'
            ? spec.pellets + tripleStacks
            : weapon === 'HEAVY_RAILGUN' || weapon === 'CRYO_BEAM'
              ? 1
              : spec.pellets + tripleStacks * 2;

      const effectiveSpeed = speed * spec.speedMult;
      const effectivePierce = spec.pierce > 0 ? spec.pierce + pierceStacks : pierceStacks;
      const defaultPalette = getPlayerBoltPalette(activePowers);
      const boltColor = weapon === 'PLASMA_RIFLE' ? defaultPalette.bolt : spec.projectileColor;
      const tracerColor = weapon === 'PLASMA_RIFLE' ? defaultPalette.tracer : spec.projectileColor;

      if (playerProjMatRef.current && lastBoltColorRef.current !== boltColor) {
        playerProjMatRef.current.color.set(boltColor);
        lastBoltColorRef.current = boltColor;
      }

      const spreadStepRad = THREE.MathUtils.degToRad(spec.spreadDeg > 0 ? spec.spreadDeg : 2.8);
      const halfSpread = (totalBolts - 1) / 2;

      const baseDir = _aimPoint.clone().sub(_startPos).normalize();
      _camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
      const tracerDist = rawHitDist < 65 ? Math.max(1.2, rawHitDist) : 45;
      let matrixDirty = false;

      for (let i = 0; i < totalBolts; i++) {
        const angleRad = (i - halfSpread) * spreadStepRad;
        _spreadQuat.setFromAxisAngle(_camUp, angleRad);
        _boltDir.copy(baseDir).applyQuaternion(_spreadQuat).normalize();

        let idx = playerProjCursor.current;
        let attempts = 0;
        while (playerProjSlots.current[idx].active && attempts < MAX_PLAYER_PROJ) {
          idx = (idx + 1) % MAX_PLAYER_PROJ;
          attempts++;
        }
        playerProjCursor.current = (idx + 1) % MAX_PLAYER_PROJ;

        const slot = playerProjSlots.current[idx];
        slot.active = true;
        slot.hiddenSynced = false;
        slot.position.copy(_startPos);
        slot.velocity.copy(_boltDir).multiplyScalar(effectiveSpeed);
        slot.age = 0;
        slot.pierceLeft = effectivePierce;
        slot.bouncesLeft = weapon === 'HEAVY_RAILGUN' ? 0 : ricochetStacks;
        slot.lastHitTargetId = null;
        slot.weapon = weapon;
        slot.baseDamage = spec.baseDamage;
        slot.splashRadius = spec.splashRadius;
        slot.splashDamage = spec.splashDamage;
        slot.chillSeconds = spec.chillSeconds;
        slot.homingStrength = spec.homingStrength;

        if (playerProjMesh.current) {
          dummy.position.copy(_startPos);
          setUnitYQuaternion(dummy.quaternion, _boltDir);
          dummy.scale.setScalar(boltScale);
          dummy.updateMatrix();
          playerProjMesh.current.setMatrixAt(idx, dummy.matrix);
          matrixDirty = true;
        }

        _tracerEnd.copy(_startPos).addScaledVector(_boltDir, tracerDist);
        spawnTracer(_startPos, _tracerEnd, tracerColor);
      }

      if (matrixDirty && playerProjMesh.current) {
        playerProjMesh.current.instanceMatrix.needsUpdate = true;
      }

      audioSystem.playShootVariant(weapon);
      const shakeAmt =
        weapon === 'HEAVY_RAILGUN'
          ? 0.28
          : weapon === 'MICRO_MISSILES'
            ? 0.22
            : weapon === 'SCATTER_SHOTGUN'
              ? 0.2
              : 0.14;
      useGameStore.getState().addCameraShake(shakeAmt);
    };

    const handleBossFire = (e: Event) => {
      syncBossPoolLength(bossProjSlots.current);
      const { origin, velocity, damage } = (e as CustomEvent).detail;
      const idx = bossProjCursor.current % MAX_BOSS_PROJ;
      bossProjCursor.current = (idx + 1) % MAX_BOSS_PROJ;

      const slot = bossProjSlots.current[idx];
      slot.active = true;
      slot.hiddenSynced = false;
      slot.position.set(origin[0], origin[1], origin[2]);
      slot.velocity.set(velocity[0], velocity[1], velocity[2]);
      slot.life = 5.0;
      slot.damage = damage || 12;
      playSound('shoot');
    };

    window.addEventListener('fire-projectile', handleFire);
    window.addEventListener('boss-fire-projectile', handleBossFire);
    return () => {
      window.removeEventListener('fire-projectile', handleFire);
      window.removeEventListener('boss-fire-projectile', handleBossFire);
    };
  }, [camera, dummy]);

  useFrame((state, delta) => {
    const storeState = useGameStore.getState();
    if (storeState.isPaused) return;

    const dt = Math.min(delta, 0.05);

    // Decay pooled dynamic explosion flash light
    if (explosionLightLifeRef.current > 0 && explosionLightRef.current) {
      explosionLightLifeRef.current = Math.max(0, explosionLightLifeRef.current - dt);
      explosionLightRef.current.intensity = (explosionLightLifeRef.current / 0.22) * 26;
    }

    const resolveTargetKill = (killed: Target, empStacks: number) => {
      killed.active = false;
      playSound('destroy');
      storeState.addCameraShake(killed.isBoss ? 0.8 : killed.isGenerator ? 0.5 : 0.35);

      const deathPos = _targetCenter.set(killed.position[0], killed.position[1], killed.position[2]);
      spawnShockwave(
        deathPos,
        killed.isBoss ? 14 : killed.isGenerator ? 5.5 : 3.2 * Math.max(0.7, killed.scale),
        killed.isBoss ? '#ff2a55' : killed.isGenerator ? '#22d3ee' : '#fb923c',
        killed.isBoss ? 0.7 : 0.38
      );

      const distFromCamera = SceneState.playerPosition.distanceTo(deathPos);
      const distMultiplier = Math.max(1, distFromCamera / 20);
      const finalPoints = Math.round(killed.points * distMultiplier);

      storeState.registerHit(finalPoints);
      SceneState.recordHitFeedback(Boolean(killed.isBoss), true);
      if (killed.isBoss) {
        SceneState.pushCombatFeed(`JEFE NEUTRALIZADO +${finalPoints}`, 'amber');
      } else if (killed.isGenerator) {
        SceneState.pushCombatFeed(`GENERADOR DESTRUIDO +${finalPoints}`, 'amber');
      } else if (!killed.isCrate) {
        const label = killed.enemyType ? ENEMY_REGISTRY[killed.enemyType]?.label ?? 'HOSTIL' : 'HOSTIL';
        SceneState.pushCombatFeed(`${label.toUpperCase()} +${finalPoints}`, 'cyan');
      }
      SceneState.onTargetDestroyed(killed.id);

      if (killed.isBoss) {
        triggerHaptic('bossDeath');
        spawnCombatDrop(deathPos, 'SHIELD');
        spawnCombatDrop(deathPos, 'AMMO');
        spawnCombatDrop(deathPos, 'NANITE');
      } else if (killed.isCrate) {
        playSound('crate_break');
        spawnCombatDrop(deathPos, Math.random() > 0.5 ? 'AMMO' : 'NANITE');
      } else if (Math.random() < 0.65) {
        spawnCombatDrop(deathPos);
      }

      let generatorDestroyed = Boolean(killed.isGenerator);

      if (empStacks > 0) {
        const empRadius = 10 + (empStacks - 1) * 4;
        spawnShockwave(deathPos, empRadius * 0.9, '#22d3ee', 0.55);

        const blastOriginX = killed.position[0];
        const blastOriginY = killed.position[1];
        const blastOriginZ = killed.position[2];

        for (const other of SceneState.targets) {
          if (!other.active || other.id === killed.id) continue;
          const dx = other.position[0] - blastOriginX;
          const dy = other.position[1] - blastOriginY;
          const dz = other.position[2] - blastOriginZ;
          if (dx * dx + dy * dy + dz * dz <= empRadius * empRadius) {
            if (other.isBoss) {
              const otherShielded = SceneState.targets.some((t) => t.active && t.isGenerator);
              if (!otherShielded) {
                other.health = Math.max(1, other.health - 5 * empStacks);
                _hitPos.set(other.position[0], other.position[1], other.position[2]);
                spawnExplosion(_hitPos, 15);
                SceneState.recordHitFeedback(false, false);
                SceneState.onTargetHit(other.id, other.health);
              }
            } else {
              other.active = false;
              other.health = 0;
              if (other.isGenerator) generatorDestroyed = true;
              _hitPos.set(other.position[0], other.position[1], other.position[2]);
              spawnExplosion(_hitPos);
              spawnShockwave(_hitPos, other.isGenerator ? 5.5 : 2.5, '#22d3ee', 0.35);
              const otherDist = SceneState.playerPosition.distanceTo(_hitPos);
              const otherPts = Math.round(other.points * Math.max(1, otherDist / 20));
              storeState.registerHit(otherPts);
              SceneState.recordHitFeedback(false, true);
              SceneState.onTargetDestroyed(other.id);
            }
          }
        }
      }

      if (generatorDestroyed) {
        const remainingGens = SceneState.targets.filter((t) => t.active && t.isGenerator).length;
        const prevBoss = useGameStore.getState().bossInfo;
        if (prevBoss) {
          useGameStore.getState().setBossInfo({
            ...prevBoss,
            shielded: remainingGens > 0,
            generatorsRemaining: remainingGens,
          });
        }
        if (remainingGens === 0) {
          const activeBoss = SceneState.targets.find((t) => t.active && t.isBoss);
          if (activeBoss) {
            _targetCenter.set(activeBoss.position[0], activeBoss.position[1], activeBoss.position[2]);
            spawnShockwave(_targetCenter, 12, '#22d3ee', 0.65);
          }
          playSound('destroy');
        }
      }
    };

    const applySplashExplosion = (
      origin: THREE.Vector3,
      radius: number,
      splashDmg: number,
      colorHex: string,
      excludeTargetId: string | null,
      empStacks: number
    ) => {
      spawnShockwave(origin, radius, colorHex, 0.42);
      spawnExplosion(origin, 24);
      const bossHasShield = SceneState.targets.some((t) => t.active && t.isGenerator);

      for (const other of SceneState.targets) {
        if (!other.active || other.id === excludeTargetId) continue;
        const dx = other.position[0] - origin.x;
        const dy = other.position[1] - origin.y;
        const dz = other.position[2] - origin.z;
        const d = Math.hypot(dx, dy, dz);
        if (d <= radius + other.scale * 0.5) {
          if (other.isBoss && bossHasShield) continue;
          const falloff = Math.max(0.5, 1 - d / (radius * 1.4));
          const dmg = Math.max(1, Math.round(splashDmg * falloff));
          other.health -= dmg;
          if (other.health <= 0) {
            resolveTargetKill(other, empStacks);
          } else {
            SceneState.onTargetHit(other.id, other.health);
          }
        }
      }
    };

    // 1. Update Instant Laser Tracer Fade
    for (let i = 0; i < MAX_TRACERS; i++) {
      const slot = tracerSlots.current[i];
      const mesh = tracerMeshes.current[i];
      if (!slot || !slot.active || !mesh) continue;

      slot.life -= dt;
      if (slot.life <= 0) {
        slot.active = false;
        mesh.visible = false;
      } else {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (slot.life / slot.maxLife) * 0.95;
      }
    }

    // 2. Update Shockwave Rings
    for (let i = 0; i < MAX_SHOCKWAVES; i++) {
      const slot = shockwaveSlots.current[i];
      const mesh = shockwaveMeshes.current[i];
      if (!slot || !slot.active || !mesh) continue;

      slot.life -= dt;
      if (slot.life <= 0) {
        slot.active = false;
        mesh.visible = false;
      } else {
        const progress = 1 - slot.life / slot.maxLife;
        const easeOut = 1 - Math.pow(1 - progress, 2);
        mesh.scale.setScalar(0.2 + easeOut * slot.maxRadius);
        mesh.lookAt(state.camera.position);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, (1 - progress) * 0.85);
      }
    }

    // 3. Update Particles
    let particleUpdated = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particleData.current[i];
      if (!p) continue;
      if (p.life > 0) {
        p.life -= dt;
        particlesMesh.current?.getMatrixAt(i, dummy.matrix);
        dummy.position.setFromMatrixPosition(dummy.matrix);
        dummy.quaternion.identity();

        dummy.position.addScaledVector(p.velocity, dt);
        p.velocity.y -= 9.8 * dt;
        dummy.scale.setScalar(Math.max(0, p.life));

        dummy.updateMatrix();
        particlesMesh.current?.setMatrixAt(i, dummy.matrix);
        particleUpdated = true;
      } else if (p.life > -1) {
        dummy.quaternion.identity();
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        particlesMesh.current?.setMatrixAt(i, dummy.matrix);
        p.life = -1;
        particleUpdated = true;
      }
    }
    if (particleUpdated && particlesMesh.current) {
      particlesMesh.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Update Boss Attack Projectiles
    syncBossPoolLength(bossProjSlots.current);
    let bossProjUpdated = false;
    for (let i = 0; i < MAX_BOSS_PROJ; i++) {
      const bp = bossProjSlots.current[i];
      if (!bp) continue;
      if (!bp.active) {
        if (!bp.hiddenSynced && bossProjMesh.current) {
          dummy.quaternion.identity();
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          bossProjMesh.current.setMatrixAt(i, dummy.matrix);
          bp.hiddenSynced = true;
          bossProjUpdated = true;
        }
        continue;
      }

      bp.life -= dt;
      if (bp.life <= 0 || storeState.roundState !== 'PLAYING') {
        bp.active = false;
        dummy.quaternion.identity();
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        bossProjMesh.current?.setMatrixAt(i, dummy.matrix);
        bp.hiddenSynced = true;
        bossProjUpdated = true;
        continue;
      }

      _bossPrevPos.copy(bp.position);
      bp.position.addScaledVector(bp.velocity, dt);
      _lineSegment.set(_bossPrevPos, bp.position);

      const segLen = _bossPrevPos.distanceTo(bp.position);
      let blocked = false;

      if (segLen > 0.0001) {
        _rayDir.subVectors(bp.position, _bossPrevPos).divideScalar(segLen);
        _ray.set(_bossPrevPos, _rayDir);

        if (bp.position.y <= 0 && _bossPrevPos.y > 0) {
          const t = _bossPrevPos.y / (_bossPrevPos.y - bp.position.y);
          _worldHitPos.lerpVectors(_bossPrevPos, bp.position, t);
          blocked = true;
        }

        if (!blocked) {
          for (const box of SceneState.colliders) {
            if (_ray.intersectBox(box.box3, _boxHitPoint)) {
              const d = _bossPrevPos.distanceTo(_boxHitPoint);
              if (d <= segLen + 0.45) {
                _worldHitPos.copy(_boxHitPoint);
                blocked = true;
                break;
              }
            }
          }
        }
      }

      if (blocked) {
        bp.active = false;
        dummy.quaternion.identity();
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        bossProjMesh.current?.setMatrixAt(i, dummy.matrix);
        bp.hiddenSynced = true;
        bossProjUpdated = true;
        spawnExplosion(_worldHitPos, 12);
        continue;
      }

      _lineSegment.closestPointToPoint(SceneState.playerPosition, true, _closestPoint);
      if (_closestPoint.distanceTo(SceneState.playerPosition) <= 2.2) {
        bp.active = false;
        dummy.quaternion.identity();
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        bossProjMesh.current?.setMatrixAt(i, dummy.matrix);
        bp.hiddenSynced = true;
        bossProjUpdated = true;
        storeState.damagePlayer(bp.damage);
        SceneState.recordIncomingDamage(bp.position.x, bp.position.z);
        storeState.addCameraShake(0.45);
        playSound('hit');
        continue;
      }

      if (bossProjMesh.current) {
        dummy.position.copy(bp.position);
        dummy.quaternion.identity();
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        bossProjMesh.current.setMatrixAt(i, dummy.matrix);
        bossProjUpdated = true;
      }
    }
    if (bossProjUpdated && bossProjMesh.current) {
      bossProjMesh.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Update Zero-Latency Player Projectiles with continuous ray-segment collision
    const { activePowers } = storeState;
    const currentBigHitbox = activePowers.BIG_HITBOX || 0;
    const currentEmpStacks = activePowers.EMP_BLAST || 0;
    const currentTripleStacks = activePowers.TRIPLE_SHOT || 0;
    const currentHeavyDamage = activePowers.HEAVY_DAMAGE || 0;
    const currentCritStacks = activePowers.CRITICAL_OPTICS || 0;
    const currentAutoLockStacks = activePowers.SMART_AUTOLOCK || 0;
    const projScale = 1 + currentBigHitbox * 0.6;
    const effectiveProjRadius = GAME_CONFIG.projectile.radius * projScale;

    let playerProjUpdated = false;
    for (let i = 0; i < MAX_PLAYER_PROJ; i++) {
      const proj = playerProjSlots.current[i];
      if (!proj) continue;
      if (!proj.active) {
        if (!proj.hiddenSynced && playerProjMesh.current) {
          dummy.quaternion.identity();
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          playerProjMesh.current.setMatrixAt(i, dummy.matrix);
          proj.hiddenSynced = true;
          playerProjUpdated = true;
        }
        continue;
      }

      // Soft homing for MICRO_MISSILES
      if (proj.homingStrength > 0 && SceneState.targets.length > 0) {
        const curSpeed = proj.velocity.length();
        if (curSpeed > 0.1) {
          _projDir.copy(proj.velocity).divideScalar(curSpeed);
          let bestTarget: Target | null = null;
          let bestScore = -Infinity;
          for (const t of SceneState.targets) {
            if (!t.active) continue;
            _targetCenter.set(t.position[0], t.position[1], t.position[2]);
            _homingDir.subVectors(_targetCenter, proj.position);
            const dist = _homingDir.length();
            if (dist < 0.8 || dist > 48) continue;
            _homingDir.divideScalar(dist);
            const dot = _projDir.dot(_homingDir);
            if (dot < 0.45) continue;
            const score = dot * 40 - dist * 0.6;
            if (score > bestScore) {
              bestScore = score;
              bestTarget = t;
            }
          }
          if (bestTarget) {
            _targetCenter.set(bestTarget.position[0], bestTarget.position[1], bestTarget.position[2]);
            _homingDir.subVectors(_targetCenter, proj.position).normalize();
            _projDir.lerp(_homingDir, Math.min(1, dt * proj.homingStrength * 9.5)).normalize();
            proj.velocity.copy(_projDir).multiplyScalar(curSpeed);
          }
        }
      }

      _prevPos.copy(proj.position);
      proj.position.addScaledVector(proj.velocity, dt);
      proj.age += dt;
      _lineSegment.set(_prevPos, proj.position);

      if (proj.age > GAME_CONFIG.projectile.lifetime || storeState.roundState !== 'PLAYING') {
        proj.active = false;
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        playerProjMesh.current?.setMatrixAt(i, dummy.matrix);
        proj.hiddenSynced = true;
        playerProjUpdated = true;
        if (currentTripleStacks === 0 && storeState.roundState === 'PLAYING') {
          storeState.resetCombo();
        }
        continue;
      }

      const segLen = _prevPos.distanceTo(proj.position);
      let closestWorldDist = Infinity;
      let hitWorldType: 'floor' | 'perimeter' | 'box' | null = null;
      let hitBox: MapBox | null = null;

      if (segLen > 0.0001) {
        _rayDir.subVectors(proj.position, _prevPos).divideScalar(segLen);
        _ray.set(_prevPos, _rayDir);

        // Floor collision (y <= 0)
        if (proj.position.y <= 0 && _prevPos.y > 0) {
          const t = _prevPos.y / (_prevPos.y - proj.position.y);
          const d = t * segLen;
          if (d < closestWorldDist) {
            closestWorldDist = d;
            _worldHitPos.lerpVectors(_prevPos, proj.position, t);
            hitWorldType = 'floor';
            hitBox = null;
          }
        }

        // Outer arena perimeter wall
        if (Math.hypot(proj.position.x, proj.position.z - ARENA_CENTER_Z) >= ARENA_MAX_RADIUS + 4) {
          if (segLen < closestWorldDist) {
            closestWorldDist = segLen;
            _worldHitPos.copy(proj.position);
            hitWorldType = 'perimeter';
            hitBox = null;
          }
        }

        // Procedural map obstacles
        for (const box of SceneState.colliders) {
          const hit = _ray.intersectBox(box.box3, _boxHitPoint);
          if (hit) {
            const d = _prevPos.distanceTo(_boxHitPoint);
            if (d <= segLen + effectiveProjRadius && d < closestWorldDist) {
              closestWorldDist = d;
              _worldHitPos.copy(_boxHitPoint);
              hitWorldType = 'box';
              hitBox = box;
            }
          }
        }
      }

      // Check Interactive Nodes (BARREL / RELAY) along segment
      let closestNode: (typeof SceneState.interactiveNodes)[0] | null = null;
      let closestNodeDist = Infinity;
      for (const node of SceneState.interactiveNodes) {
        if (node.activated || (node.kind !== 'BARREL' && node.kind !== 'RELAY')) continue;
        _nodePos.set(node.pos[0], node.pos[1] + 0.8, node.pos[2]);
        _lineSegment.closestPointToPoint(_nodePos, true, _closestPoint);
        if (_closestPoint.distanceTo(_nodePos) <= 1.35 + effectiveProjRadius) {
          const d = _prevPos.distanceTo(_closestPoint);
          if (d < closestNodeDist) {
            closestNodeDist = d;
            closestNode = node;
            _splashPos.copy(_nodePos);
          }
        }
      }

      // Find closest target hit along segment
      let closestTarget: Target | null = null;
      let closestTargetDist = Infinity;

      for (const target of SceneState.targets) {
        if (!target.active || target.id === proj.lastHitTargetId) continue;

        const hitRadius = target.scale * 0.78 + effectiveProjRadius;
        _targetCenter.set(target.position[0], target.position[1], target.position[2]);
        _lineSegment.closestPointToPoint(_targetCenter, true, _closestPoint);

        const distToCenter = _closestPoint.distanceTo(_targetCenter);

        if (distToCenter <= hitRadius) {
          const d = _prevPos.distanceTo(_closestPoint);
          if (d < closestTargetDist) {
            closestTargetDist = d;
            closestTarget = target;
            _hitPos.copy(_closestPoint);
          }
        }
      }

      // Resolve Interactive Node Hit (BARREL 8m AoE explosion / RELAY activation)
      if (closestNode && closestNodeDist <= closestWorldDist && closestNodeDist <= closestTargetDist) {
        closestNode.activated = true;
        if (proj.pierceLeft <= 0) {
          proj.active = false;
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          playerProjMesh.current?.setMatrixAt(i, dummy.matrix);
          proj.hiddenSynced = true;
          playerProjUpdated = true;
        }
        if (closestNode.kind === 'BARREL') {
          playSound('destroy');
          storeState.addCameraShake(0.5);
          applySplashExplosion(_splashPos, 8.0, 14, '#fb923c', null, currentEmpStacks);
        } else if (closestNode.kind === 'RELAY') {
          storeState.recordRelayActivation(closestNode.id);
          storeState.grantShieldPickup(35);
          spawnShockwave(_splashPos, 4.0, '#22d3ee', 0.45);
        }
        continue;
      }

      // Resolve whichever impact occurred first (target vs solid obstacle)
      if (closestTarget && closestTargetDist <= closestWorldDist) {
        const bossHasShield = closestTarget.isBoss && SceneState.targets.some((t) => t.active && t.isGenerator);
        const canPierce = !bossHasShield && (proj.pierceLeft || 0) > 0;

        if (canPierce) {
          proj.pierceLeft = (proj.pierceLeft || 0) - 1;
          proj.lastHitTargetId = closestTarget.id;
          if (playerProjMesh.current) {
            _projDir.copy(proj.velocity).normalize();
            dummy.position.copy(proj.position);
            setUnitYQuaternion(dummy.quaternion, _projDir);
            dummy.scale.setScalar(projScale);
            dummy.updateMatrix();
            playerProjMesh.current.setMatrixAt(i, dummy.matrix);
            playerProjUpdated = true;
          }
        } else {
          proj.active = false;
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          playerProjMesh.current?.setMatrixAt(i, dummy.matrix);
          proj.hiddenSynced = true;
          playerProjUpdated = true;
        }

        if (bossHasShield) {
          playSound('zoom');
          spawnShockwave(_hitPos, 2.4, '#22d3ee', 0.3);
          spawnExplosion(_hitPos, 10);
        } else {
          const baseDmg = proj.baseDamage + currentHeavyDamage;
          const isAlreadyChilled = (closestTarget.chillTimer ?? 0) > 0;
          const shredBaseDmg = isAlreadyChilled ? Math.ceil(baseDmg * 1.25) : baseDmg;

          if (proj.chillSeconds > 0) {
            closestTarget.chillTimer = Math.max(closestTarget.chillTimer ?? 0, proj.chillSeconds);
          }

          const impactDistToCenter = _hitPos.distanceTo(_targetCenter);
          const isWeakpointHit = impactDistToCenter < closestTarget.scale * 0.42;
          const isBossVulnerable = Boolean(
            closestTarget.isBoss &&
            closestTarget.bossVulnerableUntil &&
            performance.now() < closestTarget.bossVulnerableUntil
          );
          const critChance = Math.min(1, currentCritStacks * 0.25);
          const isAutoLockCrit = currentAutoLockStacks >= 3;
          const isCrit =
            isWeakpointHit ||
            isBossVulnerable ||
            isAutoLockCrit ||
            (critChance > 0 && Math.random() < critChance);

          const critMult = isWeakpointHit || isAutoLockCrit ? 2.5 : isBossVulnerable ? 1.75 : 2.5;
          const finalDmg = isCrit ? Math.ceil(shredBaseDmg * critMult) : shredBaseDmg;

          closestTarget.health -= finalDmg;
          playSound('hit');
          spawnExplosion(_hitPos);

          if (proj.chillSeconds > 0) {
            spawnShockwave(_hitPos, 1.6, '#67e8f9', 0.22);
          }

          if (isCrit) {
            triggerHaptic('crit');
            unlockAchievement('CRITICAL_STRIKE');
            storeState.updateChallengeProgress('crits', 1, 'add');
            spawnShockwave(_hitPos, isBossVulnerable ? 3.4 : 2.6, '#facc15', 0.25);
            speakTacticalCue('critical_hit');
          }

          if (proj.splashRadius > 0) {
            applySplashExplosion(
              _hitPos,
              proj.splashRadius,
              proj.splashDamage + Math.floor(currentHeavyDamage * 0.5),
              '#f43f5e',
              closestTarget.id,
              currentEmpStacks
            );
          }

          if (closestTarget.health <= 0) {
            resolveTargetKill(closestTarget, currentEmpStacks);
          } else {
            SceneState.recordHitFeedback(false, false);
            SceneState.onTargetHit(closestTarget.id, closestTarget.health);
          }
        }
      } else if (closestWorldDist < Infinity) {
        if ((proj.bouncesLeft || 0) > 0) {
          if (hitWorldType === 'floor') {
            proj.velocity.y = Math.abs(proj.velocity.y);
          } else if (hitWorldType === 'perimeter') {
            let nx = -_worldHitPos.x;
            let nz = -(_worldHitPos.z - ARENA_CENTER_Z);
            const len = Math.hypot(nx, nz) || 1;
            nx /= len;
            nz /= len;
            const dot = proj.velocity.x * nx + proj.velocity.z * nz;
            if (dot < 0) {
              proj.velocity.x -= 2 * dot * nx;
              proj.velocity.z -= 2 * dot * nz;
            }
          } else if (hitWorldType === 'box' && hitBox) {
            const dLeft = Math.abs(_worldHitPos.x - hitBox.minX);
            const dRight = Math.abs(_worldHitPos.x - hitBox.maxX);
            const dBottom = Math.abs(_worldHitPos.y - hitBox.minY);
            const dTop = Math.abs(_worldHitPos.y - hitBox.maxY);
            const dBack = Math.abs(_worldHitPos.z - hitBox.minZ);
            const dFront = Math.abs(_worldHitPos.z - hitBox.maxZ);
            const minFace = Math.min(dLeft, dRight, dBottom, dTop, dBack, dFront);
            if (minFace === dLeft) proj.velocity.x = -Math.abs(proj.velocity.x);
            else if (minFace === dRight) proj.velocity.x = Math.abs(proj.velocity.x);
            else if (minFace === dBottom) proj.velocity.y = -Math.abs(proj.velocity.y);
            else if (minFace === dTop) proj.velocity.y = Math.abs(proj.velocity.y);
            else if (minFace === dBack) proj.velocity.z = -Math.abs(proj.velocity.z);
            else proj.velocity.z = Math.abs(proj.velocity.z);
          }

          _projDir.copy(proj.velocity).normalize();
          proj.position.copy(_worldHitPos).addScaledVector(_projDir, 0.15);
          proj.bouncesLeft = (proj.bouncesLeft || 0) - 1;
          proj.lastHitTargetId = null;
          spawnExplosion(_worldHitPos, 8);
          playSound('zoom');
          if (playerProjMesh.current) {
            dummy.position.copy(proj.position);
            setUnitYQuaternion(dummy.quaternion, _projDir);
            dummy.scale.setScalar(projScale);
            dummy.updateMatrix();
            playerProjMesh.current.setMatrixAt(i, dummy.matrix);
            playerProjUpdated = true;
          }
        } else {
          proj.active = false;
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          playerProjMesh.current?.setMatrixAt(i, dummy.matrix);
          proj.hiddenSynced = true;
          playerProjUpdated = true;
          spawnExplosion(_worldHitPos);
          spawnShockwave(_worldHitPos, 1.1, '#38bdf8', 0.4);
          playSound('hit');
          if (proj.splashRadius > 0) {
            applySplashExplosion(
              _worldHitPos,
              proj.splashRadius,
              proj.splashDamage + Math.floor(currentHeavyDamage * 0.5),
              '#f43f5e',
              null,
              currentEmpStacks
            );
          }
          if (currentTripleStacks === 0) {
            storeState.resetCombo();
          }
        }
      } else if (playerProjMesh.current) {
        _projDir.copy(proj.velocity).normalize();
        dummy.position.copy(proj.position);
        setUnitYQuaternion(dummy.quaternion, _projDir);
        dummy.scale.setScalar(projScale);
        dummy.updateMatrix();
        playerProjMesh.current.setMatrixAt(i, dummy.matrix);
        playerProjUpdated = true;
      }
    }
    if (playerProjUpdated && playerProjMesh.current) {
      playerProjMesh.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <instancedMesh ref={particlesMesh} frustumCulled={false} args={PARTICLES_ARGS}>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshBasicMaterial color="#fb923c" toneMapped={false} />
      </instancedMesh>

      {/* Zero-Latency Instanced Player Plasma Bolts */}
      <instancedMesh ref={playerProjMesh} frustumCulled={false} args={PLAYER_PROJ_ARGS}>
        <cylinderGeometry args={[0.12, 0.08, 2.4, 8]} />
        <meshBasicMaterial ref={playerProjMatRef} color="#38bdf8" toneMapped={false} />
      </instancedMesh>

      {/* Instant Luminous Laser Tracer Beams (Barrel -> Target) */}
      {TRACER_INDICES.map((idx) => (
        <mesh
          key={`tracer-${idx}`}
          frustumCulled={false}
          ref={(el) => {
            tracerMeshes.current[idx] = el;
          }}
        >
          <cylinderGeometry args={[0.045, 0.028, 1, 6]} />
          <meshBasicMaterial
            color="#7dd3fc"
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Pooled Boss Crimson Plasma Attack Orbs */}
      <instancedMesh ref={bossProjMesh} frustumCulled={false} args={BOSS_PROJ_ARGS}>
        <sphereGeometry args={[0.45, 12, 12]} />
        <meshBasicMaterial color="#ff2a55" toneMapped={false} />
      </instancedMesh>

      {/* Single Pooled Dynamic Explosion Flash Light (Zero extra light bloat) */}
      <pointLight
        ref={explosionLightRef}
        intensity={0}
        distance={26}
        decay={1.8}
        color="#f59e0b"
      />

      {/* Pooled Shockwave Explosion Rings */}
      {SHOCKWAVE_INDICES.map((idx) => (
        <mesh
          key={idx}
          frustumCulled={false}
          ref={(el) => {
            shockwaveMeshes.current[idx] = el;
          }}
        >
          <ringGeometry args={[0.78, 1.0, 32]} />
          <meshBasicMaterial
            color="#fb923c"
            transparent
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </>
  );
};
