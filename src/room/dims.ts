/**
 * Medidas de la habitación (en metros, aprox.). Todo lo demás se coloca a partir
 * de aquí para que reemplazar un objeto por su .glb no descuadre la escena.
 *
 *   x: izquierda(-) / derecha(+)   y: arriba   z: hacia la cámara(+)
 */
export const ROOM = {
  width: 6, // de x=-3 a x=3
  height: 3,
  backZ: -1.8, // pared del ventanal
  frontZ: 3,
  wallThickness: 0.15,
}

export const WINDOW = {
  left: -1.4,
  right: 1.4,
  bottom: 0.95,
  top: 2.75,
}

export const DESK = {
  center: [0, 0, -0.15] as const,
  width: 2.4,
  depth: 1.0,
  topY: 0.75, // superficie de la mesa: aquí se apoyan consola y objetos
  thickness: 0.05,
}
