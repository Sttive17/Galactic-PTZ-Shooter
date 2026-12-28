# 🌌 Galactic PTZ Shooter

**Galactic PTZ Shooter** es un videojuego shooter espacial 3D táctico en primera persona (FPS) con simulación de cámara **PTZ (*Pan-Tilt-Zoom*)**, desarrollado con **React 19**, **TypeScript 6**, **Three.js**, **React Three Fiber 9**, **Drei 10**, **Zustand 5**, **Tailwind CSS 4**, **Framer Motion 13** y **Vite 8 (Rolldown)**.

El jugador pilota el sistema de artillería giroscópica **PTZ** acoplado al caza interceptor **Vanguard MK-IV**, defendiendo complejos subterráneos, valles planetarios, cosmódromos espaciales, estaciones estratosféricas y arenas del espacio profundo frente a la invasión mecanizada del **Enjambre Omega**.

> **Dirección de Arte y Licencias:** Consulta [docs/DIRECCION_ARTE.md](docs/DIRECCION_ARTE.md) para la paleta oficial (`#040B16`, `#22D3EE`, `#F59E0B`), tipografías (`Orbitron` + `Share Tech Mono`), iluminación HDRI y reglas métricas de escala, y [ATTRIBUTION.md](ATTRIBUTION.md) para el registro completo de modelos CC0 y HDRI de Poly Haven.

