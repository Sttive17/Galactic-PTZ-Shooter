# Dirección de Arte — Galactic PTZ Shooter

Documento rector de identidad visual, tipografía, iluminación, escala y composición para **Galactic PTZ Shooter**. Aplica al *vertical slice* (Menú -> Intro -> Nivel 1 -> Jefe -> Victoria) y a la transformación integral de los 5 capítulos de campaña.

---

## 1. Identidad Visual y Pilares

- **Género y tono:** Ciencia ficción militar táctica (*hard sci-fi* limpio, inspiración *Halo* / *Mass Effect* / *Titanfall* en low-poly estilizado).
- **Legibilidad primero:** El fondo nunca compite con la tipografía ni con la silueta de los enemigos.
- **Un punto focal por escena:** Cada encuadre (menú, hangar, combate, jefe) tiene un elemento dominante claro y rutas visuales que guían la mirada.
- **Cero ruido ornamental:** Se eliminan telemetría falsa, etiquetas de cifras redundantes, contornos arcoíris y objetos 3D que no cumplan función de **cobertura**, **guía** o **ambientación coherente**.

---

## 2. Paleta Oficial

La interfaz y la iluminación base se construyen sobre **3 roles cromáticos estrictos** (más neutros de soporte):

| Rol | Nombre | Hex | Uso permitido |
| :--- | :--- | :---: | :--- |
| **Fondo Base** | Azul Abisal | `#040B16` | Fondo global, lienzo, viñeta, paneles profundos |
| **Superficie UI** | Acero Naval | `#0A1628` (75–85% alfa) | Tarjetas, modales, barras HUD, fondos de botones |
| **Borde / Neutro** | Gris Titanio | `#1E293B` / `#94A3B8` | Líneas estructurales, texto secundario, divisores |
| **Texto Principal** | Blanco Polar | `#F1F5F9` | Títulos, objetivos, cifras críticas |
| **Primario** | Cian PTZ | `#22D3EE` (`#06B6D4` en hover/borde) | Acción principal, óptica PTZ, energía aliada, guías de ruta, estado activo |
| **Alerta Única** | Ámbar Peligro | `#F59E0B` (`#EF4444` solo en HP crítico / Game Over) | Advertencias, presencia de jefe, telegrafiado de ataques, zonas de riesgo |

### Reglas de disciplina cromática
- La UI principal (Menú, HUD, Pausa, Selección de Poderes, Victoria, Game Over, Ajustes) usa **exclusivamente** Azul Abisal + Acero Naval + Cian PTZ + Ámbar Peligro.
- No se mezclan degradados arcoíris (cian -> violeta -> fucsia) en títulos ni botones de múltiples colores arbitrarios.
- En el mundo 3D, cada capítulo puede variar la temperatura de su atmósfera y materiales de arquitectura, pero **la señalización táctica** (guías, coberturas interactivas, alertas de jefe y retícula) respeta siempre el binomio **Cian PTZ (aliado/ruta)** y **Ámbar Peligro (amenaza/objetivo crítico)**.

---

## 3. Tipografía (2 Familias)

1. **Display / Títulos:** `Orbitron` (pesos `600`, `700`, `900`).
   - Uso: Logotipo principal, nombres de capítulo/jefe, cabeceras de pantalla, botones primarios, cifras clave del HUD.
   - Tracking: `0.12em` a `0.22em`, siempre en mayúsculas para encabezados tácticos.
2. **Interfaz / Lectura / Subtítulos:** `Share Tech Mono` (peso `400`).
   - Uso: Descripciones, subtítulos de cinemáticas, objetivos en pantalla, listas de ajustes, atajos de teclado.
   - Contraste mínimo WCAG AA (`>= 4.5:1` sobre `#0A1628`).

> Ambas tipografías se cargan con `font-display: swap` y fallbacks seguros (`system-ui` y `monospace`) para mantener 0 bloqueos de renderizado.

---

## 4. Reglas de Iluminación, Niebla y Postproceso

- **Tone Mapping:** `THREE.ACESFilmicToneMapping`, exposición base `1.12` (modulada por el ajuste de brillo del usuario).
- **Esquema de 3 puntos en escenas clave (Menú y Nivel 1):**
  - **Key Light (Luz principal):** Direccional fría-neutra (`#E2F1FF`), intensidad `1.35–1.6`, ángulo elevado `35°–45°` para moldear volumen y proyectar sombras limpias cuando están activas.
  - **Fill / Hemisphere:** Luz hemisférica (`#60A5FA` cielo / `#091322` suelo, intensidad `0.45–0.65`) que evita negros aplastados sin lavar el contraste.
  - **Rim Light (Contraluz):** Luz direccional o puntual Cian (`#22D3EE`) o Ámbar (`#F59E0B`) detrás del sujeto principal (nave en menú, reactor del Nivel 1, jefes) para separar la silueta del fondo.
