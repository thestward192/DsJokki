import type { ReactNode } from 'react'
import { Html } from '@react-three/drei'
import { POCKET } from './dims'

/** Resolución de la interfaz de cada pantalla (CSS px, 4:3). */
export const UI_W = 320
export const UI_H = 240

/*
 * drei <Html transform> dibuja 1 px CSS = 1/40 unidades (distanceFactor 10).
 * Escalamos para que 320 px ocupen exactamente el ancho de la pantalla 3D.
 *
 * Nitidez: la UI se maqueta a 320×240 pero se dibuja al doble (zoom: 2) y la
 * escala 3D se divide entre 2. Chrome rasteriza la capa al tamaño del DOM, así
 * que el texto queda nítido aunque la pantalla se vea más grande que 320 px.
 */
const PX = 10 / 400
const RENDER_ZOOM = 2
const SCALE = POCKET.screen.w / (UI_W * PX * RENDER_ZOOM)

/**
 * Coloca HTML sobre una pantalla de la consola (DESIGN §7). Mismo marco que
 * <Screen>: mirando a +y local. Solo se monta con la consola encendida.
 */
export function ScreenHtml({ children }: { children: ReactNode }) {
  return (
    <Html
      transform
      position={[0, 0.0012, 0]}
      // Un pelo menos de 90°: Chrome no pinta capas CSS 3D giradas exactamente 90°
      rotation-x={-Math.PI / 2 + 0.002}
      scale={SCALE}
      zIndexRange={[40, 0]}
      wrapperClass="screen-html"
    >
      <div style={{ zoom: RENDER_ZOOM }}>{children}</div>
    </Html>
  )
}
