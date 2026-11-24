import { POCKET } from '../../console/dims'
import { DESK } from '../dims'
import { Cable, Charger, Headphones, PencilMug, PostIts } from './Decor'
import { Gashapon } from './Gashapon'
import { PlaneTicket } from './PlaneTicket'
import { Plush } from './Plush'
import { Ramen } from './Ramen'
import { SodaCan } from './SodaCan'
import { Stickers } from './Stickers'
import { Vinyl } from './Vinyl'

const Y = DESK.topY
type V3 = [number, number, number]

/*
 * Distribución de la mesa (DESIGN §4, adaptada para que no tape la consola):
 *
 *   fondo:   taza · ramen · post-its · cargador · ···· · vinilo
 *   medio:   lata · [lámpara] ·· [CONSOLA] ·· auriculares · peluche
 *   delante: billete · stickers ············ gashapon
 */
const P = {
  mug: [-0.78, Y, -0.05] as V3,
  ramen: [-0.55, Y, -0.32] as V3,
  can: [-0.42, Y, 0.06] as V3,
  postIts: [-0.25, Y, -0.48] as V3,
  charger: [0.24, Y, -0.45] as V3,
  vinyl: [1.0, Y, -0.32] as V3,
  headphones: [0.42, Y, 0.02] as V3,
  plush: [0.72, Y, 0.0] as V3,
  ticket: [-0.5, Y, 0.26] as V3,
  stickers: [-0.24, Y, 0.24] as V3,
  gashapon: [0.36, Y, 0.27] as V3,
}

export function DeskItems() {
  const c = POCKET.position
  // Cable de los auriculares hasta el lateral derecho de la consola
  const headphoneCable: V3[] = [
    [P.headphones[0] - 0.09, Y + 0.012, P.headphones[2] - 0.03],
    [0.3, Y + 0.004, 0.12],
    [0.22, Y + 0.003, 0.05],
    [c.x + POCKET.width / 2 + 0.004, Y + 0.012, c.z + 0.02],
  ]
  // Cable del cargador que se pierde por detrás de la mesa
  const chargerCable: V3[] = [
    [P.charger[0], Y + 0.012, P.charger[2] + 0.02],
    [0.12, Y + 0.003, -0.38],
    [0.05, Y + 0.003, -0.55],
    [0.0, Y - 0.05, -0.68],
  ]

  return (
    <group>
      <group position={P.mug}>
        <PencilMug />
      </group>
      <group position={P.ramen}>
        <Ramen />
      </group>
      <group position={P.can}>
        <SodaCan />
      </group>
      <group position={P.postIts}>
        <PostIts />
      </group>
      <group position={P.charger}>
        <Charger />
      </group>
      <Cable points={chargerCable} color={palette_white} />
      <group position={P.vinyl} rotation-y={-0.45}>
        <Vinyl />
      </group>
      <group position={P.headphones}>
        <Headphones />
      </group>
      <Cable points={headphoneCable} />
      <group position={P.plush}>
        <Plush />
      </group>
      <group position={P.ticket}>
        <PlaneTicket />
      </group>
      <group position={P.stickers}>
        <Stickers />
      </group>
      <group position={P.gashapon}>
        <Gashapon />
      </group>
    </group>
  )
}

const palette_white = '#e8ecf4'
