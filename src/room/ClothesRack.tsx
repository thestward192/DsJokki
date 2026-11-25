import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { copy } from '../data/copy'
import { openExternal, products } from '../data/links'
import { palette } from '../data/palette'
import { HoverOutline, Interactive } from './desk/Interactive'
import { JP_FONT, makeCanvasTexture } from '../scene/canvasTexture'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'
import { getToonGradient } from '../scene/toon'

/**
 * Perchero con merch (sudadera y camiseta). Clic → tienda (DESIGN §5.2).
 * Las prendas tienen silueta real (cuello, hombros, mangas), bordes
 * redondeados, una caída curva y estampado propio dibujado en canvas.
 */
export function ClothesRack({ position = [2.6, 0, -0.75] as [number, number, number] }) {
  return (
    <group position={position} rotation-y={-1.2}>
      <Interactive label={copy.desk.clothes} onActivate={() => openExternal(products.find((p) => p.id === 'camiseta')!.url)} tooltipY={1.75} lift={0.02}>
        {/* Estructura: patas con base, barra y remates */}
        {[-0.4, 0.4].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.75, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 1.5, 8]} />
              <ToonMaterial color={palette.silverDark} />
            </mesh>
            <mesh position={[x, 0.012, 0]}>
              <boxGeometry args={[0.06, 0.024, 0.4]} />
              <ToonMaterial color="#2b2f44" />
            </mesh>
            <mesh position={[x, 1.52, 0]}>
              <sphereGeometry args={[0.022, 10, 8]} />
              <ToonMaterial color={palette.silverLight} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.5, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.015, 0.015, 0.84, 8]} />
          <ToonMaterial color={palette.silverDark} />
        </mesh>

        <Hoodie x={-0.16} />
        <Tee x={0.18} />
      </Interactive>
    </group>
  )
}

/* ───────────── Siluetas ───────────── */

/** Contorno de la camiseta (m). Origen: centro del cuello; y hacia abajo negativa. */
function teeShape() {
  const s = new THREE.Shape()
  const half: [number, number][] = [
    [0.055, 0],
    [0.13, -0.022],
    [0.235, -0.095],
    [0.2, -0.175],
    [0.158, -0.14],
    [0.162, -0.47],
  ]
  s.moveTo(-0.055, 0)
  s.quadraticCurveTo(0, -0.055, 0.055, 0) // escote
  half.slice(1).forEach(([x, y]) => s.lineTo(x, y))
  s.quadraticCurveTo(0, -0.485, -0.162, -0.47) // bajo un poco curvo
  ;[...half.slice(1)].reverse().slice(1).forEach(([x, y]) => s.lineTo(-x, y))
  s.lineTo(-0.055, 0)
  return s
}

/** Contorno de la sudadera: mangas largas caídas junto al cuerpo. */
function hoodieShape() {
  const s = new THREE.Shape()
  const half: [number, number][] = [
    [0.06, 0],
    [0.145, -0.03],
    [0.205, -0.12],
    [0.228, -0.52],
    [0.178, -0.535],
    [0.172, -0.6],
  ]
  s.moveTo(-0.06, 0)
  s.quadraticCurveTo(0, -0.05, 0.06, 0)
  half.slice(1).forEach(([x, y]) => s.lineTo(x, y))
  s.quadraticCurveTo(0, -0.615, -0.172, -0.6)
  ;[...half.slice(1)].reverse().slice(1).forEach(([x, y]) => s.lineTo(-x, y))
  s.lineTo(-0.06, 0)
  return s
}

/**
 * Tela: extrusión fina con bisel (bordes blandos) y caída curva: los lados
 * se van hacia atrás y la parte de abajo ondula un poco, como tela colgada.
 * UV de las tapas = coordenadas de la silueta → se normalizan a 0..1.
 */
