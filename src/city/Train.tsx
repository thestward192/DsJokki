import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { makeCanvasTexture } from '../scene/canvasTexture'
import { trainPassing } from '../audio/ambientSound'

const LENGTH = 7
const FROM = -16
const TO = 16
const CROSS_TIME = 7 // segundos en cruzar

/**
 * Tren lejano (DESIGN §5.3): una línea de ventanas iluminadas que cruza
 * cada 20–30 s sobre un viaducto, entre la capa cercana y la media.
 */
export function Train({ z = -8.4, y = 0.62 }: { z?: number; y?: number }) {
  const ref = useRef<THREE.Group>(null)
  const state = useRef({ x: FROM - 10, wait: 4 + Math.random() * 6, dir: 1 })

  const texture = useMemo(
    () =>
      makeCanvasTexture(512, 32, (c, w, h) => {
        c.clearRect(0, 0, w, h)
        c.fillStyle = '#0d1336'
        c.fillRect(0, 6, w, h - 10)
        // Vagones con ventanas cálidas y alguna fría
        const cars = 5
        for (let k = 0; k < cars; k++) {
          const x0 = (k * w) / cars + 4
          const x1 = ((k + 1) * w) / cars - 4
          for (let x = x0 + 6; x < x1 - 8; x += 12) {
            c.fillStyle = Math.random() < 0.15 ? palette.skyLight : palette.lampWarm
            c.fillRect(x, 11, 8, 9)
          }
        }
        // Faro delantero
        c.fillStyle = '#ffffff'
        c.fillRect(w - 6, 14, 6, 5)
      }),
    [],
  )

  useFrame((_, delta) => {
    const s = state.current
    const g = ref.current
    if (!g) return
    if (s.wait > 0) {
      s.wait -= delta
      g.visible = false
      if (s.wait <= 0) {
        // Sale por un lado o por el otro
        s.dir = Math.random() < 0.5 ? 1 : -1
        s.x = s.dir > 0 ? FROM : TO
        trainPassing(CROSS_TIME)
      }
      return
    }
    g.visible = true
    s.x += s.dir * ((TO - FROM) / CROSS_TIME) * delta
    g.position.x = s.x
    g.scale.x = s.dir
    if ((s.dir > 0 && s.x > TO) || (s.dir < 0 && s.x < FROM)) s.wait = 20 + Math.random() * 10
  })

  return (
    <group position={[0, y, z]}>
      {/* Viaducto (siempre visible) */}
      <mesh position={[0, -0.12, 0.02]}>
        <boxGeometry args={[40, 0.08, 0.05]} />
        <meshBasicMaterial color="#0b1026" fog={false} />
      </mesh>
      <group ref={ref} visible={false}>
        <mesh>
          <planeGeometry args={[LENGTH, LENGTH / 16]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} fog={false} color={[1.3, 1.3, 1.3]} />
        </mesh>
      </group>
    </group>
  )
}
