import { useMemo } from 'react'
import { palette } from '../data/palette'
import { JP_FONT, makeCanvasTexture } from '../scene/canvasTexture'
import { ToonMaterial } from '../scene/ToonMaterial'
import { ROOM } from './dims'

/**
 * Pósters del disco y de la gira + tela con kanji.
 * Las imágenes son provisionales dibujadas en canvas; la portada real (PENDIENTE)
 * se pondrá cuando llegue /textures/cover.jpg.
 */
export function WallDecor() {
  const albumPoster = useMemo(
    () =>
      makeCanvasTexture(256, 360, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, palette.tokyoBlue)
        g.addColorStop(1, palette.nightDeep)
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        // Sol / luna
        c.fillStyle = palette.orange
        c.beginPath()
        c.arc(w / 2, h * 0.4, 60, 0, Math.PI * 2)
        c.fill()
        // Skyline
        c.fillStyle = palette.nightDeep
        for (let i = 0; i < 9; i++) c.fillRect(i * 30, h * 0.55 - ((i * 37) % 60), 26, h)
        c.fillStyle = palette.white
        c.textAlign = 'center'
        c.font = `bold 20px ${JP_FONT}`
        c.fillText('ジョツキ', w / 2, 40)
        c.font = 'bold 16px sans-serif'
        c.fillText('SOLO NECESITABA', w / 2, h - 50)
        c.fillText('IR A JAPÓN', w / 2, h - 28)
      }),
    [],
  )

  const tourPoster = useMemo(
    () =>
      makeCanvasTexture(256, 360, (c, w, h) => {
        c.fillStyle = palette.neonPink
        c.fillRect(0, 0, w, h)
        c.fillStyle = palette.nightDeep
        c.fillRect(12, 12, w - 24, h - 24)
        c.fillStyle = palette.neonCyan
        c.textAlign = 'center'
        c.font = 'bold 34px sans-serif'
        c.fillText('JOKKI', w / 2, 90)
        c.font = 'bold 22px sans-serif'
        c.fillStyle = palette.white
        c.fillText('LIVE TOUR', w / 2, 150)
        c.fillText('2025', w / 2, 180)
        c.font = `bold 46px ${JP_FONT}`
        c.fillStyle = palette.lampWarm
        c.fillText('東京', w / 2, 270)
      }),
    [],
  )

  const banner = useMemo(
    () =>
      makeCanvasTexture(128, 384, (c, w, h) => {
        c.fillStyle = '#f0e6d2'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#c8322a'
        c.beginPath()
        c.arc(w / 2, 70, 40, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = palette.nightDeep
        c.textAlign = 'center'
        c.font = `bold 60px ${JP_FONT}`
        ;['夢', '旅', '夜'].forEach((k, i) => c.fillText(k, w / 2, 180 + i * 72))
      }),
    [],
  )

  const z = ROOM.backZ + 0.01
  return (
    <group>
      {/* Póster del disco (derecha del ventanal) */}
      <mesh position={[2.1, 2.0, z]}>
        <planeGeometry args={[0.55, 0.77]} />
        <ToonMaterial map={albumPoster} />
      </mesh>
      {/* Póster de la gira, en la pared derecha */}
      <mesh position={[2.99, 1.85, 0.2]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.6, 0.84]} />
        <ToonMaterial map={tourPoster} />
      </mesh>
      {/* Tela con kanji colgada en la pared izquierda */}
      <group position={[-2.98, 1.75, 0.0]} rotation-y={Math.PI / 2}>
        <mesh>
          <planeGeometry args={[0.36, 1.08]} />
          <ToonMaterial map={banner} />
        </mesh>
        <mesh position={[0, 0.56, 0.01]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.012, 0.012, 0.46, 8]} />
          <ToonMaterial color="#6b4a2f" />
        </mesh>
      </group>
    </group>
  )
}
