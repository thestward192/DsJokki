import { useMemo } from 'react'
import { makeCanvasTexture } from './canvasTexture'

let shared: ReturnType<typeof makeCanvasTexture> | null = null
function blobTexture() {
  if (!shared) {
    shared = makeCanvasTexture(64, 64, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      g.addColorStop(0, 'rgba(5,8,26,1)')
      g.addColorStop(0.6, 'rgba(5,8,26,0.5)')
      g.addColorStop(1, 'rgba(5,8,26,0)')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    })
  }
  return shared
}

/**
 * Sombra falsa bajo un objeto (plano con degradado radial). Sustituye a las
 * sombras dinámicas en media/baja y en celular; en alta suma contacto.
 */
export function BlobShadow({ width, depth, opacity = 0.5 }: { width: number; depth: number; opacity?: number }) {
  const map = useMemo(() => blobTexture(), [])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.0015, 0]} renderOrder={1}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}
