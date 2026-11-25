import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Outlines, RoundedBox, useCursor } from '@react-three/drei'
import { easing } from 'maath'
import gsap from 'gsap'
import * as THREE from 'three'
import { sfx } from '../audio/sfx'
import { palette } from '../data/palette'
import { BlobShadow } from '../scene/BlobShadow'
import { useAppStore } from '../store/useAppStore'
import { useConsoleStore } from '../store/useConsoleStore'
import { CONSOLE_COLORS, useSettingsStore } from '../store/useSettingsStore'
import { DPad, FaceButtons, SmallButtons } from './ConsoleButtons'
import { BOTTOM_SCREEN_Z, CONTROLS, POCKET, TOP_SCREEN_Z } from './dims'
import { Screen } from './Screen'
import { ScreenHtml } from './ScreenHtml'
import { PlayerAnchor } from '../player/PlayerAnchor'
import { BottomScreen } from '../ui/os/BottomScreen'
import { TopScreen } from '../ui/os/TopScreen'
import { makeBrushedTexture, makeGrilleTexture, makeLabelTexture, makeLidDecalTexture, type ScreenFrame } from './textures'

/** Duraciones de la secuencia (DESIGN §6.2). */
export const TIMING = {
  camera: 1.2,
  lidOpen: 0.8,
  lidClose: 0.5,
  flash: 0.18,
  boot: 1.5,
}

/**
 * JOKKI POCKET: consola portátil original de dos pantallas (DESIGN §6.1).
 * Plateada, se abre como un libro, con orejas de gato en la tapa, botones
 * naranja/azul, sticker del gato y un rayón. Componente único reemplazable
 * por un .glb que exponga los mismos nodos (tapa, pantallas, botones).
 */
