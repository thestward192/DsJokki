import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makeSkylineTexture, type SkylineOptions } from './skylineTexture'

interface Props {
  /** Profundidad (z). Cuanto más lejos, menos se mueve con el parallax. */
  z: number
  /** Ancho y alto del plano en metros; la base queda en `bottom`. */
  size: [number, number]
  bottom: number
  options: SkylineOptions
  /** Ventanas que se encienden y apagan al azar (DESIGN §5.3) */
  blinking?: number
}

/**
 * Una capa de la ciudad: un plano con la silueta de edificios en canvas
 * + unas cuantas ventanas que se encienden y apagan solas, dibujadas como
 * cuadraditos instanciados delante (1 draw call extra, sin re-subir la textura).
 */
export function SkylineLayer({ z, size, bottom, options, blinking = 0 }: Props) {
  const { texture, toggles } = useMemo(() => makeSkylineTexture(options, blinking), [options, blinking])
  useEffect(() => () => texture.dispose(), [texture])
  const instances = useRef<THREE.InstancedMesh>(null)
  const state = useMemo(() => toggles.map(() => Math.random() < 0.5), [toggles])
  const colors = useMemo(() => toggles.map((t) => ({ on: new THREE.Color(t.on), off: new THREE.Color(t.off) })), [toggles])
  const timer = useRef(0)

  // Colocar cada ventana en coordenadas del plano
  useLayoutEffect(() => {
    const mesh = instances.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const { width: W, height: H } = options
    toggles.forEach((t, i) => {
      const x = ((t.x + t.w / 2) / W - 0.5) * size[0]
      const y = bottom + (1 - (t.y + t.h / 2) / H) * size[1]
      m.makeScale((t.w / W) * size[0], (t.h / H) * size[1], 1)
      m.setPosition(x, y, z + 0.01)
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, state[i] ? colors[i].on : colors[i].off)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [toggles, options, size, bottom, z, state, colors])

  // Cada ~0.7 s, una o dos ventanas cambian (no es un parpadeo: es gente encendiendo luces)
  useFrame((_, delta) => {
    const mesh = instances.current
    if (!mesh || !toggles.length) return
    timer.current += delta
    if (timer.current < 0.7) return
    timer.current = 0
    const flips = Math.random() < 0.3 ? 2 : 1
    for (let k = 0; k < flips; k++) {
      const i = Math.floor(Math.random() * toggles.length)
      state[i] = !state[i]
      mesh.setColorAt(i, state[i] ? colors[i].on : colors[i].off)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })

  return (
    <group>
      <mesh position={[0, bottom + size[1] / 2, z]}>
        <planeGeometry args={size} />
        {/* alphaTest en vez de transparencia: sin problemas de orden y más barato */}
        <meshBasicMaterial map={texture} alphaTest={0.5} fog={false} toneMapped={false} />
      </mesh>
      {toggles.length > 0 && (
        <instancedMesh ref={instances} args={[undefined, undefined, toggles.length]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial fog={false} toneMapped={false} />
        </instancedMesh>
      )}
    </group>
  )
}
