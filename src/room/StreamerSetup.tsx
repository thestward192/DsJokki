import { useMemo } from 'react'
import { copy } from '../data/copy'
import { openExternal, socials } from '../data/links'
import { palette } from '../data/palette'
import { isAvailable } from '../data/songs'
import { useRoomStore } from '../store/useRoomStore'
import { HoverOutline, Interactive } from './desk/Interactive'
import { makeCanvasTexture } from '../scene/canvasTexture'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'

/**
 * Setup de streamer en una mesita bajo el estante (rincón izquierdo): monitor apagado (con un
 * reflejo falso de la ciudad dibujado en canvas) y micrófono con brazo.
 * Al pasar el ratón: "Ver en Twitch" (DESIGN §5.2). Si el enlace aún es
 * PENDIENTE, el clic muestra un aviso de "Próximamente".
 */
export function StreamerSetup({ position = [-2.3, 0, -1.45] as [number, number, number] }) {
  const reflection = useMemo(
    () =>
      makeCanvasTexture(256, 160, (c, w, h) => {
        c.fillStyle = '#05081a'
        c.fillRect(0, 0, w, h)
        // Reflejo diagonal muy tenue
        const g = c.createLinearGradient(0, 0, w, h)
        g.addColorStop(0, 'rgba(61,111,216,0)')
        g.addColorStop(0.45, 'rgba(61,111,216,0.25)')
        g.addColorStop(0.55, 'rgba(156,201,255,0.12)')
        g.addColorStop(1, 'rgba(61,111,216,0)')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        // Puntitos de neón reflejados
        const dots = [palette.neonPink, palette.neonCyan, palette.lampWarm]
        for (let i = 0; i < 14; i++) {
          c.fillStyle = dots[i % 3]
          c.globalAlpha = 0.25
          c.fillRect((i * 53) % w, h * 0.55 + ((i * 29) % 40), 4, 3)
        }
        c.globalAlpha = 1
      }),
    [],
  )

  const twitch = socials.find((s) => s.id === 'twitch')!
  const say = useRoomStore((s) => s.say)
  const openTwitch = () => (isAvailable(twitch.url) ? openExternal(twitch.url) : say(copy.desk.twitchSoon))

  return (
    <group position={position} rotation-y={0.12}>
      {/* Mesita */}
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[1.0, 0.04, 0.55]} />
        <ToonMaterial color="#2f2866" />
        <Outlined thickness={0.008} />
      </mesh>
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, 0.34, 0]}>
          <boxGeometry args={[0.04, 0.68, 0.5]} />
          <ToonMaterial color="#232b5e" />
        </mesh>
      ))}

      <Interactive label={copy.desk.twitch} onActivate={openTwitch} tooltipY={1.35} lift={0.01}>
      {/* Monitor */}
      <group position={[0, 0.72, -0.12]}>
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.22, 0.02, 0.15]} />
          <ToonMaterial color="#1a1f3d" />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.04, 0.22, 0.03]} />
          <ToonMaterial color="#1a1f3d" />
        </mesh>
        <mesh position={[0, 0.36, 0.02]}>
          <boxGeometry args={[0.7, 0.42, 0.03]} />
          <ToonMaterial color="#1a1f3d" />
          <Outlined thickness={0.008} />
          <HoverOutline thickness={0.012} />
        </mesh>
        <mesh position={[0, 0.36, 0.036]}>
          <planeGeometry args={[0.66, 0.38]} />
          <meshBasicMaterial map={reflection} toneMapped={false} />
        </mesh>
      </group>

      {/* Micrófono con brazo */}
      <group position={[0.4, 0.72, -0.2]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.5, 6]} />
          <ToonMaterial color={palette.silverDark} />
        </mesh>
        <mesh position={[-0.12, 0.48, 0.12]} rotation-x={0.9} rotation-z={0.6}>
          <cylinderGeometry args={[0.01, 0.01, 0.38, 6]} />
          <ToonMaterial color={palette.silverDark} />
        </mesh>
        <mesh position={[-0.24, 0.42, 0.26]} rotation-x={0.4}>
          <capsuleGeometry args={[0.035, 0.1, 4, 12]} />
          <ToonMaterial color="#2b2b3d" />
          <Outlined thickness={0.006} />
        </mesh>
      </group>
      </Interactive>
    </group>
  )
}
