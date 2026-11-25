import { POCKET } from '../../console/dims'
import { DESK } from '../dims'
import { Cable, Charger, Headphones, HEADPHONES_JACK, HEADPHONES_ROT, JackPlug, PencilMug, PostIts } from './Decor'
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
  headphones: [0.45, Y, 0.0] as V3,
  plush: [0.72, Y, 0.0] as V3,
  ticket: [-0.5, Y, 0.26] as V3,
  stickers: [-0.32, Y, 0.25] as V3,
  gashapon: [0.4, Y, 0.28] as V3,
}

// Cables (constantes de módulo: la geometría no se rehace en cada render)
const c = POCKET.position
// Cable de los auriculares: sale de la copa izquierda, se apoya en la mesa
// con una curva suave y entra en el lateral derecho de la consola con un jack.
const r = 0.0035
const cos = Math.cos(HEADPHONES_ROT)
const sin = Math.sin(HEADPHONES_ROT)
const [jx, jy, jz] = HEADPHONES_JACK
const out: V3 = [P.headphones[0] + jx * cos + jz * sin, Y + jy, P.headphones[2] - jx * sin + jz * cos]
const plugAt: V3 = [c.x + POCKET.width / 2, Y + POCKET.baseT * 0.5, c.z + 0.06]
const headphoneCable: V3[] = [
  out,
  [out[0] - 0.012, Y + r, out[2] + 0.025],
  [0.33, Y + r, 0.17],
  [0.27, Y + r, 0.2],
  [0.235, Y + r, 0.16],
  [plugAt[0] + 0.03, plugAt[1], plugAt[2]],
]
// Cable del cargador que se pierde por detrás de la mesa
const chargerCable: V3[] = [
  [P.charger[0], Y + 0.012, P.charger[2] + 0.02],
  [0.12, Y + 0.003, -0.38],
  [0.05, Y + 0.003, -0.55],
  [0.0, Y - 0.05, -0.68],
]


export function DeskItems() {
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
      <Cable points={headphoneCable} radius={r} />
      <JackPlug position={plugAt} />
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
