import * as THREE from 'three'

/** Fuente del sistema con glifos japoneses para letreros dibujados en canvas. */
export const JP_FONT = '"Hiragino Sans","Yu Gothic UI","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",sans-serif'

/**
 * Crea una textura dibujando en un canvas. Es la forma de "texturizar" el
 * prototipo sin archivos: cuando lleguen los .glb/KTX2 se sustituye por useTexture.
 */
export function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts: { pixelated?: boolean } = {},
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  draw(ctx, width, height)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  if (opts.pixelated) {
    tex.magFilter = THREE.NearestFilter
    tex.minFilter = THREE.NearestFilter
    tex.generateMipmaps = false
  }
  return tex
}
