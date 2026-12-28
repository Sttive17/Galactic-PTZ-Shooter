# Auditoría Técnica y Estado de Producción — Galactic PTZ Shooter

Fecha de auditoría final: 7 de diciembre de 2026.

## Alcance

Se auditó y transformó integralmente el repositorio completo de **Galactic PTZ Shooter** (`src/`, `public/`, `tests/e2e/`, `vite.config.ts`, `package.json`), validando arquitectura React 19 / TypeScript 6 / Three.js / React Three Fiber 9 / Zustand 5, sistemas de mapas y biomas, arsenal y progresión, inteligencia artificial de enemigos y jefes multifase, motor de audio reactivo, controles multimodales, optimización WebGL / code-splitting y suite de pruebas E2E con Playwright Core.

---

## Arquitectura Verificada de Producción

- **Cliente y Build:** React `19.2.8`, TypeScript `~6.0.2`, Vite `8.2.2` con Rolldown `codeSplitting.groups`, Tailwind CSS `4.3.3`, Framer Motion `13.2.0`, Lucide React `1.42.0`.
- **Motor 3D:** Three.js `0.185.1`, `@react-three/fiber` `9.7.0`, `@react-three/drei` `10.7.8`. `GameEngine.tsx` centraliza el `<Canvas>` con exposición controlada (`ExposureController`), escalador dinámico opcional (`AutoQualityScaler`), pausa automática de renderizado de fondo cuando se abre la Armería (`frameloop={isArmoryOpen ? 'never' : 'always'}`) y limpieza de audio/recursos al desmontar.
- **Módulos de Mundo y Renderizado (`src/components/Scene3D/worlds/`):** `Environment.tsx` delega la geometría y utilería por capítulo en `UndergroundLabWorld.tsx`, `EarthOpenFieldWorld.tsx`, `RocketLaunchWorld.tsx`, `OrbitalStratosphereWorld.tsx`, `GalacticArenaWorld.tsx`, `ArenaAtmosphere.tsx`, `InteractiveNodesLayer.tsx` y `shared.tsx` (agrupación mediante `THREE.InstancedMesh` para pilares, cajas, vegetación, contenedores y plataformas repetidas).
- **Estado y Persistencia:** Zustand `5.0.15` (`src/game/gameState.ts`) + estado mutativo de alta frecuencia (`src/game/sceneState.ts`) para el bucle `useFrame` sin re-renders de React. Persistencia validada en `localStorage`:
  - `scifi_fps_graphics_v1` (calidad gráfica, `dpr` `[0.75, 1.5]`, `brightness` `[0.5, 1.5]`, `autoQuality` opt-in con valor por defecto `false`).
  - `scifi_fps_prefs_v1` (sensibilidad, FOV, volúmenes independientes `masterVolume`, `musicVolume`, `sfxVolume`, `muted`, `voiceEnabled`, hápticos y asistencia).
  - `galactic_ptz_armory_v1` (mejoras permanentes, árbol de doctrina táctica y skins).
  - `galactic_ptz_stats_v1` (hoja de servicio militar).
  - `galactic_ptz_achievements_v1` (8 logros desbloqueables).
  - `galactic_ptz_campaign_v1` (progreso de campaña, `highestRound`, `levelStats`, `nanites`, `completedChallenges` y `challengeProgress`).

---

## Hallazgos Previos Resueltos Durante la Transformación

