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

---

## Fase 2 — Habitación de bloques

- **Medidas centralizadas** en `src/room/dims.ts` (habitación, ventanal, mesa). La superficie de la mesa está en `y = 0.75`: ahí se apoyarán la consola (fase 3) y los objetos (fase 7).
- **Un componente por objeto** en `src/room/`: `Walls`, `Window`, `Curtain`, `Desk`, `DeskLamp`, `LedStrip`, `Shelf`, `WallDecor`, `Garland`, `Plant`, `ClothesRack`, `Sofa`, `StreamerSetup`. `Room.tsx` solo los compone.
- **Muebles de la sección 5.2 incluidos ya como bloques** (estante, pósters, tela con kanji, guirnalda, tira LED, sofá con cojín del gato, perchero con merch, setup de streamer, planta). No están asignados a ninguna otra fase y sin ellos la habitación se ve vacía. Sus interacciones (enlaces a la tienda, "Ver en Twitch") llegan en la fase 7.
- **Distribución** (ajustada respecto al diagrama de la §4 para que todo quepa en 16:9):
  - Izquierda: estante en la pared y, debajo, la mesita del setup de streamer.
  - Centro: ventanal y mesa; lámpara en la mesa a la izquierda.
  - Derecha: póster del disco, planta, perchero contra la pared y sofá en primer plano (asoma por el borde y se descubre con el parallax).
  - Póster de la gira en la pared derecha y tela con kanji en la izquierda.
- **La lámpara lleva su propia luz** (`DeskLamp.tsx`): la luz principal del interior viaja con el objeto al cambiarlo por un .glb. Se quitó de `Lights.tsx`.
- **Cámara de escritorio** reajustada a `(0, 1.45, 3.4)` mirando a `(0, 1.2, -1.0)`: con la anterior solo se veía el ventanal. La del celular se abrió (FOV 58°) para que quepan mesa y ventanal; su ajuste fino es de la fase 8.
- **Ciudad en capas** (`src/city/`), sin 3D completo:
  - Cielo con shader de degradado y estrellas (`Sky.tsx`). Sus colores son uniforms para que el `mood` los cambie en la fase 6.
  - Tres capas de edificios, **cada una es un solo plano** con la silueta y las ventanas dibujadas en canvas (`skylineTexture.ts`). Son 3 draw calls para toda la ciudad, y el parallax sale gratis por la profundidad real (z = -6, -10 y -15).
  - La generación usa una semilla fija: la ciudad es siempre la misma.
  - Se usa `alphaTest` en lugar de transparencia: sin problemas de orden y más barato.
  - Torre de transmisión de diseño propio (celosía simple con aristas iluminadas), no la silueta de ninguna torre real.
  - Letreros de neón con textos permitidos: ジョツキ, 日本へ, 夜ねこ, 夢の旅, "TU PRIORIDAD" y "NO SÉ". Ninguna tienda real.
  - Faroles rojos: dos hileras instanciadas sobre una calle, abajo.
  - Las ventanas que se apagan, el parpadeo del neón, la lluvia, el tren y el avión son de la fase 6.
- **Texturas en canvas** (`src/scene/canvasTexture.ts`) para pósters, letreros y reflejo del monitor. Los textos japoneses usan las fuentes japonesas del sistema (Hiragino, Yu Gothic, Meiryo, Noto). La portada del póster es **provisional** hasta tener `cover.jpg`.
- **Reflejo en la mesa**: `MeshReflectorMaterial` muy suave solo en calidad alta; en media y baja la mesa es toon plano.
- **Contornos**: componente `<Outlined>` que solo dibuja en alta y media. Se aplica a muebles grandes, no a piezas pequeñas, para no disparar los draw calls.
- **Brillo sin luces extra**: neón, bombillas, guirnalda y faroles usan colores por encima de 1 con `toneMapped={false}`, así el bloom los hace brillar sin añadir luces reales. Las únicas luces nuevas son la de la lámpara y la de la tira LED.
- **Pendiente para la fase 8**: menos capas de ciudad y texturas a menor resolución en calidad baja.

---

## Fase 3 — Consola

- **Modelo procedural** en `src/console/` (`PocketConsole.tsx`, `ConsoleButtons.tsx`, `Screen.tsx`, `textures.ts`, `dims.ts`):
  - Mitades con `RoundedBox`, bisagra, tapa que pivota en la bisagra y un hueco de 9 mm entre mitades para que los botones quepan con la tapa cerrada.
  - Mide 34 × 24 cm por mitad: más grande que una consola real para que se lea bien desde la vista general (estilo de figura).
  - Detalles propios (§6.1): orejas de gato en el borde superior de la tapa, botones A/Y naranja y B/X azules, logo "JOKKI POCKET" y sticker del gato en la cara exterior de la tapa, rayón de uso en la textura cepillada, LED verde en el canto frontal (visible cerrada) y rejillas de altavoz.
  - Todas las medidas y las poses de cámara salen de `dims.ts`. Un `.glb` futuro solo tiene que respetar la tapa, las pantallas y los botones.
- **Material** (§3.3): `MeshStandardMaterial` con `metalness 0.6` y `roughness 0.35`. Una única textura cepillada en grises claros (con el degradado plata) se multiplica por el color elegido, así un solo mapa sirve para los 5 colores.
- **Color de carcasa** (§6.6): store `useSettingsStore` (Plata, Azul noche, Naranja, Rosa neón, Blanco), guardado en `localStorage` con try/catch. Cambia en tiempo real. Mientras no exista la app AJUSTES (fase 4), se elige desde el panel de depuración.
- **Mapa de entorno** (`SceneEnvironment.tsx`): para que el metal tenga reflejos, se genera en la GPU con `Lightformer` de drei (sin descargar HDR): panel azul del ventanal, círculo cálido de la lámpara y tiras rosa y cian. Se renderiza una sola vez. Los materiales toon no lo usan.
- **Ciclo de estados** (`useConsoleStore`): `closed → opening → booting → on → closing → closed`. Solo se acepta abrir desde `closed` y cerrar desde `booting` u `on`, así no se puede romper la animación con clics repetidos.
- **Secuencia** (§6.2):
  - La cámara se acerca con GSAP en 1.2 s (`power3.inOut`).
  - Al 70 % del recorrido la tapa gira hasta 110° en 0.8 s con `back.out` (pequeño rebote).
  - Destello blanco de 0.18 s → logo JOKKI con melodía 8-bit original → estado `on` a los 1.5 s.
  - Al cerrar: pantallas apagadas, tapa en 0.5 s y la cámara vuelve en 1.0 s.
- **Cámara**: GSAP anima una pose base y el parallax se suma encima ya suavizado, así no se pelean. El parallax se apaga con la consola abierta.
  - Celular: encuadre más cenital, con las pantallas una sobre otra y la consola ocupando casi todo el ancho.
  - Con "reducir movimiento": la cámara salta sin animación, la tapa se abre en 0.2 s sin rebote, no hay destello y el LED no parpadea.
- **Las pantallas en esta fase** se dibujan en un canvas de 128×96 con filtrado "nearest" (aspecto pixel). En la fase 4 el HTML de JOKKI OS se monta encima, en las mismas posiciones (`SCREEN_CENTERS`).
- **Bus de botones** (`src/console/input.ts`): clic en el botón 3D y teclado pasan por el mismo `consoleInput.press()`. El botón se hunde 80 ms (40 ms bajada + 40 ms subida) y suena; la cruceta se inclina hacia la dirección pulsada. JOKKI OS escuchará este mismo bus en la fase 4.
- **Teclado**: solo se captura con la consola activa. Con la consola cerrada, Tab sigue sirviendo para navegar la página. No se capturan teclas si el foco está en un campo de texto.
- **Provisional de esta fase**: B / Escape cierran la consola. En la fase 4, B solo cerrará desde el menú principal de JOKKI OS.
- **Botón "✕ CERRAR (Esc)"** fijo arriba en el centro mientras la consola está abierta, de 44 px de alto como mínimo y con estilo pixel (`.pixel-button`, reutilizable).
- **Sonidos** (`src/audio/sfx.ts`): sintetizados con Web Audio, sin archivos. Incluye clic de botón, bisagra, melodía de arranque, y "bip" de cursor y confirmar para la fase 4. Respetan el ajuste `sfx` (sí/no) y el AudioContext se crea tras el primer gesto del usuario.
- **Sombra falsa** (`scene/BlobShadow.tsx`): plano con degradado radial bajo la consola. Se reutilizará para los objetos de la mesa (fase 7).
- **Hover** con la consola cerrada: sube 1.2 cm, contorno celeste y cursor de mano.
- **Ajuste de postprocesado**: el ruido de película se bajó (opacidad 0.12, sin `premultiply`), porque generaba destellos de colores sobre el metal.

