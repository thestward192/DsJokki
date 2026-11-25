import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { JP_FONT, makeCanvasTexture } from '../scene/canvasTexture'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'
import { getToonGradient } from '../scene/toon'
import { ROOM } from './dims'

const BOARD = '#3a3170'
const BOARD_EDGE = '#2c2558'

/*
 * Estante de Jokki (izquierda del ventanal). Cada balda cuenta algo de él:
 *
 *   arriba:  bonsái · foto del monte Fuji · hucha "FONDO JAPÓN"
 *   medio:   daruma con un solo ojo (el deseo: ir a Japón) · gato de la
 *            suerte · tren bala de juguete · cámara de carrete · omamoris
 *   abajo:   dos colecciones de manga ordenadas por número · sujetalibros
 *            de gato · cajas de CD del disco
 *
 * Todo procedural y original (sin personajes ni marcas reales).
 */
export function Shelf({ position = [-2.25, 1.35, ROOM.backZ + 0.14] as [number, number, number] }) {
  return (
    <group position={position}>
      {/* Baldas con canto más oscuro y escuadras */}
      {[0, 0.42, 0.84].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <boxGeometry args={[1.0, 0.035, 0.26]} />
            <ToonMaterial color={BOARD} />
            <Outlined thickness={0.008} />
          </mesh>
          <mesh position={[0, 0, 0.131]}>
            <boxGeometry args={[1.0, 0.035, 0.004]} />
            <ToonMaterial color={BOARD_EDGE} />
          </mesh>
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, -0.05, -0.1]}>
              <boxGeometry args={[0.02, 0.07, 0.06]} />
              <ToonMaterial color={palette.silverDark} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ── Balda de abajo: manga, sujetalibros y CDs ── */}
      <MangaRow x={-0.46} y={0.018} />
      <CatBookend x={0.08} y={0.018} />
      <CdStack x={0.3} y={0.018} />

      {/* ── Balda del medio: recuerdos de Japón ── */}
      <Daruma x={-0.36} y={0.438} />
      <LuckyCat x={-0.15} y={0.438} />
      <BulletTrain x={0.1} y={0.438} />
      <FilmCamera x={0.36} y={0.438} />
      <Omamori x={-0.28} color="#d8344a" />
      <Omamori x={-0.22} color={palette.tokyoBlue} />

      {/* ── Balda de arriba: bonsái, foto y la hucha del viaje ── */}
      <Bonsai x={-0.33} y={0.858} />
      <FujiPhoto x={0.0} y={0.858} />
      <SavingsJar x={0.3} y={0.858} />
    </group>
  )
}

/* ───────────── Manga ───────────── */

const SERIES = [
  { count: 9, band: palette.orange, body: '#f4efe2', mark: '旅' },
  { count: 6, band: palette.tokyoBlue, body: '#e9eef8', mark: '夜' },
]

/** Lomos de todas las series en un solo canvas (una textura, UV por libro). */
function makeSpineAtlas(total: number) {
  const SW = 32
  const SH = 192
  let i = 0
  return makeCanvasTexture(SW * total, SH, (c) => {
    for (const s of SERIES) {
      for (let n = 1; n <= s.count; n++) {
        const x = i * SW
        c.fillStyle = s.body
        c.fillRect(x, 0, SW, SH)
        c.fillStyle = s.band
        c.fillRect(x, 0, SW, 34)
        c.fillRect(x, SH - 14, SW, 14)
        // Símbolo de la serie y número de tomo
        c.fillStyle = '#ffffff'
        c.font = `bold 20px ${JP_FONT}`
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(s.mark, x + SW / 2, 18)
        c.fillStyle = '#1a1f3d'
        c.font = `bold 13px ${JP_FONT}`
        // Título vertical (líneas finas, sin texto real)
        for (let k = 0; k < 4; k++) c.fillRect(x + 12, 48 + k * 18, 8, 12)
        c.fillText(String(n), x + SW / 2, SH - 34)
        // Separación entre lomos
        c.fillStyle = 'rgba(0,0,0,0.25)'
        c.fillRect(x + SW - 1, 0, 1, SH)
        i++
      }
    }
  })
}

