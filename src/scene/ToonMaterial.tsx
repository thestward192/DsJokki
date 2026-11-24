import type { ThreeElements } from '@react-three/fiber'
import { getToonGradient } from './toon'

type Props = ThreeElements['meshToonMaterial']

/** MeshToonMaterial con el gradientMap del proyecto ya aplicado. */
export function ToonMaterial(props: Props) {
  return <meshToonMaterial gradientMap={getToonGradient()} {...props} />
}
