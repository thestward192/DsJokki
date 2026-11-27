import { gameSfx } from '../audio/sfx'
import { getSprites, HEAD_H, HEAD_W, type Sprites } from './sprites'
import { sampleBeat } from '../player/beat'
import { LEVELS, ROWS, T, TILE, type EnemyKind, type LevelData } from './levels'
import { loadBest, loadUnlocked, saveBest, saveUnlocked, useGameStore } from './useGameStore'
import { Boss } from './boss'
import { checkReward, rewardUnlocked, totalNotes } from './reward'

/*
 * PAMARU · Rumbo a Tokio — motor del juego (canvas 2D, sin dependencias).
 *
 * Rendimiento:
 *  - Resolución interna 256×192 (la de una portátil clásica); se amplía con
 *    CSS y `image-rendering: pixelated`, así que dibujar es muy barato.
 *  - Fondo y nivel se pintan UNA vez en canvas aparte; cada frame solo se
 *    copia el trozo visible con drawImage.
 *  - Paso fijo de 60 Hz con acumulador: la física va igual en un móvil lento
 *    y en un PC rápido (si el móvil no llega, se salta dibujado, no física).
 *  - El bucle solo corre mientras el juego está a la vista.
 */

export const VIEW_W = 256
export const VIEW_H = 192
const STEP = 1 / 60

const P = {
  accel: 900,
  airAccel: 600,
  maxSpeed: 78,
  friction: 1100,
  gravity: 560,
  jumpSpeed: 205,
  puffGravity: 160,
  puffBoost: 82,
  puffMaxFall: 28,
  puffSpeed: 58,
  maxPuffs: 4,
  stompSpeed: 380,
  bounce: 230,
  w: 14,
  h: 20,
  /** Altura agachado: cabe bajo los túneles (hueco de 13 px) */
  crouchH: 11,
  crouchSpeed: 38,
  /** Viento del tren: empuja hacia atrás a Pamaru mientras flota */
  wind: 26,
  tunnelSpeed: 165,
  invuln: 1.3,
  coyote: 0.08,
  jumpBuffer: 0.12,
}

type Button = 'up' | 'down' | 'left' | 'right' | 'A' | 'B' | 'X' | 'Y' | 'START' | 'SELECT'

interface Enemy {
  kind: EnemyKind
  x: number
  y: number
  /** Paraguas: velocidad vertical, si pisa suelo y cuánto falta para saltar */
  vy: number
  grounded: boolean
  hop: number
  x0: number
  range: number
  dir: number
  alive: boolean
  t: number
}

interface Note {
  x: number
  y: number
  got: boolean
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  color: string
}

const tileAt = (lv: LevelData, tiles: Uint8Array, cx: number, cy: number) => {
  if (cx < 0 || cx >= lv.cols) return T.Solid // paredes invisibles a los lados
  if (cy < 0 || cy >= ROWS) return T.Empty
  return tiles[cy * lv.cols + cx]
}
const isSolid = (t: number) => t === T.Solid || t === T.Box || t === T.BoxNote
/** Casillas que cambian con el tiempo: se dibujan en cada frame, no en el nivel pre-pintado */
const isDynamic = (t: number) => t === T.BeatA || t === T.BeatB || t === T.Flicker || t === T.Spark

/** Sin música, las plataformas al ritmo van a este tempo (cambian cada 2 pulsos) */
const FALLBACK_BPM = 90
const SIGN_PERIOD = 3.2
const SIGN_ON = 2.2
const SPARK_PERIOD = 3
const SPARK_ON = 1.6

export class Game {
  private levelIndex = 0
  private lv: LevelData = LEVELS[0]
  private tiles = new Uint8Array(LEVELS[0].tiles)
  /** Desfase de cada letrero/cable (por tramo: todo un letrero se apaga a la vez) */
  private phase = new Float32Array(0)
  /** Casillas dinámicas del nivel (para dibujar solo las visibles) */
  private dynamic: { cx: number; cy: number; t: number }[] = []
  /** Grupo de plataformas al ritmo activo y si está a punto de cambiar */
  private beatGroup: 'A' | 'B' = 'A'
  private beatWarn = false
  private sprites: Sprites
  private levelCanvas: HTMLCanvasElement
  private farCanvas: HTMLCanvasElement
  private nearCanvas: HTMLCanvasElement
  private canvases: HTMLCanvasElement[] = []
  private ctx: CanvasRenderingContext2D | null = null
  private raf = 0
  private last = 0
  private acc = 0
  private running = false

  // Jugador
  private x = 0
  private y = 0
  private vx = 0
  private vy = 0
  private onGround = false
  private face: -1 | 0 | 1 = 1
  private puffed = false
  private puffs = 0
  private stomping = false
  private squash = 0
  private walkTime = 0
  private blink = 0
  private time = 0
  private invuln = 0
  private coyote = 0
  private jumpBuf = 0
  private hearts = 3
  private respawn = { x: 0, y: 0 }
  private crouching = false
  /** Altura actual de la caja de choque */
  private get ph() {
    return this.crouching ? P.crouchH : P.h
  }

  // Tren: bocas de túnel que se acercan (coordenadas del nivel) y cuáles ya salieron
  private beams: { x: number; w: number; bottom: number }[] = []
  private tunnelsFired: boolean[] = []
  private boss: Boss | null = null

  // Mundo
  private enemies: Enemy[] = []
  private notes: Note[] = []
  private checkpoints: { x: number; y: number; on: boolean }[] = []
  private eco: { x: number; y: number; dir: number; life: number } | null = null
  private particles: Particle[] = []
  private camX = 0
  private shake = 0
  private clock = 0
  private rain: { x: number; y: number; s: number }[] = []

  // Entrada: teclas físicas mantenidas + toques/clics con caducidad
  private held = { left: false, right: false, down: false }
  private keysDown = new Set<string>()
  private pulse = { left: 0, right: 0 }
  reducedMotion = false

  constructor() {
    this.sprites = getSprites()
    this.levelCanvas = document.createElement('canvas')
    this.farCanvas = document.createElement('canvas')
    this.nearCanvas = document.createElement('canvas')
    for (let i = 0; i < 48; i++) this.rain.push({ x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, s: 0.6 + Math.random() * 0.6 })
    this.loadLevel(0)
  }