function MangaRow({ x, y }: { x: number; y: number }) {
  const total = SERIES.reduce((a, s) => a + s.count, 0)
  const atlas = useMemo(() => makeSpineAtlas(total), [total])
  useEffect(() => () => atlas.dispose(), [atlas])

  const books = useMemo(() => {
    const out: { x: number; h: number; w: number; tex: THREE.Texture; body: string }[] = []
    let cx = x + 0.02
    let i = 0
    SERIES.forEach((s, si) => {
      const h = si === 0 ? 0.19 : 0.17
      for (let n = 0; n < s.count; n++) {
        const w = 0.03
        const tex = atlas.clone()
        tex.repeat.set(1 / total, 1)
        tex.offset.set(i / total, 0)
        out.push({ x: cx + w / 2, h, w, tex, body: s.body })
        cx += w + 0.002
        i++
      }
      cx += 0.012 // hueco entre series
    })
    return out
  }, [atlas, total, x])

  return (
    <group position={[0, y, 0.01]}>
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, 0]}>
          <boxGeometry args={[b.w, b.h, 0.13]} />
          {/* Caras: +x, -x, +y, -y, +z (lomo), -z */}
          <meshToonMaterial attach="material-0" color={b.body} gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-1" color={b.body} gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-2" color={b.body} gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-3" color={b.body} gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-4" map={b.tex} gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-5" color={b.body} gradientMap={getToonGradient()} />
        </mesh>
      ))}
    </group>
  )
}

/** Sujetalibros con silueta de gato (orejas y cola). */
function CatBookend({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0.01]}>
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[0.03, 0.14, 0.1]} />
        <ToonMaterial color="#1b1f30" />
      </mesh>
      {[-0.025, 0.025].map((z) => (
        <mesh key={z} position={[0, 0.155, z]}>
          <coneGeometry args={[0.014, 0.03, 4]} />
          <ToonMaterial color="#1b1f30" />
        </mesh>
      ))}
      <mesh position={[0.03, 0.03, 0.04]} rotation-z={-0.6}>
        <torusGeometry args={[0.03, 0.006, 6, 12, Math.PI]} />
        <ToonMaterial color="#1b1f30" />
      </mesh>
      <mesh position={[0.016, 0.12, 0]}>
        <boxGeometry args={[0.002, 0.012, 0.05]} />
        <meshBasicMaterial color={palette.lampWarm} />
      </mesh>
    </group>
  )
}

/** Cajas de CD del disco, apiladas y un poco desordenadas. */
function CdStack({ x, y }: { x: number; y: number }) {
  const cover = useMemo(
    () =>
      makeCanvasTexture(64, 64, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#1d2a6b')
        g.addColorStop(1, '#3d6fd8')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        c.fillStyle = palette.orange
        c.beginPath()
        c.arc(w / 2, h * 0.5, 14, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#0b1026'
        c.fillRect(0, h * 0.62, w, h * 0.38)
      }),
    [],
  )
  useEffect(() => () => cover.dispose(), [cover])
  return (
    <group position={[x, y, 0.01]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.006 + i * 0.012, 0]} rotation-y={[0.1, -0.15, 0.25, 0][i]}>
          <boxGeometry args={[0.14, 0.011, 0.125]} />
          <meshToonMaterial attach="material-0" color="#c9cdd3" gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-1" color="#c9cdd3" gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-2" map={cover} gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-3" color="#c9cdd3" gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-4" color="#e8eaee" gradientMap={getToonGradient()} />
          <meshToonMaterial attach="material-5" color="#c9cdd3" gradientMap={getToonGradient()} />
        </mesh>
      ))}
    </group>
  )
}

/* ───────────── Recuerdos de Japón ───────────── */

