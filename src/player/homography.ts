/**
 * Calcula un `matrix3d` de CSS que lleva el rectángulo (0,0)-(w,h) a un
 * cuadrilátero cualquiera en pantalla (proyección de la pantalla 3D).
 * Así el iframe del reproductor vive en un contenedor fijo que nunca se
 * mueve en el DOM (mover un iframe lo recarga) y aun así "se pega" a la
 * pantalla de la consola. Método: adjunta de matrices 3×3.
 */
type M3 = number[]

const adj = (m: M3): M3 => [
  m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
  m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
  m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
]

const mul = (a: M3, b: M3): M3 => {
  const c: M3 = new Array(9).fill(0)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) c[3 * i + j] += a[3 * i + k] * b[3 * k + j]
  return c
}

const mulv = (m: M3, v: number[]) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]

function basis(p: number[]): M3 {
  const m = [p[0], p[2], p[4], p[1], p[3], p[5], 1, 1, 1]
  const v = mulv(adj(m), [p[6], p[7], 1])
  return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]])
}

/**
 * @param w,h tamaño del elemento en px
 * @param dst esquinas destino [tlx,tly, trx,try, blx,bly, brx,bry]
 */
export function rectToQuadMatrix3d(w: number, h: number, dst: number[]): string {
  const s = basis([0, 0, w, 0, 0, h, w, h])
  const d = basis(dst)
  const t = mul(d, adj(s))
  for (let i = 0; i < 9; i++) t[i] /= t[8]
  return `matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`
}
