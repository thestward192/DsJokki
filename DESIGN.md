# DESIGN.md — Micrositio 3D "Solo necesitaba ir a Japón" (Jokki)

> Documento para la IA que va a construir el proyecto (Claude Code).
> Léelo completo antes de escribir código. Si algo no está definido aquí, elige la opción más simple y anótala en `DECISIONES.md`.

---

## 1. Resumen del proyecto

Un micrositio 3D para el disco **"Solo necesitaba ir a Japón"** del artista y streamer **Jokki**.

El usuario entra a **la habitación de Jokki en un piso alto de un edificio de Tokio, de noche**. Por un ventanal se ve la ciudad iluminada. En primer plano hay **una mesa llena de objetos** con referencias a Japón, anime y videojuegos. Sobre la mesa está **una consola portátil plateada de dos pantallas**: al hacer clic, la cámara se acerca, la consola se abre y **funciona como el reproductor del disco**.

Objetivos:
1. Que se sienta como **entrar a un lugar**, no como ver una página web.
2. Que la interfaz de la consola tenga **estilo RPG portátil de los años 2000** (cajas de diálogo, cursor de flecha, menús pixelados).
3. Que funcione bien **en celular**, porque la mayoría de los fans entran desde ahí.
4. Que también **lleve a la tienda** (jokkishop.com) y a sus redes.

Referencia actual: el sitio existente muestra la consola plana en 2D sobre un fondo ilustrado de Tokio en azules. Mantenemos esa identidad, pero en 3D, de noche y con mucho más detalle.

---

## 2. Stack técnico

| Pieza | Elección | Por qué |
|---|---|---|
| Build | **Vite** + **TypeScript** | Rápido, genera archivos estáticos fáciles de alojar |
| 3D | **Three.js** con **React Three Fiber (R3F)** | Escena declarativa, fácil de organizar por objetos |
| Utilidades 3D | **@react-three/drei** | `useGLTF`, `Html`, `Outlines`, `MeshReflectorMaterial`, `Sparkles`, `Float`, `AdaptiveDpr`, `PerformanceMonitor` |
| Postprocesado | **@react-three/postprocessing** | Bloom para el neón, viñeta, aberración cromática suave, ruido |
| Animaciones | **GSAP** (cámara y tapa de la consola) + `maath/easing` (movimientos suaves por frame) | |
| Estado global | **Zustand** | Canción actual, estado de la consola, calidad gráfica |
| UI de la consola | **HTML/CSS** dentro de la escena con `<Html transform>` de drei, o como textura (ver sección 7) | Permite usar los reproductores de YouTube y Spotify |
| Modelos | **glTF/GLB** comprimidos con **Draco** o **Meshopt**, texturas en **KTX2** | Carga ligera |

Estructura de carpetas sugerida:

```
/src
  /scene        Escena, cámara, luces, postprocesado
  /room         Paredes, ventana, mesa, muebles, decoración
  /city         Ciudad nocturna vista por la ventana
  /console      Modelo de la consola, tapa, botones, pantallas
  /ui           Interfaz estilo RPG (menús, diálogos, cursor)
  /player       Lógica de YouTube / Spotify
  /data         songs.ts, links.ts
  /store        Zustand
  /hooks
/public
  /models  /textures  /fonts  /sounds
```

**Fase de prototipo:** al principio no hay modelos de Blender. Construye todo con **geometría procedural sencilla** (cajas, cilindros, planos con texturas dibujadas en canvas) y un componente por objeto, para poder reemplazar cada uno por su `.glb` final sin tocar el resto.

---

## 3. Estilo visual

### 3.1 Concepto
**"Tokio de noche, ilustrado como anime."** No realista. Objetos con sombras planas y contornos, como la portada del disco.

### 3.2 Paleta

| Uso | Color |
|---|---|
| Azul noche profundo (cielo, sombras) | `#0B1026` |
| Azul medianoche (paredes en sombra) | `#16204A` |
| Azul Tokio (edificios, viene del sitio actual) | `#3D6FD8` |
| Celeste claro (luces frías, bordes) | `#9CC9FF` |
| Plata consola | `#C9CDD3` → `#8E949C` (degradado) |
| Naranja acento (botones de canciones, viene del sitio actual) | `#E8642C` |
| Rosa neón | `#FF4FA3` |
| Cian neón | `#2FF3FF` |
| Amarillo farol / luz cálida de lámpara | `#FFC86B` |
| Blanco texto | `#F4F7FF` |