[![CI](https://github.com/Sttive17/Galactic-PTZ-Shooter/actions/workflows/ci.yml/badge.svg)](https://github.com/Sttive17/Galactic-PTZ-Shooter/actions/workflows/ci.yml)

---

## 🎮 Jugar y Compatibilidad

- **Versión en Línea (GitHub Pages):** [https://sttive17.github.io/Galactic-PTZ-Shooter/](https://sttive17.github.io/Galactic-PTZ-Shooter/)
- **Repositorio Oficial:** [https://github.com/Sttive17/Galactic-PTZ-Shooter](https://github.com/Sttive17/Galactic-PTZ-Shooter)
- **Requisito Gráfico:** Navegador moderno compatible con **WebGL 2.0** (Google Chrome, Microsoft Edge, Mozilla Firefox, Brave o Safari).
- **Plataformas Verificadas:**
  - 💻 **PC / Escritorio:** Teclado y Ratón con bloqueo de puntero (*Pointer Lock 360°*).
  - 📱 **Móviles y Tablets (Navegador):** Interfaz táctil multi-touch adaptable (`MOVER`, `MIRAR` y grilla de acción de combate/óptica/armas).
  - 🎮 **Mando Xbox / XInput:** Soporte mediante Web Gamepad API (`useGamepad` y `useGamepadMenu`) con asistencia magnética y vibración háptica (ver [Limitaciones Documentadas](#-limitaciones-documentadas)).

---

## 📑 Tabla de Contenidos

1. [Stack Tecnológico](#-1-stack-tecnológico)
2. [Mecánica Central: El Sistema Táctico PTZ](#-2-mecánica-central-el-sistema-táctico-ptz)
3. [Modos de Juego y Victoria de Campaña](#-3-modos-de-juego-y-victoria-de-campaña)
4. [Los 5 Capítulos de Bioma (50 Niveles, 72 m de Radio y Eventos Dinámicos)](#-4-los-5-capítulos-de-bioma-50-niveles-72-m-de-radio-y-eventos-dinámicos)
5. [Arsenal Táctico: 5 Armas Diferenciadas](#-5-arsenal-táctico-5-armas-diferenciadas)
6. [Habilidades Activas, 19 Poderes Tácticos, 6 Desafíos y 8 Logros](#-6-habilidades-activas-19-poderes-tácticos-6-desafíos-y-8-logros)
7. [Bestiario Hostil: 11 Arquetipos de Enemigos](#-7-bestiario-hostil-11-arquetipos-de-enemigos)
8. [Titanes y Jefes Multifase (8 Tiers)](#-8-titanes-y-jefes-multifase-8-tiers)
9. [Escuadrón de Drones Aliados y Hangar Central 3D](#-9-escuadrón-de-drones-aliados-y-hangar-central-3d)
10. [HUD Futurista, Radar 360° y Motor de Audio Reactivo](#-10-hud-futurista-radar-360-y-motor-de-audio-reactivo)
11. [Controles Completos y Limitaciones Documentadas](#-11-controles-completos-y-limitaciones-documentadas)
12. [Rendimiento, Calidad Gráfica y Auto-Calidad](#-12-rendimiento-calidad-gráfica-y-auto-calidad)
13. [Estructura del Proyecto](#-13-estructura-del-proyecto)
14. [Instalación, Desarrollo y Pruebas E2E](#-14-instalación-desarrollo-y-pruebas-e2e)
15. [Créditos de Recursos Externos y Licencias](#-15-créditos-de-recursos-externos-y-licencias)

---

## 🧱 1. Stack Tecnológico

- **Interfaz y Estado:** React `19.2`, TypeScript `~6.0`, Zustand `5.0`, Tailwind CSS `4.3`, Framer Motion `13.2`, Lucide React `1.42`.
- **Renderizado 3D:** Three.js `0.185`, `@react-three/fiber` `9.7`, `@react-three/drei` `10.7`.
- **Empaquetado y Calidad:** Vite `8.2` con división automática de chunks en Rolldown (`< 500 kB` por fragmento), Oxlint `1.79` (0 errores / 0 advertencias), Playwright Core `1.65` para pruebas End-to-End reales en Chromium + WebGL/WebAudio.
- **Empaquetado Móvil:** Base `@capacitor/android` `8.6` presente en dependencias (navegador web de escritorio/móvil como entorno principal verificado).

---

## 🔭 2. Mecánica Central: El Sistema Táctico PTZ

El sistema óptico **PTZ (*Pan-Tilt-Zoom*)** combina control de cámara militar con movilidad FPS completa:

- **PAN (Acimut Horizontal 360°):** Giro horizontal continuo (`-180.0°` a `+180.0°`) con lectura telemétrica en el retículo y cono de visión en el radar.
- **TILT (Elevación Vertical):** Inclinación vertical precisa de **`-80°` a `+80°`** para combatir drones rasantes, francotiradores elevados y jefes aéreos.
- **ZOOM (Magnificación Óptica):** Lente variable de **`1.0X` a `10.0X`** mediante `Clic Derecho` (ADS táctico), teclas **`Z`** (alejar) / **`X`** (acercar) y **`Rueda del Ratón`**, adaptando dinámicamente el FOV y la sensibilidad de puntería.
- **3 Modos Ópticos (`[V]` / Táctil `ÓPTICA` / Mando `[Y]`):**
  1. **ESTÁNDAR (`NORMAL`):** Iluminación PBR real con mapeo tonal ACES Filmic.
  2. **TÉRMICO (`THERMAL`):** Filtro de alto contraste térmico para localizar unidades entre niebla o tormentas.
  3. **NOCTURNO (`NIGHT_VISION`):** Amplificación lumínica verde fósforo para sectores espaciales oscuros.
- **Movilidad Exotraje:** Desplazamiento omnidireccional, sprint (`Shift`), salto y saltos aéreos con `JET_BOOTS` (`Espacio`), **Propulsor Dash (`C`)**, rampas escalonadas navegables y plataformas de impulso gravitacional (*Jump Pads*).

---

## 🏆 3. Modos de Juego y Victoria de Campaña

Desde el Menú Principal ([MainMenu.tsx](src/components/HUD/MainMenu.tsx)) puedes acceder a dos modos de combate principales, al Mapa Estelar, a la Armería 3D y al Centro de Configuración:

1. **🏆 Campaña (`CHALLENGE` — 50 Niveles / 5 Capítulos):**
   - Progresión estructurada en **50 niveles** (10 niveles por capítulo) con selección de **1 de 3 Cartas de Poder Táctico** antes de combatir.
   - **Jefes de sector cada 5 niveles** (5, 10, 15, 20, 25, 30, 35, 40, 45) y el **Jefe Final Núcleo Omega** en el **Nivel 50**.
   - Al derrotar al **Núcleo Omega** en el Nivel 50 se dispara la secuencia de victoria final y se muestra la pantalla dedicada **`VictoryScreen`** (`mode === 'VICTORY'`) con resumen de puntuación, precisión, bajas, nanitas y estado de los 6 Desafíos Tácticos.
   - Progreso persistente automático en `localStorage` (`galactic_ptz_campaign_v1`).
2. **🔥 Oleadas (`TRAINING` — Supervivencia Infinita):**
   - Oleadas continuas de dificultad progresiva con aparición temprana de escuadrones agresivos y **Jefes cada 3 oleadas** (3, 6, 9, 12...).

---

## 🌍 4. Los 5 Capítulos de Bioma (50 Niveles, 72 m de Radio y Eventos Dinámicos)

Todos los 50 niveles se generan en una arena expandida de **72 m de radio jugable** (**144 m de diámetro**, perímetro de **78 m**) desde [mapGenerator.ts](src/game/mapGenerator.ts), combinando **22 temas visuales** con **6 trazados verticales de parkour** (`PASARELAS GEMELAS`, `ASCENSO ESPIRAL`, `ANILLO REACTOR`, `FORTALEZA CRUZADA`, `PUENTES COLGANTES` y `TERRAZAS ESCALONADAS`) que integran puentes elevados, rampas escalonadas, *Jump Pads*, búnkeres laterales de flanqueo y rutas de cobertura.

| Capítulo | Niveles | Bioma (`BiomeChapter`) | Evento Dinámico de Bioma | Arquitectura 3D y Clima |
|---|---|---|---|---|
| **I. Laboratorio Subterráneo** | **1 – 10** | `UNDERGROUND_LAB` | `STEAM_VENT_OVERLOAD` (*Vapor Crítico*) | Muros `hangar_wall`, puertas `hangar_door`, columnas `hangar_column`, suelo `hangar_floor`, escaleras `hangar_stairs`, terminales `computer_terminal`, mesas `hologram_table`, contenedores y respiraderos de vapor (`DATA_MOTES`, `PLASMA_SPARKS`, `BIO_SPORES`). |
| **II. Campo Abierto Terrestre** | **11 – 20** | `EARTH_OPEN_FIELD` | `ION_STORM` (*Tormenta Iónica*) | Cielo diurno/ocaso, bosques 3D (`tree_pine`, `tree_oak`, `tree_palm`, `tree_default`, `plant_bush`), formaciones `rock_tall` y vehículos `rover`. |
| **III. Zona de Lanzamiento Espacial** | **21 – 30** | `ROCKET_LAUNCH_ZONE` | `SOLAR_FLARE` (*Llamarada Solar*) | Cosmódromo al crepúsculo con cohetes multietapa (`rocket_base`, `rocket_fuel`, `rocket_fins`, `rocket_top`), `hangar` y ceniza de ignición. |
| **IV. Estación Estratosférica** | **31 – 40** | `ORBITAL_STRATOSPHERE` | `GRAVITY_PULSE` (*Pulso Gravitacional*) | Horizonte curvado orbital, paneles solares, placas `hangar_floor`, antenas `satellite_large`, contenedores `container`/`container_tall` y mesas `hologram_table` en Repetidores Tácticos. |
| **V. Arena Galáctica Profunda** | **41 – 50** | `GALACTIC_ARENA` | `CRYO_SURGE` (*Crio-Oleada*) | Cúpula geodésica espacial con 10 variantes temáticas, asteroides `meteor`, cristales `crystal_large`/`crystal_cluster` y santuario final Omega. |

### Exploración, Interactivos y Secretos en Cada Arena
- **2 Zonas Secretas (`SECRET_CACHE`):** Bóvedas de flanco ocultas en el anillo exterior (`50–62 m`) marcadas en el radar con rombo ámbar; al descubrirlas o activarlas con `[E]` otorgan **Nanitas extra** (`25–75 N`) y progreso de desafío.
- **2 Repetidores Tácticos (`RELAY`):** Mesas holográficas interactivas activables con **`[E]`** (o al acercarse/interactuar) que restauran escudo (`+35`), recargan el cargador al instante y suman progreso al desafío *Enlace Táctico*.
- **3 Barriles de Plasma Destructibles (`BARREL`):** Al recibir disparos detonan en área dañando enemigos cercanos.
- **Cajas de Suministros (`scifi_crate.glb`):** Destructibles para obtener drops de munición, escudo y nanitas.
- **Eventos Dinámicos de Bioma:** Se activan cíclicamente cada `18–25 s` con aviso previo de `3 s` en el HUD superior (`TopBar`), efectos visuales 3D en la arena y alerta sonora.

---

## 💥 5. Arsenal Táctico: 5 Armas Diferenciadas

Definidas en [src/game/weaponSpecs.ts](src/game/weaponSpecs.ts) con viewmodels 3D en [WeaponViewmodel.tsx](src/components/Scene3D/WeaponViewmodel.tsx), tintado por camuflaje equipado (`armory.activeSkin`), color de proyectil único y efecto de sonido independiente en [AudioSystem.ts](src/game/AudioSystem.ts):

| Tecla | Arma | Modelo Base GLB | Daño Base | Coste Munición | Enfriamiento | Rol y Mecánica Balística |
|---|---|---|---|---|---|---|
| **`[1]`** | **Rifle de Plasma** (`PLASMA_RIFLE`) | `rifle_plasma.glb` | `1` | `1` | `160 ms` | Carabina energética equilibrada de fuego automático continuo (`sfx: shoot_plasma`). |
| **`[2]`** | **Escopeta de Dispersión** (`SCATTER_SHOTGUN`) | `launcher_heavy.glb` + doble cañón | `1` × `5` perdigones | `3` | `420 ms` | Abanico de 5 proyectiles (`5.2°` de dispersión) letal a corto alcance (`sfx: shoot_shotgun`). |
| **`[3]`** | **Cañón Railgun** (`HEAVY_RAILGUN`) | `sniper_railgun.glb` + bobinas EM | `4` | `4` | `750 ms` | Acelerador hiperveloz (`1.85x` velocidad) con **penetración masiva** (`pierce: 99`, `sfx: shoot_railgun`). |
| **`[4]`** | **Micro-Misiles** (`MICRO_MISSILES`) | `launcher_heavy.glb` + rack cuádruple | `2` directo + `2` área | `2` | `300 ms` | Salva de **3 ojivas con guiado suave** (`homingStrength: 0.45`) y explosión radial de `4.5 m` (`sfx: missile`). |
| **`[5]`** | **Haz Criogénico** (`CRYO_BEAM`) | `sniper_railgun.glb` + tanques crio | `1` | `1` | `95 ms` | Flujo perforante (`pierce: 2`, `1.45x` velocidad) que aplica **`2.5 s` de ralentización (`45%`)** y debilita blindajes (`sfx: shoot_cryo`). |

---

## ⚡ 6. Habilidades Activas, 19 Poderes Tácticos, 6 Desafíos y 8 Logros

### Habilidades Activas
- **🌐 Pulso EMP (`[F]` / Mando `[RB]` / Táctil `EMP`):** Onda electromagnética de `24 m` que destruye proyectiles hostiles en vuelo y daña/aturde objetivos cercanos. Enfriamiento: `15 s` (`11.25 s` con Doctrina *Matriz de Capacitores*).
- **🔥 Sobrecarga Frenesí (`[Q]` / Mando `[D-Pad Abajo]` / Táctil `FRENESÍ`):** Duplica la cadencia de disparo y otorga munición sin gasto durante `6 s` (`8 s` con Doctrina *Reactor de Sobrecarga*). Enfriamiento: `25 s` (`20 s` con Doctrina).

### 19 Poderes Tácticos Acumulables (`powers.ts`)
`RAPID_FIRE`, `TRIPLE_SHOT`, `EMP_BLAST`, `BIG_HITBOX`, `RAILGUN_SPEED`, `SLOW_MO_DRONES`, `SCORE_BOOST`, `TIME_SURGE`, `HEAVY_DAMAGE`, `PIERCING_SHOT`, `VAMPIRIC_SHIELD`, `TITAN_ARMOR`, `JET_BOOTS`, `TURBO_SPRINT`, `CRITICAL_OPTICS`, `RICOCHET_ROUNDS`, `ALLY_DRONE`, `EXTENDED_MAG` (`50 → 80 → 120 → 200` balas) y `SMART_AUTOLOCK`.

### 6 Desafíos Tácticos (`src/game/challenges.ts`)
Completarlos otorga **Nanitas Cuánticas** persistentes:
- **Cazador Orbital:** 50 bajas (`+60 N`)
- **Precisión Letal:** 15 impactos críticos (`+75 N`)
- **Rastreador de Sectores:** 3 secretos descubiertos (`+90 N`)
- **Enlace Táctico:** 4 repetidores activados (`+70 N`)
- **Caída de Colosos:** 3 jefes derrotados (`+120 N`)
- **Cadena de Fuego:** combo `x20` (`+85 N`)

Además, el sistema de **8 Logros** (`src/game/achievements.ts`) notifica desbloqueos en pantalla mediante `AchievementToast`.

---

## 👾 7. Bestiario Hostil: 11 Arquetipos de Enemigos

Cada arquetipo posee comportamiento de IA diferenciado, predicción de trayectoria (*lead aim*), evasión reactiva y silueta 3D en [EnemyVisuals.tsx](src/components/Scene3D/EnemyVisuals.tsx):

| # | Arquetipo | Modelo GLB | Comportamiento e Indicador Táctico |
|---|---|---|---|
| 1 | `SCOUT` | `drone_scout.glb` | Dron ágil de reconocimiento y patrulla aérea. |
| 2 | `STRIKER` | `drone_gunner.glb` | Dron ofensivo con disparo predictivo sostenido. |
| 3 | `FLANKER` | `fighter_interceptor.glb` | Interceptor rápido que orbita y ejecuta *strafe* lateral con ráfagas dobles. |
| 4 | `SNIPER` | `craft_sniper.glb` | Unidad de gran altitud con **haz láser telegrafiado** previo al disparo de alta velocidad. |
| 5 | `PHANTOM_SNIPER` | `robot_walker.glb` | Francotirador con teletransporte cuántico y mira láser telegrafiada. |
| 6 | `TACTICIAN` | `drone_gunner.glb` | Comandante blindado con **halo de escudo de escuadrón** y abanicos de 3 proyectiles. |
| 7 | `SWARMER` | `craft_scout.glb` | Unidad veloz en enjambre con cambios bruscos de vector. |
| 8 | `ARTILLERY` | `craft_tank.glb` | Soporte pesado que lanza salvas con **anillo naranja de impacto en suelo**. |
| 9 | `JUGGERNAUT` | `heavy_cyborg.glb` | Coloso acorazado de avance frontal y descargas múltiples. |
| 10 | `KAMIKAZE` | `craft_kamikaze.glb` | Interceptor inestable con **pulso rojo de proximidad** que embiste al jugador. |
| 11 | `HEALER` | `drone_scout.glb` | Dron de soporte con **haz esmeralda de curación** enlazado a aliados heridos. |

---

## 👹 8. Titanes y Jefes Multifase (8 Tiers)

Todos los jefes cuentan con barra de estado en [BossBar.tsx](src/components/HUD/BossBar.tsx), **3 Fases dinámicas** (`FASE I` 100–66% HP, `FASE II` 66–33% HP con invocación de escoltas, `FASE III` `<33%` HP en estado furioso), **ataques pesados telegrafiados** (`NOVA` y `LASER_SWEEP` con advertencia de `0.8 s`) y **ventanas de Sobrecalentamiento** en Fase III donde el núcleo expuesto recibe **`x1.75` de daño** (`NÚCLEO EXPUESTO — DAÑO x1.75`):

| Tier | Niveles Campaña | Jefe | Modelo GLB | Mecánica Principal |
|---|---|---|---|---|
| **1** | **5** | **Centinela Alfa** | `boss_racer.glb` | Interceptor rápido con ráfagas y abanicos de plasma + 2 escoltas `SCOUT`. |
| **2** | **10** | **Titán Aegis** | `boss_behemoth.glb` | Escudo invulnerable alimentado por **3 Generadores Orbitales** (`power_generator.glb`). |
| **3** | **15** | **Leviatán Tormenta** | `turret_heavy.glb` | Ráfagas continuas y abanicos de 7 proyectiles + 3 escoltas `SCOUT`. |
| **4** | **20** | **Espectro Fase** | `craft_boss.glb` | Teletransporte 360° (*Phantom Blink*) + 3 escoltas `FLANKER`. |
| **5** | **25** | **Acorazado Artillero** | `boss_titan.glb` | Salvas horizontales de 9 proyectiles + 3 escoltas `SWARMER`. |
| **6** | **30** | **Hidra Fase-Escudo** | `boss_vortex.glb` | **3 Generadores Orbitales** + teletransporte acelerado al caer el escudo. |
| **7** | **35 / 40 / 45** | **Vórtice Estelar** | `boss_mecha_titan.glb` | Espirales rotatorias de artillería + 3 escoltas mixtos. |
| **8** | **50 (Final)** | **Núcleo Omega** | `boss_omega.glb` | **4 Generadores Orbitales** + tormenta total + teletransporte. Derrotarlo desbloquea la pantalla **`VICTORY`**. |

---

## 🛸 9. Escuadrón de Drones Aliados y Hangar Central 3D

- **Drones Aliados (`ALLY_DRONE`):** Hasta 3 unidades autónomas (`drone_scout.glb`) que orbitan al jugador, priorizan amenazas y disparan trazadoras aliadas ([AllyDrones.tsx](src/components/Scene3D/AllyDrones.tsx)).
- **Hangar Central 3D (`[B]` o botón `ARMERÍA`):**
  - Visor WebGL giratorio de la nave `Vanguard MK-IV` (`player_ship.glb`) en [ShipTurntable.tsx](src/components/HUD/ShipTurntable.tsx) (pausa el bucle de fondo de `GameEngine` mientras está abierto).
  - **4 Mejoras Permanentes:** Escudo Base (3 niveles, hasta `+50%` en catálogo / escalado vital `getArmoryVitalStats`), Casco/Salud Base (3 niveles), Imán de Drops (`+3 m / +6 m / +10 m` conectados a `CombatDrops.tsx`) y Propulsores Dash (`-20% / -40%` enfriamiento).
  - **Árbol de Doctrina Táctica (2 ramas, 4 nodos):** *Matriz de Capacitores* (`-25%` cooldown EMP), *Reactor de Sobrecarga* (`+2 s` y `-20%` cooldown Frenesí), *Protocolo de Recuperación* (`+25%` nanitas) y *Malla de Autorreparación* (`+35%` recarga de escudo).
  - **4 Camuflajes (`SKIN_CATALOG`):** *Titanio Estándar*, *Cyberpunk Neón*, *Oro Galáctico* y *Espectro del Vacío* aplicados a la nave y al arma 3D en primera persona.
  - **Hoja de Servicio (`pilotStats.ts`):** Rango militar, bajas, jefes, precisión, combo máximo, daño total y misiones completadas.

---

## 🖥️ 10. HUD Futurista, Radar 360° y Motor de Audio Reactivo

- **HUD Táctico:** Barra superior (`TopBar.tsx`) con modo, sector, nivel/oleada, objetivo dinámico, cuenta regresiva de evento de bioma, contador de desafíos y botón rápido de silencio; minimapa circular 360° (`ControlsPanel.tsx`) con enemigos, aliados, portal, repetidores y secretos; `AmmoHUD` con munición, estado de habilidades y modo óptico; y pantalla dedicada `VictoryScreen` al completar el Nivel 50.
- **Audio Reactivo (`AudioSystem.ts`):**
  - **14 pistas CC0 locales** (menús, 5 biomas, combate/tensión, selección de poder, jefes estándar/Omega, derrota y victoria) con transición por capas (`music`, `ambience`, `sfx`).
  - **Síntesis Web Audio API sin latencia:** disparos diferenciados por cada una de las 5 armas, recarga, impactos, críticos, destrucción, EMP, Frenesí, cambio de fase de jefe, activación de repetidor, descubrimiento de secreto, recogida de escudo y alerta de evento de bioma.
  - **Controles y Limpieza:** Sliders independientes de Volumen Principal, Música y SFX, botón `SILENCIAR`/`ACTIVAR`, voz táctica opcional (`SpeechSynthesis`, desactivada por defecto) y detención limpia de loops/fuentes transitorias al abortar o desmontar la escena.

---

## 🎮 11. Controles Completos y Limitaciones Documentadas

### ⌨️ Teclado y Ratón (PC)

| Acción | Control |
|---|---|
| **Moverse / Strafe** | `W`, `A`, `S`, `D` o `Flechas Direccionales` |
| **Sprint Táctico** | `Shift` (sostenido) |
| **Saltar / Doble Salto (`JET_BOOTS`)** | `Espacio` |
| **Impulso Dash** | `C` |
| **Apuntar Cámara PTZ (`-80°..+80°` Tilt)** | Movimiento del ratón (*Pointer Lock 360°* o arrastre libre) |
| **Disparar** | `Clic Izquierdo` |
| **Zoom Táctico ADS** | `Clic Derecho` (sostenido) |
| **Zoom Manual PTZ** | **`Z`** (Alejar) / **`X`** (Acercar) / **`Rueda del Ratón`** |
| **Cambiar Arma (1–5)** | Teclas `1`, `2`, `3`, `4`, `5` |
| **Recargar** | `R` |
| **Pulso EMP** | `F` |
| **Sobrecarga Frenesí** | `Q` |
| **Interactuar Repetidor / Secreto / Entrar al Portal** | `E` |
| **Alternar Modo Óptico (`NORMAL`/`THERMAL`/`NIGHT_VISION`)** | `V` |
| **Abrir / Cerrar Armería (Menú / Mapa Estelar)** | `B` |
| **Pausar / Reanudar** | `P` o `Escape` |

### 📱 Controles Táctiles (`TouchControls.tsx`)
En dispositivos táctiles se muestran joysticks virtuales **`MOVER`** y **`MIRAR`**, botón superior/inferior **`PAUSA`** y grilla de acción sin solapamientos en horizontal y vertical (`844×390` y `390×844`): **`FUEGO`**, **`SALTAR`**, **`ZOOM`**, **`RECARGA`**, **`CORRER`**, **`EMP`**, **`FRENESÍ`**, **`ARMA`**, **`ÓPTICA`** y **`ENTRAR`** (cuando el portal está activo).

### 🎮 Mando Xbox / Gamepad (`useGamepad` / `useGamepadMenu`)
- **Sticks:** Izquierdo (mover), Derecho (apuntar con asistencia magnética y fricción configurables), `L3` (sprint).
- **Gatillos y Bumpers:** `RT` (disparar + háptico), `LT` (zoom ADS), `LB`/`B` (dash), `RB` (EMP).
- **Botones y Cruceta:** `A` (saltar), `X` (recargar), `Y` / `D-Pad Arriba` (óptica), `D-Pad Izquierda/Derecha` (cambiar arma), `D-Pad Abajo` (Frenesí), `Start`/`View` (pausa).

### ⚠️ Limitaciones Documentadas
1. **Aceleración WebGL 2.0 obligatoria:** El renderizado PBR, shaders de cielo y `InstancedMesh` requieren WebGL 2.0 activo en el navegador.
2. **Mando físico Xbox / Gamepad API:** La lectura y navegación con mando están implementadas en código y protegidas contra objetos Gamepad parciales, pero la Gamepad API del navegador requiere foco activo de ventana y hardware físico conectado para probar vibración háptica y respuesta analógica real; en la suite automatizada de CI (sin mando físico conectado) se verifican automáticamente teclado, ratón y controles táctiles.
3. **Capacitor Android:** La dependencia `@capacitor/android` forma parte del repositorio como base de empaquetado nativo, mientras que el objetivo principal compilado y verificado mediante E2E es el navegador web de escritorio y móvil.

---

## ⚙️ 12. Rendimiento, Calidad Gráfica y Auto-Calidad

Desde la pestaña **`GRÁFICOS`** del Centro de Configuración ([SettingsPanel.tsx](src/components/HUD/SettingsPanel.tsx)):

- **Perfiles (`LOW`, `MEDIUM`, `HIGH`, `CUSTOM`):** Ajustan escala de resolución (`DPR` `0.75–1.5`), sombras en tiempo real (`512px`/`1024px`), reflejos IBL, shaders de nebulosa, densidad de estrellas y partículas de clima (`50`/`180`/`380`).
- **⚡ `ACOMODAR A MI PC`:** Inspecciona GPU (`WEBGL_debug_renderer_info`), núcleos de CPU y memoria del dispositivo para seleccionar el perfil óptimo sin bloquear contextos WebGL.
- **Auto-Calidad Dinámica (`autoQuality`, opt-in, desactivada por defecto):** Cuando el jugador la activa en ajustes, `AutoQualityScaler` dentro de `GameEngine.tsx` monitoriza el promedio de FPS en combate y reduce gradualmente el `DPR` (`1.0 → 0.85 → 0.75`) y partículas si el rendimiento cae por debajo de `28 FPS`.
- **Optimización WebGL:** Uso extensivo de `THREE.InstancedMesh` para estructuras repetidas, separación de estado mutativo en `sceneState.ts` (`Zero-GC` en `useFrame`), caché compartida de modelos/texturas con liberación segura al desmontar en [src/game/disposal.ts](src/game/disposal.ts) y división de chunks en Vite 8 Rolldown (`< 500 kB` cada fragmento JS).

---

## 📂 13. Estructura del Proyecto

```text
Galactic-PTZ-Shooter/
├── docs/
│   └── AUDITORIA_TECNICA.md              # Auditoría técnica y métricas finales de producción
├── public/
│   ├── assets/models/                    # GLBs CC0 de Quaternius (naves, enemigos, armas, hangar, pickups) + ATTRIBUTION.md
│   ├── models/                           # GLBs CC0 de Kenney (jefes, naves craft, props, biomas) + ATTRIBUTION.md
│   ├── audio/                            # 14 pistas OGG/MP3 CC0 + ATTRIBUTION.md
│   └── favicon.svg
├── src/
│   ├── App.tsx                           # Raíz con perfil de dispositivo y carga diferida de GameEngine
│   ├── main.tsx / index.css
│   ├── components/
│   │   ├── HUD/                          # MainMenu, LevelMap, TopBar, ScoreBoard, ControlsPanel, AmmoHUD, BossBar,
│   │   │                                 # Crosshair, PowerSelection, ArmoryModal, ShipTurntable, SettingsPanel,
│   │   │                                 # TouchControls, PauseMenu, VictoryScreen, GameOver, LoadingOverlay, etc.
│   │   └── Scene3D/
│   │       ├── worlds/                   # UndergroundLabWorld, EarthOpenFieldWorld, RocketLaunchWorld,
│   │       │                             # OrbitalStratosphereWorld, GalacticArenaWorld, ArenaAtmosphere,
│   │       │                             # InteractiveNodesLayer, shared.tsx, worldConstants.ts
│   │       ├── GameEngine.tsx            # Canvas R3F, ExposureController, AutoQualityScaler y capas 3D
│   │       ├── Environment.tsx           # Orquestación de biomas, clima, iluminación y colliders
│   │       ├── InputManager.tsx          # Teclado, ratón (Pointer Lock), táctil y mando Xbox
│   │       ├── WeaponViewmodel.tsx       # 5 armas 3D, skins activas y retroceso/recarga
│   │       ├── Projectiles.tsx           # Balística instanciada, homing, AoE, cryo, rebotes y barriles
│   │       ├── Targets.tsx               # IA de los 11 enemigos, 8 jefes multifase y generadores
│   │       ├── EnemyVisuals.tsx          # Modelos GLB por arquetipo/tier, animaciones y telegraphs
│   │       ├── AllyDrones.tsx            # Escuadrón de drones aliados 3D
│   │       ├── CombatDrops.tsx           # Pickups 3D con imán de Armería
│   │       ├── PTZCamera.tsx / RaycasterSystem.tsx / BiomePortal.tsx / GameManager.tsx / SpaceBackdrop.tsx
│   ├── game/
│   │   ├── config.ts                     # Arena 72m (ARENA_MAX_RADIUS), cámara PTZ (-80..+80) y proyectiles
│   │   ├── weaponSpecs.ts                # Especificaciones mecánicas de las 5 armas
│   │   ├── mapGenerator.ts               # 50 niveles, 22 temas, 6 trazados verticales, secretos y nodos
│   │   ├── gameState.ts                  # Store Zustand y persistencia en localStorage
│   │   ├── sceneState.ts                 # Estado de alta frecuencia para useFrame
│   │   ├── AudioSystem.ts                # Motor híbrido Web Audio API + pistas CC0
│   │   ├── challenges.ts / powers.ts / armory.ts / pilotStats.ts / achievements.ts
│   │   ├── graphicsSettings.ts / modelLoader.ts / proceduralTextures.ts / disposal.ts / tacticalVoice.ts
│   ├── hooks/                            # useGamepad.ts, useGamepadMenu.ts, useDeviceProfile.ts
│   └── types/game.ts                     # Contratos TypeScript compartidos
├── tests/e2e/                            # Runner y tiers Playwright Core (smoke, tier1..tier5)
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🛠️ 14. Instalación, Desarrollo y Pruebas E2E

### Requisitos Previos
- **Node.js:** `20.19+` o `22.12+` recomendado.
- **npm:** `v10+`.

### Ejecución Local y Compilación

```bash
# 1. Clonar e instalar dependencias
git clone https://github.com/Sttive17/Galactic-PTZ-Shooter.git
cd Galactic-PTZ-Shooter
npm install

# 2. Servidor de desarrollo (HMR)
npm run dev

# 3. Análisis estático (Oxlint)
npm run lint

# 4. Comprobación de tipos TypeScript y build de producción (dist/)
npm run build

# 5. Vista previa local del build de producción
npm run preview
```

### Suite de Pruebas Automatizadas E2E (`playwright-core`)
Las pruebas ejecutan un servidor `vite preview` real contra Chromium con WebGL y WebAudio habilitados:

```bash
# Tier smoke (arranque, WebGL no negro, WebAudio, autocalibración)
npm run test:e2e -- --tier smoke

# Tiers individuales: 1 (features), 2 (boundaries), 3 (pairwise), 4 (scenarios), 5 (production)
npm run test:e2e -- --tier 5

# Suite completa (todos los tiers)
npm run test:e2e
```

---

## 📜 15. Créditos de Recursos Externos y Licencias

- **Modelos 3D (`.glb`) bajo licencia CC0 1.0 Universal (Dominio Público):**
  - **Quaternius** ([https://quaternius.com](https://quaternius.com)) — Packs *Spaceships*, *Cyberpunk*, *Mech*, *Sci-Fi Guns* y *Modular Sci-Fi* — inventario detallado en [public/assets/models/ATTRIBUTION.md](public/assets/models/ATTRIBUTION.md).
  - **Kenney** ([https://kenney.nl](https://kenney.nl)) — Kits *Space Kit*, *Space Station Kit*, *Nature Kit* y *Tower Defense Kit* — inventario detallado en [public/models/ATTRIBUTION.md](public/models/ATTRIBUTION.md).
- **Audio y Música (`.ogg` / `.mp3`) bajo licencia CC0 1.0 Universal:**
  - 14 pistas locales procedentes de OpenGameArt.org (Tozan, Bobjt, yd, mrpoly, Spring Spring, section31, TinyWorlds, CodeManu, cynicmusic, Ruskerdax, XCVG/Ville Nousiainen, ansimuz) — fuentes exactas y URLs en [public/audio/ATTRIBUTION.md](public/audio/ATTRIBUTION.md).
- **Código fuente del proyecto:** Distribuido conforme a la licencia del repositorio oficial.
