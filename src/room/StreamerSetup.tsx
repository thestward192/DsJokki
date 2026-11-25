import { useMemo } from 'react'
import { copy } from '../data/copy'
import { openExternal, socials } from '../data/links'
import { palette } from '../data/palette'
import { isAvailable } from '../data/songs'
import { useRoomStore } from '../store/useRoomStore'
import { HoverOutline, Interactive } from './desk/Interactive'
import { makeCanvasTexture } from '../scene/canvasTexture'
import { Outlined } from '../scene/Outlined'
import { Segment } from '../scene/Segment'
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

      {/* Micrófono con brazo articulado: pinza en la esquina trasera izquierda y
          el micro colgando a la IZQUIERDA del monitor. La cámara ve el rincón
          desde la derecha, así que lo que está delante se desplaza a la
          izquierda en pantalla y nunca tapa el monitor. */}
      <MicArm />
      </Interactive>
    </group>
  )
}

type V3 = [number, number, number]
const ARM = '#2b2b3d'
// Puntos del brazo (coordenadas de la mesita; la tabla está en y = 0.72)
const CLAMP: V3 = [-0.47, 0.72, -0.22]
const POST_TOP: V3 = [-0.47, 0.84, -0.22]
const ELBOW: V3 = [-0.5, 1.16, -0.1]
const HEAD: V3 = [-0.54, 1.1, 0.1]

/** Brazo de micrófono de streamer con micro de condensador y araña. */
function MicArm() {
  return (
    <group>
      {/* Pinza al borde de la mesa */}
      <mesh position={[CLAMP[0], CLAMP[1] + 0.02, CLAMP[2]]}>
        <boxGeometry args={[0.05, 0.04, 0.06]} />
        <ToonMaterial color={ARM} />
      </mesh>
      <mesh position={[CLAMP[0], CLAMP[1] - 0.04, CLAMP[2]]}>
        <boxGeometry args={[0.05, 0.02, 0.06]} />
        <ToonMaterial color={ARM} />
      </mesh>
      <Segment from={POST_TOP} to={[CLAMP[0], CLAMP[1] + 0.04, CLAMP[2]]} radius={0.012} color={ARM} />
      {/* Dos tramos del brazo (doble barra) con muelle */}
      {[-0.012, 0.012].map((dx) => (
        <group key={dx}>
          <Segment from={[POST_TOP[0] + dx, POST_TOP[1], POST_TOP[2]]} to={[ELBOW[0] + dx, ELBOW[1], ELBOW[2]]} radius={0.006} color={ARM} />
          <Segment from={[ELBOW[0] + dx, ELBOW[1], ELBOW[2]]} to={[HEAD[0] + dx, HEAD[1], HEAD[2]]} radius={0.006} color={ARM} />
        </group>
      ))}
      <Segment from={[-0.48, 0.92, -0.19]} to={[-0.49, 1.06, -0.14]} radius={0.004} color={palette.orange} />
      {/* Articulaciones */}
      {[POST_TOP, ELBOW, HEAD].map((p, i) => (
        <mesh key={i} position={p} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.018, 0.018, 0.04, 12]} />
          <ToonMaterial color={palette.silverDark} />
        </mesh>
      ))}
      {/* Micro colgando de la cabeza del brazo, inclinado hacia delante */}
      <group position={[HEAD[0], HEAD[1] - 0.1, HEAD[2] + 0.02]} rotation-x={0.25}>
        <Segment from={[0, 0.1, -0.02]} to={[0, 0.06, 0]} radius={0.004} color={ARM} />
        {/* Araña (anillos) */}
        {[0.035, -0.02].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.042, 0.003, 6, 20]} />
            <ToonMaterial color={palette.silverDark} />
          </mesh>
        ))}
        <mesh>
          <capsuleGeometry args={[0.032, 0.09, 6, 16]} />
          <ToonMaterial color="#2b2b3d" />
          <Outlined thickness={0.006} />
        </mesh>
        {/* Rejilla de la cápsula */}
        <mesh position={[0, 0.05, 0]}>
          <sphereGeometry args={[0.033, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <ToonMaterial color={palette.silverDark} />
        </mesh>
        {/* LED de "en directo" */}
        <mesh position={[0, -0.01, 0.033]}>
          <sphereGeometry args={[0.005, 8, 6]} />
          <meshBasicMaterial color={palette.neonPink} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
