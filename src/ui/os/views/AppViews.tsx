import { useEffect, useRef, useState, type ReactNode } from 'react'
import { copy } from '../../../data/copy'
import { formatPrice, products, socials } from '../../../data/links'
import { album, isAvailable as isAvailableUrl, songs } from '../../../data/songs'
import { useAppStore } from '../../../store/useAppStore'
import { currentQualityOption, SETTINGS_ROWS, useOsStore, type AppId, type SettingsRow } from '../../../store/useOsStore'
import { CONSOLE_COLORS, useSettingsStore } from '../../../store/useSettingsStore'
import { PixelIcon } from '../PixelIcon'
import { rewardUnlocked, totalNotes } from '../../../game/reward'
import { FullscreenButton, GameControls, GameHud, GameMessage, PauseButton, useGameKeys } from '../../../game/GameUi'

/** Cabecera de cada app: barra fija arriba con el título y el botón B (volver). */
export function AppHeader({ title, jp }: { title: string; jp?: string }) {
  return (
    <header className="os-header">
      <span className="os-tab">{jp ?? title}</span>
      <button className="os-header__back" onClick={() => useOsStore.getState().input('B')} aria-label="Volver (botón B)">
        <span className="os-key" aria-hidden="true">B</span>
        {copy.common.back}
      </button>
    </header>
  )
}

/**
 * Lista tipo "inventario" con cursor ▶ parpadeante y fila elegida en
 * naranja (DESIGN §6.4). Hace scroll para que la fila elegida se vea.
 */
