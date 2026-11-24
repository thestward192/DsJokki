import { useDeviceWatchers } from './hooks/useDeviceWatchers'
import { Experience } from './scene/Experience'
import { DebugPanel } from './ui/DebugPanel'

export default function App() {
  useDeviceWatchers()
  return (
    <>
      <Experience />
      <DebugPanel />
    </>
  )
}
