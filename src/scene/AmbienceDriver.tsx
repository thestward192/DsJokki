import { useFrame } from '@react-three/fiber'
import { updateAmbience } from './ambience'

/** Actualiza el ambiente compartido una vez por frame, antes que los demás. */
export function AmbienceDriver() {
  useFrame((_, delta) => updateAmbience(Math.min(delta, 0.1)), -1)
  return null
}
