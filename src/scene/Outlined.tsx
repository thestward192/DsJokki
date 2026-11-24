import { Outlines } from '@react-three/drei'
import { palette } from '../data/palette'
import { useQualityPreset } from '../store/useAppStore'

/**
 * Contorno anime (DESIGN §3.3). Va como hijo de un <mesh>.
 * Solo se dibuja en calidad alta y media: cada contorno es una pasada extra.
 */
export function Outlined({ thickness = 0.012, color = palette.nightDeep }: { thickness?: number; color?: string }) {
  const { outlines } = useQualityPreset()
  if (!outlines) return null
  return <Outlines thickness={thickness} color={color} />
}