Regla: **la habitación es fría (azules) y las luces de dentro son cálidas (amarillo/naranja)**. Ese contraste es lo que hace que se vea "acogedor de noche".

### 3.3 Materiales
- Objetos: `MeshToonMaterial` con un `gradientMap` de 3 o 4 tonos para el sombreado tipo anime.
- Contornos: `<Outlines>` de drei, grosor fino, color azul muy oscuro (`#0B1026`), no negro puro.
- Consola: material metálico suave (`MeshStandardMaterial`, `metalness 0.6`, `roughness 0.35`) con textura cepillada sutil. Es el único objeto "semi-realista", para que destaque.
- Neón: materiales emisivos (`emissive` + `emissiveIntensity > 1`) para que el Bloom los haga brillar.

### 3.4 Tipografía
- **Interfaz de la consola:** una fuente **pixel** gratuita con licencia libre (por ejemplo, de Google Fonts: "Press Start 2P", "DotGothic16" para japonés, o similar). Revisa la licencia antes de usarla.
- **Títulos fuera de la consola:** una fuente futurista o gamer parecida a la del sitio actual.
- Usa katakana y kanji como decoración (letreros, stickers). El nombre del artista en katakana aparece en la portada: **ジョツキ**.

### 3.5 Lo que NO se debe usar
- Nada de logos, fuentes, sprites, personajes ni nombres de **Nintendo, Pokémon** u otras marcas. La interfaz está **inspirada** en los RPG portátiles de esa época, pero todo es original.
- La consola **no es una copia** de ninguna consola real: se parece (plateada, dos pantallas, se abre como libro) pero lleva diseño propio (ver sección 6).
- Nada de letreros de tiendas reales (Lawson, Don Quijote, etc.) en la ciudad. Los letreros usan los nombres de las canciones, el nombre de Jokki y palabras inventadas.

---

## 4. La escena: composición general

Vista desde la cámara inicial (escritorio):

```
┌──────────────────────────────────────────────┐
│  [estante]      ┌──────────────────┐  [póster]│
│  [figuras]      │  VENTANAL:       │          │
│                 │  Tokio de noche  │ [planta] │
│  [lámpara]      │  lluvia, neón    │          │
│                 └──────────────────┘          │
│ ═════════════════ MESA ══════════════════════ │
│  ramen  lata   [ CONSOLA ]   auriculares  gato│
│  ticket stickers  gashapon   vinilo   llavero │
└──────────────────────────────────────────────┘
```

- **Cámara inicial:** a la altura de los ojos de alguien sentado, mirando la mesa con el ventanal detrás. Campo de visión unos 40°.
- **Parallax con el ratón:** la cámara se mueve un poco (máx. ±3° de giro y ±0.15 de posición) siguiendo el cursor, con suavizado. En el celular, usa el giroscopio si el usuario da permiso; si no, nada.
- **Profundidad:** mesa en primer plano, habitación en el medio, ciudad al fondo. Esa separación en tres capas es lo que da sensación de 3D.

---

## 5. Cómo hacer que la habitación no se vea vacía

La clave es **capas de detalle + movimiento + luz**. Lista completa:

### 5.1 La mesa (primer plano, objetos interactivos)
Cada objeto tiene una animación al pasar el ratón por encima (sube un poco y aparece un contorno brillante), y algunos son enlaces.

| Objeto | Detalle | Al hacer clic |
|---|---|---|
| **Consola portátil** | Cerrada al inicio, con un LED verde parpadeando | Abre la consola (sección 6) |
| **Vinilo del disco** | Apoyado de pie, con la portada | Abre el vinilo en la tienda |
| **Lata de bebida japonesa** | Con el diseño del disco y gotas de condensación | Pequeña animación + sonido de lata |
| **Ramen instantáneo** | Tapa con "JOKKI" y vapor saliendo (partículas) | Se mueve el vapor |
| **Cápsula de gashapon** | Abierta, con una figurita del gato mascota | El gato hace un pequeño salto |
| **Auriculares** | Con cable que llega a la consola | Ninguno (decoración) |
| **Ticket de avión** | "Destino: TOKIO (NRT) — Pasajero: JOKKI" | Muestra un diálogo estilo RPG con un mensaje del disco |
| **Stickers pegados en la mesa** | Los mismos que vende en la tienda | Abre los stickers en la tienda |
| **Llavero / peluche** | El peluche que vende | Abre el peluche en la tienda |
| **Taza con lápices**, **post-its** con frases de las canciones, **cargador** con cable | Decoración | — |

