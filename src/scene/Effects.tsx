import type { ReactElement } from 'react'
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
// `postprocessing` viene incluido como dependencia de @react-three/postprocessing.
import { BlendFunction } from 'postprocessing'
import { Vector2 } from 'three'
import { useAppStore, useQualityPreset } from '../store/useAppStore'

const aberrationOffset = new Vector2(0.0006, 0.0006)

/**
 * Postprocesado (DESIGN §9.1/§9.2):
 * - Bloom en todos los niveles (más ligero en media/baja) para el neón.
 * - Viñeta siempre (es casi gratis).
 * - Ruido en alta/media; aberración cromática solo en alta y nunca en celular.
 */
export function Effects() {
  const preset = useQualityPreset()
  const isMobile = useAppStore((s) => s.isMobile)
  const quality = useAppStore((s) => s.quality)

  const passes: ReactElement[] = [
    <Bloom
      key="bloom"
      mipmapBlur
      intensity={preset.bloom}
      luminanceThreshold={0.9}
      luminanceSmoothing={0.2}
      levels={quality === 'baja' ? 4 : 7}
    />,
  ]
  if (preset.aberration && !isMobile) {
    passes.push(<ChromaticAberration key="ca" offset={aberrationOffset} radialModulation={false} modulationOffset={0} />)
  }
  if (preset.noise) {
    passes.push(<Noise key="noise" premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} />)
  }
  passes.push(<Vignette key="vignette" eskil={false} offset={0.25} darkness={0.75} />)

  return (
    // key: recrear el composer al cambiar de nivel evita pases colgando.
    <EffectComposer key={`${quality}-${isMobile}`} multisampling={quality === 'alta' ? 4 : 0}>
      {passes}
    </EffectComposer>
  )
}
