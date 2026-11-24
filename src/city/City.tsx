import { useMemo } from 'react'
import { palette } from '../data/palette'
import { useQualityPreset } from '../store/useAppStore'
import { Lanterns } from './Lanterns'
import { NeonSigns } from './NeonSigns'
import { SkylineLayer } from './SkylineLayer'
import { Sky } from './Sky'
import type { SkylineOptions } from './skylineTexture'
import { Tower } from './Tower'
import { CityHaze } from './CityHaze'
import { Train } from './Train'
import { Airplane } from './Airplane'

/*
 * Ciudad nocturna en capas (DESIGN §5.3). La cámara está a ~1.35 m (piso alto):
 * la capa cercana queda por debajo del horizonte y las lejanas lo cruzan.
 *
 *   z = -22  cielo + estrellas
 *   z = -19  torre de transmisión
 *   z = -15  capa lejana: siluetas bajas, muy brumosas
 *   z = -10  capa media: rascacielos con ventanas encendidas
 *   z = -6   capa cercana: edificios + letreros de neón + faroles
 */

const FAR: SkylineOptions = {
  seed: 11,
  width: 2048,
  height: 512,
  facades: ['#18245a', '#1b2963', '#16204f'],
  minH: 0.25,
  maxH: 0.8,
  minW: 40,
  maxW: 110,
  litRatio: 0.18,
  windowSize: [3, 3],
  haze: 0.8,
  hazeColor: '#2b3f8f',
}

const MID: SkylineOptions = {
  seed: 23,
  width: 2048,
  height: 1024,
  facades: ['#121b48', '#152052', '#101840', '#1a2660'],
  minH: 0.35,
  maxH: 0.95,
  minW: 70,
  maxW: 180,
  litRatio: 0.3,
  windowSize: [5, 6],
  haze: 0.6,
  hazeColor: '#22357a',
}

const NEAR: SkylineOptions = {
  seed: 42,
  width: 2048,
  height: 1024,
  facades: ['#0f1640', '#121b4a', '#141f52'],
  minH: 0.3,
  maxH: 0.8,
  minW: 140,
  maxW: 320,
  litRatio: 0.35,
  windowSize: [10, 12],
  haze: 0.35,
  hazeColor: palette.midnight,
}

/** Misma capa con el canvas a otra resolución (calidad baja = mitad). */
function scaled(o: SkylineOptions, k: number): SkylineOptions {
  if (k === 1) return o
  return { ...o, width: o.width * k, height: o.height * k, minW: o.minW * k, maxW: o.maxW * k, windowSize: [Math.max(2, o.windowSize[0] * k), Math.max(2, o.windowSize[1] * k)] }
}

export function City() {
  const { cityFull, textureScale } = useQualityPreset()
  const mid = useMemo(() => scaled(MID, textureScale), [textureScale])
  const near = useMemo(() => scaled(NEAR, textureScale), [textureScale])
  return (
    <group>
      <Sky />
      {/* En calidad baja se quitan la capa lejana y la torre (§9.2) */}
      {cityFull && <Tower />}
      {cityFull && <SkylineLayer z={-15} size={[34, 6]} bottom={-2} options={FAR} />}
      <SkylineLayer z={-10} size={[24, 9]} bottom={-3.5} options={mid} blinking={cityFull ? 40 : 20} />
      <SkylineLayer z={-6} size={[12, 6]} bottom={-3.4} options={near} blinking={cityFull ? 16 : 8} />
      <CityHaze />
      <Train />
      <Airplane />
      <NeonSigns />
      <Lanterns />
    </group>
  )
}
