# Atribución y Licencias de Recursos — Galactic PTZ Shooter

Todos los recursos externos integrados en **Galactic PTZ Shooter** (modelos 3D `.glb`, mapa de entorno HDRI y pistas de audio) cuentan con licencia abierta verificada **Creative Commons CC0 1.0 Universal (Dominio Público)** o atribución abierta compatible.

---

## 1. Iluminación de Entorno HDRI (`public/hdri/`)

| Archivo | Autor / Fuente | Licencia | Peso | Uso |
| :--- | :--- | :---: | :---: | :--- |
| `dikhololo_night_1k.hdr` | Greg Zaal — [Poly Haven](https://polyhaven.com/a/dikhololo_night) | CC0 1.0 | 1.7 MB | Reflexiones IBL/PBR en tiempo real para el menú Vanguard MK-IV, armas metálicas y armaduras en los 5 capítulos. |

---

## 2. Modelos 3D Low-Poly (`public/assets/models/` y `public/models/`)

Estilo low-poly coherente con materiales PBR y mallas optimizadas para WebGL 2.0:

- **Quaternius** ([https://quaternius.com/](https://quaternius.com/)) — **CC0 1.0 Universal** (21 archivos `.glb` en `public/assets/models/`):
  - Naves: `player_ship.glb` (Vanguard MK-IV), `fighter_interceptor.glb`
  - Enemigos y drones: `drone_scout.glb`, `drone_gunner.glb`, `robot_walker.glb`, `heavy_cyborg.glb`
  - Jefes: `boss_behemoth.glb`, `boss_mecha_titan.glb`
  - Armas: `rifle_plasma.glb`, `launcher_heavy.glb`, `sniper_railgun.glb`
  - Arquitectura y props: `hangar_floor.glb`, `hangar_wall.glb`, `hangar_column.glb`, `hangar_door.glb`, `hangar_stairs.glb`, `power_generator.glb`, `scifi_crate.glb`, `scifi_capsule.glb`, `turret_defense.glb`
  - Botín: `lootbox.glb`, `pickup_shield.glb`, `pickup_core.glb`
  - Detalle completo: [public/assets/models/ATTRIBUTION.md](public/assets/models/ATTRIBUTION.md)

- **Kenney** ([https://kenney.nl/assets](https://kenney.nl/assets)) — **CC0 1.0 Universal** (33 archivos `.glb` en `public/models/`):
  - Naves enemigas y jefes: `craft_scout.glb`, `craft_kamikaze.glb`, `craft_sniper.glb`, `craft_tank.glb`, `craft_boss.glb`, `boss_racer.glb`, `boss_titan.glb`, `boss_vortex.glb`, `boss_omega.glb`, `turret_heavy.glb`
  - Props de biomas (Laboratorio, Tierra, Lanzamiento, Órbita, Arena Galáctica): `container.glb`, `container_tall.glb`, `generator.glb`, `plasma_barrel.glb`, `satellite_dish.glb`, `satellite_large.glb`, `hologram_table.glb`, `computer_terminal.glb`, `meteor.glb`, `tree_pine.glb`, `tree_oak.glb`, `tree_palm.glb`, `tree_default.glb`, `plant_bush.glb`, `rock_tall.glb`, `rover.glb`, `rocket_base.glb`, `rocket_fuel.glb`, `rocket_top.glb`, `rocket_fins.glb`, `hangar.glb`, `crystal_large.glb`, `crystal_cluster.glb`
  - Detalle completo: [public/models/ATTRIBUTION.md](public/models/ATTRIBUTION.md)

---

## 3. Audio y Música (`public/audio/`)

- Pistas de menú, combate, capítulos, jefes, victoria y derrota con atribución completa en [public/audio/ATTRIBUTION.md](public/audio/ATTRIBUTION.md).
- Efectos sonoros procedurales (armas, impactos, explosiones, alarmas, UI) sintetizados en tiempo real mediante Web Audio API en `src/game/AudioSystem.ts`.

---

## 4. Tipografías

- **Orbitron** (Matt McInerney) — SIL Open Font License 1.1 (Google Fonts).
- **Share Tech Mono** (Ralph Oliver du Carrois) — SIL Open Font License 1.1 (Google Fonts).
