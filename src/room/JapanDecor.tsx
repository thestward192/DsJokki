import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { JP_FONT, makeCanvasTexture } from '../scene/canvasTexture'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'
import { useAppStore } from '../store/useAppStore'
import { ROOM, WINDOW } from './dims'

/*
 * Detalles de Japón y de los gustos de Jokki (música, lluvia, viajar):
 *  - farolillos de papel (chōchin) colgando del techo, con brillo cálido
 *  - campanilla de viento (fūrin) y muñeco teru-teru-bōzu en el ventanal
 *    (el que se cuelga para pedir que pare la lluvia)
 *  - guitarra eléctrica naranja en su soporte (Jokki es músico)
 *  - calendario de cuenta atrás "日本まで" en la pared
 * Todo procedural y original. Animaciones mínimas (balanceo), quietas con
 * "reducir movimiento".
 */

/** Ángulo y para que un objeto en (x, z) mire a la cámara de la habitación. */
const CAM = { x: 0, z: 3.4 }
const faceCamera = (x: number, z: number) => Math.atan2(CAM.x - x, CAM.z - z)

export function JapanDecor() {
  return (
    <group>
      <Chochin position={[2.45, 2.32, -1.0]} text="夜" color="#d8344a" />
      <Chochin position={[-1.62, 2.5, -1.1]} text="音" color="#f3ead8" small />
      <Furin position={[-0.85, WINDOW.top - 0.12, ROOM.backZ + 0.16]} />
      <TeruTeru position={[0.95, WINDOW.top - 0.1, ROOM.backZ + 0.16]} />
      <Guitar position={[-2.0, 0, -0.62]} />
      <CountdownCalendar position={[-1.6, 1.82, ROOM.backZ + 0.012]} />
    </group>
  )
}

/** Balanceo suave compartido por lo que cuelga. */
function useSway(amount: number, speed: number, phase: number) {
  const ref = useRef<THREE.Group>(null)
  const reduced = useAppStore((s) => s.reducedMotion)
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime * speed + phase
    ref.current.rotation.z = reduced ? 0 : Math.sin(t) * amount
    ref.current.rotation.x = reduced ? 0 : Math.sin(t * 0.7 + 1) * amount * 0.5
  })
  return ref
}

/* ───────────── Farolillo de papel ───────────── */

function Chochin({ position, text, color, small = false }: { position: [number, number, number]; text: string; color: string; small?: boolean }) {
  const s = small ? 0.75 : 1
  const paper = useMemo(
    () =>
      makeCanvasTexture(256, 128, (c, w, h) => {
        c.fillStyle = color
        c.fillRect(0, 0, w, h)
        // Costillas de bambú
        c.fillStyle = 'rgba(0,0,0,0.18)'
        for (let y = 6; y < h; y += 12) c.fillRect(0, y, w, 2)
        // Kanji en el frente (u = 0.25 mira a +z en SphereGeometry)
        c.fillStyle = color === '#d8344a' ? '#1b1f30' : '#c8322a'
        c.font = `bold 74px ${JP_FONT}`
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(text, w * 0.25, h / 2 + 4)
      }),
    [color, text],
  )
  useEffect(() => () => paper.dispose(), [paper])
  // Brillo de bombilla dentro: color > 1 para que el bloom lo recoja
  const glow = useMemo(() => new THREE.Color(1.5, 1.35, 1.15), [])
  const sway = useSway(0.04, 0.9, position[0])
  const ceiling = ROOM.height - position[1]

  return (
    <group position={position} rotation-y={faceCamera(position[0], position[2])}>
      {/* Cordón hasta el techo */}
      <mesh position={[0, ceiling / 2, 0]}>
        <cylinderGeometry args={[0.003, 0.003, ceiling, 4]} />
        <meshBasicMaterial color="#1b1f30" />
      </mesh>
      <group ref={sway} scale={s}>
        <mesh position={[0, -0.17, 0]} scale={[1, 1.25, 1]}>
          <sphereGeometry args={[0.13, 20, 14]} />
          <meshBasicMaterial map={paper} color={glow} toneMapped={false} />
        </mesh>
        {/* Aros negros arriba y abajo */}
        {[-0.015, -0.325].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 16]} />
            <ToonMaterial color="#1b1f30" />
          </mesh>
        ))}
        {/* Borla */}
        <mesh position={[0, -0.38, 0]}>
          <coneGeometry args={[0.018, 0.07, 6]} />
          <ToonMaterial color="#f2c14e" />
        </mesh>
      </group>
    </group>
  )
}

/* ───────────── Campanilla de viento ───────────── */