/** Daruma: muñeco rojo de los deseos. Un ojo pintado: el deseo aún no se cumple. */
function Daruma({ x, y }: { x: number; y: number }) {
  const face = useMemo(
    () =>
      makeCanvasTexture(128, 128, (c, w, h) => {
        c.fillStyle = '#d8344a'
        c.fillRect(0, 0, w, h)
        // Cara blanca
        c.fillStyle = '#f7f1e6'
        c.beginPath()
        c.ellipse(w * 0.5, h * 0.42, w * 0.2, h * 0.17, 0, 0, Math.PI * 2)
        c.fill()
        // Un ojo pintado y el otro en blanco
        c.fillStyle = '#111'
        c.beginPath()
        c.arc(w * 0.44, h * 0.4, 5, 0, Math.PI * 2)
        c.fill()
        c.strokeStyle = '#111'
        c.lineWidth = 2
        c.beginPath()
        c.arc(w * 0.56, h * 0.4, 5, 0, Math.PI * 2)
        c.stroke()
        // Bigote y "deseo" dorado en la panza
        c.beginPath()
        c.moveTo(w * 0.42, h * 0.5)
        c.quadraticCurveTo(w * 0.5, h * 0.46, w * 0.58, h * 0.5)
        c.stroke()
        c.fillStyle = '#f2c14e'
        c.font = `bold 22px ${JP_FONT}`
        c.textAlign = 'center'
        c.fillText('夢', w * 0.5, h * 0.78)
      }),
    [],
  )
  useEffect(() => () => face.dispose(), [face])
  return (
    <group position={[x, y, 0.02]} rotation-y={0.25}>
      {/* -π/2: el centro de la textura (u = 0.5) queda mirando al frente */}
      <mesh position={[0, 0.065, 0]} scale={[1, 1.1, 0.95]} rotation-y={-Math.PI / 2}>
        <sphereGeometry args={[0.06, 20, 16]} />
        <meshToonMaterial map={face} gradientMap={getToonGradient()} />
        <Outlined thickness={0.005} />
      </mesh>
    </group>
  )
}

/** Gato de la suerte: blanco, pata levantada, collar rojo con cascabel. */
function LuckyCat({ x, y }: { x: number; y: number }) {
  const W = '#f7f3ea'
  return (
    <group position={[x, y, 0.02]} rotation-y={0.15}>
      <mesh position={[0, 0.045, 0]} scale={[1, 1, 0.85]}>
        <sphereGeometry args={[0.048, 16, 12]} />
        <ToonMaterial color={W} />
        <Outlined thickness={0.005} />
      </mesh>
      <mesh position={[0, 0.115, 0.004]}>
        <sphereGeometry args={[0.04, 16, 12]} />
        <ToonMaterial color={W} />
        <Outlined thickness={0.005} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.024, 0.152, 0]} rotation-z={s * -0.3}>
          <coneGeometry args={[0.014, 0.026, 4]} />
          <ToonMaterial color={W} />
        </mesh>
      ))}
      {/* Pata levantada */}
      <mesh position={[0.045, 0.12, 0.02]} rotation-z={-0.2}>
        <capsuleGeometry args={[0.012, 0.035, 4, 8]} />
        <ToonMaterial color={W} />
      </mesh>
      {/* Ojos cerrados (sonrisa) y nariz */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.014, 0.12, 0.041]}>
          <boxGeometry args={[0.012, 0.003, 0.002]} />
          <meshBasicMaterial color="#1b1f30" />
        </mesh>
      ))}
      <mesh position={[0, 0.108, 0.043]}>
        <sphereGeometry args={[0.004, 8, 6]} />
        <meshBasicMaterial color="#ff8fa3" />
      </mesh>
      {/* Collar y cascabel */}
      <mesh position={[0, 0.082, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.032, 0.005, 6, 20]} />
        <ToonMaterial color="#d8344a" />
      </mesh>
      <mesh position={[0, 0.074, 0.034]}>
        <sphereGeometry args={[0.009, 10, 8]} />
        <meshStandardMaterial color="#f2c14e" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  )
}

/** Tren bala de juguete sobre un tramo de vía. */
function BulletTrain({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0.03]} rotation-y={-0.12}>
      {/* Vía */}
      <mesh position={[0, 0.004, 0]}>
        <boxGeometry args={[0.24, 0.008, 0.05]} />
        <ToonMaterial color="#5a4a3a" />
      </mesh>
      {[-0.014, 0.014].map((z) => (
        <mesh key={z} position={[0, 0.01, z]}>
          <boxGeometry args={[0.24, 0.004, 0.004]} />
          <ToonMaterial color={palette.silverDark} />
        </mesh>
      ))}
      {/* Vagón con morro alargado */}
      <mesh position={[-0.02, 0.032, 0]} rotation-z={Math.PI / 2}>
        <capsuleGeometry args={[0.018, 0.13, 6, 12]} />
        <ToonMaterial color={palette.white} />
        <Outlined thickness={0.004} />
      </mesh>
      <mesh position={[0.075, 0.028, 0]} rotation-z={-Math.PI / 2} scale={[1, 1, 0.9]}>
        <coneGeometry args={[0.018, 0.06, 12]} />
        <ToonMaterial color={palette.white} />
      </mesh>
      {/* Franja azul y ventanillas */}
      <mesh position={[-0.01, 0.026, 0.0185]}>
        <boxGeometry args={[0.16, 0.005, 0.001]} />
        <meshBasicMaterial color={palette.tokyoBlue} />
      </mesh>
      <mesh position={[-0.02, 0.038, 0.017]}>
        <boxGeometry args={[0.12, 0.006, 0.001]} />
        <meshBasicMaterial color="#1b1f30" />
      </mesh>
    </group>
  )
}

