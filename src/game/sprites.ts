/*
 * Sprites del juego, dibujados UNA vez en canvas pequeños y reutilizados con
 * drawImage (barato). Pamaru viene de jokki-cat.js (sprite original del
 * cliente); allí la cabeza se redibujaba píxel a píxel en cada frame, aquí
 * se preparan las 6 variantes (mirar izq/frente/der × parpadeo) al cargar.
 */

type Grid = string[]
type Palette = Record<string, string>

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

/** Dibuja una rejilla de caracteres en un canvas nuevo. */
export function gridSprite(grid: Grid, colors: Palette) {
  const c = makeCanvas(grid[0].length, grid.length)
  const g = c.getContext('2d')!
  grid.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const col = colors[row[i]]
      if (col) {
        g.fillStyle = col
        g.fillRect(i, j, 1, 1)
      }
    }
  })
  return c
}

/* ───────────── Pamaru (de jokki-cat.js) ───────────── */

export const PAMARU_HEAD: Grid = [
  '..O..............O..',
  '..OO............OO..',
  '..ORO..........ORO..',
  '..ORRO........ORRO..',
  '..ORRRO......ORRRO..',
  '.ORRWRROOOOOORRWRRO.',
  '.ORRWWRRRRRRRRWWRRO.',
  '.ORSSWWWWWWWWWWWRRO.',
  '.ORSWWWWWWWWWWWWRRO.',
  'ORRWWWWWWWWWWWWWWRRO',
  'ORRWWWWWWWWWWWWWWRRO',
  'ORRWWWWWWWWWWWWWWRRO',
  'ORRWWWWWWWWWWWWWWRRO',
  'ORRWWWWWWWWWWWWWWRRO',
  'ORRWWWWWWWWWWWWWWRRO',
  '.ORRWWWWWWWWWWWWRRO.',
  '..ORRWWWWWWWWWWRRO..',
  '...OORRRRRRRRRROO...',
  '.....OOOOOOOOOO.....',
]

const FOOT: Grid = ['.OOOOOO.', 'OHHFFFFO', 'OFFFFFFO', 'OGGGGGGO', '.OOOOOO.']

const HEAD_COLORS = { O: '#3a7cbf', R: '#8fd0f5', S: '#ffffff', W: '#cbe9fb' }
const FOOT_COLORS = { O: '#5a4e44', H: '#fffaf0', F: '#ece3d3', G: '#bfb3a0' }
const EYE = '#0b1026'
const EYE_SHINE = '#ffffff'
const EYE_CENTERS = [6, 14]
const EYE_CENTER_Y = 12

export const HEAD_W = 20
export const HEAD_H = 19

function pamaruHead(face: -1 | 0 | 1, blinking: boolean) {
  const c = gridSprite(PAMARU_HEAD, HEAD_COLORS)
  const g = c.getContext('2d')!
  for (const c0 of EYE_CENTERS) {
    const cx = c0 + face
    g.fillStyle = EYE
    if (blinking) {
      g.fillRect(cx - 2, EYE_CENTER_Y, 4, 1)
      continue
    }
    for (let j = 8; j < 16; j++) {
      for (let i = cx - 3; i < cx + 3; i++) {
        if (((i + 0.5 - cx) / 2.1) ** 2 + ((j + 0.5 - EYE_CENTER_Y) / 2.9) ** 2 <= 1) g.fillRect(i, j, 1, 1)
      }
    }
    g.fillStyle = EYE_SHINE
    g.fillRect(cx - 2, 10, 2, 2)
  }
  return c
}

/* ───────────── Resto del elenco (original) ───────────── */

/** Nube de bajón: nubecita triste con lluvia propia. 2 fotogramas. */
const CLOUD: Grid = [
  '.....OOOO.......',
  '...OOCCCCOO.OO..',
  '..OCCCCCCCCOCCO.',
  '.OCCLLCCCCCCCCCO',
  'OCCLLCCCCCCCCCCO',
  'OCCCCEECCCEECCCO',
  'OCCCCCCCCCCCCCCO',
  'OCCCCCCMMMCCCCCO',
  '.OCCCCCMCMCCCCO.',
  '..OOOOOOOOOOOO..',
]
const CLOUD_COLORS = { O: '#1b2550', C: '#7d8bb8', L: '#b9c4e6', E: '#0b1026', M: '#0b1026' }

