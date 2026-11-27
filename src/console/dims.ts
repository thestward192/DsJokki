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
  // 140°: más abierta que una consola real; así las dos pantallas quedan casi
  // de frente a la cámara y se ven más grandes (menos escorzo)
  openAngle: THREE.MathUtils.degToRad(140),
  /** Posición sobre la mesa (centro de la mitad inferior) */
  position: new THREE.Vector3(0, DESK.topY, 0.08),
  screen: { w: 0.24, h: 0.18 }, // 4:3
}

/**
 * Desplazamiento en z de cada pantalla respecto al centro de su mitad, hacia la
 * bisagra: así el hueco entre las dos pantallas es pequeño y, al encuadrarlas,
 * las pantallas ocupan más de la vista.
 */
export const BOTTOM_SCREEN_Z = -0.026
export const TOP_SCREEN_Z = -0.022

/**
 * Posición x de la cruceta (−) y de los botones (+), y z de cada grupo.
 * Todo cae dentro de la franja de la pantalla inferior, así el encuadre
 * ajustado a las pantallas no corta ningún botón.
 */
export const CONTROLS = { x: 0.162, dpadZ: -0.032, faceZ: -0.038, smallZ: 0.04 }

/** Centro de las pantallas en coordenadas de mundo con la tapa abierta. */
function screenCenters() {
  const { position: p, depth, baseT, openAngle, lidGap } = POCKET
  const hinge = new THREE.Vector3(p.x, p.y + baseT, p.z - depth / 2)
  // La tapa gira sobre X alrededor de la bisagra; la pantalla superior está
  // en su cara interior (y=0 local), a depth/2 de la bisagra.
  const top = new THREE.Vector3(0, lidGap, depth / 2 + TOP_SCREEN_Z).applyAxisAngle(new THREE.Vector3(1, 0, 0), -openAngle).add(hinge)
  return {
    top,
    bottom: new THREE.Vector3(p.x, p.y + baseT, p.z + BOTTOM_SCREEN_Z),
  }
}

export const SCREEN_CENTERS = screenCenters()

/**
 * Encuadre de la cámara con la consola abierta (DESIGN §6.2 y §9.2).
 *
 * Se calcula según el tamaño de la ventana para que las DOS PANTALLAS llenen
 * la vista lo más posible:
 *  - escritorio: pantallas + cruceta y botones a los lados (sobra ancho)
 *  - celular: solo las pantallas, que ocupan casi todo el ancho; la interfaz
 *    se usa tocando directamente las pantallas
 * La cámara mira desde la bisectriz entre las normales de las dos pantallas
 * (mitad del ángulo de apertura: 70° con la tapa a 140°), así ambas se leen
 * igual de bien y casi de frente.
 */
const ELEVATION = POCKET.openAngle / 2
const VIEW_DIR = new THREE.Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION)) // del objetivo a la cámara
const CAM_UP = new THREE.Vector3(0, Math.cos(ELEVATION), -Math.sin(ELEVATION))
const CAM_RIGHT = new THREE.Vector3(1, 0, 0)

function framePoints(withControls: boolean): THREE.Vector3[] {
  const { w, h } = POCKET.screen
  const pts: THREE.Vector3[] = []
  // Pantalla inferior: plana
  const b = SCREEN_CENTERS.bottom
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pts.push(new THREE.Vector3(b.x + (sx * w) / 2, b.y, b.z + (sz * h) / 2))
  // Pantalla superior: inclinada con la tapa
  const up = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(1, 0, 0), -POCKET.openAngle)
  const t = SCREEN_CENTERS.top
  for (const sx of [-1, 1]) for (const su of [-1, 1]) pts.push(t.clone().add(new THREE.Vector3((sx * w) / 2, 0, 0)).addScaledVector(up, (su * h) / 2))
  if (withControls) {
    const half = POCKET.width / 2 - 0.006
    pts.push(new THREE.Vector3(-half, b.y, b.z), new THREE.Vector3(half, b.y, b.z))
  }
  return pts
}

/** Pose de cámara que encaja las pantallas en una vista de aspecto/FOV dados. */
const probe = new THREE.PerspectiveCamera()
const tmp = new THREE.Vector3()

/** compact = pantalla baja (móvil en apaisado): se aprovecha casi todo el alto. */
export function consolePose(aspect: number, fovDeg: number, mobile: boolean, compact = false) {
  const pts = framePoints(false)
  const target = SCREEN_CENTERS.top.clone().lerp(SCREEN_CENTERS.bottom, 0.5)
  probe.fov = fovDeg
  probe.aspect = aspect
  probe.near = 0.01
  probe.far = 50
  probe.updateProjectionMatrix()
  // Ocupación objetivo (NDC): un pequeño margen para que nada quede pegado al borde.
  // (el botón CERRAR va a un lado en pantallas apaisadas, no encima)
  const fill = mobile ? 0.95 : compact ? 0.97 : 0.93
  let dist = 0.7
  // Ajuste iterativo con la perspectiva real (los puntos cercanos se ven más grandes)
  for (let k = 0; k < 12; k++) {
    probe.position.copy(target).addScaledVector(VIEW_DIR, dist)
    probe.up.set(0, 1, 0)
    probe.lookAt(target)
    probe.updateMatrixWorld()
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const pt of pts) {
      tmp.copy(pt).project(probe)
      minX = Math.min(minX, tmp.x); maxX = Math.max(maxX, tmp.x)
      minY = Math.min(minY, tmp.y); maxY = Math.max(maxY, tmp.y)
    }
    // Recentrar (equilibra arriba/abajo e izquierda/derecha)
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2
    const halfX = (maxX - minX) / 2
    const halfY = (maxY - minY) / 2
    target.addScaledVector(CAM_RIGHT, cx * dist * Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2) * aspect)
    target.addScaledVector(CAM_UP, cy * dist * Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2))
    dist *= Math.max(halfX, halfY) / fill
  }
  return { position: target.clone().addScaledVector(VIEW_DIR, dist), target }
}
