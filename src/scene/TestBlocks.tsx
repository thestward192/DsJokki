import { Outlines, RoundedBox } from '@react-three/drei'
import { palette } from '../data/palette'
import { useQualityPreset } from '../store/useAppStore'
import { ToonMaterial } from './ToonMaterial'

/**
 * ESCENA DE PRUEBA DE LA FASE 1 — se elimina en la fase 2.
 * Solo sirve para comprobar los tres tipos de material del proyecto
 * (toon + contorno, metal de la consola y neón con bloom) bajo la luz final.
 */
export function TestBlocks() {
  const { outlines, shadows } = useQualityPreset()

  return (
    <group>
      {/* Suelo y pared provisionales */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow={shadows}>
        <planeGeometry args={[8, 8]} />
        <ToonMaterial color={palette.midnight} />
      </mesh>
      <mesh position={[0, 2, -2]}>
        <planeGeometry args={[8, 4]} />
        <ToonMaterial color={palette.midnight} />
      </mesh>

      {/* Mesa provisional */}
      <mesh position={[0, 0.72, 0]} castShadow={shadows} receiveShadow={shadows}>
        <boxGeometry args={[2.4, 0.06, 1.1]} />
        <ToonMaterial color="#5a4a7a" />
        {outlines && <Outlines thickness={0.01} color={palette.nightDeep} />}
      </mesh>

      {/* Material toon + contorno */}
      <mesh position={[-0.6, 0.86, 0.1]} castShadow={shadows}>
        <boxGeometry args={[0.2, 0.22, 0.2]} />
        <ToonMaterial color={palette.orange} />
        {outlines && <Outlines thickness={0.012} color={palette.nightDeep} />}
      </mesh>
      <mesh position={[0.6, 0.85, 0.05]} castShadow={shadows}>
        <cylinderGeometry args={[0.07, 0.07, 0.2, 24]} />
        <ToonMaterial color={palette.tokyoBlue} />
        {outlines && <Outlines thickness={0.012} color={palette.nightDeep} />}
      </mesh>

      {/* Material de la consola (semi-realista) */}
      <RoundedBox args={[0.42, 0.05, 0.3]} radius={0.02} position={[0, 0.78, 0.1]} castShadow={shadows}>
        <meshStandardMaterial color={palette.silverLight} metalness={0.6} roughness={0.35} />
      </RoundedBox>

      {/* Neón: emisivo > 1 para que lo recoja el bloom */}
      <mesh position={[0, 1.6, -1.95]}>
        <boxGeometry args={[1.2, 0.05, 0.02]} />
        <meshStandardMaterial color={palette.neonPink} emissive={palette.neonPink} emissiveIntensity={3} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.45, -1.95]}>
        <boxGeometry args={[0.8, 0.04, 0.02]} />
        <meshStandardMaterial color={palette.neonCyan} emissive={palette.neonCyan} emissiveIntensity={3} toneMapped={false} />
      </mesh>
    </group>
  )
}