### 5.2 La habitación (plano medio)
- **Estante** con figuras, mangas (lomos de colores sin títulos reales), una planta pequeña y una cámara de fotos vieja.
- **Pared** con pósters del disco y de su gira ("LIVE TOUR 2025"), una bandera o tela con kanji, luces LED tipo guirnalda.
- **Lámpara de escritorio** encendida: luz cálida que cae sobre la mesa. Es la luz principal del interior.
- **Tira LED** detrás del escritorio o bajo el estante, de color que cambia con la canción.
- **Cama o sofá** a un lado, con un cojín del gato.
- **Ropa colgada** de su merch (sudadera, camiseta) en un perchero → enlace a la tienda.
- **Su setup de streamer** a un lado: micrófono con brazo, monitor apagado con reflejo de la ciudad. Al pasar el ratón: "Ver en Twitch".
- **Polvo flotando** en el haz de luz de la lámpara (`<Sparkles>` muy sutil).

### 5.3 El ventanal y la ciudad (fondo)
- **Ventanal grande** con marco, una cortina recogida a un lado y **gotas de lluvia** resbalando por el vidrio (shader en un plano delante de la ciudad).
- **Ciudad en capas** (parallax), no un 3D completo:
  1. Capa lejana: cielo nocturno degradado + una torre de transmisión iluminada en el horizonte.
  2. Capa media: siluetas de rascacielos con ventanas encendidas que se **encienden y apagan al azar**.
  3. Capa cercana: edificios con **letreros de neón** en japonés que parpadean, uno que otro roto (parpadeo irregular).
- **Tren** que cruza a lo lejos cada 20–30 segundos (una línea de ventanas iluminadas moviéndose).
- **Avión** con luz roja parpadeante cruzando el cielo de vez en cuando (referencia a "ir a Japón").
- **Faroles rojos** colgados en una calle visible abajo.
- Reflejos del neón en el vidrio y en la superficie de la mesa (`MeshReflectorMaterial` muy suave o un plano con textura de reflejo).

### 5.4 Vida y movimiento (lo que más evita que se vea "muerto")
- **El gato mascota** está dormido en el marco de la ventana. Cuando suena música, se despierta, mueve la cola y **mueve la cabeza al ritmo**.
- **Neones y tira LED pulsan al ritmo** de la canción (ver sección 8.4 sobre cómo simular el ritmo).
- **Vapor del ramen**, **lluvia**, **ventanas que se encienden**, **tren y avión**: siempre en movimiento, aunque no haya música.
- **Sonido ambiente** (opcional, con botón de silencio): lluvia suave, ciudad lejana, un tren. Solo empieza tras el primer clic del usuario.

---

## 6. La consola portátil

### 6.1 Diseño (original, inspirado en las consolas de dos pantallas)
- Nombre ficticio en la carcasa: **"JOKKI POCKET"** o logo de Jokki. Nunca el nombre ni el logo de una consola real.
- Carcasa plateada metalizada, bordes redondeados, bisagra central.
- Detalles propios para diferenciarla: **dos pequeñas orejas de gato** en la parte superior de la tapa, botones con los **colores del disco** (naranja y azul), un **sticker** del gato pegado en una esquina, y un pequeño rayón de uso.
- Mitad superior: pantalla + dos rejillas de altavoz.
- Mitad inferior: pantalla + cruceta (izquierda) + 4 botones (derecha) + START / SELECT + LED de encendido.

### 6.2 Animación de apertura
1. Clic en la consola cerrada → la cámara se acerca con GSAP (≈1.2 s, `power3.inOut`) hasta encuadrarla de frente.
2. La tapa gira sobre la bisagra hasta ≈110° (≈0.8 s, con un pequeño rebote al final).
3. Las pantallas se encienden: destello blanco → logo "JOKKI" con sonido corto de arranque (≈1.5 s).
4. Aparece el menú principal.
5. Botón para **cerrar** (o tecla Escape / botón B en el menú principal): la tapa se cierra y la cámara vuelve a la mesa.

