import * as THREE from 'three'

let cached: THREE.DataTexture | null = null

/**
 * gradientMap compartido para MeshToonMaterial (DESIGN §3.3): 4 tonos planos
 * para el sombreado tipo anime. NearestFilter es lo que da los cortes duros.
 */
export function getToonGradient(): THREE.DataTexture {
  if (cached) return cached
  const tones = [70, 130, 200, 255]
  const data = new Uint8Array(tones.length * 4)
  tones.forEach((t, i) => data.set([t, t, t, 255], i * 4))
  const tex = new THREE.DataTexture(data, tones.length, 1, THREE.RGBAFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  cached = tex
  return tex
}
