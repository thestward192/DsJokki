import * as THREE from 'three'
import { DESK } from '../room/dims'

/**
 * Medidas de la JOKKI POCKET (m). Algo más grande que una consola real para
 * que se lea bien desde la vista general; el estilo es de figura, no realista.
 * Las pantallas ocupan ~55 % del ancho (antes ~45 %) para que se lean mejor.
 */
export const POCKET = {
  width: 0.4,
  depth: 0.27, // profundidad de cada mitad
  baseT: 0.03, // grosor de la mitad inferior
  lidT: 0.024, // grosor de la tapa
  lidGap: 0.009, // hueco entre mitades con la tapa cerrada (los botones sobresalen)
  radius: 0.012,
  openAngle: THREE.MathUtils.degToRad(110),
  /** Posición sobre la mesa (centro de la mitad inferior) */
  position: new THREE.Vector3(0, DESK.topY, 0.08),
  screen: { w: 0.22, h: 0.165 }, // 4:3
}

/** Desplazamiento en z de la pantalla inferior respecto al centro de la base. */
export const BOTTOM_SCREEN_Z = -0.02

/** Posición x de la cruceta (−) y de los botones (+), y z de START/SELECT. */
export const CONTROLS = { x: 0.163, faceZ: -0.016, smallZ: 0.095 }

/** Centro de las pantallas en coordenadas de mundo con la tapa abierta. */
function screenCenters() {
  const { position: p, depth, baseT, openAngle, lidGap } = POCKET
  const hinge = new THREE.Vector3(p.x, p.y + baseT, p.z - depth / 2)
  // La tapa gira sobre X alrededor de la bisagra; la pantalla superior está
  // en su cara interior (y=0 local), a depth/2 de la bisagra.
  const top = new THREE.Vector3(0, lidGap, depth / 2).applyAxisAngle(new THREE.Vector3(1, 0, 0), -openAngle).add(hinge)
  return {
    top,
    bottom: new THREE.Vector3(p.x, p.y + baseT, p.z + BOTTOM_SCREEN_Z),
  }
}

export const SCREEN_CENTERS = screenCenters()

/**
 * Encuadres de la cámara con la consola abierta (DESIGN §6.2 y §9.2).
 * Celular: de frente y ocupando casi todo el ancho.
 */
const mid = SCREEN_CENTERS.top.clone().lerp(SCREEN_CENTERS.bottom, 0.5)
export const CONSOLE_POSES = {
  // Elevación ~55°: bisectriz entre las normales de las dos pantallas, así ambas se leen igual de bien.
  desktop: { position: new THREE.Vector3(mid.x, mid.y + 0.635, mid.z + 0.445), target: mid.clone() },
  // Más cenital: la mitad inferior se ve "de pie" y las dos pantallas quedan una sobre otra.
  mobile: { position: new THREE.Vector3(mid.x, mid.y + 0.7, mid.z + 0.58), target: mid.clone().add(new THREE.Vector3(0, -0.01, 0.01)) },
}