### 6.3 Pantalla superior
- Por defecto: la **portada del disco** con un leve movimiento de "respiración" y scanlines suaves.
- Al reproducir: muestra el **reproductor de YouTube** de la canción (ver sección 8) o, si no hay video, la portada con un visualizador.
- Barra inferior: título de la canción, tiempo y un pequeño icono del gato bailando.

### 6.4 Pantalla inferior — interfaz estilo RPG, vibra japonesa nocturna
Es la parte más importante de la interfaz.

**Fondo:** escena nocturna japonesa en pixel art suave: cielo azul oscuro con estrellas, **faroles rojos** colgando arriba, siluetas de tejados y una **luna**. Pétalos o luciérnagas cayendo lentamente.

**Pantalla de inicio "JOKKI OS"** (ver sección 6.6): una cuadrícula de "apps" con iconos pixel art, que se recorre con la cruceta o tocando:
```
┌──────┬──────┬──────┐
│  ♪   │  ≡   │  ✈   │
│DISCO │LISTA │DIARIO│
├──────┼──────┼──────┤
│  🛒  │  ★   │  ⚙   │
│TIENDA│JOKKI │AJUSTE│
├──────┼──────┼──────┤
│  ?   │  📷  │  ✉   │
│ ???  │FOTOS │REDES │
└──────┴──────┴──────┘
```
Debajo de la cuadrícula, una caja de diálogo estilo RPG describe la app seleccionada ("Escucha el disco completo de principio a fin").

**Lista de canciones:** cada canción es una fila tipo "inventario" con un número, el título y un pequeño icono. La fila seleccionada tiene el **cursor de flecha ▶ parpadeando** y el fondo en **naranja acento**. Arriba, una pestaña con el título del disco en japonés.

**Al elegir una canción:** caja de diálogo abajo, con el texto apareciendo letra por letra:
> "¡Reproduciendo **Tu prioridad**! ¿Elegir plataforma?  ▶ YOUTUBE   SPOTIFY"

**Pantalla "Sobre Jokki":** ficha estilo "perfil de personaje": avatar pixelado, nombre, "Clase: Músico / Streamer", y estadísticas en barras de broma (por ejemplo, "Ganas de ir a Japón: ████████ 100").

**Efectos de la interfaz:** sonido corto ("bip") al mover el cursor y al confirmar, transición de pantalla con barrido o fundido en negro, texto con efecto de máquina de escribir.

### 6.5 Controles

| Acción | Botones de la consola (clic) | Teclado | Táctil |
|---|---|---|---|
| Mover cursor | Cruceta arriba/abajo | Flechas | Tocar la fila |
| Confirmar / reproducir | A | Enter / Z | Tocar dos veces o botón A |
| Volver | B | Escape / X | Botón B |
| Reproducir disco completo | START | Espacio | Botón START |
| Cambiar plataforma YouTube/Spotify | SELECT | Tab | Botón SELECT |

Los botones 3D de la consola **se hunden** al pulsarlos (animación de 80 ms) y suenan.

### 6.6 "JOKKI OS": la consola como sistema operativo
Referencias del cliente: **malagestion.com** (la web entera es una consola portátil con su propio sistema operativo y apps) y **nomequieromorirnunca.com** (un escritorio retro de Windows con reproductor propio y secretos escondidos). Tomamos de ellas la idea de **comprometerse por completo con la metáfora** y de **premiar a quien explora**. Lo que nos diferencia: ellas son 2D y planas; la nuestra vive dentro de una habitación 3D.

**Arranque (boot)**, tras abrir la tapa, unos 3 s y se puede saltar con cualquier botón:
1. Logo "JOKKI POCKET" con melodía corta de encendido (original, 8-bit).
2. Pantalla de **aviso con humor**, en el tono de Jokki:
   > "⚠ AVISO: este disco puede provocar ganas incontrolables de comprar un billete a Japón. Jokki no se hace responsable. Toca la pantalla para continuar."
3. Pantalla de inicio de JOKKI OS (la cuadrícula de apps de la sección 6.4).