---

## Fase 4 — JOKKI OS

- **Datos y textos**:
  - `src/data/songs.ts`: tal cual la §8.1, más ayudas `isAvailable()` y `songAvailableOn()`.
  - `src/data/links.ts`: redes, URL de la tienda y los 4 productos del escaparate. Spotify y Twitch, precios y URLs concretas de producto quedan como **PENDIENTE**.
  - `src/data/copy.ts`: **todos los textos** de la interfaz. El DIARIO y los pies de FOTOS llevan relleno marcado PENDIENTE.
- **Fuente**: **DotGothic16** (SIL Open Font License) cargada desde Google Fonts con `display=swap`. Cubre japonés, acentos y ñ. No se usa Press Start 2P: le faltan caracteres japoneses y con una sola fuente basta.
  - *Pendiente de tu decisión*: alojarla en `/public/fonts` para no depender de Google (mejor para privacidad y para trabajar sin conexión). Requiere descargar el archivo `.woff2` (~250 KB).
- **Arquitectura**:
  - Toda la lógica está en `useOsStore` (vista actual, cursor, diálogo y acciones). Las vistas solo pintan.
  - La misma interfaz se monta en dos sitios sin duplicar código:
    - **Escritorio**: `<Html transform>` de drei sobre cada pantalla 3D (`console/ScreenHtml.tsx`), a 320×240 px CSS escalados al tamaño exacto de la pantalla.
    - **Celular**: capa 2D a pantalla completa (`ui/MobileConsole.tsx`) con el marco de la consola en el color elegido (orejas incluidas), las dos pantallas una sobre otra y botones táctiles de 44 px o más. Era la alternativa de la §7. Se adelanta aquí porque, en 3D, el texto en celular quedaba a ~8 px, ilegible. La fase 8 la pulirá.
  - **Truco necesario**: la pantalla inferior gira −89.9° en vez de −90°. Chrome no pinta capas CSS 3D giradas exactamente 90° (estaba en el DOM, pero invisible).
- **Cámara de la consola en escritorio** subida a ~55° de elevación: es la bisectriz entre las normales de las dos pantallas, así ambas se leen igual. Con el ángulo anterior la inferior quedaba muy aplastada.
- **Arranque**: el destello y el logo (fase 3) siguen en la textura 3D. Al pasar a `on`, JOKKI OS muestra el aviso con humor y luego el inicio.
  - Cualquier botón salta el logo; cualquier botón o toque continúa tras el aviso.
  - El aviso sale **solo la primera vez por visita**; las siguientes aperturas van directas al inicio.
- **Inicio**: cuadrícula 3×3 con iconos **pixel art originales** dibujados como SVG (`ui/os/PixelIcon.tsx`), no emojis. Debajo, una caja con la descripción de la app elegida, escrita letra a letra. La cruceta se mueve en las 4 direcciones.
- **Controles** (§6.5):
  - A = confirmar.
  - B = volver. En el inicio, B cierra la consola.
  - START = "¿reproducir el disco completo?".
  - SELECT = cambia la plataforma preferida (YouTube/Spotify), que se guarda en ajustes y se ve en la barra de la pantalla superior.
  - Ratón o toque: tocar un elemento lo selecciona y tocarlo otra vez lo confirma (el "tocar dos veces" de la §6.5).
- **Apps**:
  - DISCO y LISTA abren el diálogo "¿Elegir plataforma? ▶ YOUTUBE SPOTIFY". Al confirmar, como los IDs están PENDIENTE, sale "Próximamente…". La reproducción real es de la fase 5.
  - DIARIO y FOTOS: ◀ ▶ (o A) pasan página. La pantalla superior muestra la nota o la foto.
  - TIENDA: la superior muestra el producto y A abre jokkishop.com en otra pestaña.
  - JOKKI: ficha con avatar pixel original, nivel y barras de broma.
  - REDES: A abre la red; si es PENDIENTE, dice "Próximamente…".
  - ???: bloqueada; al elegirla, diálogo con pista. Se desbloquea en la fase 10.
- **Pantalla superior**: por defecto, la portada (provisional, dibujada en SVG) "respirando". Varias apps la usan para ampliar lo elegido abajo. Barra inferior con el título del disco y la plataforma. El reproductor y el gato bailando son de la fase 5.
- **AJUSTES** (§6.6): color de consola, sonidos, texto sin píxeles, texto grande, alto contraste, reducir movimiento y calidad gráfica (AUTO/ALTA/MEDIA/BAJA). Se cambian con ◀ ▶ o A, se aplican al momento y se guardan en `localStorage` (con try/catch).
  - "Reducir movimiento" se suma a `prefers-reduced-motion`: cualquiera de los dos desactiva animaciones de cámara, parpadeos, luciérnagas, respiración de la portada y efecto máquina de escribir.
  - La calidad es el mismo ajuste que usa el panel de depuración (un solo origen de verdad).
- **Efectos**: "bip" al mover el cursor, doble tono al confirmar, fundido desde negro entre pantallas y scanlines con viñeta encima. Además, clic mecánico en cada botón 3D.
- **Accesibilidad**: todo se usa con teclado. Las filas son `<button>` reales con roles de lista o menú, los diálogos tienen `aria-live` y el texto animado tiene una copia completa para lectores de pantalla. Con el foco en un botón HTML, Enter y Espacio activan ese botón, sin disparar además el botón de la consola.
- **Panel de depuración**: se oculta en celular mientras la consola está abierta, para no tapar los botones táctiles.

---

## Fase 5 — Reproducción

- **Motores** (`src/player/`): `youtubeEngine.ts` y `spotifyEngine.ts` implementan la misma interfaz `PlayerEngine` (cargar, play, pausa, buscar, destruir) y avisan con eventos (`onPlaying`, `onPaused`, `onEnded`, `onTime`, `onError`). Las APIs se cargan bajo demanda, solo al reproducir por primera vez. Los tipos de cada API se declaran a mano, sin instalar `@types/*`.
  - **YouTube**: IFrame Player API sobre `youtube-nocookie.com`, `controls=0` (los controles son nuestros), `playsinline` para iOS. La posición se consulta cada 250 ms. Los errores (vídeo privado, no embebible…) se muestran en el reproductor.
  - **Spotify**: Embed iFrame API. Su API no avisa del final de la canción: se detecta cuando llega al final y se pausa. Sin sesión iniciada solo suena una vista previa de 30–60 s, y el reproductor lo avisa: "Inicia sesión en Spotify para escucharla completa".
- **Store** (`usePlayerStore`): canción actual, plataforma, estado, posición y duración.
  - **Al terminar una canción pasa a la siguiente** que tenga ID en esa plataforma (orden del disco), tanto con "disco completo" como con una canción suelta.
  - "Anterior" vuelve al principio si la canción lleva más de 3 s, como en cualquier reproductor.
- **Sin IDs**: si la plataforma elegida no tiene el ID, aparece "Próximamente…". Si la otra plataforma sí lo tiene, se sugiere: "En YOUTUBE aún no está. Prueba en SPOTIFY (pulsa SELECT)".
- **Reproductor propio** (vista `player` de JOKKI OS): título, estado, visualizador al ritmo, barra de progreso pixelada (clic para saltar), tiempo actual/total y ◀◀ ▶/❚❚ ▶▶.
  - Teclado: A = play/pausa, ◀ ▶ = pista anterior/siguiente, ▲ ▼ = ±10 s, B = volver al inicio (la música sigue).
  - Al empezar una canción, JOKKI OS salta solo al reproductor.
