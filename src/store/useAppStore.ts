import { create } from 'zustand'

export type Quality = 'alta' | 'media' | 'baja'

const QUALITY_KEY = 'jokki.quality'

function readForcedQuality(): Quality | null {
  try {
    const v = localStorage.getItem(QUALITY_KEY)
    return v === 'alta' || v === 'media' || v === 'baja' ? v : null
  } catch {
    return null
  }
}

function writeForcedQuality(q: Quality | null) {
  try {
    if (q) localStorage.setItem(QUALITY_KEY, q)
    else localStorage.removeItem(QUALITY_KEY)
  } catch {
    /* almacenamiento no disponible: no pasa nada */
  }
}

function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const forced = readForcedQuality()
const mobile = isMobileDevice()

interface AppState {
  /** Nivel de calidad efectivo. */
  quality: Quality
  /** Si el usuario la fijó a mano, el monitor automático no la toca. */
  qualityForced: boolean
  isMobile: boolean
  reducedMotion: boolean
  /** Cambio automático (PerformanceMonitor). Ignorado si está forzada. */
  setAutoQuality: (q: Quality) => void
  /** Cambio manual desde Opciones/Ajustes. `null` vuelve a automático. */
  forceQuality: (q: Quality | null) => void
  setIsMobile: (v: boolean) => void
  setReducedMotion: (v: boolean) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  // En celular se arranca en "media"; el monitor sube o baja desde ahí.
  quality: forced ?? (mobile ? 'media' : 'alta'),
  qualityForced: forced !== null,
  isMobile: mobile,
  reducedMotion: prefersReducedMotion(),
  setAutoQuality: (q) => {
    if (get().qualityForced || get().quality === q) return
    set({ quality: q })
  },
  forceQuality: (q) => {
    writeForcedQuality(q)
    if (q) set({ quality: q, qualityForced: true })
    else set({ qualityForced: false, quality: get().isMobile ? 'media' : 'alta' })
  },
  setIsMobile: (v) => set({ isMobile: v }),
  setReducedMotion: (v) => set({ reducedMotion: v }),
}))

/** Ajustes concretos derivados de cada nivel. Un solo sitio para afinarlos. */
export const qualityPresets = {
  alta: { dpr: [1, 2] as [number, number], shadows: true, bloom: 1.0, aberration: true, noise: true, outlines: true, reflector: true, particles: 1, cityFull: true, textureScale: 1 },
  media: { dpr: [1, 1.5] as [number, number], shadows: false, bloom: 0.8, aberration: false, noise: true, outlines: true, reflector: false, particles: 0.5, cityFull: true, textureScale: 1 },
  // Baja: ciudad con menos capas y texturas a mitad de resolución (§9.2)
  baja: { dpr: [0.75, 1] as [number, number], shadows: false, bloom: 0.6, aberration: false, noise: false, outlines: false, reflector: false, particles: 0.25, cityFull: false, textureScale: 0.5 },
} satisfies Record<Quality, unknown>

export function useQualityPreset() {
  return qualityPresets[useAppStore((s) => s.quality)]
}
