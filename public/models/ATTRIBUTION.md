# Atribución de Modelos 3D (Asset Attribution)

Todos los modelos 3D (`.glb`) ubicados en `public/models/` provienen de los paquetes abiertos de **Kenney** (dominio público) bajo licencia **CC0 1.0 Universal**.

- **Autor:** Kenney (https://kenney.nl)
- **Licencia:** Creative Commons CC0 1.0 Universal (Dominio Público)
- **Kits utilizados:**
  - Kenney Space Kit
  - Kenney Space Station Kit
  - Kenney Nature Kit
  - Kenney Tower Defense Kit

> **Nota técnica sobre texturas externas:** Los modelos `boss_omega.glb`, `boss_vortex.glb`, `computer_terminal.glb`, `container.glb`, `container_tall.glb`, `crystal_cluster.glb` y `hologram_table.glb` referencian su mapa de color mediante ruta relativa `Textures/colormap.png` dentro de su directorio padre (`public/models/enemies/Textures/colormap.png` y `public/models/props/Textures/colormap.png`), resuelto automáticamente por `loadModel()` en `src/game/modelLoader.ts`.

## Catálogo de Modelos Integrados

### Naves Enemigas y Jefes (`/models/enemies/`)
- `craft_scout.glb`: Caza ligero asignado al arquetipo `SWARMER`.
- `craft_kamikaze.glb`: Interceptor balístico rápido asignado al arquetipo `KAMIKAZE`.
- `craft_sniper.glb`: Nave francotiradora asignada al arquetipo `SNIPER`.
- `craft_tank.glb`: Crucero artillado blindado asignado al arquetipo `ARTILLERY`.
- `craft_boss.glb`: Nave insignia de asalto cuántico asignada al Jefe Tier 4 (**Espectro Fase**).
- `boss_omega.glb`: Super-acorazado nodriza alienígena con cañones dobles asignado al Jefe Final Tier 8 (**Núcleo Omega**).
- `boss_vortex.glb`: Nave de asalto vórtice con alas angulares asignada al Jefe Tier 6 (**Hidra Fase-Escudo**).
- `boss_titan.glb`: Crucero de combate acorazado asignado al Jefe Tier 5 (**Acorazado Artillero**).
- `boss_racer.glb`: Interceptor hipersónico asignado al Jefe Tier 1 (**Centinela Alfa**).
- `turret_heavy.glb`: Torreta pesada de doble cañón asignada al Jefe Tier 3 (**Leviatán Tormenta**).

### Vegetación y Naturaleza Terrestre (`/models/props/`)
- `tree_pine.glb`: Pino conífero de montaña.
- `tree_oak.glb`: Roble frondoso de bioma templado.
- `tree_palm.glb`: Palmera estilizada.
- `tree_default.glb`: Árbol caducifolio estilizado.
- `plant_bush.glb`: Arbusto denso de vegetación perimetral.
- `rock_tall.glb`: Pilar rocoso natural erosionado.
- `rover.glb`: Vehículo de exploración de superficie de 6 ruedas con antena.

### Complejo de Cohetes y Puerto Espacial (`/models/props/`)
- `rocket_base.glb`: Módulo propulsor inferior de toberas de cohete.
- `rocket_fuel.glb`: Sección de tanques cilíndricos de combustible criogénico.
- `rocket_top.glb`: Cofia aerodinámica y cono de nariz de carga útil.
- `rocket_fins.glb`: Aletas aerodinámicas estabilizadoras de titanio.
- `hangar.glb`: Hangar industrial abovedado de ensamblaje espacial.
- `satellite_large.glb`: Antena parabólica de telemetría de espacio profundo.

### Espacio Profundo y Cristales Cósmicos (`/models/props/`)
- `crystal_large.glb`: Gran formación geológica de cristales energéticos.
- `crystal_cluster.glb`: Cúmulo de cristales resonantes.
- `meteor.glb`: Asteroide rocoso con cráteres.

### Atrezzo de Base, Laboratorio e Interactivos (`/models/props/`)
- `container.glb` y `container_tall.glb`: Contenedores estandarizados de carga espacial.
- `generator.glb`: Generador de fusión de energía perimetral.
- `plasma_barrel.glb`: Barril destructible de plasma ionizado (`InteractiveNode` `'BARREL'`).
- `satellite_dish.glb`: Antena de radar sobre torres de control.
- `hologram_table.glb`: Mesa holográfica táctica utilizada en los Repetidores Tácticos (`InteractiveNode` `'RELAY'`).
- `computer_terminal.glb`: Terminal de consola de mando y diagnóstico.