- **Pantalla superior**: con algo cargado es del reproductor, en cualquier app (el vídeo de YouTube tiene que verse siempre). Muestra el vídeo y una barra con el gato bailando al pulso, el título, el tiempo y YT/SP.
- **Contenedor persistente del iframe** (`PlayerHost.tsx`): mover un iframe en el DOM lo recarga y corta la música, así que los iframes viven **siempre en el mismo contenedor fijo** y solo cambia su posición:
  - `screen3d` (escritorio, consola abierta): `PlayerAnchor` proyecta cada frame las 4 esquinas del hueco del vídeo y calcula un `matrix3d` (homografía, `homography.ts`) que pega el iframe en perspectiva sobre la pantalla 3D.
  - `slot` (celular, consola abierta): se coloca sobre el hueco de la pantalla superior de la capa 2D.
  - `mini` (escritorio, consola cerrada, YouTube): mini reproductor de 240×200 abajo a la derecha, con "AHORA SUENA · título" y botón ABRIR.
  - `bar` (consola cerrada, Spotify): barra compacta de 80 px de alto. En celular ocupa casi todo el ancho.
  - `hidden`: sin reproducción. En celular, al cerrar la consola con YouTube sonando, **se pausa** (decisión acordada).
- **"Ahora suena" en la habitación**: etiqueta flotante sobre la consola cerrada con título y ecualizador. Al hacer clic, la consola se abre directamente en el reproductor, saltándose el aviso.
- **Pulsos por BPM** (`src/player/beat.ts`): interfaz `BeatSource` con dos implementaciones.
  - `ClockBeatSource` (la activa): fase = posición interpolada × BPM / 60, sincronizada con el tiempo que reporta YouTube o Spotify.
  - `AnalyserBeatSource`: lista para MP3 propios (Web Audio `AnalyserNode`, detección de golpes en graves). Se activa con `setBeatSource(...)`.
  - **BPM 0 (PENDIENTE)**: pulso suave genérico a 80 BPM con intensidad 0.35.
  - Lo usan ya: el brillo de los letreros de neón (alternos en intensidad), la tira LED y su luz, el visualizador y el gato de la barra superior. La cabeza del gato mascota llega con el gato (fase 6). El CSS recibe el pulso en la variable `--beat`, sin re-renderizar React.
- **Pruebas sin IDs reales**: en `npm run dev`, con **`?demo`** en la URL, las canciones 1 y 2 usan el vídeo de ejemplo de la documentación de YouTube y un episodio de ejemplo de la de Spotify (`src/player/demo.ts`). Ese código no entra en el build de producción (comprobado).
- **Aviso sobre el tamaño de YouTube**: el iframe mide 320×210 px CSS (por encima del mínimo de 200×200), pero en la vista 3D de escritorio, al verse en perspectiva, ocupa en pantalla unos 220×125 px. En celular (343×225) y en el mini reproductor (240×200) se cumple de sobra. **Conviene que alguien revise las políticas vigentes de la YouTube API** para la vista 3D. Si hace falta, se puede acercar la cámara mientras suena un vídeo.
- **Pendiente para la fase 8**: el mini reproductor y la barra ocupan la esquina inferior derecha, donde irán los botones de silencio y opciones (§10). Se recolocarán al hacerlos.

---

## Fase 6 — Vida

- **Ambiente por canción** (`src/scene/ambience.ts`): una tabla `MOODS` con, para cada mood, el color de la LED, el neón dominante, la lluvia (0–1), los tres colores del cielo y la niebla (densidad y color). Sin música se usa `base`.
  - Un único `AmbienceDriver` interpola los valores cada frame (constante de 0.5 s, unos 2 s en total) y los demás los leen. El mood activo es el de la canción cargada, sonando o en pausa.
  - Matices según §8.5: "atardecer" deja naranja en el horizonte, "amanecer" un azul claro, "noche-clara" no tiene lluvia ni casi niebla, "niebla" lleva mucha bruma y "lluvia-fuerte" la lluvia al máximo.
  - Lo aplican: el cielo (uniforms del shader), la tira LED y su luz, el letrero de neón del color dominante (que brilla más), la lluvia y la niebla.
- **Niebla de la ciudad** (`CityHaze.tsx`): dos planos con degradado vertical entre las capas, con color y opacidad según el mood.
- **Lluvia** (`RainGlass.tsx`): shader sobre el vidrio con gotas que resbalan con estela, más gotitas quietas. La intensidad la marca el mood.
  - Capas por calidad: alta 3, media 2, baja 1.
  - Con "reducir movimiento" las gotas se quedan quietas.
  - Tras la primera prueba se redujo mucho el tamaño de las gotas, porque parecía nieve.
- **Gato mascota** (`Cat.tsx`, diseño original: blanco con una mancha naranja en el lomo y la punta de la cola naranja, como el sticker):
  - Duerme hecho un ovillo en el alféizar, con los ojos cerrados (rayitas), y respira.
  - Al sonar música se despierta (transición suave): levanta la cabeza, abre los ojos, mueve la cola y **cabecea al pulso**, alternando lado en cada golpe.
  - Con "reducir movimiento" no cabecea ni mueve la cola.
  - El salto a la mesa tras 5 clics es de la fase 10.
- **Ventanas que se encienden y apagan**: no se re-sube la textura de la ciudad. Algunas ventanas apagadas se eligen como "conmutables" y se dibujan como cuadritos instanciados delante de la capa (40 en la capa media y 16 en la cercana). Cada ~0.7 s cambian una o dos, como gente encendiendo luces: no es un parpadeo, así que se mantiene con "reducir movimiento".
- **Neón**:
  - Zumbido muy leve en todos.
  - **"夜ねこ" está roto**: apagones irregulares de 50–300 ms.
  - Ambos efectos se desactivan con "reducir movimiento"; el pulso al ritmo de la fase 5 se mantiene.
- **Tren** (`Train.tsx`): franja de ventanas cálidas sobre un viaducto entre la capa cercana y la media. Cruza en 7 s cada 20–30 s, en un sentido o en el otro.
- **Avión** (`Airplane.tsx`): solo luces (roja parpadeante y destello blanco). Cruza el cielo en unos 32 s cada 40–70 s, con una ligera curva. Con "reducir movimiento" la luz queda fija.
- **Polvo en el haz de la lámpara**: `Sparkles` de drei, muy sutil (24 partículas en alta, menos en media y baja, ninguna si bajan de 4); quieto con "reducir movimiento".
- **Vapor** (`scene/Steam.tsx`): componente reutilizable (sprites que suben y se desvanecen, con `boost` para agitarlo). **Se monta en la fase 7 junto al ramen**: el vapor sale del ramen y el ramen es un objeto de la mesa, así que no se adelanta.
- **Sonido ambiente** (lluvia, ciudad, tren): **se deja para la fase 8**, junto al botón fijo de silencio de la §10, que es quien lo controla.
- El `BeatFrame` ahora incluye el número de pulso (`beat`), para movimientos alternos.

---

## Fase 7 — Objetos de la mesa

- **Componente `Interactive`** (`src/room/desk/Interactive.tsx`): envuelve cualquier objeto con interacción.
  - Al pasar el ratón: sube 1 cm, aparece un contorno celeste (`<HoverOutline>` dentro de cada malla), una etiqueta pixel y el cursor de mano.
  - **Táctil**: el primer toque solo selecciona (etiqueta y contorno) y el segundo activa, para no abrir la tienda por un roce.
  - Solo responde con la consola cerrada. Con "reducir movimiento", no sube.
- **Distribución de la mesa**: ajustada respecto al diagrama de la §4 para no tapar la consola ni al gato del alféizar.
  - Izquierda: taza, ramen, lata, billete y stickers.
  - Centro-fondo: post-its y cargador.
  - Derecha: auriculares (con cable a la consola), peluche, gashapon y el vinilo de pie.
  - El vinilo se movió a la esquina derecha porque en el centro tapaba al gato.
