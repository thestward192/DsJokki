import { ClothesRack } from './ClothesRack'
import { Curtain } from './Curtain'
import { Desk } from './Desk'
import { DeskLamp } from './DeskLamp'
import { Garland } from './Garland'
import { LedStrip } from './LedStrip'
import { Plant } from './Plant'
import { Shelf } from './Shelf'
import { Sofa } from './Sofa'
import { StreamerSetup } from './StreamerSetup'
import { Walls } from './Walls'
import { WallDecor } from './WallDecor'
import { Window } from './Window'
import { RainGlass } from './RainGlass'
import { Cat } from './Cat'
import { DustMotes } from './DustMotes'

/**
 * La habitación de Jokki (DESIGN §4 y §5.2). Un componente por objeto:
 * para pasar a .glb, se reemplaza el componente concreto y nada más.
 * Los objetos de la mesa llegan en la fase 7 y la consola en la fase 3.
 */
export function Room() {
  return (
    <group>
      <Walls />
      <Window />
      <RainGlass />
      <Cat />
      <DustMotes />
      <Curtain />
      <Desk />
      <DeskLamp />
      <LedStrip />
      <Shelf />
      <WallDecor />
      <Garland />
      <Plant />
      <ClothesRack />
      <Sofa />
      <StreamerSetup />
    </group>
  )
}
