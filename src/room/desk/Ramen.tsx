import { useMemo, useRef, useState } from 'react'
import { copy } from '../../data/copy'
import { BlobShadow } from '../../scene/BlobShadow'
import { Steam } from '../../scene/Steam'
import { ToonMaterial } from '../../scene/ToonMaterial'
import { HoverOutline, Interactive } from './Interactive'
import { ramenLidTexture, ramenSideTexture } from './textures'

const R_TOP = 0.055
const R_BOTTOM = 0.04
const H = 0.09

/**
 * Ramen instantáneo con tapa "JOKKI" medio levantada y vapor saliendo.
 * Clic → el vapor se agita un momento (DESIGN §5.1).
 */
export function Ramen() {
  const lid = useMemo(() => ramenLidTexture(), [])
  const side = useMemo(() => ramenSideTexture(), [])
  const [boost, setBoost] = useState(1)
  const timer = useRef(0)

  const activate = () => {
    setBoost(3)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setBoost(1), 2000)
  }

  return (
    <Interactive label={copy.desk.ramen} onActivate={activate} tooltipY={0.2}>
      <BlobShadow width={0.15} depth={0.15} opacity={0.45} />
      {/* Vaso */}
      <mesh position={[0, H / 2, 0]}>
        <cylinderGeometry args={[R_TOP, R_BOTTOM, H, 28, 1, true]} />
        <ToonMaterial map={side} side={2} />
        <HoverOutline />
      </mesh>
      {/* Caldo */}
      <mesh position={[0, H - 0.012, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[R_TOP * 0.95, 24]} />
        <ToonMaterial color="#c9894a" />
      </mesh>
      {/* Tapa medio levantada, girada sobre un borde */}
      <group position={[-R_TOP * 0.9, H, 0]} rotation-z={-0.9}>
        <mesh position={[R_TOP, 0.001, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[R_TOP * 1.02, 28]} />
          <meshStandardMaterial map={lid} side={2} roughness={0.6} />
        </mesh>
      </group>
      {/* Vapor (fase 6) */}
      <group position={[0.01, H, 0]}>
        <Steam count={12} height={0.22} spread={0.05} boost={boost} />
      </group>
    </Interactive>
  )
}