- **Objetos con enlace a la tienda** (URLs en `links.ts`; las de producto concreto siguen PENDIENTE y por ahora llevan a jokkishop.com):
  - Vinilo (de pie, con el disco asomando).
  - Stickers pegados (gato, estrella, sol con 日本).
  - Peluche-llavero del gato.
  - **Perchero** de la habitación (sudadera y camiseta), como pedía la §5.2.
- **Objetos con reacción**:
  - **Lata "JOKKI SODA"** (marca inventada) con gotas de condensación: se tambalea y suena "pssst" (ruido filtrado con Web Audio).
  - **Ramen** con tapa "JOKKI" medio levantada y el **vapor de la fase 6**: al hacer clic, el vapor se agita 2 s.
  - **Gashapon** abierto (media cápsula rosa al lado) con la figurita del gato: da un saltito con giro y suena "boing".
  - **Billete de avión** (aerolínea inventada "JOKKI AIR", vuelo JK 333, TOKIO (NRT), asiento 07A): abre un diálogo RPG con un mensaje del disco. Ese mensaje es de relleno y está marcado PENDIENTE. En la fase 10 llevará la pista del secreto.
- **Diálogo de la habitación** (`ui/RoomDialog.tsx`): misma caja RPG que JOKKI OS, abajo al centro, con máquina de escribir. Se cierra con clic, Enter, Espacio o Esc.
- **Setup de streamer**: al pasar el ratón por el monitor aparece "Ver en Twitch". Como el enlace sigue PENDIENTE, el clic muestra "¡Próximamente!". Cuando haya URL, la abrirá.
- **Decoración sin interacción**: auriculares con cable hasta la consola, taza con lápices, cuatro post-its con frases (de relleno PENDIENTE hasta tener las letras) y cargador con cable que se pierde por detrás.
- **Rendimiento**: contornos solo en hover, no permanentes. Sombras falsas (`BlobShadow`) bajo los objetos con volumen. Las texturas se dibujan una vez en canvas.
- **Accesibilidad**: los objetos 3D no se pueden usar con teclado. Todo lo que enlazan (tienda, redes) también está en JOKKI OS, y estará en los enlaces fijos de la fase 8, que sí se usan con teclado.
- **Pendiente para la fase 8/9**: carga diferida de los objetos no esenciales de la mesa (§9.4).
- **Nota de pruebas**: en una ocasión un clic en el centro de la consola no la abrió tras pasar el ratón por el vinilo. No se pudo reproducir, y en el navegador de pruebas (oculto, a ~1 FPS) la cámara aún se movía por el parallax. A vigilar en un equipo real.

---

## Datos recibidos

- **IDs de YouTube reales** de las 7 canciones y de la lista del álbum (`OLAK5uy_…`), sacados de la lista que pasó el cliente. Probado: la canción 1 suena dentro de la consola (1:46). Spotify y los BPM siguen PENDIENTE.
- El modo `?demo` ya solo rellena Spotify (YouTube tiene los IDs reales).

---

## Fase 8 — Responsive y rendimiento

- **Pantallas de la consola más grandes** (petición del cliente): la consola pasa de 34 a 40 cm de ancho y las pantallas de 15.2 a **22 cm** (≈55 % del ancho, antes ≈45 %).
  - Cruceta y botones se reacomodan a los lados (`CONTROLS` en `console/dims.ts`); START/SELECT bajo los botones; rejillas y orejas recolocadas.
  - Cámara de la consola reajustada: en 1280×720 cada pantalla pasa de ~220×140 px a **~300×190 px**, casi 1:1 con su interfaz de 320×240, así que se lee nítida.
  - Los objetos cercanos de la mesa (stickers, auriculares, gashapon) se apartaron un poco.
- **GSAP sin "lag smoothing"**: las animaciones terminan a su hora aunque el dispositivo vaya a pocos FPS. Antes, en un celular lento, la apertura podía durar el triple.
- **Celular — encuadre de la habitación**: cámara más cerca y alta (FOV 62°). El ventanal queda arriba, la mesa y la consola en el centro y el gato a la vista; arriba y abajo hay sitio para la interfaz fija.
- **Giroscopio** (`hooks/useGyroscope.ts`): en celular el parallax sale de la inclinación del teléfono, relativa a la postura inicial. En iOS el permiso se pide con el primer toque; en Android no hace falta. **Solo funciona en HTTPS**: en `npm run dev` por la red local no se verá. Se desactiva con "reducir movimiento".
- **Niveles de calidad**:
  - Nuevo en `baja`: sin capa lejana de ciudad ni torre, texturas de la ciudad a mitad de resolución y la mitad de ventanas que se encienden.
  - Ya existía: DPR, sombras (solo alta), bloom, aberración (alta y nunca en celular), ruido, contornos (alta/media), reflector (alta), partículas y capas de lluvia.
  - En celular la calidad automática nunca sube sola a `alta`.
- **Interfaz fija (§10)** (`ui/Hud.tsx`), HTML normal que se usa con teclado:
  - Arriba a la izquierda: **SHOP**.
  - Arriba a la derecha: **redes**. Llevan abreviaturas (IG, TT, X, YT, SP, TW) en cajas pixel en vez de los logos de cada red, por la regla de no usar logos de marcas (§3.5). Las PENDIENTE salen atenuadas y dicen "¡próximamente!".
  - Abajo a la derecha: **silencio** del sonido ambiente y **opciones** (calidad AUTO/ALTA/MEDIA/BAJA, sonido ambiente, sonidos de la interfaz, reducir movimiento y "Ver versión simple").
  - En celular con la consola abierta se ocultan los botones de abajo, porque ahí están A y B.
  - El mini reproductor y la barra de Spotify suben para no chocar con ellos.
- **Sonido ambiente** (`audio/ambientSound.ts`), sintetizado sin archivos:
  - Lluvia (su volumen sigue la lluvia del mood), rumor grave de ciudad y el tren al cruzar.
  - Empieza con el primer clic o tecla, **baja al 30 % cuando suena música** y se silencia con el botón (se recuerda).
- **Versión simple (§9.5)** (`ui/SimplePage.tsx`): portada, las 7 canciones con enlace a YouTube (y a Spotify cuando haya URIs), botón "Escuchar el disco en YouTube" (lista del álbum), tienda y redes.
  - Se abre automáticamente si no hay WebGL, o desde Opciones (`?simple` en la URL). Tiene botón para volver al 3D.
  - Cambiar de versión recarga la página, para que no quede música a medias.
- **Carga (§9.4)**:
  - La escena 3D se carga como trozo aparte (`React.lazy`): la versión simple **no descarga three.js** (~110 KB gzip en total).
  - Los objetos de la mesa se cargan después de la primera vista.
  - El sonido ambiente se carga con la escena.
  - Mientras carga se ve "Viajando a Tokio…"; la pantalla de carga completa es de la fase 9.
- **Peso**: entrada ~110 KB gzip; escena 3D ~340 KB gzip en total. Muy por debajo de los 8 MB.

---

## Fase 9 — Pulido

- **Pantalla de carga** (`ui/LoadingScreen.tsx`), estilo RPG (§9.4): caja de diálogo "Viajando a Tokio…", barra pixelada de 16 segmentos y un **gato corriendo** (2 fotogramas de pixel art original) que avanza con la barra.
  - **El progreso es real**, no simulado: código 3D ejecutado (45 %), fuente pixel lista (20 %; si tarda más de 2 s se sigue con la de reserva) y primer frame pintado (35 %) (`store/useBootStore.ts`).
  - Se muestra al menos 0.7 s para que no sea un parpadeo y se va con un fundido en pasos. Con "reducir movimiento", sin animaciones.
  - Sustituye al texto provisional de la fase 8. El `<html>` tiene fondo azul noche desde el primer byte (sin destello blanco).
- **Encender la consola con teclado** (`ui/ConsoleOpener.tsx`, §9.5):
  - Botón "▶ Toca la consola para encenderla" abajo al centro: es el **primer elemento del orden de Tab** y además sirve de pista para quien entra por primera vez.
  - Tras la primera apertura queda invisible y solo aparece al llegar con Tab. Al cerrar la consola, el foco vuelve a él.
  - Probado: Tab → Enter (enciende) → Enter (salta el logo) → Esc → Esc (cierra) → el foco vuelve.
