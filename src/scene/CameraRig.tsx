import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import gsap from 'gsap'
import * as THREE from 'three'
import { consolePose as fitConsole } from '../console/dims'
import { useGyroscope } from '../hooks/useGyroscope'
import { useAppStore } from '../store/useAppStore'
import { isFocused, useConsoleStore } from '../store/useConsoleStore'
import { look, useLookAroundGestures } from './lookAround'

/**
 * Encuadres base (DESIGN §4 y §9.2). La mesa está en y≈0.75, la consola
 * en el centro de la mesa y el ventanal al fondo (z negativo).
 */
export const CAMERA_POSES = {
  desktop: { position: new THREE.Vector3(0, 1.45, 3.4), target: new THREE.Vector3(0, 1.2, -1.0), fov: 40 },
  // Celular vertical (§9.2): más cerca y más arriba; la mesa y la consola llenan
  // la parte baja y el ventanal queda arriba.
  mobile: { position: new THREE.Vector3(0, 1.9, 2.3), target: new THREE.Vector3(0, 1.24, -0.7), fov: 62 },
}

/**
 * Encuadre de la habitación según la FORMA de la pantalla (no el aparato):
 * vertical → pose de celular; apaisada (también un móvil girado) → la de
 * escritorio, que en apaisado ve toda la habitación sin deformarse.
 */
export const roomPoseFor = (aspect: number) => (aspect < 1 ? CAMERA_POSES.mobile : CAMERA_POSES.desktop)

/** Giro máximo al mirar alrededor en vertical: hasta ver el estante y el perchero. */
const LOOK_LIMIT = THREE.MathUtils.degToRad(30)

const MAX_ROT = THREE.MathUtils.degToRad(3) // ±3° de giro
const UP = new THREE.Vector3(0, 1, 0)
const MAX_POS = 0.15 // ±0.15 de posición

/**
 * Cámara: pose base (animada con GSAP entre la vista general y la consola)
 * + parallax suave con el puntero encima (solo en la vista general).
 * En celular, el parallax sale del giroscopio (si hay permiso).
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const isMobile = useAppStore((s) => s.isMobile)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const focused = useConsoleStore((s) => isFocused(s.state))

  const pointer = useRef(new THREE.Vector2())
  const gyro = useGyroscope(isMobile && !reducedMotion)
  const basePos = useRef(new THREE.Vector3())
  const baseTarget = useRef(new THREE.Vector3())
  const offPos = useRef(new THREE.Vector3())
  const offTarget = useRef(new THREE.Vector3())
  const first = useRef(true)

  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  const gl = useThree((s) => s.gl)
  const aspect = width / Math.max(1, height)
  const portrait = aspect < 1
  const room = roomPoseFor(aspect)
  // El encuadre de la consola depende del tamaño de la ventana (pantallas lo más grandes posible).
  // En vertical solo caben las pantallas; en apaisado también la cruceta y los botones.
  const compact = !portrait && height < 500
  const consolePose = useMemo(() => fitConsole(aspect, room.fov, portrait, compact), [aspect, room.fov, portrait, compact])

  // Deslizar para mirar alrededor (vertical, consola cerrada). Un ancho de pantalla ≈ su campo de visión.
  const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(room.fov) / 2) * aspect)
  useLookAroundGestures(gl.domElement, portrait && !focused, (hfov / Math.max(1, width)) * 1.2, LOOK_LIMIT)
  const yaw = useRef(0)
  const lookDir = useRef(new THREE.Vector3())

  // FOV según dispositivo
  useEffect(() => {
    camera.fov = room.fov
    camera.updateProjectionMatrix()
  }, [camera, room])

  // Movimiento entre la vista general y la consola
  useEffect(() => {
    const dest = focused ? consolePose : room
    gsap.killTweensOf(basePos.current)
    gsap.killTweensOf(baseTarget.current)
    if (first.current || reducedMotion) {
      // Primer frame o "reducir movimiento": sin animación larga de cámara
      basePos.current.copy(dest.position)
      baseTarget.current.copy(dest.target)
      first.current = false
      return
    }
    const opts = { duration: focused ? 1.2 : 1.0, ease: 'power3.inOut' }
    gsap.to(basePos.current, { ...opts, x: dest.position.x, y: dest.position.y, z: dest.position.z })
    gsap.to(baseTarget.current, { ...opts, x: dest.target.x, y: dest.target.y, z: dest.target.z })
  }, [focused, room, consolePose, reducedMotion])

  // Se escucha en window para que el parallax funcione aunque haya HTML encima.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const zero = useRef(new THREE.Vector2())
  useFrame((_, delta) => {
    // Solo en desarrollo: window.__devCam = { pos: [x,y,z], target: [x,y,z] } fija la cámara para revisar objetos de cerca
    const dev = import.meta.env.DEV ? (window as unknown as { __devCam?: { pos: number[]; target: number[] } }).__devCam : undefined
    if (dev) {
      camera.position.set(dev.pos[0], dev.pos[1], dev.pos[2])
      camera.lookAt(dev.target[0], dev.target[1], dev.target[2])
      return
    }
    const p = reducedMotion || focused ? zero.current : isMobile ? gyro.current : pointer.current
    // Desplazamiento de parallax suavizado (independiente de la animación GSAP)
    easing.damp3(offPos.current, [p.x * MAX_POS, p.y * MAX_POS * 0.6, 0], 0.35, delta)
    const dist = room.position.distanceTo(room.target)
    const reach = Math.tan(MAX_ROT) * dist
    easing.damp3(offTarget.current, [p.x * reach, p.y * reach * 0.6, 0], 0.35, delta)

    camera.position.copy(basePos.current).add(offPos.current)
    // Mirar alrededor: gira el punto de mira alrededor de la cámara (vuelve a 0 con la consola)
    yaw.current = THREE.MathUtils.damp(yaw.current, focused ? 0 : look.yaw, reducedMotion ? 20 : 6, delta)
    lookDir.current.set(baseTarget.current.x + offTarget.current.x, baseTarget.current.y + offTarget.current.y, baseTarget.current.z + offTarget.current.z).sub(camera.position)
    if (yaw.current !== 0) lookDir.current.applyAxisAngle(UP, yaw.current)
    camera.lookAt(lookDir.current.add(camera.position))
  })

  return null
}
