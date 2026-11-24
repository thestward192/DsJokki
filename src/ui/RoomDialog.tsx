import { useEffect, useState } from 'react'
import { sfx } from '../audio/sfx'
import { useRoomStore } from '../store/useRoomStore'
import { Typewriter } from './os/Dialog'

/**
 * Caja de diálogo RPG sobre la habitación (DESIGN §5.1, billete de avión).
 * Se cierra con clic, Enter, Espacio o Escape. Mismo estilo que JOKKI OS.
 */
export function RoomDialog() {
  const text = useRoomStore((s) => s.dialog)
  const close = useRoomStore((s) => s.closeDialog)
  const [done, setDone] = useState(false)

  useEffect(() => setDone(false), [text])

  useEffect(() => {
    if (!text) return
    const onKey = (e: KeyboardEvent) => {
      if (!['Enter', ' ', 'Escape'].includes(e.key)) return
      e.preventDefault()
      if (!done && e.key !== 'Escape') setDone(true)
      else {
        sfx.button()
        close()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [text, done, close])

  if (!text) return null

  return (
    <div className="room-dialog" role="dialog" aria-live="polite">
      <button
        className="room-dialog__box"
        onClick={() => {
          if (!done) setDone(true)
          else {
            sfx.button()
            close()
          }
        }}
      >
        <Typewriter text={text} skip={done} onDone={() => setDone(true)} />
        {done && <span className="room-dialog__next" aria-hidden="true">▼</span>}
      </button>
    </div>
  )
}
