import type { ReactNode } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { useSettingsStore } from '../../store/useSettingsStore'
import './os.css'

/**
 * Contenedor de 320×240 px de cada pantalla. Aplica los ajustes de
 * accesibilidad (fuente legible, texto grande, contraste, movimiento)
 * y el overlay de scanlines + viñeta (DESIGN §7).
 */
export function ScreenFrame({ children, label }: { children: ReactNode; label: string }) {
  const plainFont = useSettingsStore((s) => s.plainFont)
  const largeText = useSettingsStore((s) => s.largeText)
  const contrast = useSettingsStore((s) => s.highContrast)
  const reduced = useAppStore((s) => s.reducedMotion)

  const cls = [
    'os-screen',
    plainFont && 'os--plain',
    largeText && 'os--large',
    contrast && 'os--contrast',
    reduced && 'os--still',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section className={cls} aria-label={label}>
      {children}
      <div className="os-scanlines" aria-hidden="true" />
    </section>
  )
}
