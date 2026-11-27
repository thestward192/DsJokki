import { create } from 'zustand'
import { sfx } from '../audio/sfx'
import type { ConsoleButton } from '../console/input'
import { copy } from '../data/copy'
import { isAvailable, songAvailableOn, songs, type Platform } from '../data/songs'
import { formatPrice, openExternal, products, SHOP_URL, socials } from '../data/links'
import { useAppStore, type Quality } from './useAppStore'
import { useConsoleStore } from './useConsoleStore'
import { usePlayerStore } from './usePlayerStore'
import { getGame } from '../game/Game'
import { useGameStore } from '../game/useGameStore'
import { rewardUnlocked } from '../game/reward'
import { loadSecretUnlocked, saveSecretUnlocked, SECRET_CODE } from '../data/secret'
import { CONSOLE_COLORS, useSettingsStore, type ConsoleColor } from './useSettingsStore'

// ─────────────────────────── Modelo ───────────────────────────

/** Orden de la cuadrícula 3×3 de JOKKI OS (DESIGN §6.4). */
export const HOME_APPS = ['disco', 'lista', 'diario', 'tienda', 'jokki', 'ajustes', 'secreto', 'juego', 'redes'] as const
export type AppId = (typeof HOME_APPS)[number]
export type View = 'warning' | 'home' | 'player' | AppId

/** Diálogo estilo RPG. `choices` lo convierte en pregunta (◀ ▶ + A). */
export interface Dialog {
  text: string
  choices?: string[]
  choice?: number
  /** Qué hacer al confirmar una opción */
  action?: { type: 'play-song'; song: number } | { type: 'play-album' } | { type: 'buy'; url: string }
  /** El efecto máquina de escribir terminó */
  done: boolean
}

/** Filas de AJUSTES */
export const SETTINGS_ROWS = ['color', 'sfx', 'plainFont', 'largeText', 'contrast', 'reduceMotion', 'quality'] as const
export type SettingsRow = (typeof SETTINGS_ROWS)[number]
const QUALITY_OPTIONS: (Quality | 'auto')[] = ['auto', 'alta', 'media', 'baja']
const COLOR_KEYS = Object.keys(CONSOLE_COLORS) as ConsoleColor[]

interface OsState {
  view: View
  homeIndex: number
  /** Cursor dentro de la app abierta */
  index: number
  dialog: Dialog | null
  seenWarning: boolean
  /** Cambia en cada cambio de pantalla: dispara la transición CSS */
  transition: number
  /** Desbloqueo de la app ??? (fase 10) */
  secretUnlocked: boolean

  input: (b: ConsoleButton) => void
  /** Toque/clic directo en un elemento: si ya estaba seleccionado, confirma */
  pointerSelect: (i: number) => void
  /** Toque en la pantalla (aviso / diálogo) */
  tapScreen: () => void
  dialogDone: () => void
  /** Al encender la consola */
  boot: () => void
  /** Ir directamente al reproductor (desde "Ahora suena") */
  openPlayer: () => void
  /** Al encender, ir al reproductor en vez de al inicio */
  bootToPlayer: boolean
}

// ─────────────────────────── Ayudas ───────────────────────────

const listLength = (view: View): number => {
  switch (view) {
    case 'lista':
    case 'diario':
      return songs.length
    case 'tienda':
      return products.length
    case 'redes':
      return socials.length
    case 'ajustes':
      return SETTINGS_ROWS.length
    default:
      return 1
  }
}

const platformLabel = (p: Platform) => (p === 'youtube' ? copy.common.youtube : copy.common.spotify)

function info(text: string): Dialog {
  return { text, done: false }
}

function platformDialog(text: string, action: Dialog['action']): Dialog {
  const pref = useSettingsStore.getState().platform
  return {
    text: `${text} ${copy.common.platformQuestion}`,
    choices: [copy.common.youtube, copy.common.spotify],
    choice: pref === 'youtube' ? 0 : 1,
    action,
    done: false,
  }
}