function clothGeometry(shape: THREE.Shape) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 10,
    steps: 1,
  })
  g.computeBoundingBox()
  const bb = g.boundingBox!
  const pos = g.attributes.position as THREE.BufferAttribute
  const uv = g.attributes.uv as THREE.BufferAttribute
  const w = bb.max.x - bb.min.x
  const h = bb.max.y - bb.min.y
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const nx = x / (w / 2)
    // Caída: lados hacia atrás + ondas suaves abajo
    const drape = -0.035 * nx * nx + Math.sin(nx * 7 + y * 4) * 0.004 * Math.min(1, -y / h)
    pos.setZ(i, pos.getZ(i) - 0.016 + drape)
  }
  // Las tapas usan (x, y) como UV: llevarlas a 0..1
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) - bb.min.x) / w, (uv.getY(i) - bb.min.y) / h)
  }
  pos.needsUpdate = true
  uv.needsUpdate = true
  g.computeVertexNormals()
  return { geometry: g, aspect: h / w }
}

/* ───────────── Estampados ───────────── */

/** Sombra de tela + arrugas suaves, encima del color base. */
function fabric(c: CanvasRenderingContext2D, w: number, h: number) {
  const side = c.createLinearGradient(0, 0, w, 0)
  side.addColorStop(0, 'rgba(0,0,0,0.22)')
  side.addColorStop(0.25, 'rgba(0,0,0,0)')
  side.addColorStop(0.75, 'rgba(0,0,0,0)')
  side.addColorStop(1, 'rgba(0,0,0,0.22)')
  c.fillStyle = side
  c.fillRect(0, 0, w, h)
  c.strokeStyle = 'rgba(0,0,0,0.08)'
  c.lineWidth = 3
  for (let i = 0; i < 6; i++) {
    const x = w * (0.2 + i * 0.12)
    c.beginPath()
    c.moveTo(x, h * 0.55)
    c.quadraticCurveTo(x + 10, h * 0.75, x - 4, h * 0.97)
    c.stroke()
  }
}

function teePrint(aspect: number) {
  const W = 256
  return makeCanvasTexture(W, Math.round(W * aspect), (c, w, h) => {
    c.fillStyle = '#f4f7ff'
    c.fillRect(0, 0, w, h)
    fabric(c, w, h)
    // Cuello y bajo con costura
    c.strokeStyle = 'rgba(26,31,61,0.25)'
    c.lineWidth = 2
    c.setLineDash([4, 3])
    c.beginPath()
    c.moveTo(0, h - 10)
    c.lineTo(w, h - 10)
    c.stroke()
    c.setLineDash([])
    // Estampado: sol naranja con franjas sobre la ciudad + nombre
    const cx = w / 2
    const cy = h * 0.42
    const r = w * 0.17
    c.save()
    c.beginPath()
    c.arc(cx, cy, r, 0, Math.PI * 2)
    c.clip()
    c.fillStyle = palette.orange
    c.fillRect(cx - r, cy - r, r * 2, r * 2)
    c.fillStyle = '#f4f7ff'
    for (let i = 0; i < 4; i++) c.fillRect(cx - r, cy + r * 0.15 + i * r * 0.22, r * 2, r * 0.08 + i * 1.5)
    c.restore()
    c.fillStyle = '#1a1f3d'
    const base = cy + r * 0.75
    ;[18, 30, 14, 40, 22, 34, 16].forEach((bh, i) => c.fillRect(cx - r * 1.2 + i * r * 0.35, base - bh, r * 0.3, bh))
    c.fillRect(cx - r * 1.25, base, r * 2.5, 4)
    c.textAlign = 'center'
    c.font = `bold 30px ${JP_FONT}`
    c.fillText('ジョツキ', cx, base + 34)
    c.font = `11px ${JP_FONT}`
    c.fillText('SOLO NECESITABA IR A JAPÓN', cx, base + 52)
  })
}

