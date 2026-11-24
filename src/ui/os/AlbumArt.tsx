import { album } from '../../data/songs'

/**
 * Portada provisional dibujada (la real, /textures/cover.jpg, está PENDIENTE).
 * Tokio en azules con sol naranja: la identidad del sitio actual.
 */
export function AlbumArt({ className = '' }: { className?: string }) {
  return (
    <svg className={`os-cover ${className}`} viewBox="0 0 120 120" role="img" aria-label={`Portada: ${album.title}`} shapeRendering="crispEdges">
      <defs>
        <linearGradient id="cover-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3D6FD8" />
          <stop offset="1" stopColor="#0B1026" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill="url(#cover-sky)" />
      <circle cx="60" cy="52" r="24" fill="#E8642C" shapeRendering="geometricPrecision" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="30" y={56 + i * 5} width="60" height="2" fill="#2f55b0" opacity={0.7} />
      ))}
      <path d="M0 120V84h10v-8h8v12h10V70h12v18h8v-6h12v-14h10v20h8V74h12v10h8v-6h10v6h12v36z" fill="#0B1026" />
      <text x="60" y="16" textAnchor="middle" fontSize="10" fill="#F4F7FF" fontFamily="var(--os-font)">
        {album.artistJp}
      </text>
      <text x="60" y="110" textAnchor="middle" fontSize="6.5" fill="#F4F7FF" fontFamily="var(--os-font)">
        SOLO NECESITABA IR A JAPÓN
      </text>
    </svg>
  )
}
