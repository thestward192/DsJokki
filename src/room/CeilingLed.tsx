import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sampleBeat } from '../player/beat'
import { ambience } from '../scene/ambience'
import { makeCanvasTexture } from '../scene/canvasTexture'
import { useAppStore } from '../store/useAppStore'
import { ROOM } from './dims'
import { dampMix, musicColor } from './musicLights'

/** Violeta suave: el LED mezcla el color del mood con este tono para no gritar. */
const SOFT = new THREE.Color('#8a6bff')
// Justo por encima del ventanal (arriba del todo queda fuera del encuadre)
const STRIP_Y = 2.83
const INSET = 0.04 // separación de la pared
const SIDE_LEN = 3.2 // tramo visible de las paredes laterales
const GLOW_H = 0.32

/** Degradado vertical (blanco → transparente) para el halo sobre la pared. */
let glowTexture: THREE.CanvasTexture | null = null
function getGlow() {
  if (!glowTexture) {
    glowTexture = makeCanvasTexture(4, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, 'rgba(255,255,255,0.9)')
      g.addColorStop(0.25, 'rgba(255,255,255,0.35)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    })
  }
  return glowTexture
}

interface Run {
  /** Centro del tramo y giro (el tramo corre por x local, mira a +z local) */
  position: [number, number, number]
  rotationY: number
  length: number
}

const RUNS: Run[] = [
  // Pared del ventanal
  { position: [0, STRIP_Y, ROOM.backZ + INSET], rotationY: 0, length: ROOM.width - 0.1 },
  // Laterales (desde la esquina de atrás hacia la cámara)
  { position: [-ROOM.width / 2 + INSET, STRIP_Y, ROOM.backZ + SIDE_LEN / 2], rotationY: Math.PI / 2, length: SIDE_LEN },
  { position: [ROOM.width / 2 - INSET, STRIP_Y, ROOM.backZ + SIDE_LEN / 2], rotationY: -Math.PI / 2, length: SIDE_LEN },
]

/**
 * Tira LED en la unión del techo con las paredes (sustituye a la guirnalda de
 * bombillas de colores, que daba aire de fiesta). Perfil de aluminio con
 * difusor encendido y un halo suave sobre la pared, sin luces reales (barato
 * en celular). El color sigue al mood mezclado con un violeta suave, respira
 * despacio y late muy poco con la música.
 */
export function CeilingLed() {
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const color = useMemo(() => new THREE.Color(), [])
  const strip = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), [])
  const glow = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: getGlow(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  )
  const profile = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2f45', metalness: 0.6, roughness: 0.4 }), [])
  const t = useRef(0)
  const mix = useRef(0)
  const calm = useMemo(() => new THREE.Color(), [])

  useFrame((_, delta) => {
    t.current += delta
    const b = sampleBeat()
    const breathe = reducedMotion ? 1 : 0.9 + 0.1 * Math.sin(t.current * 0.6)
    calm.copy(ambience.led).lerp(SOFT, 0.45)
    // Con música y fuera de la consola: colores que cambian y pulso fuerte
    mix.current = dampMix(mix.current, delta, reducedMotion)
    const extra = musicColor(color, calm, mix.current, t.current, b, reducedMotion)
    const k = breathe + b.energy * b.pulse * 0.25 + extra * 1.2
    strip.color.copy(color).multiplyScalar(3.2 * k)
    glow.color.copy(color).multiplyScalar(0.5 * k)
  })

  return (
    <group>
      {RUNS.map((r, i) => (
        <group key={i} position={r.position} rotation-y={r.rotationY}>
          {/* Perfil de aluminio */}
          <mesh material={profile}>
            <boxGeometry args={[r.length, 0.03, 0.025]} />
          </mesh>
          {/* Difusor encendido (cara de abajo y frontal) */}
          <mesh position={[0, -0.018, 0.004]} material={strip}>
            <boxGeometry args={[r.length - 0.02, 0.012, 0.02]} />
          </mesh>
          {/* Halo sobre la pared */}
          <mesh position={[0, -0.02 - GLOW_H / 2, -INSET + 0.006]} material={glow}>
            <planeGeometry args={[r.length, GLOW_H]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
