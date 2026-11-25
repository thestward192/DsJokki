import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { isFocused, useConsoleStore } from '../store/useConsoleStore'
import { SCREEN_CENTERS } from './dims'

const MAX = 0.9
// Entre las dos pantallas, por encima y algo hacia la cámara
const POS = SCREEN_CENTERS.top.clone().lerp(SCREEN_CENTERS.bottom, 0.5).add(new THREE.Vector3(0, 0.45, 0.3))

/**
 * Luz de relleno para la consola abierta: con la cámara mirando casi desde
 * arriba, la carcasa metálica y los botones podían verse oscuros según el
 * mood y la lámpara. Esta luz neutra se enciende con un fundido al abrirla y
 * se apaga al cerrarla. Siempre está montada (intensidad 0 cerrada) para no
 * recompilar los shaders al cambiar el número de luces.
 */
export function ConsoleFillLight() {
  const light = useRef<THREE.PointLight>(null)
  useFrame((_, delta) => {
    const l = light.current
    if (!l) return
    const target = isFocused(useConsoleStore.getState().state) ? MAX : 0
    l.intensity = THREE.MathUtils.damp(l.intensity, target, 3, delta)
  })
  return <pointLight ref={light} position={POS} color="#fff1dc" intensity={0} distance={1.6} decay={2} />
}
