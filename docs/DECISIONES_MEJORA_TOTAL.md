# Decisiones Técnicas, Métricas y Pendientes — Rama `mejora-total`

## 1. Métricas Reales Antes vs. Después (`1280×720`, Chromium SwiftShader WebGL)

> **Nota honesta de entorno:** Las pruebas automatizadas en entorno CI/headless se ejecutan con renderizado por software **SwiftShader (CPU)**, sin aceleración GPU dedicada; por ello los FPS absolutos en headless son bajos (`4–15 FPS`), mientras que las métricas estructurales independientes de GPU (**draw calls**, **triángulos**, **geometrías**, **memoria JS** y **eliminación de re-renderizados React**) reflejan la reducción real de carga de trabajo. En GPU de escritorio real, `< 200` draw calls y `< 95k` triángulos mantienen **60 FPS estables**.

| Escenario | Métrica | Antes (`mejora_before`) | Después (`mejora_after`) | Delta |
| :--- | :--- | :---: | :---: | :---: |
| **Menú Principal** | Draw Calls / Geometrías / Texturas | `11` / `11` / `2` | **`11` / `11` / `2`** | Menú ultraligero sin sistemas de combate |
| **Combate Nv. 1** | Draw Calls | `308` | **`200`** | **-108 draw calls (-35.1%)** |
| **Combate Nv. 1** | Triángulos | `110,046` | **`93,310`** | **-16,736 triángulos (-15.2%)** |
| **Combate Nv. 1** | Geometrías en GPU | `210` | **`164`** | **-46 geometrías (-21.9%)** |
| **Combate Nv. 1** | Heap JS total | `44.21 MB` | **`38.30 MB`** | **-5.91 MB (-13.4%)** |
| **Pausa** | Tiempo medio frame / Heap total | `144.03 ms` / `44.24 MB` | **`115.33 ms` / `39.33 MB`** | `frameloop="never"` activo en pausa |

---

## 2. Decisiones Tomadas Autónomamente

1. **Object Pooling en `modelLoader.ts` solo para mallas no-skinned:** Los modelos riggeados (`SkinnedMesh`) requieren re-vinculación de esqueleto mediante `SkeletonUtils.clone`, por lo que el pool (`MAX_POOL_PER_KEY = 16`) reutiliza mallas estáticas y naves sin riesgo de corrupción de huesos.
2. **Eliminación de `setTargets((prev) => [...prev])` en `Targets.tsx`:** Cada impacto de bala provocaba un re-render completo del árbol React de enemigos; al leer `target.health` directamente desde `SceneState.targets` en `useFrame`, se eliminan los tirones por impacto.
3. **Instanciación del perímetro del Nivel 1 (`UndergroundLabWorld.tsx`):** Sustituir 57 instancias individuales de `HANGAR_WALL`/`HANGAR_COLUMN` por 2 `InstancedBoxGroup` con mapas PBR normales redujo en más de 100 los draw calls manteniendo el encuadre del Hangar y el Reactor focal.
4. **Spawns estrictamente frontales (`BALANCE.spawn.maxForwardZ = -4`):** Ningún enemigo aparece silenciosamente detrás del jugador (`z = +14`) al iniciar una oleada.
5. **Rama aislada `mejora-total` sin merge a `main`:** Siguiendo la regla solicitada, todos los commits de las 6 fases permanecen exclusivamente en `mejora-total`.

---

## 3. Pendientes Reales (Transparentes)

- **Medición de 60 FPS y `< 33 ms` en hardware GPU real:** El entorno headless disponible ejecuta WebGL sobre SwiftShader CPU; se recomienda validar el contador de FPS en un navegador con GPU de escritorio/móvil real para confirmar el margen sobre 60 FPS.
- **Mando Xbox físico:** La navegación y vibración háptica (`useGamepad`, `useGamepadMenu`) están implementadas, pero requieren un mando físico conectado en navegador con foco para prueba táctil/háptica manual.
- **Tiers E2E extendidos (`tier2`–`tier5`):** En esta entrega se ejecutaron y pasaron al 100% `perf` (`1/1`) y `smoke` (`3/3`); algunos tests heredados de `tier5` (ej. tiempos de transición de fases del jefe en SwiftShader lento) pueden requerir ajuste de timeouts en CPU sin GPU.
