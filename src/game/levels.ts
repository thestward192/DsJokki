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
export const T = {
  Empty: 0,
  Solid: 1,
  OneWay: 2,
  Spike: 3,
  Box: 4,
  BoxNote: 5,
  /** Plataformas al ritmo: A y B se turnan cada 2 pulsos (se suben desde abajo) */
  BeatA: 6,
  BeatB: 7,
  /** Letrero de neón roto: se apaga cada pocos segundos (avisa parpadeando) */
  Flicker: 8,
  /** Cable pelado: echa chispas a ratos y entonces hace daño */
  Spark: 9,
} as const
export type TileType = (typeof T)[keyof typeof T]

export type Theme = 'rooftops' | 'neon' | 'train' | 'storm'
export type CarStyle = 'passenger' | 'container' | 'flat' | 'loco'
export type EnemyKind = 'cloud' | 'umbrella'

export interface LevelData {
  name: string
  theme: Theme
  cols: number
  tiles: Uint8Array // cols × ROWS, por filas
  start: { x: number; y: number }
  notes: { x: number; y: number }[]
  enemies: { x: number; y: number; range: number; kind: EnemyKind }[]
  checkpoints: { x: number; y: number }[]
  goal: { x: number; y: number }
  /** Nivel del tren: vagones (para pintarlos) y columnas donde se acerca un túnel */
  cars: { x0: number; x1: number; top: number; style: CarStyle }[]
  tunnels: number[]
  /** Nivel del jefe final: no hay meta, se gana venciendo a El Gran Bajón */
  boss?: boolean
}

