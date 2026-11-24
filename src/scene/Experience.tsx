import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { palette } from '../data/palette'
import { useAppStore, useQualityPreset, type Quality } from '../store/useAppStore'
import { CameraRig, CAMERA_POSES } from './CameraRig'
import { Effects } from './Effects'
import { Lights } from './Lights'
import { City } from '../city/City'
import { Room } from '../room/Room'
import { PocketConsole } from '../console/PocketConsole'
import { NowPlayingTag } from '../console/NowPlayingTag'
import { SceneEnvironment } from './SceneEnvironment'
import { AmbienceDriver } from './AmbienceDriver'

const LOWER: Record<Quality, Quality> = { alta: 'media', media: 'baja', baja: 'baja' }
const HIGHER: Record<Quality, Quality> = { alta: 'alta', media: 'alta', baja: 'media' }

/** Ajuste automático de calidad (DESIGN §9.3): baja de nivel si cae de ~45 FPS. */
function QualityMonitor() {
  const setAutoQuality = useAppStore((s) => s.setAutoQuality)
  const isMobile = useAppStore((s) => s.isMobile)
  return (
    <PerformanceMonitor
      bounds={(refreshrate) => (refreshrate > 90 ? [50, 90] : [45, 58])}
      flipflops={3}
      onDecline={() => setAutoQuality(LOWER[useAppStore.getState().quality])}
      onIncline={() => {
        // En celular nunca sube a "alta" sola: prioridad al rendimiento/batería.
        const next = HIGHER[useAppStore.getState().quality]
        setAutoQuality(isMobile && next === 'alta' ? 'media' : next)
      }}
      onFallback={() => setAutoQuality('baja')}
    />
  )
}

export function Experience() {
  const preset = useQualityPreset()
  const isMobile = useAppStore((s) => s.isMobile)
  const pose = isMobile ? CAMERA_POSES.mobile : CAMERA_POSES.desktop

  return (
    <Canvas
      dpr={preset.dpr}
      // 'percentage' = PCFShadowMap (PCFSoft ya no existe en three r187).
      shadows={preset.shadows ? 'percentage' : false}
      camera={{ position: pose.position.toArray(), fov: pose.fov, near: 0.05, far: 100 }}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.outputColorSpace = SRGBColorSpace
      }}
    >
      <color attach="background" args={[palette.nightDeep]} />

      <QualityMonitor />
      <AdaptiveDpr pixelated />

      <AmbienceDriver />
      <CameraRig />
      <Lights />
      <SceneEnvironment />
      <Room />
      <PocketConsole />
      <NowPlayingTag />
      <City />
      <Effects />
    </Canvas>
  )
}