function Furin({ position }: { position: [number, number, number] }) {
  const strip = useMemo(
    () =>
      makeCanvasTexture(32, 128, (c, w, h) => {
        c.fillStyle = '#f4efe2'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#3d6fd8'
        c.font = `bold 22px ${JP_FONT}`
        c.textAlign = 'center'
        ;['涼', '風'].forEach((k, i) => c.fillText(k, w / 2, 40 + i * 40))
      }),
    [],
  )
  useEffect(() => () => strip.dispose(), [strip])
  const sway = useSway(0.12, 1.6, 0.5)
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.002, 0.002, 0.1, 4]} />
        <meshBasicMaterial color="#1b1f30" />
      </mesh>
      <group ref={sway}>
        {/* Campana de cristal con flores pintadas */}
        <mesh position={[0, -0.03, 0]}>
          <sphereGeometry args={[0.045, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#cfe9ff" transparent opacity={0.55} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} position={[Math.cos(a) * 0.04, -0.03, Math.sin(a) * 0.04]}>
            <sphereGeometry args={[0.009, 8, 6]} />
            <meshBasicMaterial color={palette.neonPink} />
          </mesh>
        ))}
        {/* Badajo + tira de papel */}
        <mesh position={[0, -0.09, 0]}>
          <cylinderGeometry args={[0.0015, 0.0015, 0.09, 4]} />
          <meshBasicMaterial color="#1b1f30" />
        </mesh>
        <mesh position={[0, -0.19, 0]}>
          <planeGeometry args={[0.035, 0.13]} />
          <meshBasicMaterial map={strip} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}

/* ───────────── Teru-teru-bōzu ───────────── */

function TeruTeru({ position }: { position: [number, number, number] }) {
  const sway = useSway(0.06, 1.1, 2)
  const W = '#f7f3ea'
  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.002, 0.002, 0.08, 4]} />
        <meshBasicMaterial color="#1b1f30" />
      </mesh>
      <group ref={sway}>
        {/* Cabeza */}
        <mesh position={[0, -0.04, 0]}>
          <sphereGeometry args={[0.045, 16, 12]} />
          <ToonMaterial color={W} />
          <Outlined thickness={0.004} />
        </mesh>
        {/* Lazo rojo en el cuello */}
        <mesh position={[0, -0.082, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.02, 0.004, 6, 14]} />
          <ToonMaterial color="#d8344a" />
        </mesh>
        {/* Tela: cono abierto con borde ondulado */}
        <mesh position={[0, -0.13, 0]}>
          <coneGeometry args={[0.07, 0.1, 10, 1, true]} />
          <ToonMaterial color={W} side={THREE.DoubleSide} />
        </mesh>
        {/* Cara sonriente */}
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 0.014, -0.035, 0.043]}>
            <sphereGeometry args={[0.004, 6, 5]} />
            <meshBasicMaterial color="#1b1f30" />
          </mesh>
        ))}
        <mesh position={[0, -0.05, 0.042]} rotation-z={Math.PI}>
          <torusGeometry args={[0.01, 0.0018, 4, 10, Math.PI]} />
          <meshBasicMaterial color="#1b1f30" />
        </mesh>
      </group>
    </group>
  )
}

/* ───────────── Guitarra ───────────── */

/** Silueta del cuerpo (m): curva suave por puntos; el mástil entra por arriba (y ≈ 0.42). */
function guitarBody(T: number) {
  const pts: [number, number][] = [
    [0.12, 0.03], [0.165, 0.13], [0.115, 0.25], [0.14, 0.34], [0.115, 0.45],
    [0.06, 0.4], [0.03, 0.41], [-0.03, 0.42], [-0.07, 0.46], [-0.13, 0.38],
    [-0.12, 0.26], [-0.165, 0.14], [-0.12, 0.03], [0, 0],
  ]
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.splineThru(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  return new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 40 })
}