- **"Versión simple" visible** abajo a la izquierda, como pide la §9.5. Antes solo estaba dentro de Opciones.
- **Foco visible** (línea discontinua naranja) en todos los botones fijos.
- **Metadatos** (`index.html`): descripción, Open Graph y tarjeta de X (`summary_large_image`), `theme-color` y aviso `<noscript>` con enlaces a la lista de YouTube y a la tienda.
  - **PENDIENTE**: cuando haya dominio, poner `og:url` y la URL absoluta de `og.jpg`, porque algunas redes no aceptan rutas relativas.
- **Imagen para compartir** `public/og.jpg` (1200×630, 69 KB): Tokio de noche con sol naranja, faroles y una caja RPG con "JOKKI · ジョツキ / Solo necesitaba ir a Japón". Generada con canvas a partir de la identidad del sitio (sin la portada real, que sigue PENDIENTE); se puede cambiar por una captura o arte oficial.
- **Favicon** `public/favicon.svg`: el gato pixel sobre fondo naranja.
- **Sonidos**: no hubo cambios. Los efectos (fases 3–7) y el ambiente (fase 8) ya cubren la §6.4.

---

## Fase 10 — Secretos

- **Combinación** (`src/data/secret.ts`): ↑ ↓ ← → ↑ ↓ ← → A B, con la consola encendida (cruceta y botones o teclado). Al completarla: fanfarria original, la app **???** queda desbloqueada (guardado en `localStorage`) y se abre sola. La B final se "consume" para que no cierre la consola. Sin probar en el navegador por falta de tiempo; la lógica está en `useOsStore.input`.
- **App ???**: "Próximamente…" con el gato guiñando un ojo (pixel art original). El contenido exclusivo es PENDIENTE del cliente. En el inicio, el icono pasa de candado a gato y la descripción cambia.
- **Pista**: el billete de avión lleva un "LOCALIZADOR: ↑↓←→ ↑↓←→ A·B", y el diálogo de la app bloqueada menciona el billete.
- **Gato**: 5 clics seguidos (menos de 1.5 s entre clics) → salta en parábola a la mesa y se queda junto a la consola durante la visita. Probado. Dos arreglos: la posición del gato usa constantes (antes, al cambiar la calidad automática, la escena se volvía a dibujar y lo devolvía al alféizar) y el salto es un único tween calculado a mano (con varios tweens se quedaba congelado en el aire).
- **Corrección de la fase 9**: la capa de carga no se desmontaba (el cambio a "leaving" cancelaba el temporizador de salida).
- **PENDIENTE (petición del cliente)**: quitar la capa 2D del celular y dejar la consola en 3D también en el teléfono, con buen rendimiento.

---

## Ajustes tras la fase 10 (petición del cliente)

- **Encuadre de la consola calculado según la ventana** (`consolePose` en `console/dims.ts`): en vez de una pose fija, la cámara se coloca para que **las dos pantallas llenen la vista** (ajuste iterativo con la perspectiva real, centrado arriba/abajo). Elevación ~55°, como antes.
  - Escritorio: entran las pantallas más la cruceta y los botones; ocupan ~80 % del alto (deja sitio al botón CERRAR). En 1280×720 cada pantalla pasa de ~300×190 a **~366×234 px**.
  - Celular: solo las pantallas, que ocupan casi todo el ancho (~366 px de 390). La interfaz se usa **tocando las pantallas**; "B: VOLVER" ahora es un botón tocable en la cabecera de cada app.
- **Botones de la consola**: reacomodados dentro de la franja de la pantalla inferior (cruceta a la izquierda; A/B/X/Y y START/SELECT a la derecha, más arriba) y **más pequeños**, a petición del cliente.
- **Se quita la capa 2D del celular** (`MobileConsole`): la consola también es 3D en el teléfono. El reproductor vuelve a pegarse a la pantalla 3D (modo `screen3d`) en todos los dispositivos; desaparece el modo `slot`.
- **Rendimiento en celular con la consola abierta**: sin postprocesado (bloom, ruido, viñeta). La cámara mira a la consola, la ciudad queda fuera de cuadro (three.js no la dibuja) y así sobra GPU para el HTML 3D y el vídeo.
- **Fallo grave corregido**: al bajar la calidad automática, el vapor del ramen reducía sus partículas y lanzaba un error en cada frame, lo que **detenía todo el render 3D** (pantalla negra). Ahora recorre solo las partículas actuales.
- **Combinación secreta probada**: ↑↓←→↑↓←→ + Enter + Esc → "¡CÓDIGO ACEPTADO!", se abre ??? y queda guardado.

---

## Ronda de mejoras — Parte 1: consola, interfaz y lluvia (petición del cliente)

El cliente pidió una lista de mejoras para ir haciendo por partes. Orden acordado:
1. Consola más grande, interfaz más clara y lluvia más baja (esta parte).
2. Mesa: cable de los audífonos y micrófono que se sale del monitor.
3. Ventana: rótulos de neón pegados a los edificios.
4. Luces del techo con otro estilo (tira LED).
5. Repisa con objetos con sentido y camisetas con más detalle.
6. Más detalles de Japón y de los gustos de Jokki en la habitación.

Cambios de esta parte:
- **Pantallas más grandes**:
  - La tapa se abre a **140°** (antes 110°) y la cámara mira desde la bisectriz (70°). Las dos pantallas quedan casi de frente y se pierde poco tamaño por la inclinación.
  - Las pantallas pasan de 0.22×0.165 a **0.24×0.18** y se acercan a la bisagra (`TOP_SCREEN_Z`, `BOTTOM_SCREEN_Z`). El hueco entre ellas baja de ~0.085 a ~0.04 m.
  - El encuadre solo cuenta las pantallas y llena el **93 %** del alto.
  - En 1280×720 cada pantalla pasa de 366×234 a **~423×300 px**.
- **CERRAR**: en ventanas apaisadas va al lado izquierdo, centrado en vertical; en vertical (celular) va abajo. Antes tapaba la pantalla o los botones de redes.
- **Texto nítido**:
  - La interfaz se maqueta a 320×240, pero se dibuja al doble (`zoom: 2` y la mitad de escala 3D). Chrome la rasteriza con más resolución y el texto deja de verse borroso al ampliarse.
  - Tamaño base **16 px**, el nativo de DotGothic16. Antes era 14 px y los textos secundarios de 10–11 px se veían apretados. Ningún texto baja de 13 px (`--os-fs-small`).
  - Más interlineado, filas de lista de 24 px y más aire en los diálogos, el perfil y la nota del diario.
- **Cabecera de las apps**: barra fija arriba con la pestaña del título y un botón **(B) VOLVER** (icono de botón dibujado), tocable en celular. Tapa la fila de faroles del fondo, que solo se ve en el inicio.
- **Lluvia**: el ambiente de lluvia baja a ~40 % del volumen anterior (`0.005 + lluvia × 0.02`).

## Ronda de mejoras — Parte 2: auriculares y micrófono

- **Auriculares rehechos** (`desk/Decor.tsx`): apoyados como en una mesa real. Las dos copas descansan de lado y la diadema hace un arco por encima, con almohadilla, horquillas, tapas naranjas por fuera y almohadillas por dentro.
- **Cable de los auriculares**:
  - Curva centrípeta, sin dobleces raros, y extremos cerrados con una esfera. Antes el tubo se veía hueco y cortado.
  - Sale de la copa izquierda con una funda, se apoya en la mesa haciendo una curva y entra en el lateral derecho de la consola con una **clavija jack** naranja (`JackPlug`).
  - Los puntos son constantes del módulo, así que la geometría no se rehace en cada render. El cable del cargador también usa el cable nuevo.
- **Micrófono de streamer** (`StreamerSetup.tsx`): ahora es un brazo articulado (pinza, poste, doble barra con muelle naranja y articulaciones) en la esquina trasera izquierda. El micro de condensador cuelga con araña, rejilla y un LED rosa de "en directo".
  - Va a la **izquierda** del monitor. La cámara ve ese rincón desde la derecha, así que lo que está delante se desplaza a la izquierda en pantalla y ya no tapa el monitor.