- **HDRI / IBL:** Reflexiones ambientales (`<Environment>`) con `Lightformer` calibrados (techo difuso frío, acento cian lateral y toque cálido suave) o mapa equirectangular HDRI de Poly Haven CC0, con `envMapIntensity` controlado (`0.8–1.25`).
- **Niebla:** `fogExp2` en tono Azul Abisal coherente con el fondo (`#071120` en Nivel 1, densidad `0.0045–0.0065`) para dar profundidad atmosférica sin ocultar siluetas de combate a media distancia (`15–45m`).
- **Bloom suave:** Los materiales emisivos usan `toneMapped={false}` con intensidad moderada (`1.4–2.6`), evitando destellos cegadores que borren la retícula o los enemigos.

---

## 5. Reglas de Escala y Proporciones (Sistema Métrico)

Referencia base: **1 unidad Three.js = 1 metro**.

| Entidad / Elemento | Altura / Envergadura objetivo | Radio de colisión | Altura de vuelo / posición | Rol visual y táctico |
| :--- | :---: | :---: | :---: | :--- |
| **Jugador (cámara ojos)** | `1.70 m` | `0.60 m` | Suelo `0.0 m` (salto `2.4 m`) | Escala humana de referencia |
| **Cobertura baja (cajas / barricadas)** | `1.2 – 1.6 m` | Exacta al mesh | Suelo | Cubre torso; permite disparar por encima |
| **Cobertura alta (muros / columnas)** | `3.2 – 6.0 m` | Exacta al mesh | Suelo | Corta línea de visión y protege contra jefes |
| **Rutas principales (pasillos)** | Ancho `6 – 12 m` | Despejado | Suelo | Lectura inmediata hacia el objetivo/reactor |
| **Explorador / Enjambre (`SCOUT`, `SWARMER`, `KAMIKAZE`)** | `1.1 – 1.4 m` | `0.9 – 1.1 m` | `2.2 – 4.8 m` | Silueta ágil y ligera, fácil de leer en grupo |
| **Dron de combate / Soporte (`STRIKER`, `HEALER`, `TACTICIAN`)** | `1.4 – 1.8 m` | `1.15 – 1.35 m` | `2.5 – 5.5 m` | Amenaza media estándar |
| **Francotirador / Interceptor (`SNIPER`, `PHANTOM_SNIPER`)** | `1.7 – 2.1 m` | `1.2 – 1.4 m` | `3.0 – 6.5 m` | Silueta alargada o bípeda distinguible a distancia |
| **Unidad blindada / Pesada (`JUGGERNAUT`, `ARTILLERY`)** | `2.2 – 2.8 m` | `1.6 – 1.9 m` | Suelo o `1.8 – 3.5 m` | Presencia intimidante sin bloquear pasillos |
| **Jefe de Sector (Tiers 1–4)** | `3.2 – 4.2 m` | `2.2 – 2.7 m` | `2.0 – 6.5 m` | Dominante pero proporcional a la arena (`72 m` radio) |
| **Jefe Titán / Omega (Tiers 5–8)** | `4.2 – 5.6 m` | `2.7 – 3.2 m` | `2.5 – 8.0 m` | Escala monumental reservada a arenas abiertas / finales |

### Reglas estrictas de coherencia espacial
1. **Ninguna nave capital ni modelo decorativo gigantesco** puede flotar sobre una arena pequeña ni solaparse con la cámara (ej.: se elimina el portanaves decorativo `BOSS_TITAN` a escala `4.5` en `OrbitalStratosphereWorld.tsx`).
2. **Clasificación de props en Nivel 1:** Todo objeto en el hangar debe ser:
   - **Cobertura** (cajas tácticas, columnas, muros),
   - **Guía** (luces de pista cian, pasarelas hacia el Reactor), o
   - **Ambientación perimetral** (compuertas, terminales en borde, nave Vanguard en bahía lateral).
   - Cualquier adorno flotante o repetitivo sin función clara se elimina.

---

## 6. Reglas de Composición Responsive

Todo flujo (Menú, Intro, HUD, Poderes, Pausa, Victoria, Game Over, Ajustes) debe verse íntegro y sin recortes ni solapamientos en:
- **1920×1080** (Full HD escritorio)
- **1366×768** (Portátil estándar)
- **960×540** (Ventana compacta / 16:9 reducido)
- **844×390** (Móvil horizontal)

### Principios de layout
- **Menú Principal:** Composición asimétrica en 2 columnas limpias: izquierda = logotipo + menú vertical; derecha = nave Vanguard MK-IV iluminada en escena 3D limpia. Sin telemetría superior, sin píldoras de cifras, sin barra inferior de controles (los controles viven dentro de **Ajustes**).
- **HUD de Combate:** Información mínima esencial en los bordes (objetivo visible en la franja superior, vida/escudo y arma en las esquinas inferiores, retícula limpia al centro).
- **Paneles modales:** `max-h-[90dvh] overflow-y-auto` con padding fluido para que ningún botón quede fuera de pantalla en `960×540` o `844×390`.