**Apps:**
| App | Qué hace |
|---|---|
| **DISCO** | Reproduce el álbum completo en orden |
| **LISTA** | Lista de canciones estilo inventario (sección 6.4) |
| **DIARIO** | "Diario de viaje": una nota corta por canción, escrita como si Jokki la hubiera escrito en el viaje. Textos en `CONTENT.md` (pendientes del cliente; usar texto de relleno marcado como PENDIENTE) |
| **TIENDA** | Mini escaparate con 3 o 4 productos del disco (vinilo, camiseta, stickers) y botón "Ver en la tienda" → jokkishop.com |
| **JOKKI** | Ficha de personaje con estadísticas de broma (sección 6.4) |
| **FOTOS** | Galería en carrusel con fotos de conciertos o del viaje (pendientes del cliente) |
| **REDES** | Botones a Instagram, TikTok, X, YouTube, Spotify y Twitch |
| **AJUSTES** | Ver abajo |
| **???** | App bloqueada con candado. Se desbloquea con el secreto (ver abajo) |

**Reproductor propio** (aunque el audio venga de YouTube o Spotify, los controles los ponemos nosotros):
- Barra de progreso pixelada que avanza, tiempo actual / total, botones anterior / play-pausa / siguiente.
- Con YouTube, todo esto se controla con la IFrame API. Con Spotify, usar lo que permita su iFrame API y, si algo no se puede, dejar solo sus controles.
- **"Ahora suena" persistente:** aunque la consola esté cerrada, la canción sigue sonando y aparece un pequeño indicador en la habitación (en el monitor del setup o en una etiqueta flotante sobre la consola) con el título y un ecualizador animado. Clic en él → reabre la consola en el reproductor.

**Ajustes** (como en las referencias, también sirven de accesibilidad):
- **Color de la consola:** Plata (por defecto), Azul noche, Naranja, Rosa neón, Blanco. Cambia el material 3D de la carcasa en tiempo real y se guarda en `localStorage` (con try/catch).
- **Sonidos de la interfaz:** sí / no.
- **Texto sin píxeles:** cambia la fuente pixel por una legible.
- **Tamaño del texto:** normal / grande.
- **Alto contraste.**
- **Reducir movimiento** (además de respetar `prefers-reduced-motion`).
- **Calidad gráfica:** alta / media / baja (sección 9.3).

**Secretos (easter eggs):**
- Introducir con la cruceta y los botones una combinación (por ejemplo: ↑ ↑ ↓ ↓ ← → ← → B A) desbloquea la app **???**: un contenido exclusivo que defina el cliente (una demo, un adelanto, un video detrás de cámaras o un descuento para la tienda). Mientras no esté definido, muestra "Próximamente…" con el gato guiñando un ojo.
- Hacer clic 5 veces en el gato de la ventana → el gato salta a la mesa y se sienta junto a la consola.
- El ticket de avión de la mesa tiene escrito un pequeño código que es una pista del secreto.

**Tono de los textos:** cercano, con humor, como habla Jokki en sus streams. Nada corporativo. Todos los textos se guardan en un solo archivo (`src/data/copy.ts`) para poder cambiarlos fácil.

---

## 7. Implementación de las pantallas

Opción recomendada: **`<Html transform occlude>` de drei** colocado exactamente sobre cada pantalla del modelo 3D. Así la interfaz es HTML/CSS normal (fácil de hacer, accesible) y los reproductores de YouTube y Spotify (que son iframes) funcionan dentro de la consola.

- Ajusta el tamaño en píxeles del HTML para que coincida con la proporción de la pantalla (las pantallas son casi 4:3).
- Aplica encima un overlay CSS con **scanlines** y un poco de **viñeta** para que parezca una pantalla vieja.
- Cuando la consola está cerrada o lejos, **no montes** el HTML (ahorra recursos).
- Alternativa si hay problemas de rendimiento en móvil: en la vista de consola abierta, cambia a una **capa HTML 2D a pantalla completa** con el marco de la consola alrededor (sección 9).

---

## 8. Reproducción de música (YouTube y Spotify)