- **Herramienta de desarrollo**: solo con `npm run dev`, `window.__devCam = { pos: [x,y,z], target: [x,y,z] }` fija la cámara para revisar objetos de cerca. `window.__devCam = undefined` la devuelve a su sitio. No existe en la versión publicada.

## Ronda de mejoras — Parte 3: rótulos de neón en sus edificios

- **Causa**: los rótulos tenían posiciones fijas en z = -5.9, pero todos los edificios de la capa cercana (generados al azar) tienen la azotea por debajo del alféizar. Desde la habitación, los rótulos se veían flotando delante de la capa media (z = -10), sin nada detrás.
- **Arreglo** (`city/NeonSigns.tsx`): cada rótulo trae **su propio edificio cercano** en 3D (`SignBuilding`).
  - Es una caja con fachada de ventanas (canvas pequeño con semilla), laterales oscuros que se ven con el parallax y un remate en la azotea (depósito de agua o cuarto de máquinas).
  - Los edificios tienen alturas y profundidades algo distintas, para que parezca una calle.
- **Montaje**:
  - **Verticales** (ジョツキ, 日本へ, 夜ねこ, 夢の旅): pegados a la fachada cerca de un borde, como en las calles de Tokio, con caja de grosor y escuadras arriba y abajo.
  - **Horizontales** (TU PRIORIDAD, NO SÉ): carteles de azotea con patas y pasarela.
- Se mantienen el pulso al ritmo, el zumbido, el rótulo roto y el realce por el color del mood. Son 6 cajas más con texturas pequeñas, así que el coste en celular es mínimo.

## Ronda de mejoras — Parte 4: tira LED en lugar de la guirnalda

- **Se quita la guirnalda** de bombillas de colores (`Garland.tsx`, borrado): daba aire de fiesta.
- **Nueva tira LED** (`room/CeilingLed.tsx`):
  - Recorre la pared del ventanal (justo encima, a 2.83 m) y las dos paredes laterales.
  - Es un perfil de aluminio con el difusor encendido y un **halo suave** sobre la pared. El halo es un plano con degradado y mezcla aditiva, sin luces reales, así que apenas cuesta en celular.