/** Paraguas saltarín (abierto, con ojos y patitas). 2 fotogramas: quieto / encogido para saltar */
const UMBRELLA: Grid = [
  '......OO......',
  '....OOPPOO....',
  '..OOPPLPPPOO..',
  '.OPPPLPPPPPPO.',
  'OPPPLPPPPPPPPO',
  'OPPEPPPPPEPPPO',
  'OPPEPPPPPEPPPO',
  'OOOOOOOOOOOOOO',
  '......OH......',
  '......OH......',
  '.....OOHO.....',
  '....FF..FF....',
]
const UMBRELLA_COLORS = { O: '#0b1026', P: '#ff4fa3', L: '#ffb3d1', E: '#0b1026', H: '#c9cdd3', F: '#2ff3ff' }

/** Nota musical (lo que se recoge) */
const NOTE: Grid = ['....OOO', '....OYO', '....OYO', '....OYO', '.OOOOYO', 'OYYYYYO', 'OYYYYO.', '.OOOO..']
const NOTE_COLORS = { O: '#0b1026', Y: '#ffc86b' }

/** Farolillo de control: apagado / encendido */
const LANTERN: Grid = ['..OOOO..', '.OOOOOO.', 'OLLLLLLO', 'OLLLLLLO', 'OLLLLLLO', 'OLLLLLLO', '.OOOOOO.', '...OO...']

/** Pieza del billete de avión (meta) */
const TICKET: Grid = [
  'OOOOOOOOOOOOOO',
  'OWWWWWWWWOWWWO',
  'OWBBBWWWWOWWWO',
  'OWWWWWWWWOWRWO',
  'OWBBBBBWWOWWWO',
  'OWWWWWWWWOWRWO',
  'OWBBWWWWWOWWWO',
  'OOOOOOOOOOOOOO',
]
const TICKET_COLORS = { O: '#0b1026', W: '#f4efe2', B: '#3d6fd8', R: '#e8642c' }

export interface Sprites {
  /** head[face + 1][blink ? 1 : 0] */
  head: HTMLCanvasElement[][]
  foot: HTMLCanvasElement
  cloud: HTMLCanvasElement[]
  note: HTMLCanvasElement
  lanternOff: HTMLCanvasElement
  lanternOn: HTMLCanvasElement
  ticket: HTMLCanvasElement
  umbrella: HTMLCanvasElement[]
}

let cache: Sprites | null = null

export function getSprites(): Sprites {
  if (cache) return cache
  const cloudB = gridSprite(CLOUD.map((r, j) => (j === 7 ? 'OCCCCCCMMMCCCCCO' : j === 8 ? '.OCCCCCCCCCCCCO.' : r)), CLOUD_COLORS)
  cache = {
    head: ([-1, 0, 1] as const).map((f) => [pamaruHead(f, false), pamaruHead(f, true)]),
    foot: gridSprite(FOOT, FOOT_COLORS),
    cloud: [gridSprite(CLOUD, CLOUD_COLORS), cloudB],
    note: gridSprite(NOTE, NOTE_COLORS),
    lanternOff: gridSprite(LANTERN, { O: '#1b1f30', L: '#5a2a3a' }),
    lanternOn: gridSprite(LANTERN, { O: '#1b1f30', L: '#ff5a4a' }),
    ticket: gridSprite(TICKET, TICKET_COLORS),
    umbrella: [gridSprite(UMBRELLA, UMBRELLA_COLORS), gridSprite([...UMBRELLA.slice(0, 8), '......OH......', '....FFOHFF....', '..............', '..............'], UMBRELLA_COLORS)],
  }
  return cache
}
