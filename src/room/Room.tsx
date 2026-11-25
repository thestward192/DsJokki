import { ClothesRack } from './ClothesRack'
import { Curtain } from './Curtain'
import { Desk } from './Desk'
import { DeskLamp } from './DeskLamp'
import { CeilingLed } from './CeilingLed'
import { LedStrip } from './LedStrip'
import { Plant } from './Plant'
import { Shelf } from './Shelf'
import { Sofa } from './Sofa'
import { StreamerSetup } from './StreamerSetup'
import { Walls } from './Walls'
import { WallDecor } from './WallDecor'
import { Window } from './Window'
import { JapanDecor } from './JapanDecor'
import { RainGlass } from './RainGlass'
import { Cat } from './Cat'
import { DustMotes } from './DustMotes'
import { lazy, Suspense } from 'react'

// Objetos de la mesa no esenciales: se cargan después de la primera vista (§9.4)
const DeskItems = lazy(() => import('./desk/DeskItems').then((m) => ({ default: m.DeskItems })))

/**
 * La habitación de Jokki (DESIGN §4 y §5.2). Un componente por objeto:
 * para pasar a .glb, se reemplaza el componente concreto y nada más.
 * La consola vive en /console y los objetos de la mesa en ./desk.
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
      <Suspense fallback={null}>
        <DeskItems />
      </Suspense>
      <Shelf />
      <WallDecor />
      <CeilingLed />
      <Plant />
      <ClothesRack />
      <Sofa />
      <StreamerSetup />
      <JapanDecor />
    </group>
  )
}
