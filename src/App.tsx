import { lazy, Suspense, useEffect, useState } from 'react'
import { useConsoleControls } from './console/useConsoleControls'
import { useDeviceWatchers } from './hooks/useDeviceWatchers'
import { applyDemoIds } from './player/demo'
import { PlayerHost } from './player/PlayerHost'
import { ConsoleCloseButton } from './ui/ConsoleCloseButton'
import { DebugPanel } from './ui/DebugPanel'
import { Hud } from './ui/Hud'
import { RoomDialog } from './ui/RoomDialog'
import { LoadingScreen } from './ui/LoadingScreen'
import { ConsoleOpener } from './ui/ConsoleOpener'
import { LookHint } from './ui/LookHint'
import { GameFullscreen } from './game/GameFullscreen'
import { hasWebGL, SimplePage } from './ui/SimplePage'

applyDemoIds()

// La escena 3D va en su propio trozo de código: la versión simple no la descarga
const Experience = lazy(() => import('./scene/Experience').then((m) => ({ default: m.Experience })))

const WEBGL = hasWebGL()
const wantsSimple = () => new URLSearchParams(location.search).has('simple')

/** Cambiar de versión recarga la página (así no queda nada sonando a medias). */
function goTo(simple: boolean) {
  const url = new URL(location.href)
  if (simple) url.searchParams.set('simple', '')
  else url.searchParams.delete('simple')
  location.assign(url.toString())
}

export default function App() {
  const [simple] = useState(() => !WEBGL || wantsSimple())
  if (simple) return <SimplePage webgl={WEBGL} onBack={() => goTo(false)} />
  return <Room3D />
}

function Room3D() {
  useDeviceWatchers()
  useConsoleControls()
  // El sonido ambiente usa el estado de la escena: se carga con ella
  useEffect(() => {
    void import('./audio/ambientSound').then((m) => m.initAmbientSound())
  }, [])

  return (
    <>
      <Suspense fallback={null}>
        <Experience />
      </Suspense>
      <ConsoleOpener />
      <LookHint />
      <Hud onSimple={() => goTo(true)} />
      <PlayerHost />
      <ConsoleCloseButton />
      <RoomDialog />
      <GameFullscreen />
      <DebugPanel />
      <LoadingScreen />
    </>
  )
}
