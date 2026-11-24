// DESIGN §10. Confirmar los enlaces exactos con el cliente.
// Los marcados como PENDIENTE muestran "Próximamente" en vez de abrirse.

export const SHOP_URL = 'https://www.jokkishop.com'

export interface SocialLink {
  id: 'instagram' | 'tiktok' | 'x' | 'youtube' | 'spotify' | 'twitch'
  label: string
  handle: string
  url: string
}

export const socials: SocialLink[] = [
  { id: 'instagram', label: 'Instagram', handle: '@joaquinpaofficial', url: 'https://www.instagram.com/joaquinpaofficial' },
  { id: 'tiktok', label: 'TikTok', handle: '@jokki333', url: 'https://www.tiktok.com/@jokki333' },
  { id: 'x', label: 'X', handle: '@jokkij0kki', url: 'https://x.com/jokkij0kki' },
  { id: 'youtube', label: 'YouTube', handle: '@jokkijokki', url: 'https://www.youtube.com/@jokkijokki' },
  { id: 'spotify', label: 'Spotify', handle: 'Jokki', url: 'PENDIENTE' },
  { id: 'twitch', label: 'Twitch', handle: 'Jokki', url: 'PENDIENTE' },
]

export interface Product {
  id: string
  name: string
  price: string
  url: string
  color: string // color del dibujo provisional
}

/** Mini escaparate de la app TIENDA. Precios y URLs exactas: PENDIENTE del cliente. */
export const products: Product[] = [
  { id: 'vinilo', name: 'Vinilo del disco', price: 'PENDIENTE', url: SHOP_URL, color: '#E8642C' },
  { id: 'camiseta', name: 'Camiseta', price: 'PENDIENTE', url: SHOP_URL, color: '#F4F7FF' },
  { id: 'stickers', name: 'Pack de stickers', price: 'PENDIENTE', url: SHOP_URL, color: '#FF4FA3' },
  { id: 'peluche', name: 'Peluche del gato', price: 'PENDIENTE', url: SHOP_URL, color: '#9CC9FF' },
]

export function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}