export function PocketConsole() {
  const { width: W, depth: D, baseT, lidT, radius, lidGap: GAP } = POCKET
  const state = useConsoleStore((s) => s.state)
  const open = useConsoleStore((s) => s.open)
  const setState = useConsoleStore((s) => s.setState)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const consoleColor = useSettingsStore((s) => s.consoleColor)

  const root = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const led = useRef<THREE.MeshBasicMaterial>(null)
  const [hovered, setHovered] = useState(false)
  const [frame, setFrame] = useState<ScreenFrame>('off')

  const closed = state === 'closed'
  // HTML de JOKKI OS sobre las pantallas 3D (escritorio y celular), solo encendida
  const showHtml = state === 'on'
  useCursor(hovered && closed)

  // Materiales y texturas (se crean una vez)
  const brushed = useMemo(() => makeBrushedTexture(), [])
  const decal = useMemo(() => makeLidDecalTexture(), [])
  const grille = useMemo(() => makeGrilleTexture(), [])
  const powerLabel = useMemo(() => makeLabelTexture('POWER'), [])
  const shell = useMemo(
    () => new THREE.MeshStandardMaterial({ map: brushed, metalness: 0.6, roughness: 0.35, envMapIntensity: 1.1 }),
    [brushed],
  )
  // El color de carcasa cambia en caliente desde AJUSTES
  useEffect(() => {
    shell.color.set(CONSOLE_COLORS[consoleColor].color)
  }, [shell, consoleColor])

  // ── Secuencia de apertura / cierre ──
  useEffect(() => {
    const l = lid.current
    if (!l) return
    const camDelay = reducedMotion ? 0 : TIMING.camera * 0.7
    const tl = gsap.timeline()

    if (state === 'opening') {
      setFrame('off')
      tl.call(() => sfx.hinge(true), [], camDelay)
      tl.to(l.rotation, {
        x: -POCKET.openAngle,
        duration: reducedMotion ? 0.2 : TIMING.lidOpen,
        ease: reducedMotion ? 'power1.out' : 'back.out(1.6)', // pequeño rebote al final
      }, camDelay)
      tl.call(() => setState('booting'))
    } else if (state === 'booting') {
      // Destello blanco → logo con melodía → JOKKI OS (fase 4)
      tl.call(() => setFrame(reducedMotion ? 'logo' : 'flash'))
      tl.call(() => {
        setFrame('logo')
        sfx.boot()
      }, [], reducedMotion ? 0 : TIMING.flash)
      tl.call(() => setState('on'), [], TIMING.boot)
    } else if (state === 'closing') {
      setFrame('off')
      tl.call(() => sfx.hinge(false))
      tl.to(l.rotation, { x: 0, duration: reducedMotion ? 0.15 : TIMING.lidClose, ease: 'power2.in' })
      tl.call(() => setState('closed'))
    }
    return () => {
      tl.kill()
    }
  }, [state, reducedMotion, setState])

  // ── Hover (solo cerrada) + LED ──
  const hoverLift = useRef(0)
  useFrame(({ clock }, delta) => {
    const target = hovered && closed && !reducedMotion ? 0.012 : 0
    hoverLift.current = THREE.MathUtils.damp(hoverLift.current, target, 10, delta)
    if (root.current) root.current.position.y = POCKET.position.y + hoverLift.current
    if (led.current) {
      // Cerrada: verde parpadeando. Encendida: fija. Sin parpadeo con reduced motion.
      const blink = closed && !reducedMotion ? (Math.sin(clock.elapsedTime * 3) > 0 ? 1 : 0.15) : 1
      easing.dampC(led.current.color, closed || state === 'opening' ? LED_GREEN.clone().multiplyScalar(blink) : LED_ON, 0.05, delta)
    }
  })

  const outline = hovered && closed ? <Outlines thickness={0.004} color={palette.skyLight} /> : null

  return (
    <group
      ref={root}
      position={POCKET.position}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        if (!closed) return
        e.stopPropagation()
        open()
      }}
    >
      <BlobShadow width={W * 1.25} depth={D * 1.35} opacity={0.55} />

      {/* ───── Mitad inferior ───── */}
      <RoundedBox args={[W, baseT, D]} radius={radius} smoothness={3} position={[0, baseT / 2, 0]} material={shell}>
        {outline}
      </RoundedBox>
      <group position={[0, baseT, 0]}>
        <group position={[0, 0, BOTTOM_SCREEN_Z]}>
          <Screen which="bottom" frame={frame} />
          {showHtml && (
            <ScreenHtml>
              <BottomScreen />
            </ScreenHtml>
          )}
        </group>
        <DPad position={[-CONTROLS.x, 0, CONTROLS.dpadZ]} />
        <FaceButtons position={[CONTROLS.x, 0, CONTROLS.faceZ]} />
        <SmallButtons position={[CONTROLS.x, 0, CONTROLS.smallZ]} />
      </group>
      {/* LED en el canto frontal: se ve con la tapa cerrada */}
      <mesh position={[-W / 2 + 0.04, baseT / 2, D / 2 + 0.0008]}>
        <planeGeometry args={[0.008, 0.004]} />
        <meshBasicMaterial ref={led} color={LED_GREEN} toneMapped={false} />
      </mesh>
      <mesh position={[-W / 2 + 0.065, baseT / 2, D / 2 + 0.0008]}>
        <planeGeometry args={[0.03, 0.0075]} />
        <meshBasicMaterial map={powerLabel} transparent depthWrite={false} />
      </mesh>

      {/* Bisagra */}
      <mesh position={[0, baseT, -D / 2]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[GAP + 0.002, GAP + 0.002, W * 0.92, 16]} />
        <meshStandardMaterial color={palette.silverDark} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* ───── Tapa (pivota en la bisagra) ───── */}
      <group ref={lid} position={[0, baseT, -D / 2]}>
        <group position={[0, 0, D / 2]}>
          <RoundedBox args={[W, lidT, D]} radius={radius} smoothness={3} position={[0, GAP + lidT / 2, 0]} material={shell}>
            {outline}
          </RoundedBox>

          {/* Cara exterior: logo + sticker del gato */}
          <mesh position={[0, GAP + lidT + 0.0012, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[W * 0.9, D * 0.88]} />
            <meshBasicMaterial map={decal} transparent depthWrite={false} toneMapped={false} />
          </mesh>

          {/* Cara interior: pantalla superior + rejillas (miran a -y) */}
          {/* rotation-x π: mira hacia -y y el "arriba" de la imagen queda hacia las orejas */}
          <group position={[0, GAP - 0.0002, 0]} rotation-x={Math.PI}>
            {/* Tras girar π, +z local apunta a la bisagra */}
            <group position={[0, 0, -TOP_SCREEN_Z]}>
              <Screen which="top" frame={frame} />
              <PlayerAnchor />
              {showHtml && (
                <ScreenHtml>
                  <TopScreen />
                </ScreenHtml>
              )}
            </group>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * CONTROLS.x, 0.0006, 0]} rotation-x={-Math.PI / 2}>
                <planeGeometry args={[0.036, 0.06]} />
                <meshBasicMaterial map={grille} transparent depthWrite={false} />
              </mesh>
            ))}
          </group>

          {/* Orejas de gato en el borde superior de la tapa */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.13, GAP + lidT / 2, D / 2 + 0.012]} rotation-x={Math.PI / 2} rotation-z={s * -0.25}>
              <coneGeometry args={[0.02, 0.032, 3]} />
              <primitive object={shell} attach="material" />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}

const LED_GREEN = new THREE.Color('#3dff7a').multiplyScalar(2.5)
const LED_ON = new THREE.Color('#3dff7a').multiplyScalar(1.6)
