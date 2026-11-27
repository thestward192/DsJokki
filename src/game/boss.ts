import { gameSfx } from '../audio/sfx'

/*
 * EL GRAN BAJÓN — jefe final del juego de Pamaru (original).
 * Una nube de tormenta gigante con 9 golpes de vida en 3 fases:
 *   1 (9–7): flota de lado a lado, suelta gotas y baja a ras del tejado
 *   2 (6–4): además, rayos con aviso (columna parpadeando antes de caer)
 *   3 (3–1): todo más rápido, dos rayos y llama a nubecitas de bajón
 * Se le golpea con el ECO (inflado + ▼) o con un PISOTÓN cuando baja.
 */

export interface BossApi {
  /** Caja de Pamaru: centro x, pies y, alto actual, velocidad vertical */
  player(): { x: number; y: number; h: number; vy: number; stomping: boolean; invuln: boolean }
  hurtPlayer(fromX: number): void
  bouncePlayer(): void
  spawnCloud(x: number, y: number): void
  shake(t: number): void
  defeated(): void
  /** Ancho del escenario y altura del tejado (px) */
  arenaW: number
  groundY: number
  reducedMotion: boolean
}

const W = 64
const H = 40
const MAX_HP = 9

interface Drop {
  x: number
  y: number
  vy: number
}
interface Bolt {
  x: number
  t: number
}

