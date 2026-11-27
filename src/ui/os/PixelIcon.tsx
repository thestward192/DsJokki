import type { ReactElement } from 'react'

/**
 * Iconos pixel art originales de JOKKI OS (12×12). Cada carácter es un
 * píxel: '.' vacío, y cada letra un color de la paleta de abajo.
 * Se dibujan como SVG de rectángulos: nítidos a cualquier tamaño.
 */
const COLORS: Record<string, string> = {
  w: '#F4F7FF', // blanco
  o: '#E8642C', // naranja
  b: '#3D6FD8', // azul Tokio
  c: '#9CC9FF', // celeste
  p: '#FF4FA3', // rosa
  y: '#FFC86B', // amarillo
  k: '#0B1026', // contorno
  r: '#E23A3A', // rojo
  g: '#8E949C', // gris
}

export const ICONS: Record<string, string[]> = {
  // Vinilo
  disco: [
    '...kkkkkk...',
    '..kbbbbbbk..',
    '.kbbccbbbbk.',
    'kbbcbbbbbbbk',
    'kbcbbooobbbk',
    'kbbbbowobbbk',
    'kbbbbooobbbk',
    'kbbbbbbbbcbk',
    'kbbbbbbbcbbk',
    '.kbbbbccbbk.',
    '..kbbbbbbk..',
    '...kkkkkk...',
  ],
  // Lista
  lista: [
    '............',
    '.oo.wwwwwww.',
    '.oo.wwwwwww.',
    '............',
    '.oo.wwwwww..',
    '.oo.wwwwww..',
    '............',
    '.oo.wwwwwww.',
    '.oo.wwwwwww.',
    '............',
    '.oo.wwww....',
    '.oo.wwww....',
  ],
  // Avión (diario de viaje)
  diario: [
    '.....kk.....',
    '....kcck....',
    '....kcck....',
    '..kkkcckkk..',
    '.kccccccccck',
    'kcccccccccck',
    '.kkkkcckkkk.',
    '....kcck....',
    '....kcck....',
    '...kkcckk...',
    '..kcccccck..',
    '...kkkkkk...',
  ],
  // Bolsa de la tienda
  tienda: [
    '....kkkk....',
    '...k....k...',
    '...k....k...',
    '.kkkkkkkkkk.',
    '.kooooooook.',
    '.kooooooook.',
    '.koowwwwook.',
    '.kooowwoook.',
    '.kooooooook.',
    '.kooooooook.',
    '.kooooooook.',
    '.kkkkkkkkkk.',
  ],
  // Estrella (perfil)
  jokki: [
    '.....kk.....',
    '....kyyk....',
    '....kyyk....',
    'kkkkyyyykkkk',
    'kyyyyyyyyyyk',
    '.kyyykkyyyk.',
    '..kyyyyyyk..',
    '..kyyyyyyk..',
    '.kyyykkyyyk.',
    '.kyyk..kyyk.',
    'kyyk....kyyk',
    'kkk......kkk',
  ],
  // Engranaje
  ajustes: [
    '....kggk....',
    '.kk.kggk.kk.',
    '.kgkggggkgk.',
    '..kggggggk..',
    'kkggkkkkggkk',
    'kgggk..kgggk',
    'kgggk..kgggk',
    'kkggkkkkggkk',
    '..kggggggk..',
    '.kgkggggkgk.',
    '.kk.kggk.kk.',
    '....kggk....',
  ],
  // Candado
  secreto: [
    '....kkkk....',
    '...kggggk...',
    '..kgk..kgk..',
    '..kgk..kgk..',
    '..kgk..kgk..',
    '.kkkkkkkkkk.',
    '.kyyyyyyyyk.',
    '.kyyykkyyyk.',
    '.kyyykkyyyk.',
    '.kyyyykyyyk.',
    '.kyyyyyyyyk.',
    '.kkkkkkkkkk.',
  ],
  // Cámara de fotos
  fotos: [
    '............',
    '...kkkk.....',
    '.kkkwwkkkkk.',
    'kwwwwwwwwwwk',
    'kwwwkkkkwrwk',
    'kwwkbbbbkwwk',
    'kwwkbccbkwwk',
    'kwwkbbbbkwwk',
    'kwwwkkkkwwwk',
    'kwwwwwwwwwwk',
    '.kkkkkkkkkk.',
    '............',
  ],
  // Pamaru (app JUEGO): la cabecita con orejas
  juego: [
    '.k........k.',
    '.kck....kck.',
    '.kcck..kcck.',
    'kccckkkkccck',
    'kcwwwwwwwwck',
    'kwwkwwwwkwwk',
    'kwwkwwwwkwwk',
    'kwwwwwwwwwwk',
    'kcwwwwwwwwck',
    '.kcccccccck.',
    '..kkkkkkkk..',
    '............',
  ],
  // Sobre (redes)
  redes: [
    '............',
    '............',
    'kkkkkkkkkkkk',
    'kpkwwwwwwkpk',
    'kwpkwwwwkpwk',
    'kwwpkwwkpwwk',
    'kwwwpkkpwwwk',
    'kwwwwppwwwwk',
    'kwwwwwwwwwwk',
    'kwwwwwwwwwwk',
    'kkkkkkkkkkkk',
    '............',
  ],
  // Avatar de Jokki (personaje original: pelo oscuro, sudadera naranja)
  avatar: [
    '...kkkkkk...',
    '..kkkkkkkk..',
    '.kkkkkkkkkk.',
    '.kkyyyyyykk.',
    '.kyykyykyyk.',
    '.kyyyyyyyyk.',
    '..kyypyyyk..',
    '...kyyyyk...',
    '..kooooook..',
    '.kooowwoook.',
    '.kooooooook.',
    '.kkkkkkkkkk.',
  ],
  // Gato corriendo (2 fotogramas, pantalla de carga)
  catRun1: [
    '............',
    'k.k.........',
    'kwkk........',
    'kwwwk.......',
    'kwkwk.kkkkk.',
    'kwwwkkwwwwwk',
    '.kkwwwwwoowk',
    '...kwwwwwwwk',
    '...kwkkkkwk.',
    '..kwk...kwk.',
    '..kk.....kk.',
    '............',
  ],
  catRun2: [
    '............',
    'k.k.........',
    'kwkk........',
    'kwwwk......k',
    'kwkwk.kkkkkw',
    'kwwwkkwwwwwk',
    '.kkwwwwwoowk',
    '...kwwwwwwwk',
    '....kwkkwk..',
    '...kwk.kwk..',
    '...kk..kk...',
    '............',
  ],
  // Gato guiñando un ojo (app ???)
  gatoWink: [
    'k..........k',
    'kk........kk',
    'kwk......kwk',
    'kwwkkkkkkwwk',
    'kwwwwwwwwwwk',
    'kwwkwwwwwwwk',
    'kwwkwwwkkkwk',
    'kwwwwppwwwwk',
    'kwwwwwwwwwwk',
    '.kwwwwwwwwk.',
    '..kkkkkkkk..',
    '............',
  ],
  // Gato (perfil / decoración)
  gato: [
    'k..........k',
    'kk........kk',
    'kwk......kwk',
    'kwwkkkkkkwwk',
    'kwwwwwwwwwwk',
    'kwwkwwwwkwwk',
    'kwwkwwwwkwwk',
    'kwwwwppwwwwk',
    'kwwwwwwwwwwk',
    '.kwwwwwwwwk.',
    '..kkkkkkkk..',
    '............',
  ],
}

export function PixelIcon({ name, size = 24, title }: { name: keyof typeof ICONS | string; size?: number; title?: string }) {
  const rows = ICONS[name]
  if (!rows) return null
  const rects: ReactElement[] = []
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const fill = COLORS[ch]
      if (fill) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} />)
    }),
  )
  return (
    <svg
      viewBox="0 0 12 12"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {rects}
    </svg>
  )
}