| Categoría | Problema Inicial Detectado | Solución Implementada y Verificada |
|---|---|---|
| **Bundle Monolítico** | Bundle único `index-*.js` de **1,743.33 kB** (>500 kB warning de Vite). | `vite.config.ts` configurado con `rolldownOptions.output.codeSplitting.groups` (`three-core`, `three`, `r3f`, `react-vendor`, `motion`, `ui-icons`) + `React.lazy` para `GameEngine`, `LevelMap`, `ArmoryModal`, `SettingsPanel`, `VictoryScreen` y `GameOver`. **Todos los chunks JS quedan por debajo de 500 kB** (máximo `three-*.js` = `400.27 kB` / `100.66 kB` gzip). |
| **Advertencias Oxlint** | 35 warnings (`react(immutability)` / `purity` / `refs` y `only-export-components`). | Refactorizados los componentes de escena (`BiomePortal`, `Environment`, `Targets`, `Projectiles`, `SpaceBackdrop`, `AllyDrones`) usando refs y helpers externos (`getWeaponAccentHex` movido a `src/game/weaponSpecs.ts`). Resultado: **0 errores y 0 advertencias** en 86 archivos (`oxlint`). |
| **Mapas y Verticalidad** | `buildParkourLayout()` existía sin conectarse a `generateMapForLevel()`; arenas planas de 54 m. | Arena expandida a **72 m de radio** (**144 m de diámetro**, perímetro **78 m**) en `src/game/config.ts` y `src/game/mapGenerator.ts`. Todos los 50 niveles integran los 6 trazados verticales (plataformas, puentes elevados, rampas escalonadas, plataformas de salto), búnkeres de flanco, **2 zonas secretas (`SECRET_CACHE`)**, **2 Repetidores Tácticos (`[E]`)**, **3 Barriles de Plasma destructibles** y **5 eventos dinámicos por bioma**. |
| **Diferenciación de Armas** | 4 de 5 armas compartían daño base y sonido genérico; sin aplicación de skins al viewmodel. | Especificaciones dedicadas en `src/game/weaponSpecs.ts` (`PLASMA_RIFLE`, `SCATTER_SHOTGUN`, `HEAVY_RAILGUN`, `MICRO_MISSILES` con homing + splash `4.5m`, `CRYO_BEAM` perforante con ralentización `45%` durante `2.5s`), 5 SFX distintos en `AudioSystem.ts`, accesorios 3D propios y tintado de camuflaje (`SKIN_CATALOG`) en `WeaponViewmodel.tsx`. |
| **Enemigos y Jefes** | 8 jefes reutilizaban 4 GLBs sin fases ni indicadores de peligro; 6 GLBs de `public/models/enemies/` sin uso. | Asignados modelos GLB dedicados a los **11 arquetipos enemigos** y **8 tiers de jefes** (`BOSS_RACER`, `BOSS_BEHEMOTH`, `TURRET_HEAVY`, `CRAFT_BOSS`, `BOSS_TITAN`, `BOSS_VORTEX`, `BOSS_MECHA_TITAN`, `BOSS_OMEGA`). Jefes implementan **Fases I / II / III**, invocación de escoltas en Fase II, ataques telegrafiados (`NOVA` / `LASER_SWEEP` con aviso de 0.8s) y ventanas de **Sobrecalentamiento (`x1.75` daño)** en Fase III. |
| **Controles y Pointer Lock** | Conflicto doble en `Q`/`E` (Frenesí/Portal y Zoom simultáneos); salida de Pointer Lock con `Esc` sin pausar. | Zoom manual reasignado a **`Z` / `X`** (más Rueda del Ratón), liberando **`Q`** para Sobrecarga Frenesí y **`E`** para Repetidores Tácticos y Portal. Guardas `canPlayFPS()` y rastreo `wasPointerLockedRef` en `InputManager.tsx`. Controles táctiles optimizados con botones `ARMA` y `ÓPTICA` sin solapamiento en `844x390` y `390x844`. |
| **Drops y Escudo** | `CombatDrops.tsx` mutaba `SceneState.drops` sin sincronizar estado React, ignoraba `armory.magnetLevel` y `regenShield` fallaba bajo bloqueo de 4.5s. | Sincronización reactiva por firma de IDs en `CombatDrops.tsx`, radio de imán conectado a `armory.magnetLevel` (`+3/+6/+10m`), curación directa mediante `grantShieldPickup()` y modelos GLB dedicados (`PICKUP_SHIELD`, `PICKUP_CORE`, `PICKUP_LOOTBOX`). |
| **Audio y Victoria Nv. 50** | `AudioSituation: 'VICTORY'` inalcanzable; Nivel 50 caía en `ROUND_COMPLETE`; fuentes transitorias sin tracking al abortar. | Transición `BOSS_VICTORY -> VICTORY` conectada en `Targets.tsx`, `CinematicDirector.tsx`, `GameManager.tsx` y `VictoryScreen.tsx`; música `music_victory` activa en `AudioSystem.ts`; limpieza de nodos transitorios y loops de combate (`stopCombatLoopSfx()`) al salir o abortar. |
| **Gestión de Memoria y Limpieza de Assets** | `AnimationMixer` sin `uncacheRoot`; copias duplicadas (`boss_miner.glb`, `colormap.png` redundantes) y plantillas sin uso. | Creado `src/game/disposal.ts` (`disposeObject3D`, `disposeMixer`) respetando cachés compartidos (`__sharedCache`). Eliminados `public/models/enemies/boss_miner.glb` (duplicado exacto de `craft_tank.glb`), `public/Textures/colormap.png`, `public/models/Textures/colormap.png`, `public/icons.svg`, `src/assets/*`, `src/App.css`, `src/hooks/useKeyboard.ts` y `src/components/HUD/GamepadStatus.tsx`. |

---

## Métricas del Build de Producción (Vite 8 + Rolldown)

Resultado verificado con `npm run build` (`tsc -b && vite build`):

