import { palette } from '../data/palette'

/**
 * Luces globales (DESIGN §3.2): habitación fría, luces interiores cálidas.
 * - Hemisferio/ambiente azules: la noche que entra por el ventanal.
 * - Contraluz frío desde la ciudad para recortar siluetas.
 * - Relleno naranja muy suave para que la mesa no quede negra en calidad baja.
 * La luz principal (lámpara de escritorio) vive en room/DeskLamp.tsx.
 */
export function Lights() {
  return (
    <>
      <hemisphereLight args={[palette.tokyoBlue, palette.nightDeep, 0.9]} />
      <ambientLight color={palette.midnight} intensity={0.6} />
      <directionalLight position={[0.5, 2.5, -4]} color={palette.skyLight} intensity={0.8} />
      <pointLight position={[0, 1.3, 0.8]} color={palette.orange} intensity={0.5} distance={2.5} decay={2} />
    </>
  )
}
