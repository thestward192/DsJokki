import { useEffect, useMemo, useRef } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { acceptsInput, useConsoleStore } from '../store/useConsoleStore'
import { consoleInput, type ConsoleButton } from './input'
import { useOsStore } from '../store/useOsStore'
import { makeLabelTexture, makeLetterTexture } from './textures'

const PRESS_DEPTH = 0.0025
const PRESS_TIME = 0.04 // bajada + subida = 80 ms (DESIGN §6.5)

/** Envía el botón al bus solo si la consola acepta entradas. */
function usePressHandler(button: ConsoleButton) {
  return (e: ThreeEvent<PointerEvent>) => {
    if (!acceptsInput(useConsoleStore.getState().state)) return
    e.stopPropagation()
    consoleInput.press(button)
  }
}

/** Anima un objeto hundiéndose cuando el bus emite alguno de `buttons`. */
function useSinkOn(ref: React.RefObject<THREE.Object3D | null>, buttons: ConsoleButton[]) {
  useEffect(
    () =>
      consoleInput.subscribe((b) => {
        if (!buttons.includes(b) || !ref.current) return
        // Jugando no se animan los botones 3D: así el 3D sigue en reposo y la GPU queda para el juego
        if (useOsStore.getState().view === 'juego') return
        const obj = ref.current
        gsap.killTweensOf(obj.position)
        obj.position.y = 0
        gsap.to(obj.position, { y: -PRESS_DEPTH, duration: PRESS_TIME, yoyo: true, repeat: 1, ease: 'power1.out' })
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
}

/** Hit area invisible para la cruceta (cuatro zonas clicables). */
const hitMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })

export function DPad({ position }: { position: [number, number, number] }) {
  const cross = useRef<THREE.Group>(null)
  const up = usePressHandler('up')
  const down = usePressHandler('down')
  const left = usePressHandler('left')
  const right = usePressHandler('right')

  // La cruceta se inclina hacia la dirección pulsada
  useEffect(
    () =>
      consoleInput.subscribe((b) => {
        const g = cross.current
        if (!g) return
        const tilt = 0.12
        const target =
          b === 'up' ? { x: -tilt, z: 0 } : b === 'down' ? { x: tilt, z: 0 } : b === 'left' ? { x: 0, z: tilt } : b === 'right' ? { x: 0, z: -tilt } : null
        if (!target) return
        if (useOsStore.getState().view === 'juego') return
        gsap.killTweensOf(g.rotation)
        gsap.to(g.rotation, { ...target, duration: PRESS_TIME, yoyo: true, repeat: 1 })
      }),
    [],
  )

  // Más pequeña y más baja (casi a ras de la carcasa) a petición del cliente
  const arm = 0.038
  const thick = 0.012
  return (
    <group position={position}>
      <group ref={cross}>
        <mesh position={[0, 0.002, 0]}>
          <boxGeometry args={[arm, 0.004, thick]} />
          <meshStandardMaterial color="#2b2f44" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.002, 0]}>
          <boxGeometry args={[thick, 0.004, arm]} />
          <meshStandardMaterial color="#2b2f44" roughness={0.5} />
        </mesh>
      </group>
      {/* Zonas de clic (algo más grandes que la pieza, pensando en el dedo) */}
      <mesh position={[0, 0.008, -arm / 3]} material={hitMaterial} onPointerDown={up}>
        <boxGeometry args={[0.024, 0.01, arm / 2.2]} />
      </mesh>
      <mesh position={[0, 0.008, arm / 3]} material={hitMaterial} onPointerDown={down}>
        <boxGeometry args={[0.024, 0.01, arm / 2.2]} />
      </mesh>
      <mesh position={[-arm / 3, 0.008, 0]} material={hitMaterial} onPointerDown={left}>
        <boxGeometry args={[arm / 2.2, 0.01, 0.024]} />
      </mesh>
      <mesh position={[arm / 3, 0.008, 0]} material={hitMaterial} onPointerDown={right}>
        <boxGeometry args={[arm / 2.2, 0.01, 0.024]} />
      </mesh>
    </group>
  )
}

function RoundButton({ button, position, color }: { button: 'A' | 'B' | 'X' | 'Y'; position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Group>(null)
  const onDown = usePressHandler(button)
  useSinkOn(ref, [button])
  const letter = useMemo(() => makeLetterTexture(button), [button])

  return (
    <group position={position}>
      <group ref={ref}>
        <mesh position={[0, 0.0025, 0]} onPointerDown={onDown}>
          <cylinderGeometry args={[0.0078, 0.0085, 0.0045, 20]} />
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.0052, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.012, 0.012]} />
          <meshBasicMaterial map={letter} transparent depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

/** A, B, X, Y en rombo con los colores del disco (naranja y azul). */
export function FaceButtons({ position }: { position: [number, number, number] }) {
  const s = 0.018
  return (
    <group position={position}>
      <RoundButton button="X" position={[0, 0, -s]} color={palette.tokyoBlue} />
      <RoundButton button="Y" position={[-s, 0, 0]} color={palette.orange} />
      <RoundButton button="A" position={[s, 0, 0]} color={palette.orange} />
      <RoundButton button="B" position={[0, 0, s]} color={palette.tokyoBlue} />
    </group>
  )
}

function PillButton({ button, position }: { button: 'START' | 'SELECT'; position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null)
  const onDown = usePressHandler(button)
  useSinkOn(ref, [button])
  const label = useMemo(() => makeLabelTexture(button), [button])

  return (
    <group position={position}>
      <group ref={ref}>
        <mesh position={[0, 0.0015, 0]} rotation-z={Math.PI / 2} onPointerDown={onDown}>
          <capsuleGeometry args={[0.003, 0.009, 4, 10]} />
          <meshStandardMaterial color="#2b2f44" roughness={0.5} />
        </mesh>
      </group>
      <mesh position={[0, 0.0005, 0.009]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.028, 0.007]} />
        <meshBasicMaterial map={label} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

export function SmallButtons({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <PillButton button="SELECT" position={[-0.016, 0, 0]} />
      <PillButton button="START" position={[0.016, 0, 0]} />
    </group>
  )
}