function makeBossCanvas(variant: 'normal' | 'angry' | 'flash') {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  const body = variant === 'flash' ? '#ffffff' : variant === 'angry' ? '#5a4a8a' : '#6b78a8'
  const light = variant === 'flash' ? '#ffffff' : variant === 'angry' ? '#7d6ab0' : '#9aa6d0'
  const outline = '#0b1026'
  const puffs: [number, number, number][] = [
    [14, 24, 12],
    [26, 16, 14],
    [40, 15, 13],
    [52, 24, 11],
    [32, 26, 14],
  ]
  // Contorno: los mismos círculos un poco más grandes
  g.fillStyle = outline
  for (const [x, y, r] of puffs) {
    g.beginPath()
    g.arc(x, y, r + 1.5, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = body
  for (const [x, y, r] of puffs) {
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = light
  g.beginPath()
  g.arc(24, 12, 6, 0, Math.PI * 2)
  g.fill()
  if (variant !== 'flash') {
    // Cara: cejas tristes (o enfadadas) y boca torcida
    g.fillStyle = outline
    const angry = variant === 'angry'
    g.fillRect(21, 22, 4, 5)
    g.fillRect(38, 22, 4, 5)
    g.fillStyle = angry ? '#ff3b3b' : '#ffffff'
    g.fillRect(22, 23, 1, 1)
    g.fillRect(39, 23, 1, 1)
    g.fillStyle = outline
    if (angry) {
      g.fillRect(19, 19, 6, 2)
      g.fillRect(37, 19, 6, 2)
    } else {
      g.fillRect(19, 18, 5, 1)
      g.fillRect(39, 18, 5, 1)
    }
    g.fillRect(27, 31, 9, 2)
    g.fillRect(25, 32, 2, 2)
    g.fillRect(36, 32, 2, 2)
  }
  return c
}

export class Boss {
  x: number
  y = 44
  hp = MAX_HP
  private t = 0
  private dir = 1
  private inv = 0
  private attack = 1.5
  private swoop = 0
  private nextSwoop = 4
  private minions = 0
  private dying = 0
  private drops: Drop[] = []
  private bolts: Bolt[] = []
  private sprites = { normal: makeBossCanvas('normal'), angry: makeBossCanvas('angry'), flash: makeBossCanvas('flash') }
  alive = true

  constructor(private api: BossApi) {
    this.x = api.arenaW / 2
  }

  get phase() {
    return this.hp > 6 ? 1 : this.hp > 3 ? 2 : 3
  }

  /** Caja del jefe (centro x, arriba y) */
  private box() {
    return { l: this.x - W / 2 + 6, r: this.x + W / 2 - 6, t: this.y - H / 2 + 6, b: this.y + H / 2 - 4 }
  }

  /** ¿La onda de eco le da? (devuelve true si consume la onda) */
  hitBy(x: number, y: number) {
    if (!this.alive || this.dying) return false
    const b = this.box()
    if (x > b.l && x < b.r && y > b.t && y < b.b) {
      this.hurt()
      return true
    }
    return false
  }

  private hurt() {
    if (this.inv > 0) return
    this.hp--
    this.inv = 1
    gameSfx.poof()
    this.api.shake(0.25)
    if (this.hp === 6 || this.hp === 3) gameSfx.hurt() // cambio de fase: rugido
    if (this.hp <= 0) {
      this.dying = 1.6
      gameSfx.win()
    }
    // Tras un golpe vuelve arriba
    this.swoop = 0
  }

  update(dt: number) {
    if (!this.alive) return
    this.t += dt
    if (this.dying > 0) {
      this.dying -= dt
      this.y -= 30 * dt
      if (this.dying <= 0) {
        this.alive = false
        this.api.defeated()
      }
      return
    }
    if (this.inv > 0) this.inv -= dt
    const ph = this.phase
    const speed = [0, 36, 54, 76][ph]
    const margin = W / 2 + 10

    // Vaivén
    this.x += this.dir * speed * dt
    if (this.x > this.api.arenaW - margin) this.dir = -1
    if (this.x < margin) this.dir = 1

    // Bajar a ras del tejado (momento de pisotón)
    const lowY = this.api.groundY - H / 2 - 4
    const highY = 44 + Math.sin(this.t * 1.5) * 4
    this.nextSwoop -= dt
    if (this.swoop <= 0 && this.nextSwoop <= 0) {
      this.swoop = ph === 3 ? 1.6 : 2.2
      this.nextSwoop = [0, 6, 5.5, 4.2][ph]
    }
    if (this.swoop > 0) this.swoop -= dt
    const targetY = this.swoop > 0.4 ? lowY : highY
    this.y += (targetY - this.y) * Math.min(1, dt * 3)

    // Ataques
    this.attack -= dt
    if (this.attack <= 0 && this.swoop <= 0) {
      this.attack = [0, 1.7, 1.5, 1.1][ph]
      for (let i = -1; i <= 1; i++) this.drops.push({ x: this.x + i * 16, y: this.y + H / 2 - 4, vy: 30 })
      const p = this.api.player()
      if (ph >= 2) this.bolts.push({ x: p.x, t: 0 })
      if (ph === 3 && Math.random() < 0.5) this.bolts.push({ x: Math.max(20, Math.min(this.api.arenaW - 20, p.x + (Math.random() < 0.5 ? -60 : 60))), t: 0 })
      if (ph === 3 && this.minions < 4 && Math.random() < 0.35) {
        this.minions++
        this.api.spawnCloud(this.x, this.y + 10)
      }
    }

    const p = this.api.player()
    const pTop = p.y - p.h
    // Gotas
    for (const d of this.drops) {
      d.vy += 260 * dt
      d.y += d.vy * dt
      if (!p.invuln && Math.abs(d.x - p.x) < 8 && d.y > pTop && d.y < p.y) {
        d.y = 9999
        this.api.hurtPlayer(d.x)
      }
    }
    this.drops = this.drops.filter((d) => d.y < this.api.groundY)

    // Rayos: 0.9 s de aviso, 0.25 s de descarga
    for (const b of this.bolts) {
      b.t += dt
      if (b.t > 0.9 && b.t < 1.15 && !p.invuln && Math.abs(b.x - p.x) < 10) this.api.hurtPlayer(b.x)
      if (b.t > 0.9 && b.t - dt <= 0.9) {
        gameSfx.stomp()
        this.api.shake(0.15)
      }
    }
    this.bolts = this.bolts.filter((b) => b.t < 1.15)

    // Choque con Pamaru: pisotón desde arriba = golpe; si no, daño
    const bx = this.box()
    if (p.x + 7 > bx.l && p.x - 7 < bx.r && p.y > bx.t && pTop < bx.b) {
      const fromAbove = (p.vy > 0 || p.stomping) && p.y < bx.t + 12
      if (fromAbove && this.inv <= 0) {
        this.hurt()
        this.api.bouncePlayer()
      } else if (!fromAbove && !p.invuln) this.api.hurtPlayer(this.x)
    }
  }

  draw(g: CanvasRenderingContext2D, ox: number, clock: number) {
    // Rayos (aviso: columna parpadeante; descarga: zigzag blanco)
    for (const b of this.bolts) {
      const x = Math.round(b.x + ox)
      if (b.t < 0.9) {
        if (Math.floor(clock * 14) % 2 === 0) {
          g.fillStyle = 'rgba(255, 200, 107, 0.35)'
          g.fillRect(x - 6, 0, 12, this.api.groundY)
          g.fillStyle = '#ffc86b'
          g.fillRect(x - 6, this.api.groundY - 2, 12, 2)
        }
      } else {
        g.fillStyle = '#ffffff'
        let yy = 0
        let xx = x
        while (yy < this.api.groundY) {
          const nx = x + (Math.random() - 0.5) * 10
          g.fillRect(Math.min(xx, nx), yy, Math.abs(nx - xx) + 3, 12)
          xx = nx
          yy += 12
        }
        g.fillStyle = 'rgba(156, 201, 255, 0.25)'
        g.fillRect(0, 0, 999, this.api.groundY)
      }
    }
    // Gotas
    g.fillStyle = '#9cc9ff'
    for (const d of this.drops) g.fillRect(Math.round(d.x + ox) - 1, Math.round(d.y), 3, 5)
    if (!this.alive) return
    // Cuerpo (parpadea al recibir un golpe)
    const flash = this.inv > 0 && Math.floor(this.inv * 14) % 2 === 0
    const img = flash || this.dying > 0 ? this.sprites.flash : this.phase === 3 ? this.sprites.angry : this.sprites.normal
    const wob = this.api.reducedMotion ? 0 : Math.round(Math.sin(this.t * 3) * 1.5)
    if (this.dying > 0) g.globalAlpha = Math.max(0, this.dying / 1.6)
    g.drawImage(img, Math.round(this.x + ox - W / 2), Math.round(this.y - H / 2 + wob))
    g.globalAlpha = 1
    // Barra de vida arriba
    const segW = 10
    const total = MAX_HP * (segW + 2)
    const sx = Math.round((256 - total) / 2)
    for (let i = 0; i < MAX_HP; i++) {
      g.fillStyle = '#0b1026'
      g.fillRect(sx + i * (segW + 2) - 1, 5, segW + 2, 7)
      g.fillStyle = i < this.hp ? (i < 3 ? '#ff3b3b' : i < 6 ? '#ffc86b' : '#ff4fa3') : '#2a2340'
      g.fillRect(sx + i * (segW + 2), 6, segW, 5)
    }
  }
}
