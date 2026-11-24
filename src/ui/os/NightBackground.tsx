import { useMemo } from 'react'
import { seededRandom } from '../../scene/random'

/**
 * Fondo de la pantalla inferior (DESIGN §6.4): noche japonesa en pixel art
 * suave. Cielo con estrellas, luna, faroles rojos colgando arriba, siluetas
 * de tejados y luciérnagas cayendo (animación CSS; quieta con reduced motion).
 * Coordenadas en una rejilla de 160×120 "píxeles" (la mitad de 320×240).
 */
export function NightBackground() {
  const stars = useMemo(() => {
    const r = seededRandom(5)
    return Array.from({ length: 34 }, () => ({ x: Math.floor(r() * 160), y: Math.floor(r() * 60), big: r() < 0.15 }))
  }, [])

  const fireflies = useMemo(() => {
    const r = seededRandom(9)
    return Array.from({ length: 7 }, (_, i) => ({
      left: `${Math.floor(r() * 95)}%`,
      delay: `${(r() * 8).toFixed(1)}s`,
      duration: `${(7 + r() * 6).toFixed(1)}s`,
      key: i,
    }))
  }, [])

  return (
    <div className="os-night" aria-hidden="true">
      <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
        <defs>
          <linearGradient id="os-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#070b1f" />
            <stop offset="0.7" stopColor="#16204A" />
            <stop offset="1" stopColor="#24357a" />
          </linearGradient>
        </defs>
        <rect width="160" height="120" fill="url(#os-sky)" />
        {stars.map((s, i) => (
          <rect key={i} x={s.x} y={s.y} width={s.big ? 2 : 1} height={s.big ? 2 : 1} fill="#F4F7FF" opacity={s.big ? 0.9 : 0.55} />
        ))}
        {/* Luna */}
        <rect x="128" y="20" width="10" height="2" fill="#FFF3C4" />
        <rect x="126" y="22" width="14" height="8" fill="#FFF3C4" />
        <rect x="128" y="30" width="10" height="2" fill="#FFF3C4" />
        <rect x="131" y="24" width="3" height="3" fill="#e9d89c" />
        {/* Tejados (siluetas) */}
        <path d="M0 98h14v-4h4v-4h22v4h4v4h10v-10h6v-4h18v4h6v10h12v-6h28v6h8v-8h10v-4h10v4h8v34H0z" fill="#0B1026" />
        <path d="M0 110h160v10H0z" fill="#070a18" />
        {/* Ventanitas encendidas */}
        <rect x="24" y="96" width="2" height="2" fill="#FFC86B" />
        <rect x="70" y="92" width="2" height="2" fill="#FFC86B" />
        <rect x="112" y="102" width="2" height="2" fill="#FFC86B" />
        <rect x="143" y="96" width="2" height="2" fill="#9CC9FF" />
        {/* Cuerda y faroles rojos arriba */}
        <path d="M0 3h40v1h40v1h40v-1h40" stroke="#0B1026" strokeWidth="1" fill="none" />
        {[14, 46, 78, 110, 142].map((x) => (
          <g key={x}>
            <rect x={x + 1} y="4" width="1" height="3" fill="#0B1026" />
            <rect x={x - 1} y="7" width="5" height="1" fill="#0B1026" />
            <rect x={x - 2} y="8" width="7" height="7" fill="#E23A3A" />
            <rect x={x - 1} y="9" width="2" height="5" fill="#ff7a5c" />
            <rect x={x - 1} y="15" width="5" height="1" fill="#0B1026" />
          </g>
        ))}
      </svg>
      {fireflies.map((f) => (
        <span key={f.key} className="os-firefly" style={{ left: f.left, animationDelay: f.delay, animationDuration: f.duration }} />
      ))}
    </div>
  )
}
