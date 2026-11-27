import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { consoleInput } from '../console/input'
import { useConsoleStore } from '../store/useConsoleStore'
import { useOsStore } from '../store/useOsStore'
import { useGameStore } from '../game/useGameStore'

/** Con la consola abierta y sin nada moviéndose: ~5 redibujados por segundo. */
const IDLE_INTERVAL = 200
/** Tras pulsar un botón, a tope durante este tiempo (animación de la tecla). */
const BUSY_AFTER_INPUT = 600

/**
 * Ahorro de GPU/batería con la consola abierta (sobre todo en celular).
 *
 * Con la consola encendida la cámara está quieta mirando a las pantallas,
 * cuya interfaz es HTML (no depende del 3D). Redibujar la habitación 60 veces
 * por segundo no aporta nada, así que se pasa a `frameloop="demand"`:
 *  - a tope mientras hay animaciones GSAP (cámara, tapa, botones) o justo
 *    después de pulsar un botón;
 *  - si no, unas 5 veces por segundo (la lluvia o las luces que asoman siguen
 *    vivas, a cámara lenta).
 * Al cerrar la consola vuelve el bucle normal. `onThrottle` avisa para pausar
 * el monitor de calidad (si no, creería que el aparato va lento).
 */
export function RenderThrottle({ onThrottle }: { onThrottle: (throttled: boolean) => void }) {
  const setFrameloop = useThree((s) => s.setFrameloop)
  const invalidate = useThree((s) => s.invalidate)
  const canvas = useThree((s) => s.gl.domElement)
  const on = useConsoleStore((s) => s.state === 'on')

  useEffect(() => {
    if (!on) {
      setFrameloop('always')
      onThrottle(false)
      return
    }
    onThrottle(true)
    setFrameloop('demand')
    let lastInput = performance.now()
    let last = 0
    let raf = 0
    // En el JUEGO las teclas son de Pamaru: no despiertan el 3D
    const unsub = consoleInput.subscribe(() => {
      if (useOsStore.getState().view !== 'juego') lastInput = performance.now()
    })
    const onPointer = () => {
      lastInput = performance.now()
    }
    // Solo los toques sobre el 3D (botones de la consola); la interfaz de las pantallas es HTML
    canvas.addEventListener('pointerdown', onPointer)
    const tick = (now: number) => {
      const busy = gsap.globalTimeline.getChildren(true, true, false).length > 0 || now - lastInput < BUSY_AFTER_INPUT
      // Juego a pantalla completa: el 3D no se ve, no se redibuja nada
      const hidden = useGameStore.getState().fullscreen
      if (busy || (!hidden && now - last >= IDLE_INTERVAL)) {
        last = now
        invalidate()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      unsub()
      canvas.removeEventListener('pointerdown', onPointer)
      setFrameloop('always')
    }
  }, [on, setFrameloop, invalidate, onThrottle, canvas])

  return null
}
