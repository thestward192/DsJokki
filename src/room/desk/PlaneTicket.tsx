import { useMemo } from 'react'
import { sfx } from '../../audio/sfx'
import { copy } from '../../data/copy'
import { useRoomStore } from '../../store/useRoomStore'
import { HoverOutline, Interactive } from './Interactive'
import { ticketTexture } from './textures'

/**
 * Billete de avión "Destino: TOKIO (NRT) — Pasajero: JOKKI".
 * Clic → diálogo RPG con un mensaje del disco (DESIGN §5.1).
 * En la fase 10 llevará la pista del secreto.
 */
export function PlaneTicket() {
  const texture = useMemo(() => ticketTexture(), [])
  const say = useRoomStore((s) => s.say)

  return (
    <Interactive
      label={copy.desk.ticket}
      onActivate={() => {
        sfx.confirm()
        say(copy.desk.ticketMessage)
      }}
      lift={0.008}
      tooltipY={0.08}
    >
      <mesh position={[0, 0.0015, 0]} rotation={[-Math.PI / 2, 0, 0.25]}>
        <planeGeometry args={[0.2, 0.086]} />
        <meshStandardMaterial map={texture} roughness={0.7} />
        <HoverOutline thickness={0.003} />
      </mesh>
    </Interactive>
  )
}