  /** Carga un nivel (fondo según su tema, casillas dinámicas…) y vuelve a la pantalla de inicio */
  loadLevel(i: number) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, i))
    this.lv = LEVELS[this.levelIndex]
    const neon = this.lv.theme === 'neon'
    const train = this.lv.theme === 'train'
    const storm = this.lv.theme === 'storm'
    this.farCanvas = storm ? this.makeSkyline(0.3, '#0e1230', '#1c2350', 61, 70, 140) : train ? this.makeSkyline(0.25, '#141c44', '#28366e', 41, 90, 160) : neon ? this.makeSkyline(0.4, '#1a1240', '#4a2a7a', 7, 60, 120) : this.makeSkyline(0.35, '#16204a', '#24357a', 11, 70, 130)
    this.nearCanvas = storm ? this.makeSkyline(0.55, '#090d24', '#141a3c', 67, 40, 100) : train ? this.makeSkyline(0.45, '#0d1230', '#1d2a5c', 53, 30, 70) : neon ? this.makeSkyline(0.7, '#120c30', '#2a1a55', 29, 50, 110, true) : this.makeSkyline(0.6, '#0f1640', '#1a2660', 23, 40, 100)
    this.reset(true)
    useGameStore.setState({
      status: 'intro',
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      unlocked: loadUnlocked(),
      hasNext: false,
      isBoss: !!this.lv.boss,
      allNotes: totalNotes(),
      rewardUnlocked: rewardUnlocked(),
      newReward: false,
    })
  }

  /* ───────────── Ciclo de vida ───────────── */

  /** Dibuja en este canvas (la pantalla de la consola o la pantalla completa). */
  attach(canvas: HTMLCanvasElement) {
    this.canvases.push(canvas)
    this.useCanvas(canvas)
    return () => {
      this.canvases = this.canvases.filter((c) => c !== canvas)
      const prev = this.canvases[this.canvases.length - 1]
      if (prev) this.useCanvas(prev)
      else {
        // Ya no se ve en ningún sitio: se detiene el bucle (cero coste)
        this.ctx = null
        this.halt()
      }
    }
  }

  private useCanvas(canvas: HTMLCanvasElement) {
    canvas.width = VIEW_W
    canvas.height = VIEW_H
    this.ctx = canvas.getContext('2d', { alpha: false })
    if (this.ctx) this.ctx.imageSmoothingEnabled = false
    this.draw()
  }

  run() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    const loop = (now: number) => {
      if (!this.running) return
      const dt = Math.min(0.1, (now - this.last) / 1000)
      this.last = now
      this.acc += dt
      let steps = 0
      while (this.acc >= STEP && steps < 5) {
        this.update(STEP)
        this.acc -= STEP
        steps++
      }
      if (steps === 5) this.acc = 0
      this.draw()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  halt() {
    this.running = false
    cancelAnimationFrame(this.raf)
    this.held.left = this.held.right = false
    this.keysDown.clear()
    if (useGameStore.getState().status === 'playing') this.setStatus('paused')
  }

  /* ───────────── Entrada ───────────── */

  /** Botón pulsado (consola, teclado vía bus, botones táctiles) */
  press(b: Button) {
    const status = useGameStore.getState().status
    if (b === 'START') {
      if (status === 'playing') this.setStatus('paused')
      else if (status === 'paused') this.setStatus('playing')
      return
    }
    if (status !== 'playing') {
      // Inicio: ◀ ▶ eligen entre los niveles desbloqueados
      if (status === 'intro' && (b === 'left' || b === 'right')) {
        const next = this.levelIndex + (b === 'right' ? 1 : -1)
        if (next >= 0 && next < Math.min(LEVELS.length, loadUnlocked())) this.loadLevel(next)
        return
      }
      if (b === 'A') {
        // Tras ganar: al siguiente nivel si lo hay
        if (status === 'won' && this.levelIndex + 1 < LEVELS.length) return this.loadLevel(this.levelIndex + 1)
        if (status === 'gameover' || status === 'won') this.reset(true)
        this.setStatus('playing')
      }
      return
    }
    if (b === 'A' || b === 'up') this.jumpBuf = P.jumpBuffer
    else if (b === 'down') this.action()
    else if (b === 'left' || b === 'right') this.pulse[b] = 0.18
  }

  /** Mantener izquierda/derecha (botones táctiles o teclas físicas) */
  setHeld(dir: 'left' | 'right' | 'down', on: boolean) {
    this.held[dir] = on
  }

  keyDown(key: string) {
    this.keysDown.add(key)
  }
  keyUp(key: string) {
    this.keysDown.delete(key)
  }

  private dirHeld(dir: 'left' | 'right') {
    const key = dir === 'left' ? 'ArrowLeft' : 'ArrowRight'
    return this.held[dir] || this.keysDown.has(key) || this.pulse[dir] > 0
  }

  /* ───────────── Partida ───────────── */

  reset(full: boolean) {
    const lv = this.lv
    if (full) {
      this.tiles = new Uint8Array(lv.tiles)
      this.notes = lv.notes.map((n) => ({ x: (n.x + 0.5) * TILE, y: (n.y + 0.5) * TILE, got: false }))
      this.checkpoints = lv.checkpoints.map((c) => ({ x: (c.x + 0.5) * TILE, y: (c.y + 1) * TILE, on: false }))
      this.respawn = { x: (lv.start.x + 0.5) * TILE, y: lv.start.y * TILE }
      this.hearts = 3
      this.time = 0
      this.boxNotesGot = 0
      this.tunnelsFired = lv.tunnels.map(() => false)
      this.boss = lv.boss ? this.makeBoss() : null
      this.scanDynamic()
      this.renderLevel()
    }
    this.enemies = lv.enemies.map((e) => ({
      kind: e.kind,
      x: (e.x + 0.5) * TILE,
      // Los paraguas se apoyan en el suelo de su fila; las nubes flotan en el centro
      y: e.kind === 'umbrella' ? (e.y + 1) * TILE : (e.y + 0.5) * TILE,
      vy: 0,
      grounded: false,
      hop: 0.6 + Math.random(),
      x0: (e.x + 0.5) * TILE,
      range: e.range * TILE,
      dir: -1,
      alive: true,
      t: Math.random() * 6,
    }))
    this.place(this.respawn.x, this.respawn.y)
    this.resetTunnels()
    this.eco = null
    this.particles = []
    useGameStore.setState({
      level: lv.name,
      hearts: this.hearts,
      notes: this.notes.filter((n) => n.got).length + this.boxNotesGot,
      totalNotes: this.notes.length + this.boxNoteTotal(),
      time: Math.floor(this.time),
      best: loadBest(this.levelIndex),
    })
  }

  private boxNotesGot = 0
  private boxNoteTotal() {
    return this.lv.tiles.reduce((n, t) => n + (t === T.BoxNote ? 1 : 0), 0)
  }

  private place(x: number, y: number) {
    this.x = x
    this.y = y
    this.vx = this.vy = 0
    this.onGround = false
    this.puffed = false
    this.puffs = 0
    this.stomping = false
    this.camX = Math.max(0, Math.min(this.lv.cols * TILE - VIEW_W, x - VIEW_W * 0.4))
  }

  private setStatus(status: ReturnType<typeof useGameStore.getState>['status']) {
    useGameStore.setState({ status })
  }

  private hud() {
    const s = useGameStore.getState()
    const notes = this.notes.filter((n) => n.got).length + this.boxNotesGot
    const time = Math.floor(this.time)
    if (s.hearts !== this.hearts || s.notes !== notes || s.time !== time) useGameStore.setState({ hearts: this.hearts, notes, time })
  }

  /* ───────────── Física ───────────── */

  private update(dt: number) {
    this.clock += dt
    // Lluvia y partículas siguen aunque esté en pausa (se ve vivo)
    for (const r of this.rain) {
      r.y += 260 * r.s * dt
      r.x -= 40 * r.s * dt
      if (r.y > VIEW_H) {
        r.y = -6
        r.x = Math.random() * (VIEW_W + 40)
      }
    }
    if (useGameStore.getState().status !== 'playing') return
    this.time += dt
    this.updateBeat()
    this.pulse.left = Math.max(0, this.pulse.left - dt)
    this.pulse.right = Math.max(0, this.pulse.right - dt)

    const dir = (this.dirHeld('right') ? 1 : 0) - (this.dirHeld('left') ? 1 : 0)
    if (dir) this.face = dir as -1 | 1
    // Agacharse: ▼ mantenido en el suelo (para pasar bajo los túneles)
    this.crouching = this.onGround && !this.puffed && (this.held.down || this.keysDown.has('ArrowDown'))
    const max = this.crouching ? P.crouchSpeed : this.puffed ? P.puffSpeed : P.maxSpeed
    if (dir) {
      const a = this.onGround ? P.accel : P.airAccel
      this.vx = Math.max(-max, Math.min(max, this.vx + dir * a * dt))
    } else if (this.onGround) {
      const f = P.friction * dt
      this.vx = Math.abs(this.vx) <= f ? 0 : this.vx - Math.sign(this.vx) * f
    }
    if (dir && this.onGround) this.walkTime += dt

    // Salto (con "coyote time" y salto guardado: más justo con el dedo)
    this.coyote = this.onGround ? P.coyote : Math.max(0, this.coyote - dt)
    if (this.jumpBuf > 0) {
      this.jumpBuf -= dt
      if (this.coyote > 0) {
        this.vy = -P.jumpSpeed
        this.onGround = false
        this.coyote = 0
        this.jumpBuf = 0
        gameSfx.jump()
      } else if (!this.stomping && this.puffs < P.maxPuffs) {
        this.puffed = true
        this.vy = -P.puffBoost
        this.puffs++
        this.jumpBuf = 0
        gameSfx.puff()
      }
    }

    // Gravedad
    const g = this.stomping ? P.gravity * 1.5 : this.puffed ? P.puffGravity : P.gravity
    this.vy += g * dt
    if (this.puffed && this.vy > P.puffMaxFall) this.vy = P.puffMaxFall
    if (this.stomping) this.vy = Math.max(this.vy, P.stompSpeed)

    // Viento del tren: flotando, Pamaru se queda atrás
    if (this.lv.theme === 'train' && this.puffed) this.moveX(-P.wind * dt)
    this.moveX(this.vx * dt)
    const wasAir = !this.onGround
    const fallSpeed = this.vy
    this.moveY(this.vy * dt)
    if (this.onGround && wasAir) this.land(fallSpeed)

    this.checkSpikes()
    this.updateTunnels(dt)
    this.updateEnemies(dt)
    this.boss?.update(dt)
    this.updateEco(dt)
    this.collect()

    // Caída al vacío
    if (this.y > VIEW_H + 40) {
      this.damage(true)
    }

    // Temporizadores
    if (this.squash > 0) this.squash -= dt
    if (this.invuln > 0) this.invuln -= dt
    if (this.shake > 0) this.shake -= dt
    this.blink -= dt
    if (this.blink < -3) this.blink = 0.12
    for (const p of this.particles) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 300 * dt
      p.life -= dt
    }
    this.particles = this.particles.filter((p) => p.life > 0)

    // Cámara con un poco de anticipación hacia donde mira
    const target = this.x - VIEW_W * 0.42 + this.face * 24
    this.camX += (target - this.camX) * Math.min(1, dt * 5)
    this.camX = Math.max(0, Math.min(this.lv.cols * TILE - VIEW_W, this.camX))

    this.hud()
  }

  private moveX(dx: number) {
    this.x += dx
    const half = P.w / 2
    const top = this.y - this.ph + 1
    const bottom = this.y - 1
    for (const cy of [Math.floor(top / TILE), Math.floor(bottom / TILE)]) {
      if (dx > 0) {
        const cx = Math.floor((this.x + half) / TILE)
        if (isSolid(tileAt(this.lv, this.tiles, cx, cy))) {
          this.x = cx * TILE - half - 0.01
          this.vx = 0
        }
      } else if (dx < 0) {
        const cx = Math.floor((this.x - half) / TILE)
        if (isSolid(tileAt(this.lv, this.tiles, cx, cy))) {
          this.x = (cx + 1) * TILE + half + 0.01
          this.vx = 0
        }
      }
    }
  }

  private moveY(dy: number) {
    const prevBottom = this.y
    this.y += dy
    const half = P.w / 2 - 1
    const left = Math.floor((this.x - half) / TILE)
    const right = Math.floor((this.x + half) / TILE)
    this.onGround = false
    if (dy >= 0) {
      const cy = Math.floor(this.y / TILE)
      for (let cx = left; cx <= right; cx++) {
        const t = tileAt(this.lv, this.tiles, cx, cy)
        const topY = cy * TILE
        if (isSolid(t) || (this.isPlatform(t, cx, cy) && prevBottom <= topY + 0.5)) {
          this.y = topY
          this.vy = 0
          this.onGround = true
          return
        }
      }
    } else {
      const cy = Math.floor((this.y - this.ph) / TILE)
      for (let cx = left; cx <= right; cx++) {
        if (isSolid(tileAt(this.lv, this.tiles, cx, cy))) {
          this.y = (cy + 1) * TILE + this.ph
          this.vy = 0
          return
        }
      }
    }
  }