function Guitar({ position }: { position: [number, number, number] }) {
  const T = 0.045 // grosor del cuerpo
  const body = useMemo(() => guitarBody(T), [])
  useEffect(() => () => body.dispose(), [body])
  return (
    <group position={position} rotation-y={faceCamera(position[0], position[2]) * 0.6}>
      {/* Soporte en A */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.12, 0.2, -0.04]} rotation-z={s * 0.25}>
          <boxGeometry args={[0.02, 0.4, 0.02]} />
          <ToonMaterial color="#1b1f30" />
        </mesh>
      ))}
      <mesh position={[0, 0.17, 0.03]}>
        <boxGeometry args={[0.28, 0.02, 0.06]} />
        <ToonMaterial color="#1b1f30" />
      </mesh>
      <mesh position={[0, 0.02, -0.04]}>
        <boxGeometry args={[0.32, 0.02, 0.2]} />
        <ToonMaterial color="#1b1f30" />
      </mesh>

      {/* Guitarra, apoyada hacia atrás */}
      <group position={[0, 0.17, 0.03]} rotation-x={-0.18}>
        {/* Cuerpo: silueta con cintura y dos cuernos (forma genérica) */}
        <mesh geometry={body} position={[0, -0.02, -T / 2]}>
          <ToonMaterial color={palette.orange} />
          <Outlined thickness={0.006} />
        </mesh>
        {/* Golpeador blanco y pastillas */}
        <mesh position={[0.035, 0.2, T / 2 + 0.008]} rotation-x={Math.PI / 2} scale={[1, 1, 1.4]}>
          <cylinderGeometry args={[0.075, 0.075, 0.002, 24]} />
          <ToonMaterial color={palette.white} />
        </mesh>
        {[0.17, 0.27].map((y) => (
          <mesh key={y} position={[0, y, T / 2 + 0.01]}>
            <boxGeometry args={[0.075, 0.025, 0.008]} />
            <ToonMaterial color="#1b1f30" />
          </mesh>
        ))}
        {/* Puente y botones */}
        <mesh position={[0, 0.1, T / 2 + 0.01]}>
          <boxGeometry args={[0.08, 0.015, 0.008]} />
          <ToonMaterial color={palette.silverLight} />
        </mesh>
        {[[0.1, 0.1], [0.12, 0.05], [0.08, 0.04]].map(([x, y], i) => (
          <mesh key={i} position={[x, y, T / 2 + 0.01]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.011, 0.011, 0.012, 10]} />
            <ToonMaterial color={palette.silverLight} />
          </mesh>
        ))}
        {/* Mástil, trastes y pala */}
        <mesh position={[0, 0.68, 0.016]}>
          <boxGeometry args={[0.048, 0.5, 0.025]} />
          <ToonMaterial color="#6b4a33" />
        </mesh>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[0, 0.48 + i * 0.045, 0.0295]}>
            <boxGeometry args={[0.048, 0.003, 0.003]} />
            <ToonMaterial color={palette.silverLight} />
          </mesh>
        ))}
        <mesh position={[0, 0.98, 0.012]} rotation-z={0.08}>
          <boxGeometry args={[0.07, 0.13, 0.02]} />
          <ToonMaterial color={palette.orange} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[-0.032, 0.935 + i * 0.018, 0.022]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.005, 0.005, 0.02, 6]} />
            <ToonMaterial color={palette.silverLight} />
          </mesh>
        ))}
        {/* Cuerdas */}
        {[-0.015, -0.009, -0.003, 0.003, 0.009, 0.015].map((x) => (
          <mesh key={x} position={[x, 0.55, 0.033]}>
            <boxGeometry args={[0.0012, 0.9, 0.0012]} />
            <meshBasicMaterial color="#dfe3ea" />
          </mesh>
        ))}
        {/* Correa con el gato de Jokki */}
        <mesh position={[0.14, 0.12, 0.005]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.012, 0.012, 0.02, 10]} />
          <ToonMaterial color={palette.silverLight} />
        </mesh>
      </group>
    </group>
  )
}

/* ───────────── Calendario de cuenta atrás ───────────── */

function CountdownCalendar({ position }: { position: [number, number, number] }) {
  const page = useMemo(
    () =>
      makeCanvasTexture(160, 220, (c, w, h) => {
        c.fillStyle = '#f7f3ea'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#d8344a'
        c.fillRect(0, 0, w, 48)
        c.fillStyle = '#ffffff'
        c.textAlign = 'center'
        c.font = `bold 26px ${JP_FONT}`
        c.fillText('日本まで', w / 2, 34)
        c.fillStyle = '#1a1f3d'
        c.font = `bold 92px ${JP_FONT}`
        c.fillText('??', w / 2, 150)
        c.font = `bold 20px ${JP_FONT}`
        c.fillText('DÍAS', w / 2, 186)
        // Días ya tachados en la hoja de atrás que asoma
        c.strokeStyle = palette.orange
        c.lineWidth = 3
        c.beginPath()
        c.moveTo(18, 200)
        c.lineTo(w - 18, 212)
        c.stroke()
      }),
    [],
  )
  useEffect(() => () => page.dispose(), [page])
  return (
    <group position={position}>
      {/* Hojas de atrás */}
      <mesh position={[0.004, -0.006, -0.003]} rotation-z={-0.03}>
        <planeGeometry args={[0.2, 0.27]} />
        <ToonMaterial color="#e8dfcc" />
      </mesh>
      <mesh>
        <planeGeometry args={[0.2, 0.27]} />
        <ToonMaterial map={page} />
      </mesh>
      {/* Clavo y anillas */}
      <mesh position={[0, 0.15, 0.005]}>
        <sphereGeometry args={[0.008, 8, 6]} />
        <ToonMaterial color={palette.silverDark} />
      </mesh>
      {[-0.05, 0, 0.05].map((x) => (
        <mesh key={x} position={[x, 0.135, 0.004]} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.008, 0.0015, 4, 10]} />
          <ToonMaterial color={palette.silverDark} />
        </mesh>
      ))}
    </group>
  )
}
