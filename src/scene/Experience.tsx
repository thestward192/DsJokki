import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useBootStore } from '../store/useBootStore'
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { palette } from '../data/palette'
import { useAppStore, useQualityPreset, type Quality } from '../store/useAppStore'
import { CameraRig, roomPoseFor } from './CameraRig'
import { RenderThrottle } from './RenderThrottle'
import { Effects } from './Effects'
import { Lights } from './Lights'
import { City } from '../city/City'
import { Room } from '../room/Room'
import { PocketConsole } from '../console/PocketConsole'
import { NowPlayingTag } from '../console/NowPlayingTag'
import { ConsoleHintTag } from '../console/ConsoleHintTag'
import { ConsoleFillLight } from '../console/ConsoleFillLight'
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

/** Avisa a la pantalla de carga cuando se ha pintado el primer frame. */
function FirstFrame() {
  const done = useRef(false)
  useFrame(() => {
    if (done.current) return
    done.current = true
    // Un frame más tarde, ya pintado
    requestAnimationFrame(() => useBootStore.getState().set({ firstFrame: true }))
  })
  return null
}

export function Experience() {
  useEffect(() => useBootStore.getState().set({ sceneLoaded: true }), [])
  const preset = useQualityPreset()
  const pose = roomPoseFor(window.innerWidth / Math.max(1, window.innerHeight))
  // Con la consola abierta se redibuja menos: el monitor de calidad se pausa
  const [throttled, setThrottled] = useState(false)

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

      {!throttled && <QualityMonitor />}
      <RenderThrottle onThrottle={setThrottled} />
      <AdaptiveDpr pixelated />

      <FirstFrame />
      <AmbienceDriver />
      <CameraRig />
      <Lights />
      <SceneEnvironment />
      <Room />
      <PocketConsole />
      <NowPlayingTag />
      <ConsoleHintTag />
      <ConsoleFillLight />
      <City />
      <Effects />
    </Canvas>
  )
}
