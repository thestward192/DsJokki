import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

/** Mantiene actualizados isMobile y reducedMotion si cambian en caliente. */
export function useDeviceWatchers() {
  const setIsMobile = useAppStore((s) => s.setIsMobile)
  const setReducedMotion = useAppStore((s) => s.setReducedMotion)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarse = window.matchMedia('(pointer: coarse)')
    const update = () => {
      setReducedMotion(motion.matches)
      setIsMobile(coarse.matches || window.innerWidth < 768)
    }
    motion.addEventListener('change', update)
    coarse.addEventListener('change', update)
    window.addEventListener('resize', update)
    return () => {
      motion.removeEventListener('change', update)
      coarse.removeEventListener('change', update)
      window.removeEventListener('resize', update)
    }
  }, [setIsMobile, setReducedMotion])
}
