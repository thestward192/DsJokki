import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { POCKET } from '../console/dims'
import { UI_W, UI_H } from '../console/ScreenHtml'
import { rectToQuadMatrix3d } from './homography'
import { VIDEO_H, VIDEO_W } from './hostMode'
import { hostRef } from './PlayerHost'

const corners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
const tmp = new THREE.Vector3()

/**
 * Va dentro del marco de la pantalla superior (mismo marco que ScreenHtml).
 * En modo "screen3d", proyecta las esquinas del hueco del vídeo y pega
 * encima el contenedor persistente del reproductor con un matrix3d.
 */
export function PlayerAnchor() {
  const anchor = useRef<THREE.Group>(null)
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)

  // Esquinas del hueco del vídeo en coordenadas del plano de la pantalla:
  // la UI mide 320×240 px y el vídeo ocupa la franja superior 320×210.
  const k = POCKET.screen.w / UI_W
  const halfW = (VIDEO_W * k) / 2
  const top = (UI_H * k) / 2
  const bottom = top - VIDEO_H * k
  const local = [
    [-halfW, top],
    [halfW, top],
    [-halfW, bottom],
    [halfW, bottom],
  ]

  useFrame(() => {
    const el = hostRef.el
    if (!el || hostRef.mode !== 'screen3d' || !anchor.current) return
    const rect = gl.domElement.getBoundingClientRect()
    const dst: number[] = []
    for (let i = 0; i < 4; i++) {
      corners[i].set(local[i][0], local[i][1], 0)
      anchor.current.localToWorld(corners[i])
      tmp.copy(corners[i]).project(camera)
      dst.push(rect.left + ((tmp.x + 1) / 2) * rect.width, rect.top + ((1 - tmp.y) / 2) * rect.height)
    }
    el.style.transform = rectToQuadMatrix3d(VIDEO_W, VIDEO_H, dst)
  })

  // Mismo marco que <ScreenHtml>: plano mirando a +y local
  return <group ref={anchor} position={[0, 0.0014, 0]} rotation-x={-Math.PI / 2} />
}
