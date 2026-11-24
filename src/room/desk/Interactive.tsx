import { createContext, useContext, useRef, useState, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html, Outlines, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { palette } from '../../data/palette'
import { useAppStore } from '../../store/useAppStore'
import { useConsoleStore } from '../../store/useConsoleStore'

const HoverContext = createContext(false)

/**
 * Envoltorio para los objetos con los que se puede interactuar (DESIGN §5.1):
 * al pasar el ratón el objeto sube un poco, aparece un contorno brillante
 * y una etiqueta. En táctil, el primer toque "selecciona" (muestra lo mismo)
 * y el segundo activa: así no se abre la tienda por un roce.
 * Solo responde con la consola cerrada (vista de la habitación).
 */
export function Interactive({
  label,
  onActivate,
  children,
  lift = 0.012,
  tooltipY = 0.14,
}: {
  label: string
  onActivate?: () => void
  children: ReactNode
  lift?: number
  tooltipY?: number
}) {
  const [hovered, setHovered] = useState(false)
  const inner = useRef<THREE.Group>(null)
  const armed = useRef(false)
  const consoleClosed = useConsoleStore((s) => s.state === 'closed')
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const active = hovered && consoleClosed
  useCursor(active && !!onActivate)

  useFrame((_, delta) => {
    if (!inner.current) return
    const target = active && !reducedMotion ? lift : 0
    inner.current.position.y = THREE.MathUtils.damp(inner.current.position.y, target, 12, delta)
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!consoleClosed) return
    e.stopPropagation()
    const touch = (e.nativeEvent as PointerEvent).pointerType === 'touch'
    if (touch && !armed.current) {
      armed.current = true
      setHovered(true)
      return
    }
    armed.current = false
    onActivate?.()
  }

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => {
        setHovered(false)
        armed.current = false
      }}
      onPointerMissed={() => {
        setHovered(false)
        armed.current = false
      }}
      onClick={onClick}
    >
      <group ref={inner}>
        <HoverContext.Provider value={active}>{children}</HoverContext.Provider>
      </group>
      {active && (
        <Html position={[0, tooltipY, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <span className="desk-tip">{label}</span>
        </Html>
      )}
    </group>
  )
}

/** Contorno brillante que aparece al pasar el ratón. Va como hijo de un <mesh>. */
export function HoverOutline({ thickness = 0.005 }: { thickness?: number }) {
  const hovered = useContext(HoverContext)
  if (!hovered) return null
  return <Outlines thickness={thickness} color={palette.skyLight} />
}
