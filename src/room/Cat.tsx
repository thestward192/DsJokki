import { useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import gsap from 'gsap'
import { sfx } from '../audio/sfx'
import { CAT_CLICK_WINDOW, CAT_CLICKS } from '../data/secret'
import { useConsoleStore } from '../store/useConsoleStore'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { sampleBeat } from '../player/beat'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'
import { useAppStore } from '../store/useAppStore'
import { usePlayerStore } from '../store/usePlayerStore'
import { DESK, ROOM, WINDOW } from './dims'

/** Dónde se sienta el gato en la mesa tras el secreto (junto a la consola). */
const DESK_SPOT = new THREE.Vector3(0.3, DESK.topY + 0.002, -0.24)
// Constantes (no literales en el render): si la escena se vuelve a renderizar
// (p. ej. al cambiar la calidad), R3F no debe reasignar la posición del gato.
const SILL_POS: [number, number, number] = [0.85, WINDOW.bottom + 0.005, ROOM.backZ + 0.14]
const DESK_POS: [number, number, number] = [DESK_SPOT.x, DESK_SPOT.y, DESK_SPOT.z]
const SILL_ROT = -1.15
const DESK_ROT = -0.4

const FUR = palette.white
const PINK = '#ff9bb8'
const TAIL_SEGMENTS = 6

/**
 * Gato mascota (diseño original): duerme hecho un ovillo en el alféizar.
 * Cuando suena música se despierta, levanta la cabeza, abre los ojos,
 * mueve la cola y cabecea al ritmo (DESIGN §5.4).
 * Secreto (fase 10): 5 clics seguidos → salta a la mesa y se queda junto
 * a la consola (durante la visita).
 */
export function Cat() {
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group[]>([])
  const eyesOpen = useRef<THREE.Group>(null)
  const eyesClosed = useRef<THREE.Group>(null)
  const awake = useRef(0) // 0 dormido → 1 despierto (suavizado)
  const root = useRef<THREE.Group>(null)
  const clicks = useRef({ count: 0, last: 0, jumped: false })
  const [onDesk, setOnDesk] = useState(false)

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (useConsoleStore.getState().state !== 'closed' || clicks.current.jumped) return
    e.stopPropagation()
    const now = performance.now()
    const c = clicks.current
    c.count = now - c.last < CAT_CLICK_WINDOW ? c.count + 1 : 1
    c.last = now
    if (c.count < CAT_CLICKS) {
      sfx.cursor() // un "miau" mínimo: pista de que pasa algo
      return
    }
    c.jumped = true
    jumpToDesk()
  }

  const jumpToDesk = () => {
    const g = root.current
    if (!g) return
    sfx.boing()
    if (reducedMotion) {
      setOnDesk(true)
      return
    }
    // Un único tween de 0 a 1: la parábola se calcula a mano (x/z lineales,
    // y en arco), así no hay tweens compitiendo por la misma propiedad.
    const from = g.position.clone()
    const fromRot = g.rotation.y
    const peak = Math.max(from.y, DESK_SPOT.y) + 0.35
    const state = { t: 0 }
    gsap.to(state, {
      t: 1,
      duration: 0.9,
      ease: 'none',
      onUpdate: () => {
        const t = state.t
        const e = t * t * (3 - 2 * t) // suavizado
        g.position.x = THREE.MathUtils.lerp(from.x, DESK_SPOT.x, e)
        g.position.z = THREE.MathUtils.lerp(from.z, DESK_SPOT.z, e)
        // Parábola que pasa por from.y (t=0), peak (t≈0.5) y DESK_SPOT.y (t=1)
        const base = THREE.MathUtils.lerp(from.y, DESK_SPOT.y, t)
        g.position.y = base + (peak - (from.y + DESK_SPOT.y) / 2) * 4 * t * (1 - t)
        g.rotation.y = THREE.MathUtils.lerp(fromRot, DESK_ROT, e)
      },
      onComplete: () => {
        setOnDesk(true)
        // Pequeño rebote al aterrizar
        gsap.fromTo(g.scale, { y: 1.1 }, { y: 1.3, duration: 0.18, ease: 'back.out(3)' })
      },
    })
  }

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const playing = usePlayerStore.getState().status === 'playing'
    awake.current = THREE.MathUtils.damp(awake.current, playing ? 1 : 0, 2.5, delta)
    const a = awake.current
    const b = sampleBeat()

    // Respiración (dormido) — muy sutil, también con reduced motion
    if (body.current) {
      const breath = 1 + Math.sin(t * 1.6) * 0.025 * (1 - a)
      body.current.scale.set(1, breath, 1)
    }

    // Cabeza: apoyada al dormir, levantada despierto, cabeceo al pulso
    if (head.current) {
      const side = b.beat % 2 ? 1 : -1
      const bob = reducedMotion ? 0 : b.pulse * b.energy * a
      head.current.position.y = THREE.MathUtils.lerp(0.055, 0.115, a) - bob * 0.012
      head.current.rotation.z = THREE.MathUtils.lerp(0.35, 0, a) + bob * 0.22 * side
      head.current.rotation.x = THREE.MathUtils.lerp(0.25, -0.1, a) + bob * 0.15
    }
    if (eyesOpen.current && eyesClosed.current) {
      eyesOpen.current.visible = a > 0.5
      eyesClosed.current.visible = a <= 0.5
    }

    // Cola: ondea suave dormida, más viva despierta
    const amp = reducedMotion ? 0 : THREE.MathUtils.lerp(0.06, 0.35, a)
    const speed = THREE.MathUtils.lerp(1.2, 4, a)
    tail.current.forEach((seg, i) => {
      if (seg) seg.rotation.y = Math.sin(t * speed - i * 0.6) * amp
    })
  })

  return (
    <group ref={root} position={onDesk ? DESK_POS : SILL_POS} rotation-y={onDesk ? DESK_ROT : SILL_ROT} scale={1.3} onClick={onClick}>
      {/* Cuerpo enroscado */}
      <group ref={body}>
        <mesh position={[0, 0.05, 0]} scale={[1.35, 0.8, 1]}>
          <sphereGeometry args={[0.08, 20, 16]} />
          <ToonMaterial color={FUR} />
          <Outlined thickness={0.006} />
        </mesh>
        {/* Mancha naranja en el lomo */}
        <mesh position={[-0.03, 0.098, -0.02]} scale={[1.2, 0.35, 0.9]}>
          <sphereGeometry args={[0.045, 12, 10]} />
          <ToonMaterial color={palette.orange} />
        </mesh>
        {/* Patitas delanteras */}
        {[-0.025, 0.025].map((z) => (
          <mesh key={z} position={[0.1, 0.018, z + 0.04]}>
            <sphereGeometry args={[0.02, 10, 8]} />
            <ToonMaterial color={FUR} />
          </mesh>
        ))}
      </group>

      {/* Cabeza */}
      <group ref={head} position={[0.11, 0.055, 0.035]}>
        <mesh>
          <sphereGeometry args={[0.055, 18, 14]} />
          <ToonMaterial color={FUR} />
          <Outlined thickness={0.006} />
        </mesh>
        {/* Orejas */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0.045, s * 0.03]} rotation-x={s * -0.35}>
            <mesh>
              <coneGeometry args={[0.022, 0.04, 4]} />
              <ToonMaterial color={FUR} />
            </mesh>
            <mesh position={[0.006, -0.002, 0]} scale={0.6}>
              <coneGeometry args={[0.022, 0.04, 4]} />
              <ToonMaterial color={PINK} />
            </mesh>
          </group>
        ))}
        {/* Nariz */}
        <mesh position={[0.053, -0.008, 0]}>
          <sphereGeometry args={[0.007, 8, 6]} />
          <meshBasicMaterial color={PINK} />
        </mesh>
        {/* Ojos cerrados (rayitas) */}
        <group ref={eyesClosed}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0.05, 0.01, s * 0.022]} rotation-y={Math.PI / 2}>
              <boxGeometry args={[0.016, 0.003, 0.002]} />
              <meshBasicMaterial color={palette.nightDeep} />
            </mesh>
          ))}
        </group>
        {/* Ojos abiertos */}
        <group ref={eyesOpen} visible={false}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0.048, 0.012, s * 0.022]} scale={[0.6, 1.2, 1]}>
              <sphereGeometry args={[0.009, 10, 8]} />
              <meshBasicMaterial color={palette.nightDeep} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Cola: cadena de segmentos, cada uno hijo del anterior */}
      <group position={[-0.1, 0.03, -0.02]} rotation-y={2.4}>
        <TailChain refs={tail} index={0} />
      </group>
    </group>
  )
}

function TailChain({ refs, index }: { refs: React.MutableRefObject<THREE.Group[]>; index: number }) {
  if (index >= TAIL_SEGMENTS) return null
  const len = 0.032
  const r = 0.016 - index * 0.0012
  return (
    <group ref={(g) => { if (g) refs.current[index] = g }}>
      <mesh position={[len / 2, 0, 0]} rotation-z={Math.PI / 2}>
        <capsuleGeometry args={[r, len, 3, 8]} />
        <ToonMaterial color={index === TAIL_SEGMENTS - 1 ? palette.orange : FUR} />
      </mesh>
      <group position={[len, 0.004, 0]}>
        <TailChain refs={refs} index={index + 1} />
      </group>
    </group>
  )
}
