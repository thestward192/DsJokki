import { useMemo } from 'react'
import { copy } from '../../data/copy'
import { openExternal, products } from '../../data/links'
import { HoverOutline, Interactive } from './Interactive'
import { stickerTexture } from './textures'

const STICKERS: { kind: 'gato' | 'estrella' | 'sol'; x: number; z: number; r: number; size: number }[] = [
  { kind: 'gato', x: 0, z: 0, r: 0.3, size: 0.075 },
  { kind: 'sol', x: 0.08, z: -0.03, r: -0.4, size: 0.06 },
  { kind: 'estrella', x: 0.045, z: 0.05, r: 0.9, size: 0.055 },
]

/** Stickers pegados en la mesa (los mismos de la tienda). Clic → tienda. */
export function Stickers() {
  const textures = useMemo(() => STICKERS.map((s) => stickerTexture(s.kind)), [])
  const url = products.find((p) => p.id === 'stickers')!.url

  return (
    <Interactive label={copy.desk.stickers} onActivate={() => openExternal(url)} lift={0.004}>
      {STICKERS.map((s, i) => (
        <mesh key={s.kind} position={[s.x, 0.0018 + i * 0.0004, s.z]} rotation={[-Math.PI / 2, 0, s.r]}>
          <planeGeometry args={[s.size, s.size]} />
          <meshStandardMaterial map={textures[i]} transparent alphaTest={0.4} roughness={0.5} />
          <HoverOutline thickness={0.002} />
        </mesh>
      ))}
    </Interactive>
  )
}