/* ───────────── Túneles (nivel del tren) ───────────── */

/** El jefe recibe solo lo que necesita del juego (sin acceso directo al motor) */
  private makeBoss() {
    return new Boss({
      player: () => ({ x: this.x, y: this.y, h: this.ph, vy: this.vy, stomping: this.stomping, invuln: this.invuln > 0 }),
      hurtPlayer: (fromX) => {
        if (this.invuln > 0) return
        this.damage(false)
        this.vx = (this.x < fromX ? -1 : 1) * 120
        this.vy = -140
      },
      bouncePlayer: () => {
        this.vy = -P.bounce
        this.stomping = false
        this.puffs = 0
      },
      spawnCloud: (x, y) => {
        this.enemies.push({ kind: 'cloud', x, y, vy: 0, grounded: false, hop: 0, x0: x, range: 3 * TILE, dir: 1, alive: true, t: 0 })
      },
      shake: (t) => {
        if (!this.reducedMotion) this.shake = Math.max(this.shake, t)
      },
      defeated: () => this.win(),
      arenaW: this.lv.cols * TILE,
      groundY: 10 * TILE,
      reducedMotion: this.reducedMotion,
    })
  }

  /** Los túneles por delante del punto de reaparición vuelven a salir */
  private resetTunnels() {
    this.beams = []
    this.lv.tunnels.forEach((col, i) => {
      if (col * TILE > this.respawn.x - 40) this.tunnelsFired[i] = false
    })
  }

  /** Hueco bajo la boca del túnel: el techo de los vagones más altos menos 13 px */
  private tunnelBottom() {
    const top = Math.min(...this.lv.cars.map((c) => c.top))
    return top * TILE - 13
  }

  private updateTunnels(dt: number) {
    const lv = this.lv
    if (!lv.tunnels.length) return
    // Sale una boca de túnel por la derecha al acercarse a su columna
    lv.tunnels.forEach((col, i) => {
      if (!this.tunnelsFired[i] && this.x > col * TILE - 130) {
        this.tunnelsFired[i] = true
        this.beams.push({ x: this.camX + VIEW_W + 70, w: 34, bottom: this.tunnelBottom() })
      }
    })
    for (const b of this.beams) {
      b.x -= P.tunnelSpeed * dt
      const top = this.y - this.ph
      if (this.invuln <= 0 && this.x + P.w / 2 > b.x && this.x - P.w / 2 < b.x + b.w && top < b.bottom) {
        this.damage(false)
        this.vx = -120
      }
    }
    this.beams = this.beams.filter((b) => b.x + b.w > this.camX - 40)
  }