/** Cámara de carrete con correa. */
function FilmCamera({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y + 0.045, 0.02]} rotation-y={-0.35}>
      <mesh>
        <boxGeometry args={[0.14, 0.08, 0.05]} />
        <ToonMaterial color="#2b2b3d" />
        <Outlined thickness={0.005} />
      </mesh>
      {/* Mitad superior plateada */}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.142, 0.022, 0.052]} />
        <ToonMaterial color={palette.silverLight} />
      </mesh>
      <mesh position={[0, 0.005, 0.04]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.026, 0.028, 0.035, 18]} />
        <ToonMaterial color="#1b1f30" />
      </mesh>
      <mesh position={[0, 0.005, 0.058]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.018, 0.018, 0.002, 18]} />
        <meshStandardMaterial color="#5e7ad8" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[-0.045, 0.048, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.012, 12]} />
        <ToonMaterial color={palette.silverDark} />
      </mesh>
      <mesh position={[0.045, 0.045, 0.01]}>
        <boxGeometry args={[0.02, 0.008, 0.012]} />
        <ToonMaterial color={palette.orange} />
      </mesh>
      {/* Correa colgando por delante de la balda */}
      <mesh position={[0, -0.03, 0.03]} rotation-x={0.3}>
        <torusGeometry args={[0.07, 0.003, 4, 24, Math.PI]} />
        <ToonMaterial color={palette.orange} />
      </mesh>
    </group>
  )
}

/** Amuleto omamori colgando del canto de la balda del medio. */
function Omamori({ x, color }: { x: number; color: string }) {
  return (
    <group position={[x, 0.42 - 0.03, 0.135]}>
      <mesh position={[0, 0.0, 0]}>
        <cylinderGeometry args={[0.0015, 0.0015, 0.03, 4]} />
        <ToonMaterial color="#f2c14e" />
      </mesh>
      <mesh position={[0, -0.045, 0]}>
        <boxGeometry args={[0.03, 0.05, 0.006]} />
        <ToonMaterial color={color} />
      </mesh>
      <mesh position={[0, -0.04, 0.0035]}>
        <boxGeometry args={[0.018, 0.018, 0.001]} />
        <meshBasicMaterial color="#f2c14e" />
      </mesh>
    </group>
  )
}

/* ───────────── Balda de arriba ───────────── */

function Bonsai({ x, y }: { x: number; y: number }) {
  const leaves: [number, number, number, number][] = [
    [-0.05, 0.15, 0, 0.045],
    [0.04, 0.17, 0.01, 0.05],
    [0.0, 0.21, -0.01, 0.04],
    [0.075, 0.13, 0, 0.032],
  ]
  return (
    <group position={[x, y, 0.01]}>
      {/* Maceta baja rectangular */}
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[0.17, 0.05, 0.1]} />
        <ToonMaterial color="#5b3b8c" />
        <Outlined thickness={0.005} />
      </mesh>
      <mesh position={[0, 0.051, 0]}>
        <boxGeometry args={[0.155, 0.004, 0.088]} />
        <ToonMaterial color="#3a2a20" />
      </mesh>
      {/* Tronco torcido */}
      <mesh position={[-0.01, 0.09, 0]} rotation-z={0.35}>
        <cylinderGeometry args={[0.008, 0.014, 0.09, 6]} />
        <ToonMaterial color="#6b4a33" />
      </mesh>
      <mesh position={[0.02, 0.14, 0]} rotation-z={-0.6}>
        <cylinderGeometry args={[0.006, 0.009, 0.08, 6]} />
        <ToonMaterial color="#6b4a33" />
      </mesh>
      {leaves.map(([lx, ly, lz, r], i) => (
        <mesh key={i} position={[lx, ly, lz]} scale={[1.3, 0.7, 1]}>
          <icosahedronGeometry args={[r, 0]} />
          <ToonMaterial color={i % 2 ? '#3f9b78' : '#4fb48a'} />
        </mesh>
      ))}
    </group>
  )
}

