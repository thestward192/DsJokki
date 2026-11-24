import { copy } from '../../data/copy'
import { openExternal, products } from '../../data/links'
import { palette } from '../../data/palette'
import { BlobShadow } from '../../scene/BlobShadow'
import { ToonMaterial } from '../../scene/ToonMaterial'
import { HoverOutline, Interactive } from './Interactive'

/** Peluche-llavero del gato (el que se vende). Clic → tienda. */
export function Plush() {
  const url = products.find((p) => p.id === 'peluche')!.url
  return (
    <Interactive label={copy.desk.plush} onActivate={() => openExternal(url)} tooltipY={0.17}>
      <BlobShadow width={0.12} depth={0.1} opacity={0.4} />
      <group rotation-y={-0.5}>
        {/* Cuerpo sentado */}
        <mesh position={[0, 0.035, 0]} scale={[1, 0.9, 0.85]}>
          <sphereGeometry args={[0.04, 16, 12]} />
          <ToonMaterial color={palette.white} />
          <HoverOutline />
        </mesh>
        {/* Cabeza grande (estilo peluche) */}
        <mesh position={[0, 0.095, 0.005]}>
          <sphereGeometry args={[0.038, 16, 12]} />
          <ToonMaterial color={palette.white} />
          <HoverOutline />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.022, 0.13, 0]} rotation-z={s * -0.3}>
            <coneGeometry args={[0.014, 0.024, 4]} />
            <ToonMaterial color={palette.orange} />
          </mesh>
        ))}
        {/* Ojos y nariz */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.014, 0.1, 0.035]}>
            <sphereGeometry args={[0.005, 8, 6]} />
            <meshBasicMaterial color={palette.nightDeep} />
          </mesh>
        ))}
        <mesh position={[0, 0.09, 0.039]}>
          <sphereGeometry args={[0.004, 8, 6]} />
          <meshBasicMaterial color="#ff9bb8" />
        </mesh>
        {/* Anilla del llavero */}
        <mesh position={[0, 0.145, -0.005]} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.012, 0.002, 6, 16]} />
          <meshStandardMaterial color={palette.silverLight} metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </Interactive>
  )
}