/** Cambia el valor de una fila de AJUSTES. dir = +1 / -1 */
function changeSetting(row: SettingsRow, dir: number) {
  const s = useSettingsStore.getState()
  const cycle = <T,>(list: T[], current: T) => list[(list.indexOf(current) + dir + list.length) % list.length]
  switch (row) {
    case 'color':
      // El color Pamaru es el premio del juego: solo entra en el ciclo si se ganó
      s.set('consoleColor', cycle(COLOR_KEYS.filter((k) => k !== 'pamaru' || rewardUnlocked()), s.consoleColor))
      break
    case 'sfx':
      s.set('sfx', !s.sfx)
      break
    case 'plainFont':
      s.set('plainFont', !s.plainFont)
      break
    case 'largeText':
      s.set('largeText', !s.largeText)
      break
    case 'contrast':
      s.set('highContrast', !s.highContrast)
      break
    case 'reduceMotion':
      s.set('reduceMotion', !s.reduceMotion)
      break
    case 'quality': {
      const app = useAppStore.getState()
      const current: Quality | 'auto' = app.qualityForced ? app.quality : 'auto'
      const next = cycle(QUALITY_OPTIONS, current)
      app.forceQuality(next === 'auto' ? null : next)
      break
    }
  }
}

export function currentQualityOption(): Quality | 'auto' {
  const app = useAppStore.getState()
  return app.qualityForced ? app.quality : 'auto'
}

/** Últimos botones pulsados (para detectar la combinación secreta) */
const codeBuffer: ConsoleButton[] = []

// ─────────────────────────── Store ───────────────────────────