### 8.1 Datos — `src/data/songs.ts`
```ts
export const album = {
  title: "Solo necesitaba ir a Japón",
  artist: "Jokki",
  artistJp: "ジョツキ",
  cover: "/textures/cover.jpg",
  spotifyAlbumUri: "spotify:album:PENDIENTE",
  youtubePlaylistId: "PENDIENTE",
};

export const songs = [
  { n: 1, title: "Solo necesitaba ir a Japón", youtubeId: "PENDIENTE", spotifyUri: "spotify:track:PENDIENTE", bpm: 0, mood: "atardecer" },
  { n: 2, title: "Estoy de bajón",             youtubeId: "PENDIENTE", spotifyUri: "spotify:track:PENDIENTE", bpm: 0, mood: "lluvia" },
  { n: 3, title: "Tu prioridad",               youtubeId: "PENDIENTE", spotifyUri: "spotify:track:PENDIENTE", bpm: 0, mood: "neon" },
  { n: 4, title: "Nada me suele gustar",       youtubeId: "PENDIENTE", spotifyUri: "spotify:track:PENDIENTE", bpm: 0, mood: "noche-clara" },
  { n: 5, title: "No sé",                      youtubeId: "PENDIENTE", spotifyUri: "spotify:track:PENDIENTE", bpm: 0, mood: "niebla" },
  { n: 6, title: "¿Y si no voy?",              youtubeId: "PENDIENTE", spotifyUri: "spotify:track:PENDIENTE", bpm: 0, mood: "amanecer" },
  { n: 7, title: "Sigo de bajón",              youtubeId: "PENDIENTE", spotifyUri: "spotify:track:PENDIENTE", bpm: 0, mood: "lluvia-fuerte" },
];
```
Los IDs y los BPM se rellenan después. La app debe funcionar aunque falten (mostrar "Próximamente").

### 8.2 YouTube
- Usa la **YouTube IFrame Player API** para cargar, reproducir, pausar y cambiar de canción, y para saber cuándo termina una (pasar a la siguiente).
- El reproductor **debe quedar visible** en la pantalla superior, sin taparlo con otras capas y respetando el tamaño mínimo que exigen las políticas de YouTube. Revisa las políticas vigentes de la API antes de implementar.
- Usa `youtube-nocookie.com` cuando sea posible.

### 8.3 Spotify
- Usa el **Spotify Embed / iFrame API** para mostrar el reproductor de la canción o del álbum.
- Ten en cuenta que, sin sesión iniciada, Spotify puede reproducir solo una vista previa. Muestra un aviso discreto: "Inicia sesión en Spotify para escucharla completa".
- Spotify es la segunda opción; YouTube es la principal.

### 8.4 Reaccionar al ritmo (importante)
Los iframes de YouTube y Spotify **no dejan leer el audio**, así que no se puede analizar la música en tiempo real. Simúlalo así:
- Cada canción tiene su **BPM** en `songs.ts`. Un reloj interno genera "pulsos" con ese tempo mientras la canción está en reproducción (sincronizado con el tiempo que reporta la API de YouTube).
- Esos pulsos mueven: el brillo de los neones, la tira LED, la cabeza del gato y el visualizador.
- Si en el futuro hay archivos de audio propios (MP3), se puede cambiar a la **Web Audio API** con un `AnalyserNode` para reaccionar a la música real. Deja el sistema preparado para esto (una interfaz `BeatSource` con dos implementaciones).

### 8.5 Ambiente según la canción
Cada `mood` cambia, con transición de ~2 s:
- Color de la tira LED y del neón dominante.
- Intensidad de la lluvia en el ventanal.
- Color del cielo (siempre de noche, pero con matices: "atardecer" deja un resto de naranja en el horizonte, "amanecer" un toque de azul claro).
- Niebla de la ciudad.

---

## 9. Responsive y rendimiento

### 9.1 Escritorio
- Escena completa, parallax con el ratón, sombras suaves, postprocesado completo (Bloom + viñeta + ruido sutil).

### 9.2 Celular (vertical)
- **Cámara reencuadrada**: más cerca y desde un poco más arriba, para que la mesa y la consola llenen la pantalla y el ventanal quede arriba.
- Al abrir la consola, se pone **de frente y ocupa casi todo el ancho**. Las dos pantallas quedan una sobre otra, como en una consola real, así que el formato vertical encaja perfecto.
- Botones táctiles grandes (mínimo 44 px).
- Sin sombras dinámicas: usa sombras horneadas en las texturas.
- Bloom más ligero, sin aberración cromática.
- Menos partículas, ciudad con menos capas.

