import { useEffect, useMemo } from 'react'
import { makeSkylineTexture, type SkylineOptions } from './skylineTexture'

interface Props {
  /** Profundidad (z). Cuanto más lejos, menos se mueve con el parallax. */
  z: number
  /** Ancho y alto del plano en metros; la base queda en `bottom`. */
  size: [number, number]
  bottom: number
  options: SkylineOptions
}

/** Una capa de la ciudad: un plano con la silueta de edificios en canvas. */
export function SkylineLayer({ z, size, bottom, options }: Props) {
  const texture = useMemo(() => makeSkylineTexture(options), [options])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={[0, bottom + size[1] / 2, z]}>
      <planeGeometry args={size} />
      {/* alphaTest en vez de transparencia: sin problemas de orden y más barato */}
      <meshBasicMaterial map={texture} alphaTest={0.5} fog={false} toneMapped={false} />
    </mesh>
  )
}
