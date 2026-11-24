import { useMemo } from 'react'
import { copy } from '../../data/copy'
import { openExternal, products } from '../../data/links'
import { palette } from '../../data/palette'
import { BlobShadow } from '../../scene/BlobShadow'
import { ToonMaterial } from '../../scene/ToonMaterial'
import { HoverOutline, Interactive } from './Interactive'
import { coverTexture } from './textures'

const SIZE = 0.31 // funda de 12"

/** Vinilo del disco apoyado de pie, con el disco asomando. Clic → tienda. */
export function Vinyl() {
  const cover = useMemo(() => coverTexture(), [])
  const url = products.find((p) => p.id === 'vinilo')!.url

  return (
    <Interactive label={copy.desk.vinyl} onActivate={() => openExternal(url)} tooltipY={0.4}>
      <BlobShadow width={SIZE * 1.1} depth={0.12} opacity={0.4} />
      <group rotation-x={-0.18}>
        {/* Funda */}
        <mesh position={[0, SIZE / 2, 0]}>
          <boxGeometry args={[SIZE, SIZE, 0.006]} />
          <meshStandardMaterial attach="material-0" color={palette.nightDeep} />
          <meshStandardMaterial attach="material-1" color={palette.nightDeep} />
          <meshStandardMaterial attach="material-2" color={palette.nightDeep} />
          <meshStandardMaterial attach="material-3" color={palette.nightDeep} />
          <meshStandardMaterial attach="material-4" map={cover} roughness={0.6} />
          <meshStandardMaterial attach="material-5" color="#1d2a5c" />
          <HoverOutline />
        </mesh>
        {/* Disco asomando por el lado */}
        <mesh position={[SIZE * 0.22, SIZE / 2, -0.006]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[SIZE * 0.48, SIZE * 0.48, 0.003, 40]} />
          <ToonMaterial color="#111" />
        </mesh>
        <mesh position={[SIZE * 0.22, SIZE / 2, -0.004]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[SIZE * 0.16, SIZE * 0.16, 0.004, 24]} />
          <ToonMaterial color={palette.orange} />
        </mesh>
      </group>
    </Interactive>
  )
}
