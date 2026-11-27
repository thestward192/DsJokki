// DESIGN §10. Confirmar los enlaces exactos con el cliente.
// Los marcados como PENDIENTE muestran "Próximamente" en vez de abrirse.

import shop from './shop.json'

export const SHOP_URL = shop.shop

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

/**
 * Catálogo real de la tienda (Big Cartel), sincronizado con `npm run sync:shop`
 * en src/data/shop.json. Precios en EUR; disponibles primero, agotados al final.
 */
export interface ProductVariant {
  name: string
  soldOut: boolean
}

export interface Product {
  id: string
  name: string
  /** null si la tienda no da precio (p. ej. agotado) */
  price: number | null
  soldOut: boolean
  /** Página del producto en la tienda */
  url: string
  image: string | null
  /** Tallas/colores (vacío si no tiene) */
  variants: ProductVariant[]
  categories: string[]
}

export const products: Product[] = shop.products
export const SHOP_CURRENCY = shop.currency

const priceFormat = new Intl.NumberFormat('es-ES', { style: 'currency', currency: shop.currency })
export const formatPrice = (p: Product) => (p.price === null ? '' : priceFormat.format(p.price))

/**
 * Objetos de la habitación que llevan a un producto concreto (por su página
 * en la tienda). Si el producto desaparece del catálogo, van a la portada.
 */
const ROOM_PRODUCT_PATHS = {
  vinilo: '/product/vinilo',
  camiseta: '/product/camiseta-jokki-live-tour-2025-manga-corta',
  stickers: '/product/stickerpack',
  peluche: '/product/peluche-pamaru',
} as const

export function roomProductUrl(key: keyof typeof ROOM_PRODUCT_PATHS): string {
  const url = SHOP_URL + ROOM_PRODUCT_PATHS[key]
  return products.some((p) => p.url === url) ? url : SHOP_URL
}

export function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}
