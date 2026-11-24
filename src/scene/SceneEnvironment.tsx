import { Environment, Lightformer } from '@react-three/drei'
import { palette } from '../data/palette'

/**
 * Mapa de entorno generado en la GPU con luces planas (sin descargar HDR).
 * Solo lo aprovechan los materiales PBR —la consola metálica y el reflector
 * de la mesa—; los toon lo ignoran. Se renderiza una vez (frames=1).
 */
export function SceneEnvironment() {
  return (
    <Environment resolution={64} frames={1} background={false}>
      {/* Ventanal: gran panel azul detrás */}
      <Lightformer form="rect" intensity={1.2} color={palette.tokyoBlue} position={[0, 1.8, -3]} scale={[4, 2, 1]} />
      {/* Lámpara cálida a la izquierda */}
      <Lightformer form="circle" intensity={3} color={palette.lampWarm} position={[-1.2, 2, 0]} scale={0.8} target={[0, 0, 0]} />
      {/* Tiras de neón para que el metal tenga brillos de color */}
      <Lightformer form="rect" intensity={2} color={palette.neonPink} position={[2, 1.5, -1]} scale={[0.2, 1.5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2} color={palette.neonCyan} position={[-2, 1.2, 1]} scale={[0.2, 1.2, 1]} target={[0, 0, 0]} />
      {/* Techo tenue */}
      <Lightformer form="rect" intensity={0.4} color={palette.skyLight} position={[0, 4, 0]} rotation-x={Math.PI / 2} scale={[5, 5, 1]} />
    </Environment>
  )
}