/* ───────────── Casillas que cambian ───────────── */

  /** Recorre el nivel: desfase por tramo (letrero/cable) y lista de casillas dinámicas */
  private scanDynamic() {
    const { cols } = this.lv
    this.phase = new Float32Array(cols * ROWS)
    this.dynamic = []
    let run = 0
    for (let cy = 0; cy < ROWS; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        const t = this.tiles[cy * cols + cx]
        if (!isDynamic(t)) continue
        const prev = cx > 0 ? this.tiles[cy * cols + cx - 1] : T.Empty
        if (prev !== t) run++ // nuevo tramo
        this.phase[cy * cols + cx] = (run * 1.37) % 3
        this.dynamic.push({ cx, cy, t })
      }
    }
    this.dynamic.sort((a, b) => a.cx - b.cx)
  }

  /**
   * Plataformas al ritmo: con música, el pulso de la canción (beat.ts); sin
   * música, un reloj propio. A y B se turnan cada 2 pulsos; en el último
   * cuarto parpadean para avisar.
   */
  private updateBeat() {
    const b = sampleBeat()
    const beats = b.energy > 0 ? b.beat + b.phase : (this.clock * FALLBACK_BPM) / 60
    const half = beats / 2
    const group = Math.floor(half) % 2 === 0 ? 'A' : 'B'
    this.beatWarn = half - Math.floor(half) > 0.72
    if (group !== this.beatGroup) {
      this.beatGroup = group
      if (this.dynamic.some((d) => d.t === T.BeatA)) gameSfx.tick()
    }
  }

  private signLit(cx: number, cy: number) {
    const p = (this.clock + this.phase[cy * this.lv.cols + cx]) % SIGN_PERIOD
    return p < SIGN_ON
  }

  private sparking(cx: number, cy: number) {
    const p = (this.clock + this.phase[cy * this.lv.cols + cx]) % SPARK_PERIOD
    return p >= SPARK_ON
  }

  /** ¿Se puede aterrizar en esta casilla (desde arriba)? */
  private isPlatform(t: number, cx: number, cy: number) {
    if (t === T.OneWay) return true
    if (t === T.BeatA) return this.beatGroup === 'A'
    if (t === T.BeatB) return this.beatGroup === 'B'
    if (t === T.Flicker) return this.signLit(cx, cy)
    return false
  }

  private land(fallSpeed: number) {
    if (this.stomping) {
      // Pisotón: rompe las cajas de debajo y hace temblar
      const cy = Math.floor(this.y / TILE)
      const half = P.w / 2 - 1
      for (let cx = Math.floor((this.x - half) / TILE); cx <= Math.floor((this.x + half) / TILE); cx++) this.breakBox(cx, cy)
      this.shake = this.reducedMotion ? 0 : 0.18
      gameSfx.stomp()
      this.dust(this.x, this.y, 8)
    }
    if (fallSpeed > 200 || this.stomping) this.squash = 0.14
    this.stomping = false
    this.puffed = false
    this.puffs = 0
  }

  /** Abajo: con Pamaru inflado suelta el aire en una onda (eco); en el aire, pisotón */
  private action() {
    if (this.puffed) {
      this.puffed = false
      this.eco = { x: this.x + this.face * 10, y: this.y - 11, dir: this.face || 1, life: 0.45 }
      this.vy = Math.min(this.vy, -40)
      gameSfx.eco()
    } else if (!this.onGround && !this.stomping) {
      this.stomping = true
      this.vy = P.stompSpeed
    }
  }

  private breakBox(cx: number, cy: number) {
    const t = tileAt(this.lv, this.tiles, cx, cy)
    if (t !== T.Box && t !== T.BoxNote) return
    this.tiles[cy * this.lv.cols + cx] = T.Empty
    this.eraseTile(cx, cy)
    this.dust((cx + 0.5) * TILE, (cy + 0.5) * TILE, 10, '#c99a6b')
    if (t === T.BoxNote) {
      // La nota sale de la caja y se recoge sola
      this.boxNotesGot++
      gameSfx.note()
      this.sparkle((cx + 0.5) * TILE, cy * TILE)
    }
  }

  private checkSpikes() {
    if (this.invuln > 0) return
    const half = P.w / 2 - 2
    const cy = Math.floor((this.y - 1) / TILE)
    for (let cx = Math.floor((this.x - half) / TILE); cx <= Math.floor((this.x + half) / TILE); cx++) {
      // Las antenas ocupan la mitad baja de su casilla
      const t = tileAt(this.lv, this.tiles, cx, cy)
      if ((t === T.Spike || (t === T.Spark && this.sparking(cx, cy))) && this.y > cy * TILE + 8) {
        this.damage(false)
        this.vy = -P.bounce * 0.9
        this.onGround = false
        return
      }
    }
  }

  private updateEnemies(dt: number) {
    for (const e of this.enemies) {
      if (!e.alive) continue
      e.t += dt
      if (e.kind === 'umbrella') this.updateUmbrella(e, dt)
      else {
        e.x += e.dir * 22 * dt
        if (e.x > e.x0 + e.range) e.dir = -1
        if (e.x < e.x0 - e.range) e.dir = 1
      }
      if (!e.alive) continue
      const ey = this.enemyCenterY(e)
      // Choque con Pamaru
      const dx = Math.abs(this.x - e.x)
      const dy = this.y - this.ph / 2 - ey
      if (dx < 13 && Math.abs(dy) < 14) {
        const fromAbove = this.vy > 0 && this.y < ey + 2
        if (fromAbove || this.stomping) {
          this.killEnemy(e)
          this.vy = -P.bounce
          this.stomping = false
          this.puffs = 0
        } else if (this.invuln <= 0) {
          this.damage(false)
          this.vx = (this.x < e.x ? -1 : 1) * 120
          this.vy = -140
        }
      }
    }
  }

