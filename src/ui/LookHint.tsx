import { useEffect, useState, useSyncExternalStore } from 'react'
import { look } from '../scene/lookAround'
import { useAppStore } from '../store/useAppStore'
import { useBootStore } from '../store/useBootStore'
import { useConsoleStore } from '../store/useConsoleStore'

const KEY = 'jokki.lookHint'
const SHOW_MS = 7000

const seen = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}
const markSeen = () => {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    /* sin almacenamiento: se volverá a mostrar, no pasa nada */
  }
}

const subscribe = (cb: () => void) => {
  look.listeners.add(cb)
  return () => look.listeners.delete(cb)
}

/**
 * Pista "◀ Desliza para mirar ▶" en celular vertical, la primera vez:
 * desaparece al deslizar, a los pocos segundos o al abrir la consola.
 */
export function LookHint() {
  const isMobile = useAppStore((s) => s.isMobile)
  const loaded = useBootStore((s) => s.firstFrame)
  const closed = useConsoleStore((s) => s.state === 'closed')
  const used = useSyncExternalStore(subscribe, () => look.used)
  const [portrait, setPortrait] = useState(() => window.innerWidth < window.innerHeight)
  const [expired, setExpired] = useState(seen)

  useEffect(() => {
    const onResize = () => setPortrait(window.innerWidth < window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const visible = isMobile && portrait && loaded && closed && !used && !expired

  useEffect(() => {
    if (!visible) return
    markSeen()
    const id = window.setTimeout(() => setExpired(true), SHOW_MS)
    return () => window.clearTimeout(id)
  }, [visible])

  if (!visible) return null
  return (
    <div className="look-hint" aria-hidden="true">
      <span className="look-hint__arrow">◀</span> Desliza para mirar <span className="look-hint__arrow">▶</span>
    </div>
  )
}
