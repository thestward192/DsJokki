import { useDeviceWatchers } from './hooks/useDeviceWatchers'
import { Experience } from './scene/Experience'
import { DebugPanel } from './ui/DebugPanel'
import { ConsoleCloseButton } from './ui/ConsoleCloseButton'
import { MobileConsole } from './ui/MobileConsole'
import { PlayerHost } from './player/PlayerHost'
import { RoomDialog } from './ui/RoomDialog'
import { applyDemoIds } from './player/demo'

applyDemoIds()
import { useConsoleControls } from './console/useConsoleControls'

export default function App() {
  useDeviceWatchers()
  useConsoleControls()
  return (
    <>
      <Experience />
      <MobileConsole />
      <PlayerHost />
      <ConsoleCloseButton />
      <RoomDialog />
      <DebugPanel />
    </>
  )
}