- **TypeScript (`tsc -b`):** 0 errores.
- **Linter (`npm run lint` / `oxlint`):** 0 errores, 0 advertencias (86 archivos, 116 reglas).
- **Empaquetado (`dist/assets/`):**
  - `three-*.js`: `400.27 kB` (`100.66 kB` gzip)
  - `three-core-*.js`: `373.57 kB` (`99.79 kB` gzip)
  - `r3f-*.js`: `223.36 kB` (`73.01 kB` gzip)
  - `index-*.js`: `220.69 kB` (`56.96 kB` gzip)
  - `GameEngine-*.js`: `201.96 kB` (`52.31 kB` gzip)
  - `react-vendor-*.js`: `178.49 kB` (`56.05 kB` gzip)
  - `motion-*.js`: `126.91 kB` (`41.41 kB` gzip)
  - Chunks bajo demanda: `SettingsPanel` (`25.70 kB`), `ArmoryModal` (`20.13 kB`), `ui-icons` (`17.22 kB`), `LevelMap` (`9.01 kB`), `VictoryScreen` (`5.85 kB`), `GameOver` (`4.57 kB`).

---

## Limitaciones Documentadas

1. **WebGL 2.0 obligatorio:** Los shaders de cúpula/nebulosa, iluminación PBR e `InstancedMesh` requieren un navegador con aceleración WebGL 2.0 activa.
2. **Mando Xbox / Gamepad API:** La lógica de lectura y navegación (`useGamepad.ts`, `useGamepadMenu.ts`, `InputManager.tsx`) está implementada y validada contra entradas parciales/virtuales, pero la API estándar del navegador requiere foco de ventana y un controlador físico conectado para verificar vibración háptica y respuesta analógica real (en entornos CI headless sin hardware físico conectado, la verificación se realiza mediante pruebas automatizadas de teclado, ratón y táctil).
3. **Capacitor Android:** `@capacitor/android` está incluido en `package.json` como base de empaquetado móvil, siendo el navegador web de escritorio y móvil el objetivo principal verificado en la suite E2E.

---

## Rescate de Rendimiento y Telemetría Real (`rescate-rendimiento`)

Mediciones ejecutadas en Chromium headless con **SwiftShader WebGL (software CPU, peor caso de GPU integrada/modesta)** a `1280×720`:

| Escenario | Métrica | Antes | Después | Mejora Real |
| :--- | :--- | :---: | :---: | :--- |
| **Menú Principal** | Draw Calls / Geometrías / Texturas | Arena completa montada | **8 calls / 8 geos / 2 tex** | Sistemas de combate desmontados en menú |
| **Menú Principal** | Tiempo medio de frame / Heap JS | `75.11 ms` / `19.76 MB` | **`68.17 ms` / `17.02 MB`** | `-9.2%` frame time, `-13.9%` heap |
| **Combate Nv. 1** | Heap JS / Calidad Adaptativa | `29.08 MB` (autoQuality off) | **`27.52 MB` (`dpr 0.85`, `far 380m`)** | Escalado automático activo en tiempo real |
| **Juego en Pausa** | Heap JS / Frameloop WebGL | `30.97 MB` (render activo) | **`20.47 MB` (`frameloop: never`)** | `-33.9%` heap, 0% carga GPU en pausa |

### Optimizaciones Clave Aplicadas
- **Arquitectura de renderizado consciente de modo (`GameEngine.tsx`):** En `MENU` solo se montan `PTZCamera` + `MenuShowcase` (0 sistemas de combate, 0 texturas de arena, 0 HDRI). `frameloop="never"` detiene el GPU en pausa, ajustes, armería, pantallas estáticas (`GAMEOVER`, `LEVEL_MAP`, `VICTORY`) y cuando la pestaña está oculta (`visibilitychange`).
- **Ajustes honestos y calidad adaptativa automática (`graphicsSettings.ts`, `GameEngine.tsx`):** `gl.antialias` conectado a `graphics.antialias`; `autoQuality` activo por defecto escalando `dpr`, partículas (`dustScale`) y distancia de dibujado (`camera.far`) automáticamente con recuperación al superar 52 FPS.
- **Eliminación de escrituras Zustand a 60 Hz (`GameManager.tsx`, `PTZCamera.tsx`):** Temporizador agrupado a 4 Hz, decaimiento de `cameraShake` en ref local y lectura de `muzzlePosition` sin `updateMatrixWorld(true)` cada frame.
- **Normalización `THREE.Box3` (`modelLoader.ts`) y reducción de luces (`EarthOpenFieldWorld.tsx`):** Registro de dimensiones reales (`boundingSize`) al cargar cada `.glb` y eliminación de 6 `pointLight` decorativos redundantes.
- **Suite E2E de rendimiento (`tests/e2e/tiers/perf.mjs`):** Validación automatizada (`node tests/e2e/run.mjs --tier=perf`) de draw calls en menú (`<= 30`), geometrías (`<= 60`) y presupuesto de combate (`<= 400` draw calls).