export function build(cols: number, name: string, theme: Theme, draw: (api: ReturnType<typeof makeApi>) => void): LevelData {
  const api = makeApi(cols)
  draw(api)
  return { name, theme, cols, ...api.data }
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
    cars: [] as LevelData['cars'],
    tunnels: [] as number[],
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
    /** Nube de bajón: vuela de lado a lado */
    enemy(x: number, y: number, range = 3) {
      data.enemies.push({ x, y, range, kind: 'cloud' })
    },
    /** Paraguas saltarín: anda por el suelo y salta hacia Pamaru */
    umbrella(x: number, y: number) {
      data.enemies.push({ x, y, range: 0, kind: 'umbrella' })
    },
    beat(x0: number, x1: number, y: number, group: 'A' | 'B') {
      for (let x = x0; x <= x1; x++) set(x, y, group === 'A' ? T.BeatA : T.BeatB)
    },
    /** Vagón: macizo desde su techo hasta abajo (la última fila son las ruedas) */
    car(x0: number, x1: number, top: number, style: CarStyle) {
      for (let x = x0; x <= x1; x++) for (let y = top; y < ROWS; y++) set(x, y, T.Solid)
      data.cars.push({ x0, x1, top, style })
    },
    /** Al llegar cerca de esta columna, se acerca la boca de un túnel (hay que agacharse) */
    tunnel(col: number) {
      data.tunnels.push(col)
    },
    sign(x0: number, x1: number, y: number) {
      for (let x = x0; x <= x1; x++) set(x, y, T.Flicker)
    },
    spark(x0: number, x1: number, y: number) {
      for (let x = x0; x <= x1; x++) set(x, y, T.Spark)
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
export const LEVEL1: LevelData = build(152, 'Tejados bajo la lluvia', 'rooftops', (L) => {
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

/*
 * Nivel 2 — Calle de neones (7 notas, una en caja).
 * Novedades: plataformas AL RITMO (A y B se turnan con el pulso de la canción
 * que suene; sin música, a 90 BPM), letreros de neón que se apagan, cables
 * que echan chispas y paraguas saltarines.
 *
 *  0–12    arranque                                  nota 1
 *  13–18   pozo: primer par de plataformas al ritmo
 *  19–32   cable con chispas, paraguas, letrero       nota 2 sobre el letrero
 *  33–40   pozo con letreros que se apagan
 *  41–56   farolillo 1, nube, cable, caja             nota 3 en la caja
 *  57–70   pozo largo: escalera al ritmo + nube       nota 4 muy arriba
 *  71–88   dos paraguas, cable y poste alto            nota 5 en el poste
 *  89–92   pozo · 93–105 tejado alto, farolillo 2      nota 6 en el letrero alto
 *  106–124 el gran pozo: ritmo + letreros + nube       nota 7 en el centro
 *  125–140 cables y paraguas · 141–143 pozo · 144–159 meta
 */
export const LEVEL2: LevelData = build(160, 'Calle de neones', 'neon', (L) => {
  L.start(2, 10)

  L.ground(0, 12, 10)
  L.ledge(7, 9, 8)
  L.note(8, 6)

  L.beat(14, 15, 8, 'A')
  L.beat(17, 18, 7, 'B')

  L.ground(19, 32, 10)
  L.spark(23, 25, 9)
  L.umbrella(28, 9)
  L.sign(29, 31, 7)
  L.note(30, 5)

  L.sign(34, 35, 8)
  L.sign(38, 39, 7)

  L.ground(41, 56, 9)
  L.checkpoint(43, 8)
  L.spark(47, 48, 8)
  L.enemy(50, 6, 3)
  L.box(53, 8, true)

  L.beat(58, 59, 8, 'A')
  L.beat(61, 62, 7, 'B')
  L.beat(64, 65, 6, 'A')
  L.note(64, 2)
  L.beat(67, 68, 7, 'B')
  L.enemy(66, 3, 3)

  L.ground(71, 88, 10)
  L.umbrella(76, 9)
  L.spark(80, 81, 9)
  L.umbrella(83, 9)
  L.block(86, 87, 7, 9)
  L.note(86, 5)

  L.ground(93, 105, 8)
  L.checkpoint(95, 7)
  L.ledge(97, 98, 6)
  L.sign(99, 101, 4)
  L.note(100, 2)
  L.umbrella(103, 7)

  L.sign(107, 108, 7)
  L.beat(111, 112, 8, 'A')
  L.beat(114, 115, 6, 'B')
  L.note(115, 3)
  L.enemy(116, 3, 4)
  L.sign(118, 119, 7)
  L.beat(121, 122, 8, 'A')

  L.ground(125, 140, 10)
  L.spark(129, 129, 9)
  L.umbrella(131, 9)
  L.spark(133, 134, 9)
  L.umbrella(137, 9)

  L.ground(144, 159, 9)
  L.goal(155, 7)
})

/*
 * Nivel 3 — El último tren (7 notas, una en caja).
 * Pamaru va sobre los techos de un tren nocturno: entre vagones hay huecos,
 * el viento empuja hacia atrás a Pamaru cuando flota y se acercan bocas de
 * túnel: en los contenedores (más altos) hay que AGACHARSE (▼ en el suelo).
 * En los vagones de pasajeros (más bajos) cabe de pie.
 */
export const LEVEL3: LevelData = build(170, 'El último tren', 'train', (L) => {
  L.start(2, 8)

  L.car(0, 14, 8, 'passenger')

  L.car(16, 27, 7, 'container')
  L.note(22, 4)
  L.umbrella(25, 6)
  L.tunnel(20)

  L.car(29, 42, 8, 'passenger')
  L.enemy(40, 4, 3)
  L.tunnel(38)

  L.car(44, 58, 7, 'container')
  L.box(50, 6, true)
  L.tunnel(54)

  L.car(61, 74, 8, 'passenger')
  L.checkpoint(63, 7)
  L.note(66, 4)
  L.umbrella(70, 7)
  L.tunnel(72)

  L.car(76, 90, 9, 'flat')
  L.block(80, 81, 7, 8)
  L.block(86, 86, 8, 8)
  L.note(81, 5)

  L.car(92, 104, 7, 'container')
  L.enemy(98, 3, 3)
  L.tunnel(96)

  L.car(107, 120, 8, 'passenger')
  L.checkpoint(109, 7)
  L.note(113, 2)
  L.umbrella(117, 7)
  L.tunnel(115)

  L.car(122, 136, 7, 'container')
  L.box(129, 6)
  L.note(133, 4)
  L.tunnel(128)
  L.tunnel(134)

  L.car(139, 152, 8, 'passenger')
  L.enemy(146, 4, 3)
  L.note(150, 6)
  L.tunnel(147)

  L.car(155, 169, 7, 'loco')
  L.tunnel(160)
  L.goal(165, 5)
})

/*
 * Jefe final — El Gran Bajón. Un tejado de una pantalla y media con dos
 * cornisas para ganar altura. Sin notas: se gana venciéndolo.
 */
export const BOSS: LevelData = {
  ...build(20, 'El Gran Bajón', 'storm', (L) => {
    L.start(3, 10)
    L.ground(0, 19, 10)
    L.ledge(3, 5, 7)
    L.ledge(14, 16, 7)
    L.goal(-10, -10)
  }),
  boss: true,
}

export const LEVELS: LevelData[] = [LEVEL1, LEVEL2, LEVEL3, BOSS]
/** Niveles con notas (el premio pide las 21) */
export const NOTE_LEVELS = 3
