// Descarga el catálogo de la tienda de Jokki (Big Cartel) y lo guarda en
// src/data/shop.json para que la app TIENDA de la consola lo muestre.
//
//   npm run sync:shop
//
// Por qué un archivo y no una petición en vivo: la tienda no permite leer su
// catálogo desde otra web (CORS), así que se sincroniza al desarrollar/publicar.
// Volver a ejecutarlo cuando cambien productos, precios o existencias.

import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const SHOP = 'https://www.jokkishop.com'
const CURRENCY = 'EUR'
const OUT = fileURLToPath(new URL('../src/data/shop.json', import.meta.url))

const res = await fetch(`${SHOP}/products.json?limit=250`, { headers: { 'User-Agent': 'jokki-microsite-sync' } })
if (!res.ok) throw new Error(`La tienda respondió ${res.status}`)
const raw = await res.json()

/** Imagen del CDN de Big Cartel a un tamaño ligero (la pantalla mide 320×240). */
const image = (url) => (url ? `${url.split('?')[0]}?auto=format&fit=max&w=360&h=360` : null)

const products = raw.map((p) => {
  const options = (p.options ?? []).map((o) => ({ name: o.name.trim(), soldOut: Boolean(o.sold_out) }))
  // Si la única opción se llama como el producto, no es una talla/variante real
  const variants = options.length === 1 && options[0].name === p.name.trim() ? [] : options
  return {
    id: String(p.id),
    name: p.name.trim(),
    price: typeof p.price === 'number' ? p.price : null,
    soldOut: p.status === 'sold-out' || (options.length > 0 && options.every((o) => o.soldOut)),
    url: `${SHOP}${p.url}`,
    image: image(p.images?.[0]?.url),
    variants,
    categories: (p.categories ?? []).map((c) => c.name),
  }
})

// Disponibles primero (manteniendo el orden de la tienda), agotados al final
products.sort((a, b) => Number(a.soldOut) - Number(b.soldOut))

const data = { shop: SHOP, currency: CURRENCY, syncedAt: new Date().toISOString().slice(0, 10), products }
await writeFile(OUT, JSON.stringify(data, null, 2) + '\n')
console.log(`Tienda sincronizada: ${products.length} productos → src/data/shop.json`)