function MenuList({ items, label }: { items: ReactNode[]; label: string }) {
  const index = useOsStore((s) => s.index)
  const pointerSelect = useOsStore((s) => s.pointerSelect)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const el = listRef.current?.children[index] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [index])

  return (
    <ul ref={listRef} className="os-list" role="listbox" aria-label={label}>
      {items.map((item, i) => (
        <li key={i} role="option" aria-selected={i === index}>
          <button className={`os-row${i === index ? ' is-selected' : ''}`} onClick={() => pointerSelect(i)}>
            <span className="os-cursor" aria-hidden="true">
              {i === index ? <span className="os-blink">▶</span> : ' '}
            </span>
            {item}
          </button>
        </li>
      ))}
    </ul>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')

function ListaView() {
  return (
    <>
      <AppHeader title={copy.apps.lista.label} jp={copy.lista.tab} />
      <MenuList
        label="Canciones"
        items={songs.map((s) => (
          <>
            <span className="os-row__num">{pad(s.n)}</span>
            <span className="os-row__note" aria-hidden="true">♪</span>
            <span className="os-row__title">{s.title}</span>
          </>
        ))}
      />
    </>
  )
}

function DiscoView() {
  const pointerSelect = useOsStore((s) => s.pointerSelect)
  return (
    <>
      <AppHeader title={copy.disco.title} />
      <div className="os-center">
        <p className="os-big">{album.title}</p>
        <p className="os-dim">
          {album.artist} · {copy.disco.tracks}
        </p>
        <button className="os-row is-selected os-cta" onClick={() => pointerSelect(0)}>
          {copy.disco.playAll}
        </button>
      </div>
    </>
  )
}

function DiarioView() {
  return (
    <>
      <AppHeader title={copy.diario.title} />
      <MenuList label="Páginas del diario" items={songs.map((s) => <span className="os-row__title">{`Día ${s.n} · ${s.title}`}</span>)} />
      <footer className="os-footer">{copy.diario.nav}</footer>
    </>
  )
}

function TiendaView() {
  return (
    <>
      <AppHeader title={copy.tienda.title} />
      <MenuList
        label="Productos"
        items={products.map((p) => (
          <>
            <span className="os-row__title">{p.name}</span>
            <span className={`os-row__meta${p.soldOut ? ' os-soldout' : ''}`}>{p.soldOut ? copy.tienda.soldOut : formatPrice(p)}</span>
          </>
        ))}
      />
      <footer className="os-footer">{copy.tienda.cta}</footer>
    </>
  )
}

function JokkiView() {
  return (
    <>
      <AppHeader title={copy.jokki.name} />
      <div className="os-profile">
        <ul className="os-stats">
          {copy.jokki.stats.map((s) => (
            <li key={s.label}>
              <span className="os-stats__label">{s.label}</span>
              <span className="os-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={s.value} aria-label={s.label}>
                <span className="os-bar__fill" style={{ width: `${s.value}%` }} />
              </span>
              <span className="os-stats__value">{s.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/**
 * JUEGO (pantalla de abajo): corazones, notas y tiempo, el mensaje de estado
 * y los botones táctiles. El juego en sí se dibuja en la pantalla de arriba.
 */
function JuegoView() {
  useGameKeys()
  return (
    <div className="game-panel">
      <header className="os-header">
        <span className="os-tab">{copy.juego.title}</span>
        <span className="game-panel__tools">
          <PauseButton />
          <FullscreenButton />
          <button className="os-header__back" onClick={() => useOsStore.getState().input('B')} aria-label="Salir del juego (botón B)">
            <span className="os-key" aria-hidden="true">B</span>
            {copy.common.back}
          </button>
        </span>
      </header>
      <GameHud />
      <div className="game-panel__msg">
        <GameMessage />
      </div>
      <GameControls compact />
    </div>
  )
}

function RedesView() {
  return (
    <>
      <AppHeader title={copy.redes.title} />
      <MenuList
        label="Redes"
        items={socials.map((s) => (
          <>
            <span className="os-row__title">{s.label}</span>
            <span className="os-row__meta">{isAvailableUrl(s.url) ? s.handle : copy.common.soon}</span>
          </>
        ))}
      />
    </>
  )
}

function settingValue(row: SettingsRow): string {
  const s = useSettingsStore.getState()
  const yes = (v: boolean) => (v ? copy.ajustes.on : copy.ajustes.off)
  switch (row) {
    case 'color':
      return CONSOLE_COLORS[s.consoleColor].label
    case 'sfx':
      return yes(s.sfx)
    case 'plainFont':
      return yes(s.plainFont)
    case 'largeText':
      return yes(s.largeText)
    case 'contrast':
      return yes(s.highContrast)
    case 'reduceMotion':
      return yes(s.reduceMotion)
    case 'quality':
      return currentQualityOption().toUpperCase()
  }
}

const SETTING_LABELS: Record<SettingsRow, string> = {
  color: copy.ajustes.color,
  sfx: copy.ajustes.sfx,
  plainFont: copy.ajustes.plainFont,
  largeText: copy.ajustes.largeText,
  contrast: copy.ajustes.contrast,
  reduceMotion: copy.ajustes.reduceMotion,
  quality: copy.ajustes.quality,
}

function AjustesView() {
  // Re-render cuando cambie cualquier ajuste o la calidad
  useSettingsStore()
  useAppStore((s) => s.quality + String(s.qualityForced))
  return (
    <>
      <AppHeader title={copy.ajustes.title} />
      <MenuList
        label="Ajustes"
        items={SETTINGS_ROWS.map((row) => (
          <>
            <span className="os-row__title">{SETTING_LABELS[row]}</span>
            <span className="os-row__meta">◀ {settingValue(row)} ▶</span>
          </>
        ))}
      />
      <footer className="os-footer">{copy.ajustes.hint}</footer>
    </>
  )
}

/**
 * App ??? (fase 10): solo se llega con la combinación secreta. El contenido
 * exclusivo lo define el cliente (PENDIENTE); mientras, "Próximamente…" con
 * el gato guiñando un ojo.
 */
function SecretView() {
  const reduced = useAppStore((s) => s.reducedMotion)
  const [wink, setWink] = useState(false)
  useEffect(() => {
    if (reduced) {
      setWink(true)
      return
    }
    const id = window.setInterval(() => setWink((w) => !w), 1400)
    return () => window.clearInterval(id)
  }, [reduced])
  // Premio del juego de Pamaru (21 notas): el billete a Tokio completo
  if (rewardUnlocked()) {
    return (
      <>
        <AppHeader title={copy.secret.title} />
        <div className="os-center os-secret">
          <div className="os-ticket" aria-label={copy.secret.rewardTitle}>
            <span className="os-ticket__head">✈ {copy.secret.rewardTitle}</span>
            <span>PAMARU → 東京</span>
            <span className="os-dim">ASIENTO 21 · ♪ 21/21</span>
          </div>
          <p className="os-small">{copy.secret.rewardText}</p>
          <p className="os-small os-dim">{copy.secret.rewardColor}</p>
        </div>
      </>
    )
  }
  return (
    <>
      <AppHeader title={copy.secret.title} />
      <div className="os-center os-secret">
        <PixelIcon name={wink ? 'gatoWink' : 'gato'} size={64} title="El gato te guiña un ojo" />
        <p className="os-big">{copy.secret.soon}</p>
        <p className="os-dim">{copy.secret.teaser}</p>
        <p className="os-small os-dim">{copy.secret.progress(totalNotes())}</p>
      </div>
    </>
  )
}

export function AppView({ view }: { view: AppId }) {
  switch (view) {
    case 'lista':
      return <ListaView />
    case 'disco':
      return <DiscoView />
    case 'diario':
      return <DiarioView />
    case 'tienda':
      return <TiendaView />
    case 'jokki':
      return <JokkiView />
    case 'juego':
      return <JuegoView />
    case 'redes':
      return <RedesView />
    case 'ajustes':
      return <AjustesView />
    case 'secreto':
      return <SecretView />
  }
}