/** Centro del enemigo (las nubes se mecen; el paraguas se mide desde sus pies) */
  private enemyCenterY(e: Enemy) {
    return e.kind === 'umbrella' ? e.y - 7 : e.y + Math.sin(e.t * 2.2) * 3
  }

  /** Paraguas saltarín: espera, se encoge y salta hacia Pamaru si está cerca */
  private updateUmbrella(e: Enemy, dt: number) {
    e.hop -= dt
    if (e.grounded && e.hop <= 0) {
      if (Math.abs(this.x - e.x) < 110) e.dir = this.x < e.x ? -1 : 1
      e.vy = -175
      e.grounded = false
      e.hop = 1.2 + Math.random() * 0.6
    }
    if (!e.grounded) {
      const step = e.dir * 46 * dt
      const wall = tileAt(this.lv, this.tiles, Math.floor((e.x + step + e.dir * 6) / TILE), Math.floor((e.y - 8) / TILE))
      if (isSolid(wall)) e.dir *= -1
      else e.x += step
    }
    const prev = e.y
    e.vy += P.gravity * dt
    e.y += e.vy * dt
    e.grounded = false
    if (e.vy >= 0) {
      const cx = Math.floor(e.x / TILE)
      const cy = Math.floor(e.y / TILE)
      const t = tileAt(this.lv, this.tiles, cx, cy)
      if ((isSolid(t) || this.isPlatform(t, cx, cy)) && prev <= cy * TILE + 0.5) {
        e.y = cy * TILE
        e.vy = 0
        e.grounded = true
      }
    }
    if (e.y > VIEW_H + 40) e.alive = false
  }

  private killEnemy(e: Enemy) {
    e.alive = false
    gameSfx.poof()
    this.dust(e.x, e.y, 12, '#b9c4e6')
  }

  private updateEco(dt: number) {
    const w = this.eco
    if (!w) return
    w.x += w.dir * 170 * dt
    w.life -= dt
    for (const e of this.enemies) if (e.alive && Math.abs(e.x - w.x) < 14 && Math.abs(this.enemyCenterY(e) - w.y) < 14) this.killEnemy(e)
    if (this.boss?.hitBy(w.x, w.y)) {
      this.eco = null
      return
    }
    const cx = Math.floor(w.x / TILE)
    const cy = Math.floor(w.y / TILE)
    const t = tileAt(this.lv, this.tiles, cx, cy)
    if (t === T.Box || t === T.BoxNote) {
      this.breakBox(cx, cy)
      w.life = 0
    } else if (t === T.Solid) w.life = 0
    if (w.life <= 0) this.eco = null
  }

  private collect() {
    for (const n of this.notes) {
      if (!n.got && Math.abs(n.x - this.x) < 12 && Math.abs(n.y - (this.y - this.ph / 2)) < 16) {
        n.got = true
        gameSfx.note()
        this.sparkle(n.x, n.y)
      }
    }
    for (const c of this.checkpoints) {
      if (!c.on && Math.abs(c.x - this.x) < 12 && Math.abs(c.y - this.y) < 20) {
        c.on = true
        this.respawn = { x: c.x, y: c.y }
        gameSfx.checkpoint()
        this.sparkle(c.x, c.y - 12)
      }
    }
    if (this.lv.boss) return
    const g = this.lv.goal
    const gx = (g.x + 0.5) * TILE
    const gy = (g.y + 0.5) * TILE
    if (Math.abs(gx - this.x) < 14 && Math.abs(gy - (this.y - this.ph / 2)) < 18) this.win()
  }

  private damage(fell: boolean) {
    this.hearts--
    gameSfx.hurt()
    if (this.hearts <= 0) {
      this.hearts = 0
      this.hud()
      gameSfx.lose()
      this.setStatus('gameover')
      return
    }
    this.invuln = P.invuln
    if (fell) {
      this.place(this.respawn.x, this.respawn.y)
      this.resetTunnels()
    }
    this.shake = this.reducedMotion ? 0 : 0.2
    this.hud()
  }

  private win() {
    gameSfx.win()
    const notes = this.notes.filter((n) => n.got).length + this.boxNotesGot
    const best = saveBest(this.levelIndex, this.time, notes)
    // Desbloquea el siguiente nivel
    saveUnlocked(this.levelIndex + 2)
    const newReward = checkReward()
    useGameStore.setState({
      status: 'won',
      best,
      notes,
      time: Math.floor(this.time),
      unlocked: loadUnlocked(),
      hasNext: this.levelIndex + 1 < LEVELS.length,
      allNotes: totalNotes(),
      rewardUnlocked: rewardUnlocked(),
      newReward,
    })
  }

  /* ───────────── Partículas ───────────── */

  private dust(x: number, y: number, n: number, color = '#9cc9ff') {
    for (let i = 0; i < n; i++) {
      this.particles.push({ x, y, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 120, life: 0.4, max: 0.4, color })
    }
  }

  private sparkle(x: number, y: number) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      this.particles.push({ x, y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70 - 40, life: 0.5, max: 0.5, color: '#ffc86b' })
    }
  }

  /* ───────────── Dibujo (pre-renderizado) ───────────── */

  /** Pinta TODO el nivel una vez en un canvas (tejados, fachadas, cornisas…). */
  private renderLevel() {
    const { cols } = this.lv
    const c = this.levelCanvas
    c.width = cols * TILE
    c.height = ROWS * TILE
    const g = c.getContext('2d')!
    g.clearRect(0, 0, c.width, c.height)
    for (let cy = 0; cy < ROWS; cy++) for (let cx = 0; cx < cols; cx++) if (!isDynamic(this.tiles[cy * cols + cx])) this.paintTile(g, cx, cy)
  }

  /** Plataformas al ritmo, letreros y cables: se dibujan en cada frame (solo las visibles). */
  private drawDynamic(g: CanvasRenderingContext2D, cam: number, ox: number) {
    const first = Math.floor(cam / TILE) - 1
    const last = first + Math.ceil(VIEW_W / TILE) + 2
    for (const d of this.dynamic) {
      if (d.cx < first) continue
      if (d.cx > last) break
      const x = Math.round(d.cx * TILE + ox)
      const y = d.cy * TILE
      if (d.t === T.BeatA || d.t === T.BeatB) {
        const group = d.t === T.BeatA ? 'A' : 'B'
        const on = this.beatGroup === group
        const color = group === 'A' ? '#ff4fa3' : '#2ff3ff'
        if (on) {
          // Encendida; parpadea en el último cuarto antes de cambiar
          const blink = this.beatWarn && Math.floor(this.clock * 16) % 2 === 0
          g.fillStyle = blink ? '#ffffff' : color
          g.fillRect(x, y, TILE, 5)
          g.fillStyle = '#0b1026'
          g.fillRect(x + 2, y + 2, TILE - 4, 1)
        } else {
          // Apagada: solo el contorno punteado
          g.fillStyle = color
          for (let i = 0; i < TILE; i += 4) g.fillRect(x + i, y, 2, 1)
          for (let i = 0; i < TILE; i += 4) g.fillRect(x + i + 2, y + 4, 2, 1)
        }
      } else if (d.t === T.Flicker) {
        const p = (this.clock + this.phase[d.cy * this.lv.cols + d.cx]) % SIGN_PERIOD
        const lit = p < SIGN_ON
        const warn = lit && p > SIGN_ON - 0.6 && Math.floor(this.clock * 14) % 2 === 0
        g.fillStyle = '#1b1f30'
        g.fillRect(x, y, TILE, 7)
        g.fillStyle = lit && !warn ? '#ffc86b' : '#5a4a2a'
        g.fillRect(x + 1, y + 1, TILE - 2, 5)
        g.fillStyle = '#1b1f30'
        g.fillRect(x + 4, y + 3, 2, 1)
        g.fillRect(x + 10, y + 3, 2, 1)
      } else if (d.t === T.Spark) {
        // Cable tendido en el suelo
        g.fillStyle = '#2b2b3d'
        g.fillRect(x, y + 13, TILE, 2)
        const p = (this.clock + this.phase[d.cy * this.lv.cols + d.cx]) % SPARK_PERIOD
        if (p >= SPARK_ON) {
          g.fillStyle = Math.floor(this.clock * 20) % 2 ? '#ffffff' : '#2ff3ff'
          for (let i = 0; i < 4; i++) g.fillRect(x + ((i * 5 + Math.floor(this.clock * 30)) % TILE), y + 6 + ((i * 3) % 7), 2, 2)
        } else if (p > SPARK_ON - 0.4) {
          g.fillStyle = '#2ff3ff'
          g.fillRect(x + 7, y + 11, 2, 2)
        }
      }
    }
  }

  private eraseTile(cx: number, cy: number) {
    const g = this.levelCanvas.getContext('2d')!
    g.clearRect(cx * TILE, cy * TILE, TILE, TILE)
  }

  private paintTile(g: CanvasRenderingContext2D, cx: number, cy: number) {
    const t = this.tiles[cy * this.lv.cols + cx]
    const x = cx * TILE
    const y = cy * TILE
    if (t === T.Solid && this.lv.theme === 'train') return this.paintCar(g, cx, cy, x, y)
    if (t === T.Solid) {
      const above = tileAt(this.lv, this.tiles, cx, cy - 1)
      const isTop = !isSolid(above)
      const neon = this.lv.theme === 'neon'
      // Fachada con ventanas (se repite por casilla con una semilla fija)
      g.fillStyle = neon ? '#1a1238' : '#121a46'
      g.fillRect(x, y, TILE, TILE)
      const lit = (cx * 7 + cy * 13) % 5 === 0
      g.fillStyle = lit ? (neon ? '#ff4fa3' : '#ffc86b') : '#0a1030'
      g.fillRect(x + 4, y + 5, 3, 4)
      g.fillStyle = (cx * 3 + cy * 11) % 4 === 0 ? (neon ? '#2ff3ff' : '#9cc9ff') : '#0a1030'
      g.fillRect(x + 10, y + 5, 3, 4)
      if (isTop) {
        // Tejado: borde claro + teja naranja (en la calle de neones, tubo de neón cian)
        g.fillStyle = neon ? '#1fb8c4' : '#e8642c'
        g.fillRect(x, y, TILE, 3)
        g.fillStyle = neon ? '#b8fbff' : '#ff8a4c'
        g.fillRect(x, y, TILE, 1)
        g.fillStyle = neon ? '#1a1238' : '#121a46'
        g.fillRect(x, y + 3, TILE, 4)
        g.fillStyle = '#2a356e'
        for (let i = 0; i < TILE; i += 4) g.fillRect(x + i, y + 3, 2, 1)
      }
    } else if (t === T.OneWay) {
      // Aparato de aire acondicionado sobre una cornisa
      g.fillStyle = '#8e949c'
      g.fillRect(x, y, TILE, 6)
      g.fillStyle = '#c9cdd3'
      g.fillRect(x, y, TILE, 1)
      g.fillStyle = '#5a6070'
      for (let i = 2; i < TILE; i += 3) g.fillRect(x + i, y + 2, 1, 3)
    } else if (t === T.Spike) {
      // Antenas rotas con punta roja
      for (let i = 2; i < TILE; i += 5) {
        g.fillStyle = '#8e949c'
        g.fillRect(x + i, y + 8, 2, 8)
        g.fillStyle = '#ff3b3b'
        g.fillRect(x + i, y + 7, 2, 2)
      }
    } else if (t === T.Box || t === T.BoxNote) {
      g.fillStyle = '#8a5a34'
      g.fillRect(x, y, TILE, TILE)
      g.fillStyle = '#c99a6b'
      g.fillRect(x + 1, y + 1, TILE - 2, TILE - 2)
      g.fillStyle = '#8a5a34'
      g.fillRect(x + 1, y + 7, TILE - 2, 2)
      g.fillRect(x + 7, y + 1, 2, TILE - 2)
      if (t === T.BoxNote) {
        g.fillStyle = '#ffc86b'
        g.fillRect(x + 6, y + 6, 4, 4)
      }
    }
  }

