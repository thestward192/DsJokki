import { Sparkles } from '@react-three/drei'
import { palette } from '../data/palette'
import { useAppStore, useQualityPreset } from '../store/useAppStore'
import { DESK } from './dims'

/**
 * Polvo flotando en el haz de la lámpara (DESIGN §5.2), muy sutil.
 * Cantidad según calidad; quieto con "reducir movimiento".
 */
export function DustMotes() {
  const { particles } = useQualityPreset()
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const count = Math.round(24 * particles)
  if (count < 4) return null

  return (
    <Sparkles
      position={[-0.3, DESK.topY + 0.25, -0.1]}
      scale={[0.7, 0.45, 0.5]}
      count={count}
      size={0.8}
      speed={reducedMotion ? 0 : 0.12}
      opacity={0.22}
      noise={0.6}
      color={palette.white}
    />
  )
}