- **Color**: sigue al mood de la canción (`ambience.led`) mezclado al 45 % con un violeta suave (#8a6bff), para que acompañe sin gritar.
- **Movimiento**: respira muy despacio (±10 %) y late muy poco con la música. Con "reducir movimiento" queda fija.
- La tira LED que ya había detrás de la mesa se mantiene.

## Ronda de mejoras — Parte 5: estante con sentido y ropa con detalle

- **Estante** (`room/Shelf.tsx`), rehecho para que cuente la historia de Jokki:
  - **Abajo**: dos colecciones de manga ordenadas por tomo. Los lomos tienen franja de color, símbolo de la serie (旅 / 夜) y número, todo en una sola textura con UV por libro. Al lado, un sujetalibros con silueta de gato y una pila de CDs con la portada del disco.
  - **Medio**: un **daruma** con un solo ojo pintado (el deseo de ir a Japón aún no se cumple), un gato de la suerte con collar y cascabel, un tren bala de juguete sobre su vía y una cámara de carrete con correa. Del canto cuelgan dos amuletos omamori.
  - **Arriba**: un bonsái en maceta baja, una foto enmarcada del monte Fuji al atardecer y una **hucha de cristal "FONDO JAPÓN ¥"** con monedas.
  - Las baldas llevan canto más oscuro y escuadras metálicas.
  - Todo es procedural y original: objetos tradicionales genéricos, sin personajes ni marcas.
- **Ropa del perchero** (`room/ClothesRack.tsx`):
  - **Silueta real**: extrusión fina de la forma de la prenda (cuello, hombros, mangas), con bisel para bordes blandos y una caída curva (los lados hacia atrás y ondas suaves abajo). Ya no parecen de cartón.
  - **Estampado en canvas**:
    - Camiseta: sol con franjas, ciudad, "ジョツキ" y "SOLO NECESITABA IR A JAPÓN".
    - Sudadera: costuras de las mangas, puños y bajo de canalé, bolsillo canguro, cordones y "JOKKI / 日本へ".
  - Las dos llevan sombra de tela y arrugas en el estampado.
  - Perchas con gancho y brazos, capucha por detrás y perchero con bases y remates.

## Ronda de mejoras — Parte 6: más Japón y más Jokki en la habitación

Nuevo componente `room/JapanDecor.tsx` (procedural y original; un subcomponente por objeto para cambiarlo por .glb):
- **Farolillos de papel (chōchin)** colgados del techo con su cordón:
  - Uno rojo con 夜 (noche) a la derecha, sobre el perchero.
  - Uno blanco más pequeño con 音 (sonido, la música de Jokki) sobre el estante.
  - Brillan cálidos (color > 1, así que el bloom los recoge) y se balancean muy poco.
- **Campanilla de viento (fūrin)** en el ventanal: campana de cristal con flores pintadas y tira de papel con 涼風 (brisa fresca). Se mece un poco.
- **Teru-teru-bōzu** en el ventanal: el muñeco de tela que se cuelga para pedir que pare la lluvia. Encaja con la lluvia del sitio.
- **Guitarra eléctrica naranja** en su soporte, entre la mesita del stream y la mesa (Jokki es músico). Tiene cuerpo con silueta propia (cintura y cuernos, forma genérica), golpeador, pastillas, puente, mástil con trastes, pala con clavijas y cuerdas.
- **Calendario de cuenta atrás "日本まで ?? DÍAS"** en la pared, entre el estante y el ventanal, con hojas de atrás y anillas. El número es "??" mientras no haya fecha (PENDIENTE del cliente, opcional).
- Los farolillos miran a la cámara de la habitación. Todo lo que cuelga queda quieto con "reducir movimiento".
- **Retoques de posición**: el farolillo rojo se movió para no tapar el póster del disco ni los botones de redes, y la guitarra para que no la escondiera la mesa.

## Ajustes tras probar (petición del cliente)

- **Guitarra**: se mueve contra la pared izquierda (x -2.8). Antes tapaba el monitor del stream y luego el micrófono. En pantallas 16:9 queda en el borde izquierdo y se ve entera en pantallas más anchas.
- **Bocadillo "▶ ¡Tócame!"** (`console/ConsoleHintTag.tsx`):
  - Flota justo encima de la consola cerrada desde que se entra, con una flechita hacia la consola y un pequeño rebote. Se puede pulsar y enciende la consola.
  - Con música sonando deja el sitio a la etiqueta "Ahora suena".
  - El botón de abajo ("Toca la consola para encenderla") ya solo aparece con el teclado (Tab), por accesibilidad.
- **Luces LED con la música** (`room/musicLights.ts`): con una canción sonando y la consola cerrada, la tira del techo y la de detrás de la mesa **cambian de color** (recorren el círculo cromático y saltan un poco en cada golpe) y laten fuerte al ritmo. El paso entre modos es un fundido. Al parar o al entrar en la consola, vuelven al color tranquilo del mood. Con "reducir movimiento", color fijo y sin latido.
- **Botones de la consola más pequeños y más bajos**:
  - Cruceta: brazo de 0.046 a 0.038 y altura de 6 a 4 mm.
  - A/B/X/Y: radio de 9.2 a 7.8 mm y altura de 7 a 4.5 mm.
  - START/SELECT: más finos. Las zonas de toque no cambian.
- **Luz de relleno al abrir la consola** (`console/ConsoleFillLight.tsx`): luz neutra encima de las pantallas que se enciende con un fundido al abrir la consola y se apaga al cerrarla. Antes, según el mood y la lámpara, la carcasa se veía oscura. Siempre está montada (intensidad 0) para no recompilar los shaders.
- **Luz que se colaba bajo la mesa**:
  - La lámpara tenía alcance de 4 m y, en calidades sin sombras, atravesaba el tablero y dibujaba una cuña en el suelo. Ahora llega a 1.45 m: toda la mesa, pero no el suelo.
  - La luz de la tira LED de la mesa sube por encima del tablero y tiene menos alcance (0.9 m), así que ya no tiñe la pared de debajo.
- **Bocadillo "¡Tócame!" y etiqueta "Ahora suena" más arriba**: a 0.22 m sobre la consola (antes 0.10 y 0.12), para que no tapen la consola.
- **Consola abierta quemada en blanco** (captura del cliente: el lado izquierdo de la carcasa se veía blanco, sobre todo en color blanco y calidad alta):
  - La lámpara del escritorio, que está pegada a la consola, baja de 7.5 a 2.2 con un fundido mientras la consola está abierta, y vuelve al cerrarla.
  - La luz de relleno baja de 1.8 a 0.9.

---

## Tienda real en la app TIENDA de la consola (petición del cliente)

- **Origen de los datos**: la tienda de Jokki (jokkishop.com) es **Big Cartel** y publica su catálogo en `/products.json`.
  - El navegador **no puede leerlo** desde otra web, porque la tienda no envía cabeceras CORS (comprobado).
  - Por eso se sincroniza con un script, igual que el resto de datos del proyecto: `npm run sync:shop` (`scripts/sync-shop.mjs`) genera `src/data/shop.json`.
  - El archivo guarda nombre, precio, agotado, URL de la página del producto, foto, tallas con existencias y categorías.
  - **Hay que volver a ejecutarlo** cuando cambien productos, precios o existencias (por ejemplo, antes de publicar).
  - Sincronizado el 2026-11-27: 12 productos, 10 disponibles y 2 agotados.
- **Fotos**: se cargan del CDN de Big Cartel a 360 px (ligeras para la pantalla de 320×240). No se copian al repositorio.
- **App TIENDA**:
  - **Abajo**: lista con nombre y precio en euros (formato es-ES, "9,99 €"), o AGOTADO en naranja. Disponibles primero y agotados al final.
  - **Arriba**: ficha con la foto real, el nombre (hasta 3 líneas), el precio y las tallas. Las agotadas salen tachadas y atenuadas. Un producto agotado lleva la foto en gris y el sello "AGOTADO".
  - **A** (o tocar la fila) abre un diálogo: «Producto» · precio. ¿Ir a la tienda a comprarlo? SÍ, IR / NO. Con **SÍ** se abre **la página de ese producto** en otra pestaña, y la consola muestra "¡Abriendo la tienda en otra pestaña!".
  - Si el producto está agotado, el diálogo ofrece verlo en la tienda igualmente.
  - Se pregunta antes de salir del sitio para no abrir pestañas por un toque accidental.
- **Objetos de la habitación** (`roomProductUrl`) ahora llevan a su producto real, no a la portada. Si un producto deja de existir, vuelven a la portada.
  - Vinilo → Vinilo JOKKI: The acoustic live sessions.
  - Camiseta del perchero → Camiseta JOKKI! LIVE TOUR 2025.
  - Stickers → STICKERPACK.
  - Peluche → Peluche Pamaru.
- **Versión simple**: la lista de la tienda muestra el precio o "Agotado" y enlaza a cada producto.

---

## Experiencia en celular (petición del cliente: "que no se pierda la experiencia en el teléfono")

Revisión en vertical (375×812), en móvil en apaisado (740×360) y en escritorio.
- **Mirar alrededor** (`scene/lookAround.ts`, `CameraRig`):
  - En pantallas verticales solo cabía el centro (mesa y ventanal); el estante, el perchero, los pósters, los farolillos, la guitarra y el rincón de Twitch quedaban fuera.
  - Ahora, **deslizando el dedo** a los lados, la cámara gira hasta ±30° y se ven los dos lados de la habitación, con un movimiento suave.
  - Tras un arrastre se anula el "toque" que dispara el navegador, para no activar objetos sin querer. Al abrir la consola el giro vuelve a 0.
  - Pista **"◀ Desliza para mirar ▶"** la primera vez (`ui/LookHint.tsx`): 7 s o hasta el primer deslizamiento, y se recuerda.
- **Encuadre según la forma de la pantalla** (`roomPoseFor`): vertical → pose de celular; apaisada (también un móvil girado) → la de escritorio. Antes, un móvil en apaisado usaba la pose vertical con un ángulo enorme que veía fuera de la habitación. En apaisado la consola enseña la cruceta y los botones.
- **Móvil en apaisado con la consola abierta**: las pantallas ocupan el 97 % del alto, se ocultan los botones de arriba (SHOP y redes) y aparece la nota "↻ En vertical se ve más grande", porque en una pantalla de ~360 px de alto las pantallas de la consola quedan pequeñas.
- **Redes plegadas** en pantallas de ≤480 px: un solo botón "REDES ▾" que despliega la lista. Antes eran 2 filas de botones que tapaban el ventanal.
- **Rendimiento con la consola abierta** (`scene/RenderThrottle.tsx`, todos los dispositivos):
  - Con la consola encendida, la cámara está quieta y la interfaz de las pantallas es HTML, así que redibujar la habitación 60 veces por segundo no aporta nada. Se pasa a `frameloop="demand"`.
  - Va a tope mientras hay animaciones (cámara, tapa, botones) o justo después de pulsar algo, y si no, ~5 veces por segundo.
  - Medido en el navegador de pruebas: unas **17 veces menos redibujados** que en la vista de la habitación.
  - El monitor de calidad se pausa mientras tanto, para que no baje la calidad creyendo que el aparato va lento.
  - Esto también es la base para el juego: mientras se juegue, la GPU queda libre.

---

## Juego "PAMARU · Rumbo a Tokio" — Fase 1 (propuesta aprobada por el cliente)

- **Dónde**: la app **JUEGO** sustituye a FOTOS, cuyo contenido seguía pendiente, en la cuadrícula de JOKKI OS. El icono es la cabeza de Pamaru.
  - **Pantalla de arriba**: el juego.
  - **Pantalla de abajo**: corazones, notas y tiempo; mensajes (empezar, pausa, derrota, victoria); botones ❚❚ pausa, ⛶ pantalla completa y (B) VOLVER; y mandos táctiles ◀ ▼ ▶ A.
- **Personaje**: Pamaru, el sprite y las animaciones del archivo `jokki-cat.js` del cliente (squash & stretch, parpadeo, pies, inflarse hasta 4 veces), portado a `src/game/sprites.ts` y `Game.ts`.
- **Controles**:
  - Mover con ◀ ▶.
  - **A / Z / Enter / ↑**: saltar; en el aire, inflarse y flotar.
  - **▼**: pisotón en el aire, que aplasta y rompe cajas; inflado, suelta el aire como una **onda de eco** que aturde a las nubes y rompe cajas.
  - **Espacio (START)**: pausa. **B / Esc**: salir, o cerrar la pantalla completa.
  - Hay "coyote time" y salto guardado (unos milisegundos de margen) para que con el dedo sea justo.
- **Nivel 1 — Tejados bajo la lluvia** (`src/game/level1.ts`, 152 casillas):
  - Tejados con fachadas iluminadas, aparatos de aire (cornisas que se atraviesan desde abajo), antenas rotas (pinchos), cajas, pozos y "nubes de bajón" que patrullan.
  - **7 notas**: una dentro de una caja y otras en saltos arriesgados. Dos farolillos de control y la **pieza del billete** como meta.
- **Dificultad**: 3 corazones; los farolillos guardan la posición pero **no curan**. Caer al vacío o chocar con una nube resta un corazón. Con 0, "¡Bajón total!" y se empieza de nuevo. Se guarda el **récord** (más notas y, a igualdad, menos tiempo).
- **Pantalla completa** (`GameFullscreen.tsx`): capa fija sobre toda la página que pide la Fullscreen API del navegador y, si se puede, gira a horizontal (Android). En iPhone, que no deja poner un elemento a pantalla completa, se queda la capa fija.
  - En móvil horizontal: cruceta a la izquierda, juego en el centro y A a la derecha.
  - En vertical: mandos debajo. En escritorio, ayuda de teclas.
- **Rendimiento**:
  - Resolución interna **256×192** ampliada con `image-rendering: pixelated`.
  - Fondo y nivel pintados **una vez** en canvas aparte (cada frame solo se copia el trozo visible). Las 6 cabezas de Pamaru, en caché.
  - Paso fijo de 60 Hz con acumulador. El bucle **solo corre con el juego a la vista** (se para al salir) y se pausa al cambiar de pestaña.
  - Mientras se juega, el 3D sigue en reposo: las teclas y los toques del juego no lo despiertan y los botones 3D no se animan. **A pantalla completa el 3D no se redibuja nada.**
- **Música durante el juego**: Spotify sigue en su barra. En escritorio, YouTube pasa a la miniatura de la esquina, porque la pantalla de arriba es del juego. En celular, YouTube se pausa al entrar (no cabe y no puede sonar oculto).
- **Siguientes fases**: nivel 2 (Calle de neones, con plataformas al ritmo), nivel 3 (El último tren), jefe "El Gran Bajón" y premio en ??? con las 21 notas.

## Juego — Fase 2: nivel 2 "Calle de neones" y progreso

- **Varios niveles** (`src/game/levels.ts`, antes `level1.ts`): cada nivel tiene un tema (`rooftops` / `neon`) que cambia el cielo, los fondos y los colores de tejados y fachadas.
- **Nivel 2 — Calle de neones** (160 casillas, 7 notas, una en caja, 2 farolillos). Novedades:
  - **Plataformas al ritmo** (rosa = A, cian = B):
    - Se turnan **cada 2 pulsos**. Con una canción sonando siguen su pulso real (`player/beat.ts`, con el BPM de la canción, o 80 si está PENDIENTE); sin música, un reloj a 90 BPM.
    - En el último cuarto parpadean en blanco para avisar y al cambiar suena un "tic".
    - Se suben desde abajo, para que una plataforma que aparece nunca atrape a Pamaru.
  - **Letreros de neón rotos**: plataformas que se apagan 1 s de cada 3,2, avisando con parpadeo. Cada letrero tiene su propio desfase (todo el letrero a la vez).
  - **Cables pelados**: echan chispas 1,4 s de cada 3 y entonces hacen daño. Avisan con una chispita justo antes.
  - **Paraguas saltarín** (enemigo nuevo): espera, se encoge y salta hacia Pamaru si está cerca. Se elimina con pisotón o con el eco.
  - Letreros de neón en el fondo, atenuados para no confundirlos con plataformas.
- **Rendimiento**: las casillas que cambian no se pre-pintan; se dibujan en cada frame **solo las visibles** (lista ordenada por columna). El resto del nivel sigue pre-pintado.
- **Progreso**:
  - Al ganar un nivel se **desbloquea el siguiente** (`localStorage`) y A lleva a él.
  - En la pantalla de inicio, **◀ ▶ eligen** entre los niveles desbloqueados (también con los botones táctiles).
  - **Récord por nivel**; el del nivel 1 conserva su clave de la fase 1.
- **Siguientes fases**: nivel 3 (El último tren), jefe "El Gran Bajón" y el premio en ??? con las 21 notas.

## Juego — Fase 3: nivel 3 "El último tren"

- **Escenario**: techos de un tren nocturno, con vagones de pasajeros (ventanillas con luz y franja naranja), contenedores rojos y azules (más altos), una plataforma con cajas de madera y la locomotora con la meta.
  - El paisaje **corre solo**: postes de telégrafo, cables y traviesas de la vía pasan aunque Pamaru esté quieto, para que se note que el tren avanza.
  - Entre vagones hay huecos: si caes, pierdes un corazón y vuelves al último farolillo.
- **Agacharse** (nuevo): ▼ **mantenido** en el suelo. Pamaru se aplasta (caja de choque de 20 a 11 px) y anda más despacio. El botón táctil ▼ ahora se puede mantener; un toque sigue haciendo el pisotón en el aire o soltando el eco inflado.
- **Bocas de túnel**:
  - Al acercarse a ciertas columnas, por la derecha llega un túnel (arco de ladrillo con franja amarilla y negra) a 165 px/s. Antes de entrar en pantalla, un **⚠ parpadea** en el borde a la altura del hueco.
  - El hueco bajo el túnel es de **13 px sobre los vagones altos**: en los contenedores hay que agacharse; en los de pasajeros, más bajos, se cabe de pie. Saltar contra el túnel también hace daño.
  - Al reaparecer en un farolillo, los túneles que quedaban por delante vuelven a salir.
- **Viento**: mientras flota inflado en el tren, Pamaru retrocede un poco, así que los saltos largos cuestan más.
- **Contenido**: 7 notas (una en caja), 2 farolillos, paraguas y nubes. En la pantalla de inicio, una pista: "¡Túneles! Mantén ▼ en el suelo para agacharte".
- **Siguiente fase**: el jefe "El Gran Bajón" y el premio en ??? con las 21 notas.

## Juego — Fase 4: jefe final "El Gran Bajón" y premio de las 21 notas

- **Jefe** (`src/game/boss.ts`, nivel 4 en `levels.ts`): una nube de tormenta gigante, original, con cara triste que se enfada en la última fase.
  - El escenario es un tejado de 20 casillas con dos cornisas. Arriba se ve una **barra de vida de 9 golpes** (rosa, amarillo, rojo).
  - **Fase 1** (9–7): va de lado a lado, suelta 3 gotas y cada ~6 s **baja a ras del tejado**.
  - **Fase 2** (6–4): más rápido y con **rayos**: una columna parpadea 0,9 s en el sitio de Pamaru y luego cae el rayo.
  - **Fase 3** (3–1): cara enfadada, más rápido, a veces 2 rayos y llama a **nubecitas de bajón** (hasta 4).
  - **Cómo se le golpea**: con el **eco** (inflado + ▼) a cualquier altura, o con un **pisotón** cuando baja. Chocar con él de lado, con las gotas o con los rayos quita un corazón.
  - Tras cada golpe parpadea 1 s y vuelve arriba. Al vencerlo se desvanece y sale el final: **"¡Pamaru llegó a Tokio!"**.
  - El jefe recibe del motor solo una pequeña interfaz (`BossApi`) y no lo toca directamente.
- **Premio** (`src/game/reward.ts`): al sumar **21 notas** con los récords de los 3 niveles (7+7+7):
  - Se desbloquea la app **???** (como con la combinación secreta) y en ella aparece el **"BILLETE A TOKIO"** completo: PAMARU → 東京, asiento 21, ♪ 21/21.
  - Se añade el **color de consola "Pamaru"** (azul gelatina) en AJUSTES. Antes de ganarlo no aparece en el ciclo de colores.
  - En la pantalla final se muestran las notas totales y, si se acaba de conseguir, "¡PREMIO! Mira en la app ??? y en AJUSTES".
  - Mientras no se tenga el premio, la app ??? muestra el progreso: "Juego de Pamaru: n/21 notas".
- **Interfaz**: en el jefe no se muestran notas en el marcador. Hay una pantalla de inicio propia ("JEFE FINAL · El Gran Bajón" con un consejo) y se desbloquea al pasar el nivel 3.
- **Pendiente del cliente**: el contenido exclusivo de ??? sigue PENDIENTE. Por ahora el premio del juego es su contenido cuando se gana; el "Próximamente…" queda para quien llega solo con la combinación.

## Juego — Controles WASD + espacio (petición del cliente)

- Mientras se juega (app JUEGO), se miran primero las teclas del juego (`GAME_KEY_MAP` en `console/input.ts`):
  - **A / D**: moverse.
  - **ESPACIO** o **W**: saltar o inflarse; también empieza la partida y pasa de pantalla.
  - **S**: agacharse, pisotón o eco.
  - **P**: pausa.
- Siguen funcionando las flechas, Z / Enter y Esc / X (salir).
- Fuera del juego, la consola funciona como siempre: espacio = START y S = SELECT.
- Para lo que se **mantiene** (andar, agacharse), A, D y S cuentan como las flechas (`GAME_HELD_KEY`).
- Textos de ayuda y de pausa actualizados.