/** Vagones del tren: techo, carrocería según el tipo, cajas encima y ruedas abajo. */
  private paintCar(g: CanvasRenderingContext2D, cx: number, cy: number, x: number, y: number) {
    const car = this.lv.cars.find((c) => cx >= c.x0 && cx <= c.x1)
    // Bajo el chasis: bogies y ruedas
    if (cy === ROWS - 1) {
      g.fillStyle = '#1b1f30'
      g.fillRect(x, y, TILE, 6)
      if ((cx - (car?.x0 ?? 0)) % 3 !== 1) {
        g.fillStyle = '#5a6070'
        g.beginPath()
        g.arc(x + 8, y + 9, 5, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#c9cdd3'
        g.fillRect(x + 7, y + 8, 2, 2)
      }
      return
    }
    if (!car) return
    // Cajas de madera sobre la plataforma
    if (cy < car.top) {
      g.fillStyle = '#8a5a34'
      g.fillRect(x, y, TILE, TILE)
      g.fillStyle = '#b07a48'
      g.fillRect(x + 1, y + 1, TILE - 2, TILE - 2)
      g.fillStyle = '#8a5a34'
      g.fillRect(x + 1, y + 7, TILE - 2, 2)
      return
    }
    const roof = cy === car.top
    const edge = cx === car.x0 || cx === car.x1
    const body = { passenger: '#f4efe2', container: (car.x0 % 2 ? '#3d6fd8' : '#c8322a'), flat: '#6b4a33', loco: '#e8642c' }[car.style]
    g.fillStyle = body
    g.fillRect(x, y, TILE, TILE)
    if (car.style === 'passenger') {
      if (cy === car.top + 1) {
        // Ventanillas con luz
        g.fillStyle = '#16204a'
        g.fillRect(x + 3, y + 3, 10, 8)
        g.fillStyle = (cx * 5) % 3 === 0 ? '#ffc86b' : '#2a3a7a'
        g.fillRect(x + 4, y + 4, 8, 6)
      }
      if (cy === car.top + 2) {
        g.fillStyle = '#e8642c'
        g.fillRect(x, y + 4, TILE, 4)
      }
    } else if (car.style === 'container') {
      g.fillStyle = 'rgba(0,0,0,0.25)'
      for (let i = 2; i < TILE; i += 4) g.fillRect(x + i, y, 1, TILE)
    } else if (car.style === 'loco') {
      if (cy === car.top + 1 && cx >= car.x1 - 2) {
        g.fillStyle = '#9cc9ff'
        g.fillRect(x + 2, y + 3, 12, 8)
      }
      if (cy === car.top + 3) {
        g.fillStyle = '#f4f7ff'
        g.fillRect(x, y + 2, TILE, 3)
      }
    }
    if (roof) {
      g.fillStyle = car.style === 'flat' ? '#4a3322' : '#8e949c'
      g.fillRect(x, y, TILE, 3)
      g.fillStyle = '#c9cdd3'
      g.fillRect(x, y, TILE, 1)
    }
    if (edge) {
      g.fillStyle = 'rgba(0,0,0,0.35)'
      g.fillRect(cx === car.x0 ? x : x + TILE - 2, y, 2, TILE)
    }
  }

  /** Silueta de ciudad que se repite (fondo con parallax). */
  private makeSkyline(heightK: number, color: string, lit: string, seed: number, minW: number, maxW: number, signs = false) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = VIEW_H
    const g = c.getContext('2d')!
    let s = seed
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    let x = 0
    while (x < 512) {
      const w = minW * 0.4 + rnd() * (maxW - minW) * 0.4
      const h = VIEW_H * heightK * (0.45 + rnd() * 0.55)
      g.fillStyle = color
      g.fillRect(x, VIEW_H - h, Math.min(w, 512 - x), h)
      g.fillStyle = lit
      for (let wy = VIEW_H - h + 6; wy < VIEW_H; wy += 8) for (let wx = x + 3; wx < x + w - 3; wx += 6) if (rnd() < 0.25) g.fillRect(wx, wy, 2, 3)
      // Letreros verticales de neón en la fachada
      if (signs && rnd() < 0.6) {
        const col = ['#ff4fa3', '#2ff3ff', '#ffc86b'][Math.floor(rnd() * 3)]
        const sx = x + 2 + rnd() * Math.max(1, w - 10)
        const sy = VIEW_H - h + 8 + rnd() * 20
        // Atenuados: son fondo, no se deben confundir con plataformas
        g.globalAlpha = 0.45
        g.fillStyle = col
        g.fillRect(sx, sy, 5, 22 + rnd() * 18)
        g.globalAlpha = 1
        g.fillStyle = '#0b1026'
        for (let k = sy + 3; k < sy + 20; k += 6) g.fillRect(sx + 1, k, 3, 3)
      }
      x += w + 2
    }
    return c
  }

  draw() {
    const g = this.ctx
    if (!g) return
    const sh = this.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0
    const cam = Math.round(this.camX)

    // Cielo
    const sky = g.createLinearGradient(0, 0, 0, VIEW_H)
    const neon = this.lv.theme === 'neon'
    const train = this.lv.theme === 'train'
    sky.addColorStop(0, neon ? '#0d0726' : '#070b1f')
    sky.addColorStop(1, neon ? '#4a1f6b' : '#24357a')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // Luna
    g.fillStyle = '#fff3c4'
    g.fillRect(200, 18, 12, 12)
    g.fillRect(198, 20, 16, 8)

    // Parallax
    for (const [img, k] of [
      [this.farCanvas, 0.15],
      [this.nearCanvas, 0.4],
    ] as const) {
      // En el tren el paisaje corre solo (el tren avanza aunque Pamaru esté quieto)
      const run = train ? this.clock * (k < 0.3 ? 30 : 140) : 0
      const off = -((cam * k + run) % 512)
      g.drawImage(img, Math.round(off), 0)
      g.drawImage(img, Math.round(off) + 512, 0)
    }

    if (train) this.drawTrainBackdrop(g)
    // Nivel: solo el trozo visible
    g.drawImage(this.levelCanvas, cam, 0, VIEW_W, VIEW_H, sh, 0, VIEW_W, VIEW_H)

    const S = this.sprites
    const ox = -cam + sh
    this.drawDynamic(g, cam, ox)

    // Farolillos de control
    for (const c of this.checkpoints) {
      g.drawImage(c.on ? S.lanternOn : S.lanternOff, Math.round(c.x + ox - 4), Math.round(c.y - 22))
      g.fillStyle = '#1b1f30'
      g.fillRect(Math.round(c.x + ox), Math.round(c.y - 14), 1, 14)
    }
    // Notas (flotan)
    for (const n of this.notes) {
      if (n.got) continue
      const bob = Math.round(Math.sin(this.clock * 3 + n.x) * 2)
      g.drawImage(S.note, Math.round(n.x + ox - 3), Math.round(n.y - 4 + bob))
    }
    // Meta: pieza del billete
    const goal = this.lv.goal
    const gb = Math.round(Math.sin(this.clock * 2) * 3)
    if (!this.lv.boss) g.drawImage(S.ticket, Math.round((goal.x + 0.5) * TILE + ox - 7), Math.round((goal.y + 0.5) * TILE - 4 + gb))
    // Enemigos
    for (const e of this.enemies) {
      if (!e.alive) continue
      if (e.kind === 'umbrella') {
        // Encogido justo antes de saltar
        const crouch = e.grounded && e.hop < 0.25
        g.drawImage(S.umbrella[crouch ? 1 : 0], Math.round(e.x + ox - 7), Math.round(e.y - (crouch ? 10 : 12)))
        continue
      }
      const ey = e.y + Math.sin(e.t * 2.2) * 3
      g.drawImage(S.cloud[Math.floor(e.t * 3) % 2], Math.round(e.x + ox - 8), Math.round(ey - 5))
      // Su lluvia
      g.fillStyle = '#9cc9ff'
      for (let i = 0; i < 3; i++) g.fillRect(Math.round(e.x + ox - 5 + i * 5), Math.round(ey + 6 + ((this.clock * 40 + i * 7) % 10)), 1, 2)
    }
    // Eco
    if (this.eco) {
      const w = this.eco
      g.strokeStyle = '#cbe9fb'
      g.lineWidth = 1
      for (let i = 0; i < 3; i++) {
        g.beginPath()
        g.arc(Math.round(w.x + ox - w.dir * i * 5), Math.round(w.y), 4 + i * 2, w.dir > 0 ? -1 : Math.PI - 1, w.dir > 0 ? 1 : Math.PI + 1)
        g.stroke()
      }
    }
    // Pamaru (parpadea si es invulnerable)
    if (!(this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0)) this.drawPamaru(g, ox)
    if (this.beams.length) this.drawTunnels(g, ox)
    this.boss?.draw(g, ox, this.clock)
    // Partículas
    for (const p of this.particles) {
      g.globalAlpha = Math.max(0, p.life / p.max)
      g.fillStyle = p.color
      g.fillRect(Math.round(p.x + ox), Math.round(p.y), 2, 2)
    }
    g.globalAlpha = 1
    // Lluvia (un solo trazo)
    g.strokeStyle = 'rgba(156, 201, 255, 0.35)'
    g.beginPath()
    for (const r of this.rain) {
      g.moveTo(Math.round(r.x), Math.round(r.y))
      g.lineTo(Math.round(r.x - 2), Math.round(r.y + 5))
    }
    g.stroke()
  }

