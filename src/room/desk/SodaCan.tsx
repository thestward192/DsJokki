import { useMemo, useRef } from 'react'
import gsap from 'gsap'
import * as THREE from 'three'
import { sfx } from '../../audio/sfx'
import { copy } from '../../data/copy'
import { palette } from '../../data/palette'
import { BlobShadow } from '../../scene/BlobShadow'
import { seededRandom } from '../../scene/random'
import { useAppStore } from '../../store/useAppStore'
import { HoverOutline, Interactive } from './Interactive'
import { canTexture } from './textures'

const R = 0.033
const H = 0.122

/**
 * Lata de bebida con el diseño del disco y gotas de condensación.
 * Clic → se tambalea y suena "pssst" (DESIGN §5.1).
 */
export function SodaCan() {
  const wrap = useMemo(() => canTexture(), [])
  const body = useRef<THREE.Group>(null)
  const reducedMotion = useAppStore((s) => s.reducedMotion)

  // Gotas de condensación repartidas por el lateral
  const drops = useMemo(() => {
    const r = seededRandom(17)
    return Array.from({ length: 14 }, () => {
      const a = r() * Math.PI * 2
      return { x: Math.cos(a) * (R + 0.0008), z: Math.sin(a) * (R + 0.0008), y: 0.015 + r() * (H - 0.03), s: 0.0018 + r() * 0.0018 }
    })
  }, [])

  const activate = () => {
    sfx.can()
    if (!body.current || reducedMotion) return
    const g = body.current
    gsap.killTweensOf(g.rotation)
    gsap.fromTo(g.rotation, { z: 0 }, { z: 0.12, duration: 0.06, yoyo: true, repeat: 5, ease: 'sine.inOut', onComplete: () => void (g.rotation.z = 0) })
  }

  return (
    <Interactive label={copy.desk.can} onActivate={activate} tooltipY={0.2}>
      <BlobShadow width={0.1} depth={0.1} opacity={0.45} />
      <group ref={body}>
        <mesh position={[0, H / 2, 0]}>
          <cylinderGeometry args={[R, R, H, 28, 1, true]} />
          <meshStandardMaterial map={wrap} metalness={0.4} roughness={0.35} />
          <HoverOutline />
        </mesh>
        {/* Tapa y fondo metálicos */}
        <mesh position={[0, H + 0.002, 0]}>
          <cylinderGeometry args={[R * 0.85, R, 0.006, 28]} />
          <meshStandardMaterial color={palette.silverLight} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.008, H + 0.0055, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.014, 0.008]} />
          <meshStandardMaterial color={palette.silverDark} metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Condensación */}
        {drops.map((d, i) => (
          <mesh key={i} position={[d.x, d.y, d.z]} scale={[1, 1.4, 1]}>
            <sphereGeometry args={[d.s, 6, 5]} />
            <meshStandardMaterial color="#cfe6ff" transparent opacity={0.65} roughness={0.05} metalness={0.1} />
          </mesh>
        ))}
      </group>
    </Interactive>
  )
}