function hoodiePrint(aspect: number) {
  const W = 256
  return makeCanvasTexture(W, Math.round(W * aspect), (c, w, h) => {
    c.fillStyle = palette.orange
    c.fillRect(0, 0, w, h)
    fabric(c, w, h)
    // Costuras de las mangas (bajan junto al cuerpo)
    c.strokeStyle = 'rgba(0,0,0,0.18)'
    c.lineWidth = 2
    ;[0.13, 0.87].forEach((fx) => {
      c.beginPath()
      c.moveTo(w * fx, h * 0.2)
      c.lineTo(w * (fx < 0.5 ? 0.11 : 0.89), h * 0.88)
      c.stroke()
    })
    // Puños y bajo de canalé
    c.fillStyle = 'rgba(0,0,0,0.14)'
    c.fillRect(0, h * 0.86, w * 0.12, h * 0.04)
    c.fillRect(w * 0.88, h * 0.86, w * 0.12, h * 0.04)
    c.fillRect(w * 0.12, h * 0.93, w * 0.76, h * 0.07)
    c.strokeStyle = 'rgba(0,0,0,0.12)'
    for (let x = w * 0.12; x < w * 0.88; x += 5) {
      c.beginPath()
      c.moveTo(x, h * 0.93)
      c.lineTo(x, h)
      c.stroke()
    }
    // Bolsillo canguro
    c.strokeStyle = 'rgba(0,0,0,0.25)'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(w * 0.3, h * 0.68)
    c.lineTo(w * 0.36, h * 0.88)
    c.lineTo(w * 0.64, h * 0.88)
    c.lineTo(w * 0.7, h * 0.68)
    c.closePath()
    c.stroke()
    // Cordones
    c.strokeStyle = '#f4f7ff'
    c.lineWidth = 3
    ;[-1, 1].forEach((s) => {
      c.beginPath()
      c.moveTo(w / 2 + s * 10, 8)
      c.quadraticCurveTo(w / 2 + s * 14, h * 0.15, w / 2 + s * 8, h * 0.26)
      c.stroke()
    })
    // Logo pequeño en el pecho
    c.fillStyle = '#f4f7ff'
    c.font = `bold 22px ${JP_FONT}`
    c.textAlign = 'center'
    c.fillText('JOKKI', w / 2, h * 0.42)
    c.font = `14px ${JP_FONT}`
    c.fillText('日本へ', w / 2, h * 0.49)
  })
}

/* ───────────── Prendas ───────────── */

function Hanger() {
  return (
    <group position={[0, -0.03, 0.005]}>
      <mesh position={[0, 0.035, 0]}>
        <torusGeometry args={[0.014, 0.0025, 6, 14, Math.PI * 1.4]} />
        <ToonMaterial color={palette.silverDark} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.075, -0.005, 0]} rotation-z={s * -1.32}>
          <cylinderGeometry args={[0.005, 0.005, 0.16, 6]} />
          <ToonMaterial color="#c99a6b" />
        </mesh>
      ))}
    </group>
  )
}

function Garment({ shape, print, color }: { shape: () => THREE.Shape; print: (aspect: number) => THREE.CanvasTexture; color: string }) {
  const { geometry, aspect } = useMemo(() => clothGeometry(shape()), [shape])
  const texture = useMemo(() => print(aspect), [print, aspect])
  useEffect(
    () => () => {
      geometry.dispose()
      texture.dispose()
    },
    [geometry, texture],
  )
  return (
    <mesh geometry={geometry} position={[0, -0.035, 0]}>
      {/* Grupo 0: tapas (delante y detrás) con estampado · grupo 1: costados */}
      <meshToonMaterial attach="material-0" map={texture} gradientMap={getToonGradient()} />
      <meshToonMaterial attach="material-1" color={color} gradientMap={getToonGradient()} />
      <Outlined thickness={0.006} />
      <HoverOutline thickness={0.01} />
    </mesh>
  )
}

function Tee({ x }: { x: number }) {
  return (
    <group position={[x, 1.47, 0.01]} rotation-y={0.05}>
      <Hanger />
      <Garment shape={teeShape} print={teePrint} color="#e6eaf4" />
    </group>
  )
}

function Hoodie({ x }: { x: number }) {
  return (
    <group position={[x, 1.47, -0.01]} rotation-y={-0.04}>
      <Hanger />
      {/* Capucha caída por detrás del cuello */}
      <mesh position={[0, -0.05, -0.035]} scale={[1, 0.8, 0.45]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <ToonMaterial color="#c9531f" />
      </mesh>
      <Garment shape={hoodieShape} print={hoodiePrint} color="#c9531f" />
    </group>
  )
}
