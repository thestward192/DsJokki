import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import * as THREE from 'three'
import { useAppStore } from '../store/useAppStore'

/**
 * Encuadres base (DESIGN §4 y §9.2). La mesa está en y≈0.75, la consola
 * en el origen de la mesa y el ventanal al fondo (z negativo).
 */
export const CAMERA_POSES = {
  desktop: { position: new THREE.Vector3(0, 1.45, 3.4), target: new THREE.Vector3(0, 1.2, -1.0), fov: 40 },
  // Celular vertical: más alta y con FOV mayor para que quepan mesa y ventanal (ajuste fino en fase 8).
  mobile: { position: new THREE.Vector3(0, 1.85, 4.0), target: new THREE.Vector3(0, 1.3, -1.0), fov: 58 },
}

const MAX_ROT = THREE.MathUtils.degToRad(3) // ±3° de giro
const MAX_POS = 0.15 // ±0.15 de posición

/**
 * Cámara inicial + parallax suave con el puntero.
 * El giroscopio del celular se añade en la fase 8 (requiere permiso en iOS).
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const isMobile = useAppStore((s) => s.isMobile)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const pointer = useRef(new THREE.Vector2())
  const lookAt = useRef(new THREE.Vector3())
  const tmpPos = useRef(new THREE.Vector3())

  const pose = isMobile ? CAMERA_POSES.mobile : CAMERA_POSES.desktop

  // Al cambiar de encuadre, salta directamente (sin animación larga).
  useEffect(() => {
    camera.position.copy(pose.position)
    camera.fov = pose.fov
    camera.updateProjectionMatrix()
    lookAt.current.copy(pose.target)
    camera.lookAt(lookAt.current)
  }, [camera, pose])

  // Se escucha en window para que el parallax funcione aunque haya HTML encima.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((_, delta) => {
    const p = reducedMotion || isMobile ? new THREE.Vector2() : pointer.current
    tmpPos.current.set(pose.position.x + p.x * MAX_POS, pose.position.y + p.y * MAX_POS * 0.6, pose.position.z)
    easing.damp3(camera.position, tmpPos.current, 0.35, delta)

    // Giro: desplazamos el punto de mira para ±3° como máximo.
    const dist = pose.position.distanceTo(pose.target)
    const offset = Math.tan(MAX_ROT) * dist
    easing.damp3(
      lookAt.current,
      [pose.target.x + p.x * offset, pose.target.y + p.y * offset * 0.6, pose.target.z],
      0.35,
      delta,
    )
    camera.lookAt(lookAt.current)
  })

  return null
}
