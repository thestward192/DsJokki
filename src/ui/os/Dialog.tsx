import { useEffect, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'

/**
 * Texto con efecto máquina de escribir (DESIGN §6.4). Con "reducir
 * movimiento" aparece entero. `skip` lo completa de golpe (botón A).
 */
export function Typewriter({ text, skip = false, onDone, speed = 28 }: { text: string; skip?: boolean; onDone?: () => void; speed?: number }) {
  const reduced = useAppStore((s) => s.reducedMotion)
  const [count, setCount] = useState(reduced ? text.length : 0)

  useEffect(() => {
    setCount(reduced ? text.length : 0)
  }, [text, reduced])

  useEffect(() => {
    if (skip) setCount(text.length)
  }, [skip, text])

  useEffect(() => {
    if (count >= text.length) {
      onDone?.()
      return
    }
    const id = window.setTimeout(() => setCount((c) => c + 1), speed)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, text, speed])

  return (
    <>
      {/* El texto completo para lectores de pantalla; el animado es decorativo */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, count)}</span>
    </>
  )
}

/** Caja de diálogo RPG con borde doble. Con `choices`, muestra ▶ en la elegida. */
export function DialogBox({
  text,
  choices,
  choice,
  done,
  onDone,
  onChoose,
  onTap,
}: {
  text: string
  choices?: string[]
  choice?: number
  done: boolean
  onDone: () => void
  onChoose?: (i: number) => void
  onTap?: () => void
}) {
  return (
    <div className="os-dialog" role="dialog" aria-live="polite" onClick={choices ? undefined : onTap}>
      <p className="os-dialog__text">
        <Typewriter text={text} skip={done} onDone={onDone} />
        {done && !choices && <span className="os-blink os-dialog__next" aria-hidden="true">▼</span>}
      </p>
      {choices && done && (
        <div className="os-dialog__choices" role="radiogroup">
          {choices.map((c, i) => (
            <button
              key={c}
              role="radio"
              aria-checked={choice === i}
              className={`os-choice${choice === i ? ' is-selected' : ''}`}
              onClick={(e) => {
                e.stopPropagation()
                onChoose?.(i)
              }}
            >
              <span className="os-cursor" aria-hidden="true">{choice === i ? '▶' : ' '}</span>
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