### 9.3 Calidad automática
- `<PerformanceMonitor>` + `<AdaptiveDpr>` de drei: si baja de ~45 FPS, reduce el DPR y desactiva efectos.
- Tres niveles: `alta`, `media`, `baja`, guardados en Zustand. Botón oculto en "Opciones" para forzarlo.

### 9.4 Carga
- Pantalla de carga estilo RPG: "Viajando a Tokio…" con una barra de progreso pixelada y el gato corriendo.
- Peso objetivo de la escena: **menos de 8 MB** en total; la primera vista interactiva en menos de 4 s con buena conexión.
- Carga diferida de los objetos de la mesa no esenciales y de los iframes (solo cuando se abre la consola).

### 9.5 Accesibilidad
- Todo el menú de la consola se usa con teclado.
- Respetar `prefers-reduced-motion`: sin parallax, sin parpadeos y sin la animación larga de cámara.
- Botón visible de "Ver versión simple": una página 2D con la portada, la lista de canciones y los enlaces, para dispositivos sin WebGL.

---

## 10. Enlaces y elementos fijos

- Arriba a la izquierda: icono de carrito → **SHOP** (`https://www.jokkishop.com`).
- Arriba a la derecha: iconos de redes. Instagram (`joaquinpaofficial`), TikTok (`jokki333`), X (`jokkij0kki`), YouTube (`jokkijokki`), Spotify y Twitch. Confirmar los enlaces exactos con el cliente; guardarlos en `src/data/links.ts`.
- Abajo a la derecha: botón de **silencio** del sonido ambiente y botón de **opciones** (calidad gráfica).
- Estos elementos son HTML fijo encima del canvas, con el mismo estilo pixel de la interfaz.

---

## 11. Orden de trabajo (fases)

1. **Base:** proyecto Vite + R3F, cámara, luces, postprocesado, sistema de calidad.
2. **Habitación de bloques:** paredes, mesa, ventanal y ciudad en capas, todo con geometría simple y la paleta final.
3. **Consola:** modelo procedural, apertura con GSAP, botones que se hunden.
4. **JOKKI OS** en la pantalla inferior: arranque, cuadrícula de apps, menús, cursor, diálogos, sonidos y ajustes.
5. **Reproducción:** YouTube primero con el reproductor propio, después Spotify, luego el "Ahora suena" persistente y el sistema de pulsos por BPM.
6. **Vida:** gato, lluvia, tren, avión, neón que parpadea, vapor, ambiente por canción.
7. **Objetos de la mesa** con hover y enlaces a la tienda.
8. **Responsive y rendimiento:** vista de celular, niveles de calidad, versión simple.
9. **Pulido:** pantalla de carga, sonidos, accesibilidad, metadatos para compartir (título, descripción, imagen Open Graph).
10. **Secretos:** combinación de botones, app ???, gato que salta a la mesa, pista en el ticket.

Al terminar cada fase: ejecuta el proyecto, revisa que no haya errores en consola y anota en `DECISIONES.md` lo que se decidió.

---

## 12. Criterios de "terminado"

- [ ] Carga en menos de 4 s en escritorio con buena conexión y funciona a 60 FPS en un portátil normal.
- [ ] En un celular de gama media funciona a más de 30 FPS en calidad baja.
- [ ] La consola se abre y se cierra sin saltos; todos los botones responden.
- [ ] Las 7 canciones aparecen; las que tienen ID se reproducen en YouTube y en Spotify.
- [ ] Al terminar una canción pasa a la siguiente.
- [ ] El ambiente cambia con cada canción.
- [ ] Todo el menú se puede usar solo con teclado.
- [ ] Los enlaces a la tienda y a las redes funcionan.
- [ ] No aparece ningún logo, nombre, fuente ni personaje de marcas de terceros.
- [ ] Existe la versión simple para dispositivos sin WebGL.
- [ ] El arranque de JOKKI OS se puede saltar y todas las apps abren.
- [ ] El color de la consola cambia desde Ajustes y se recuerda al volver.
- [ ] La música sigue sonando con la consola cerrada y el "Ahora suena" la reabre.
- [ ] La combinación secreta desbloquea la app ???.