/** Foto enmarcada del monte Fuji al atardecer (el destino soñado). */
function FujiPhoto({ x, y }: { x: number; y: number }) {
  const photo = useMemo(
    () =>
      makeCanvasTexture(128, 96, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#3a2a6b')
        g.addColorStop(0.6, '#e8642c')
        g.addColorStop(1, '#ffc86b')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        // Montaña con nieve
        c.fillStyle = '#2a2350'
        c.beginPath()
        c.moveTo(0, h)
        c.lineTo(w * 0.5, h * 0.3)
        c.lineTo(w, h)
        c.fill()
        c.fillStyle = '#f4f7ff'
        c.beginPath()
        c.moveTo(w * 0.5, h * 0.3)
        c.lineTo(w * 0.42, h * 0.42)
        c.lineTo(w * 0.47, h * 0.4)
        c.lineTo(w * 0.52, h * 0.44)
        c.lineTo(w * 0.58, h * 0.42)
        c.fill()
        c.fillStyle = 'rgba(255,255,255,0.9)'
        c.font = `12px ${JP_FONT}`
        c.fillText('富士山', 6, 16)
      }),
    [],
  )
  useEffect(() => () => photo.dispose(), [photo])
  return (
    <group position={[x, y + 0.07, -0.02]} rotation-x={-0.12} rotation-y={0.1}>
      <mesh>
        <boxGeometry args={[0.18, 0.14, 0.012]} />
        <ToonMaterial color="#e9dcc3" />
        <Outlined thickness={0.005} />
      </mesh>
      <mesh position={[0, 0, 0.0065]}>
        <planeGeometry args={[0.15, 0.11]} />
        <meshBasicMaterial map={photo} />
      </mesh>
    </group>
  )
}

/** Hucha de cristal con monedas: "FONDO JAPÓN". */
function SavingsJar({ x, y }: { x: number; y: number }) {
  const label = useMemo(
    () =>
      makeCanvasTexture(128, 64, (c, w, h) => {
        c.fillStyle = '#f4efe2'
        c.fillRect(0, 0, w, h)
        c.strokeStyle = palette.orange
        c.lineWidth = 4
        c.strokeRect(3, 3, w - 6, h - 6)
        c.fillStyle = '#1a1f3d'
        c.textAlign = 'center'
        c.font = `bold 18px ${JP_FONT}`
        c.fillText('FONDO', w / 2, 26)
        c.fillStyle = palette.orange
        c.fillText('JAPÓN ¥', w / 2, 50)
      }),
    [],
  )
  useEffect(() => () => label.dispose(), [label])
  const coins = useMemo(() => {
    const out: [number, number, number, number][] = []
    for (let i = 0; i < 18; i++) {
      const a = i * 2.39
      const r = 0.015 + (i % 3) * 0.012
      out.push([Math.cos(a) * r, 0.012 + Math.floor(i / 6) * 0.008, Math.sin(a) * r, (i * 0.7) % Math.PI])
    }
    return out
  }, [])
  return (
    <group position={[x, y, 0.01]}>
      {coins.map(([cx, cy, cz, rot], i) => (
        <mesh key={i} position={[cx, cy, cz]} rotation={[rot, 0, rot * 0.5]}>
          <cylinderGeometry args={[0.012, 0.012, 0.003, 12]} />
          <meshStandardMaterial color={i % 3 ? '#e7c55a' : '#c9cdd3'} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* Tarro de cristal */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.12, 20, 1, true]} />
        <meshStandardMaterial color="#bfe3ff" transparent opacity={0.25} roughness={0.1} metalness={0.1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* Tapa con ranura */}
      <mesh position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.014, 20]} />
        <ToonMaterial color={palette.orange} />
      </mesh>
      <mesh position={[0, 0.133, 0]}>
        <boxGeometry args={[0.03, 0.003, 0.005]} />
        <meshBasicMaterial color="#1b1f30" />
      </mesh>
      {/* Etiqueta */}
      <mesh position={[0, 0.06, 0.051]}>
        <planeGeometry args={[0.07, 0.035]} />
        <meshBasicMaterial map={label} />
      </mesh>
    </group>
  )
}