export const useOsStore = create<OsState>((set, get) => {
  const go = (view: View, index = 0) => set((s) => ({ view, index, dialog: null, transition: s.transition + 1 }))
  const openDialog = (dialog: Dialog) => set({ dialog })
  const closeDialog = () => set({ dialog: null })

  /** Resolución de un diálogo con opciones */
  const confirmDialog = (d: Dialog) => {
    if (!d.action || d.choice === undefined) return closeDialog()
    // TIENDA: "SÍ" abre la página de ese producto en la tienda (otra pestaña)
    if (d.action.type === 'buy') {
      if (d.choice !== 0) return closeDialog()
      openExternal(d.action.url)
      openDialog(info(copy.tienda.opening))
      return
    }
    const platform: Platform = d.choice === 0 ? 'youtube' : 'spotify'
    useSettingsStore.getState().set('platform', platform)
    const player = usePlayerStore.getState()
    const other: Platform = platform === 'youtube' ? 'spotify' : 'youtube'
    let ok: boolean
    let otherHasIt: boolean
    if (d.action.type === 'play-song') {
      const song = songs[d.action.song]
      ok = player.playSong(d.action.song, platform)
      otherHasIt = songAvailableOn(song, other)
    } else {
      ok = player.playAlbum(platform)
      otherHasIt = songs.some((s) => songAvailableOn(s, other))
    }
    if (ok) {
      go('player')
      return
    }
    // Sin ID en esa plataforma: "Próximamente" (o sugerir la otra si allí sí está)
    openDialog(info(otherHasIt ? copy.player.tryOther(platformLabel(platform), platformLabel(other)) : copy.common.soonLong))
  }

  const openApp = (app: AppId) => {
    if (app === 'secreto' && !get().secretUnlocked) {
      sfx.button()
      openDialog(info(copy.common.locked))
      return
    }
    sfx.confirm()
    go(app)
  }

  /** A dentro de cada app */
  const confirmInApp = (view: AppId, index: number) => {
    switch (view) {
      case 'disco':
        sfx.confirm()
        openDialog(platformDialog(copy.disco.question, { type: 'play-album' }))
        break
      case 'lista': {
        sfx.confirm()
        openDialog(platformDialog(`«${songs[index].title}».`, { type: 'play-song', song: index }))
        break
      }
      case 'tienda': {
        // Confirmar antes de salir del sitio; agotado → ofrecer verlo igualmente
        const p = products[index]
        sfx.confirm()
        if (!p) {
          openExternal(SHOP_URL)
          break
        }
        openDialog({
          text: p.soldOut ? copy.tienda.soldOutQuestion(p.name) : copy.tienda.buyQuestion(p.name, formatPrice(p)),
          choices: [copy.tienda.yes, copy.tienda.no],
          choice: 0,
          action: { type: 'buy', url: p.url },
          done: false,
        })
        break
      }
      case 'redes': {
        const link = socials[index]
        sfx.confirm()
        if (isAvailable(link.url)) openExternal(link.url)
        else openDialog(info(copy.common.soonLong))
        break
      }
      case 'ajustes':
        sfx.cursor()
        changeSetting(SETTINGS_ROWS[index], +1)
        break
      case 'diario':
        // A = página siguiente
        sfx.cursor()
        set({ index: (index + 1) % listLength(view) })
        break
      default:
        break
    }
  }

  const moveCursor = (delta: number) => {
    const { view, index } = get()
    const len = listLength(view)
    if (len <= 1) return
    const next = Math.min(len - 1, Math.max(0, index + delta))
    if (next !== index) {
      sfx.cursor()
      set({ index: next })
    }
  }

  return {
    view: 'warning',
    homeIndex: 0,
    index: 0,
    dialog: null,
    seenWarning: false,
    transition: 0,
    secretUnlocked: loadSecretUnlocked(),

    bootToPlayer: false,

    openPlayer: () => {
      if (useConsoleStore.getState().state === 'on') go('player')
      else {
        set({ bootToPlayer: true })
        useConsoleStore.getState().open()
      }
    },

    boot: () => {
      if (get().bootToPlayer) {
        set({ bootToPlayer: false, seenWarning: true })
        go('player')
        return
      }
      // El aviso con humor solo la primera vez de cada visita
      if (get().seenWarning) go('home')
      else set((s) => ({ view: 'warning', dialog: null, transition: s.transition + 1 }))
    },

    dialogDone: () => {
      const d = get().dialog
      if (d && !d.done) set({ dialog: { ...d, done: true } })
    },

    tapScreen: () => {
      const { view, dialog } = get()
      if (view === 'warning') {
        sfx.confirm()
        set({ seenWarning: true })
        go('home')
      } else if (dialog && !dialog.choices) {
        if (!dialog.done) get().dialogDone()
        else closeDialog()
      }
    },

    pointerSelect: (i) => {
      const { view, homeIndex, index, dialog } = get()
      if (dialog || view === 'warning') return get().tapScreen()
      if (view === 'home') {
        if (i === homeIndex) openApp(HOME_APPS[i])
        else {
          sfx.cursor()
          set({ homeIndex: i })
        }
        return
      }
      if (view === 'player') {
        const p = usePlayerStore.getState()
        sfx.confirm()
        if (i === 0) p.prev()
        else if (i === 1) p.toggle()
        else p.next()
        return
      }
      if (i === index) confirmInApp(view, i)
      else {
        sfx.cursor()
        set({ index: i })
      }
    },

    input: (b) => {
      const consoleState = useConsoleStore.getState()
      // Durante el logo de arranque cualquier botón lo salta
      if (consoleState.state === 'booting') {
        consoleState.setState('on')
        return
      }
      if (consoleState.state !== 'on') return

      // ── Combinación secreta (fase 10): se comprueba antes que nada ──
      // El último botón (B) se "consume" para que no cierre la consola.
      codeBuffer.push(b)
      if (codeBuffer.length > SECRET_CODE.length) codeBuffer.shift()
      if (codeBuffer.length === SECRET_CODE.length && codeBuffer.every((x, i) => x === SECRET_CODE[i])) {
        codeBuffer.length = 0
        const first = !get().secretUnlocked
        saveSecretUnlocked()
        sfx.secret()
        set((s) => ({ secretUnlocked: true, view: 'secreto', index: 0, transition: s.transition + 1, dialog: info(first ? copy.secret.unlocked : copy.secret.again) }))
        return
      }

      const { view, dialog, homeIndex, index } = get()

      // ── Diálogo abierto: tiene prioridad ──
      if (dialog) {
        if (!dialog.done && (b === 'A' || b === 'B')) return get().dialogDone()
        if (dialog.choices) {
          if (b === 'left' || b === 'right' || b === 'SELECT') {
            const n = dialog.choices.length
            sfx.cursor()
            set({ dialog: { ...dialog, choice: ((dialog.choice ?? 0) + (b === 'left' ? -1 : 1) + n) % n } })
          } else if (b === 'A') {
            sfx.confirm()
            confirmDialog(dialog)
          } else if (b === 'B') {
            sfx.button()
            closeDialog()
          }
        } else if (b === 'A' || b === 'B') {
          closeDialog()
        }
        return
      }

      // ── JUEGO: los botones son de Pamaru; B sale (o cierra la pantalla completa) ──
      if (view === 'juego') {
        if (b === 'B') {
          const gs = useGameStore.getState()
          if (gs.fullscreen) gs.setFullscreen(false)
          else {
            sfx.button()
            go('home')
          }
        } else getGame().press(b)
        return
      }

      // ── Aviso de arranque: cualquier botón continúa ──
      if (view === 'warning') return get().tapScreen()

      // ── Globales ──
      if (b === 'START') {
        sfx.confirm()
        openDialog(platformDialog(copy.disco.question, { type: 'play-album' }))
        return
      }
      if (b === 'SELECT') {
        const s = useSettingsStore.getState()
        const next: Platform = s.platform === 'youtube' ? 'spotify' : 'youtube'
        s.set('platform', next)
        sfx.cursor()
        openDialog(info(copy.common.platformChanged(platformLabel(next))))
        return
      }

      // ── Pantalla de inicio: cuadrícula 3×3 ──
      if (view === 'home') {
        const col = homeIndex % 3
        const row = Math.floor(homeIndex / 3)
        let next = homeIndex
        if (b === 'left' && col > 0) next--
        if (b === 'right' && col < 2) next++
        if (b === 'up' && row > 0) next -= 3
        if (b === 'down' && row < 2) next += 3
        if (next !== homeIndex) {
          sfx.cursor()
          set({ homeIndex: next })
        } else if (b === 'A') openApp(HOME_APPS[homeIndex])
        else if (b === 'B') {
          // B en el menú principal cierra la consola (§6.2)
          sfx.button()
          useConsoleStore.getState().close()
        }
        return
      }

      // ── Reproductor (controles propios, DESIGN §6.6) ──
      if (view === 'player') {
        const p = usePlayerStore.getState()
        if (b === 'B') {
          sfx.button()
          go('home')
        } else if (b === 'A') {
          sfx.confirm()
          p.toggle()
        } else if (b === 'left') {
          sfx.cursor()
          p.prev()
        } else if (b === 'right') {
          sfx.cursor()
          p.next()
        } else if (b === 'up' || b === 'down') {
          sfx.cursor()
          p.seekBy(b === 'up' ? 10 : -10)
        }
        return
      }

      // ── Dentro de una app ──
      if (b === 'B') {
        sfx.button()
        go('home')
        return
      }
      if (view === 'ajustes' && (b === 'left' || b === 'right')) {
        sfx.cursor()
        changeSetting(SETTINGS_ROWS[index], b === 'left' ? -1 : 1)
        return
      }
      if (view === 'diario') {
        if (b === 'left' || b === 'up') return moveCursor(-1)
        if (b === 'right' || b === 'down') return moveCursor(1)
      }
      if (b === 'up') return moveCursor(-1)
      if (b === 'down') return moveCursor(1)
      if (b === 'A') confirmInApp(view, index)
    },
  }
})

// Premio del juego (21 notas): desbloquea también la app ??? sin la combinación
useGameStore.subscribe((s, prev) => {
  if (s.newReward && !prev.newReward) useOsStore.setState({ secretUnlocked: true })
})
