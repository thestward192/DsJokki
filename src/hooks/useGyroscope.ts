import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type PermissionFn = () => Promise<'granted' | 'denied'>

/**
 * Parallax con el giroscopio en el celular (DESIGN §4): solo si el usuario
 * da permiso. En iOS el permiso se pide con el primer toque (lo exige el
 * navegador); en Android no hace falta permiso. Los navegadores solo dan
 * orientación en HTTPS, así que en `npm run dev` por la red local no funciona.
 *
 * Devuelve un vector (-1..1) con la inclinación relativa a la postura inicial.
 */
export function useGyroscope(enabled: boolean) {
  const value = useRef(new THREE.Vector2())
  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return
    let base: { beta: number; gamma: number } | null = null
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return
      if (!base) base = { beta: e.beta, gamma: e.gamma }
      const x = THREE.MathUtils.clamp((e.gamma - base.gamma) / 25, -1, 1)
      const y = THREE.MathUtils.clamp(-(e.beta - base.beta) / 25, -1, 1)
      value.current.set(x, y)
    }
    const start = () => window.addEventListener('deviceorientation', onOrient)
    const request = (DeviceOrientationEvent as unknown as { requestPermission?: PermissionFn }).requestPermission
    let onFirstTap: (() => void) | null = null
    if (typeof request === 'function') {
      onFirstTap = () => {
        request()
          .then((r) => r === 'granted' && start())
          .catch(() => {})
      }
      window.addEventListener('pointerdown', onFirstTap, { once: true })
    } else start()
    return () => {
      window.removeEventListener('deviceorientation', onOrient)
      if (onFirstTap) window.removeEventListener('pointerdown', onFirstTap)
    }
  }, [enabled])
  return value
}
