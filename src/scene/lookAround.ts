import { useEffect } from 'react'
import { useConsoleStore } from '../store/useConsoleStore'

/**
 * "Mirar alrededor" en pantallas verticales (celular): en vertical solo cabe
 * el centro de la habitación (mesa y ventanal), así que deslizando el dedo a
 * los lados la cámara gira y se ven el estante, el perchero, los pósters…
 *
 * Estado compartido (sin React: lo lee la cámara cada frame).
 */
export const look = {
  /** Giro deseado (rad, + = izquierda) y límite según la pantalla */
  yaw: 0,
  limit: 0,
  /** Hasta cuándo se ignoran los clics (el dedo estaba arrastrando) */
  suppressUntil: 0,
  /** Ya se arrastró alguna vez (oculta la pista) */
  used: false,
  listeners: new Set<() => void>(),
}

const DRAG_START = 10 // px antes de considerarlo arrastre (y no un toque)

function notify() {
  look.listeners.forEach((l) => l())
}

/**
 * Escucha los arrastres de dedo sobre el canvas. `enabled` = pantalla
 * vertical y consola cerrada. `radPerPx` = cuánto gira por píxel.
 */
export function useLookAroundGestures(canvas: HTMLElement | null, enabled: boolean, radPerPx: number, limit: number) {
  useEffect(() => {
    look.limit = enabled ? limit : 0
    if (!enabled) look.yaw = 0
  }, [enabled, limit])

  useEffect(() => {
    if (!canvas || !enabled) return
    let id: number | null = null
    let startX = 0
    let startYaw = 0
    let dragging = false

    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || id !== null) return
      if (useConsoleStore.getState().state !== 'closed') return
      id = e.pointerId
      startX = e.clientX
      startYaw = look.yaw
      dragging = false
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const dx = e.clientX - startX
      if (!dragging && Math.abs(dx) > DRAG_START) {
        dragging = true
        if (!look.used) {
          look.used = true
          notify()
        }
      }
      if (dragging) look.yaw = Math.max(-limit, Math.min(limit, startYaw + dx * radPerPx))
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      // Tras un arrastre, el "clic" que dispara el navegador no debe activar objetos
      if (dragging) look.suppressUntil = performance.now() + 350
      id = null
      dragging = false
    }
    // Clic en fase de captura: si venía de un arrastre, no llega a la escena
    const click = (e: MouseEvent) => {
      if (performance.now() < look.suppressUntil) {
        e.stopPropagation()
        e.preventDefault()
      }
    }

    canvas.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('click', click, true)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('click', click, true)
    }
  }, [canvas, enabled, radPerPx, limit])
}
