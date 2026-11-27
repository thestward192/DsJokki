/**
 * Nivel 1 — Tejados bajo la lluvia.
 *
 * Rejilla de 16 px, 12 filas (192 px, el alto de la pantalla del juego).
 * Fila 0 arriba, fila 11 abajo. Se construye con ayudas para que sea fácil
 * de leer y de retocar: suelos (tejados), cornisas (se atraviesan desde
 * abajo), pinchos (antenas rotas), cajas que se rompen con el pisotón…
 *
 * Coordenadas en CASILLAS (x = columna, y = fila).
 */

export const TILE = 16
export const ROWS = 12

/** Tipos de casilla (objeto, no enum: compatible con la compilación por archivo de Vite) */
export const T = { Empty: 0, Solid: 1, OneWay: 2, Spike: 3, Box: 4, BoxNote: 5 } as const
export type TileType = (typeof T)[keyof typeof T]

export interface LevelData {
  name: string
  cols: number
  tiles: Uint8Array // cols × ROWS, por filas
  start: { x: number; y: number }
  notes: { x: number; y: number }[]
  enemies: { x: number; y: number; range: number }[]
  checkpoints: { x: number; y: number }[]
  goal: { x: number; y: number }
}

function build(cols: number, name: string, draw: (api: ReturnType<typeof makeApi>) => void): LevelData {
  const api = makeApi(cols)
  draw(api)
  return { name, cols, ...api.data }
}

function makeApi(cols: number) {
  const tiles = new Uint8Array(cols * ROWS)
  const data = {
    tiles,
    start: { x: 2, y: 10 },
    notes: [] as LevelData['notes'],
    enemies: [] as LevelData['enemies'],
    checkpoints: [] as LevelData['checkpoints'],
    goal: { x: cols - 4, y: 9 },
  }
  const set = (x: number, y: number, t: TileType) => {
    if (x >= 0 && x < cols && y >= 0 && y < ROWS) tiles[y * cols + x] = t
  }
  return {
    data,
    /** Tejado macizo desde la fila `top` hasta abajo, columnas x0..x1 */
    ground(x0: number, x1: number, top: number) {
      for (let x = x0; x <= x1; x++) for (let y = top; y < ROWS; y++) set(x, y, T.Solid)
    },
    /** Bloque macizo (edificio, chimenea) */
    block(x0: number, x1: number, y0: number, y1: number) {
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, T.Solid)
    },
    /** Cornisa / aparato de aire: se sube desde abajo */
    ledge(x0: number, x1: number, y: number) {
      for (let x = x0; x <= x1; x++) set(x, y, T.OneWay)
    },
    spikes(x0: number, x1: number, y: number) {
      for (let x = x0; x <= x1; x++) set(x, y, T.Spike)
    },
    box(x: number, y: number, withNote = false) {
      set(x, y, withNote ? T.BoxNote : T.Box)
    },
    note(x: number, y: number) {
      data.notes.push({ x, y })
    },
    enemy(x: number, y: number, range = 3) {
      data.enemies.push({ x, y, range })
    },
    checkpoint(x: number, y: number) {
      data.checkpoints.push({ x, y })
    },
    start(x: number, y: number) {
      data.start = { x, y }
    },
    goal(x: number, y: number) {
      data.goal = { x, y }
    },
  }
}

/*
 * Recorrido (7 notas, una dentro de una caja):
 *  0–14   arranque tranquilo                         nota 1 a la vista
 *  17–30  tejado más alto + primera nube              nota 2 sobre un salto
 *  31–36  pozo con cornisa
 *  37–50  farolillo 1, antenas rotas, nube
 *  51–56  pozo ancho: hay que inflarse                nota 3 alta, sobre el pozo
 *  57–75  edificio alto y caja                        nota 4 en la azotea, nota 5 en la caja
 *  76–79  pozo
 *  80–95  tejado alto + farolillo 2
 *  96–110 cornisas sobre el vacío y nube volando      nota 6 arriba
 *  111–130 antenas y dos nubes                        nota 7 sobre las antenas
 *  131–134 pozo final · 135–151 meta: pieza del billete
 */
export const LEVEL1: LevelData = build(152, 'Tejados bajo la lluvia', (L) => {
  L.start(2, 10)

  L.ground(0, 14, 10)
  L.note(7, 8)

  L.ground(17, 30, 9)
  L.block(21, 22, 8, 8) // chimenea
  L.enemy(26, 7, 3)
  L.note(28, 5)

  L.ledge(32, 34, 7)

  L.ground(37, 50, 10)
  L.checkpoint(39, 9)
  L.spikes(44, 45, 9)
  L.enemy(48, 8, 2)

  L.ledge(53, 53, 7)
  L.note(54, 3)

  L.ground(57, 75, 10)
  L.ledge(59, 60, 8)
  L.block(62, 64, 6, 9)
  L.note(63, 4)
  L.box(68, 9, true)
  L.box(69, 9)
  L.enemy(71, 8, 3)
  L.spikes(74, 74, 9)

  L.ground(80, 95, 8)
  L.checkpoint(82, 7)
  L.enemy(89, 6, 4)
  L.block(93, 95, 6, 7)

  L.ledge(98, 99, 7)
  L.ledge(102, 103, 5)
  L.note(102, 3)
  L.enemy(104, 3, 4)
  L.ledge(106, 107, 7)

  L.ground(111, 130, 10)
  L.spikes(115, 115, 9)
  L.enemy(118, 8, 3)
  L.spikes(121, 123, 9)
  L.note(122, 6)
  L.enemy(127, 8, 2)

  L.ground(135, 151, 9)
  L.ledge(138, 139, 6)
  L.goal(147, 7)
})
