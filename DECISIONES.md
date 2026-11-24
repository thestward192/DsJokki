# DECISIONES.md

Registro de decisiones tomadas donde DESIGN.md no definía algo, o donde había que elegir.

---

## Decisiones generales (acordadas antes de empezar)

| Tema | Decisión |
|---|---|
| Archivo de diseño | `DESIGN (1).md` renombrado a `DESIGN.md` (era la única versión y la más nueva). |
| "Ahora suena" con consola cerrada | **Escritorio:** mini reproductor fijo de 200×200 px en una esquina mientras suena YouTube (las políticas de YouTube no permiten audio con el reproductor oculto). **Celular:** con YouTube la música se pausa al cerrar la consola; con Spotify sigue sonando con su reproductor en barra pequeña. |
| Combinación secreta | No se usa ↑↑↓↓←→←→BA (es el "código Konami", referencia a otra marca). Se usará una original: **↑ ↓ ← → ↑ ↓ ← → A B**. |
| Iconos de JOKKI OS | Pixel art original dibujado por nosotros, no emojis del sistema. |
| Cruceta en la cuadrícula | Se mueve en las 4 direcciones. |
| Calidad gráfica | Un solo ajuste en Zustand, accesible desde la app AJUSTES y desde el botón fijo de opciones. |
| Consola abierta en celular | Capa HTML 2D a pantalla completa (los iframes dentro de `<Html transform>` fallan en iOS). En escritorio, `<Html transform>`. |
| Tecla Tab | Solo actúa como SELECT mientras el menú de la consola tiene el foco; la tecla `S` también sirve. |
| Contornos / reflector | `<Outlines>` en alta y media; `MeshReflectorMaterial` solo en alta. |
| Sombras en celular | Sombras falsas con planos y degradado radial (no hay texturas horneadas en el prototipo). |
| Sonidos | Generados con Web Audio API por código (sin archivos ni librerías nuevas). |
| Fuente | DotGothic16 (OFL) como base de la interfaz. Se revisará Press Start 2P antes de usarla. |
| Contenidos faltantes | Portada, CONTENT.md, fotos, productos, contenido de ???, enlaces de Spotify y Twitch: relleno marcado como **PENDIENTE**. |
| Gato | El de la mesa (diagrama §4) es el peluche/llavero; el gato mascota vivo está en la ventana. |

---

## Fase 1 — Base

**Versiones instaladas:** React 19, three r187, @react-three/fiber 9, drei 10, @react-three/postprocessing 3, gsap 3, maath, zustand 5, Vite 8, TypeScript 7.

- **Sin plantilla de `create-vite`**: se escribieron a mano `package.json`, `vite.config.ts`, `tsconfig.json` e `index.html` (más limpio, sin archivos de ejemplo que borrar).
- **`postprocessing`**: se importa `BlendFunction` de este paquete. No es una librería nueva: ya viene instalado como dependencia de `@react-three/postprocessing`.
- **Sistema de calidad** (`src/store/useAppStore.ts`):
  - Tres niveles `alta` / `media` / `baja`. Todos los parámetros (DPR, sombras, bloom, aberración, ruido, contornos, reflector, partículas) en un único objeto `qualityPresets`.
  - Arranque: `alta` en escritorio, `media` en celular.
  - `<PerformanceMonitor>` baja un nivel si los FPS caen de ~45 (o de ~50 en pantallas de más de 90 Hz) y sube si sobran. **En celular nunca sube solo a `alta`.**
  - Si el usuario fija la calidad a mano, se guarda en `localStorage` (con try/catch) y el monitor automático deja de tocarla.
  - `<AdaptiveDpr pixelated>` además del monitor.
- **Detección de celular**: `pointer: coarse` o ancho < 768 px. Se recalcula al redimensionar.
- **Cámara** (`src/scene/CameraRig.tsx`):
  - Escritorio: FOV 40°, altura de ojos sentado, mirando la mesa con el ventanal detrás.
  - Celular: FOV 50°, más cerca y más alta (ajuste fino en fase 8).
  - Parallax con el ratón: ±3° de giro y ±0.15 de posición, con `maath/easing`. Desactivado en celular y con `prefers-reduced-motion`.
  - **El giroscopio se deja para la fase 8** (en iOS requiere pedir permiso con un toque y encaja con "Responsive").
- **Luces** (`src/scene/Lights.tsx`): hemisferio y ambiente azules (la noche), contraluz frío desde la ventana, **lámpara de escritorio cálida como luz principal** y un relleno naranja muy suave. Sombras solo en `alta`, con `PCFShadowMap` (`PCFSoftShadowMap` ya no existe en three r187).
- **Postprocesado** (`src/scene/Effects.tsx`): Bloom (umbral alto, así solo brillan los emisivos y el neón) en todos los niveles con intensidad decreciente, viñeta siempre, ruido en alta y media, aberración cromática **solo en alta y nunca en celular**. El composer se recrea al cambiar de nivel.
- **Toon**: `gradientMap` de 4 tonos compartido (`src/scene/toon.ts`) y componente `<ToonMaterial>`.
- **Escena de prueba** (`src/scene/TestBlocks.tsx`): suelo, pared, mesa y unos bloques para comprobar los tres materiales (toon + contorno, metal de consola y neón). **Se elimina en la fase 2.**
- **Panel de depuración** (`src/ui/DebugPanel.tsx`): FPS y selector de calidad. Solo en `npm run dev` o con `?debug` en la URL.
- **Tamaño del build**: ~1.28 MB JS sin comprimir (~360 KB gzip). Dentro del objetivo de 8 MB; la división en trozos se verá en la fase 8.
- **Aviso conocido**: `THREE.Clock: This module has been deprecated` puede aparecer en consola. Viene de React Three Fiber, no de nuestro código, y no afecta al funcionamiento.