/** Postes de telégrafo pasando rápido y la vía bajo el tren. */
  private drawTrainBackdrop(g: CanvasRenderingContext2D) {
    const run = this.clock * 300
    g.fillStyle = '#0b1026'
    for (let i = 0; i < 3; i++) {
      const px = Math.round(VIEW_W - ((run + i * 120) % (VIEW_W + 120)))
      g.fillRect(px, 40, 3, VIEW_H - 40)
      g.fillRect(px - 8, 46, 19, 2)
    }
    // Cables entre postes
    g.fillStyle = 'rgba(11,16,38,0.6)'
    g.fillRect(0, 50, VIEW_W, 1)
    // Vía: traviesas que pasan
    g.fillStyle = '#2b2b3d'
    g.fillRect(0, VIEW_H - 4, VIEW_W, 4)
    g.fillStyle = '#5a4a3a'
    for (let i = 0; i < VIEW_W + 16; i += 12) g.fillRect(Math.round(i - (run % 12)), VIEW_H - 3, 6, 3)
  }

  /** Bocas de túnel: arco de ladrillo oscuro con franja de aviso; ⚠ antes de entrar en pantalla. */
  private drawTunnels(g: CanvasRenderingContext2D, ox: number) {
    for (const b of this.beams) {
      const x = Math.round(b.x + ox)
      if (x > VIEW_W) {
        // Aviso en el borde derecho, a la altura del hueco
        if (Math.floor(this.clock * 8) % 2 === 0) {
          g.fillStyle = '#ffc86b'
          g.fillRect(VIEW_W - 12, b.bottom - 14, 8, 10)
          g.fillStyle = '#0b1026'
          g.fillRect(VIEW_W - 9, b.bottom - 12, 2, 4)
          g.fillRect(VIEW_W - 9, b.bottom - 7, 2, 2)
        }
        continue
      }
      g.fillStyle = '#2a1f2e'
      g.fillRect(x, 0, b.w, b.bottom)
      g.fillStyle = '#3d2c3e'
      for (let yy = 0; yy < b.bottom - 6; yy += 6) for (let xx = (yy / 6) % 2 ? 0 : 4; xx < b.w; xx += 9) g.fillRect(x + xx, yy, 7, 4)
      // Franja de aviso amarilla y negra en el borde inferior
      for (let xx = 0; xx < b.w; xx += 6) {
        g.fillStyle = (xx / 6) % 2 ? '#0b1026' : '#ffc86b'
        g.fillRect(x + xx, b.bottom - 5, 6, 5)
      }
    }
  }

  /** Igual que JokkiCat.draw de jokki-cat.js, pero con las cabezas en caché. */
  private drawPamaru(g: CanvasRenderingContext2D, ox: number) {
    const S = this.sprites
    let sx = 1
    let sy = 1
    if (this.squash > 0) {
      sx = 1.2
      sy = 0.82
    } else if (!this.onGround && !this.puffed && this.vy < 0) {
      sx = 0.9
      sy = 1.12
    }
    if (this.puffed) {
      sx *= 1.22
      sy *= 1.22
    }
    if (this.crouching) {
      sx = 1.15
      sy = 0.6
    }
    const face = Math.abs(this.vx) > 5 ? this.face : 0
    const head = S.head[face + 1][this.blink > 0 ? 1 : 0]
    const x = this.x + ox
    const dw = Math.round(HEAD_W * sx)
    const dh = Math.round(HEAD_H * sy)
    const idle = this.onGround && Math.abs(this.vx) < 5
    const bob = idle ? Math.round(Math.sin(this.clock * 3)) : 0
    const headBottom = this.onGround ? this.y - 2 + bob : this.y
    const dx = Math.round(x - dw / 2)
    const dy = Math.round(headBottom - dh)
    g.drawImage(head, dx, dy, dw, dh)
    if (this.onGround) {
      const step = Math.abs(this.vx) > 5 ? Math.floor(this.walkTime * 9) % 2 : 0
      g.drawImage(S.foot, Math.round(x - 11), Math.round(this.y - 5 - (step ? 1 : 0)))
      g.drawImage(S.foot, Math.round(x + 3), Math.round(this.y - 5 - (step ? 0 : 1)))
    } else {
      const swing = Math.round(Math.sin(this.clock * 8))
      g.drawImage(S.foot, dx - 1, Math.round(headBottom - 3 + swing))
      g.drawImage(S.foot, dx + dw - 7, Math.round(headBottom - 3 - swing))
    }
  }
}

/** Una sola partida compartida (consola y pantalla completa dibujan la misma). */
let game: Game | null = null
export function getGame() {
  if (!game) game = new Game()
  return game
}
