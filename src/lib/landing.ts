import { formatCurrency } from './format'
import type { LandingTenant, PublicCategory, PublicProduct } from './public-api'
import { PRODUCTS, SITE } from '../data/site'

export type ProductColor = {
  name: string
  hex: string
}

export type ProductView = {
  id: string
  name: string
  price: string
  badge: string | null
  meta: string | null
  image: string
  colors: Array<ProductColor>
  whatsappUrl: string
}

/** Palet warna contoh karena API publik belum mengirim data varian warna. */
const COLOR_PALETTE: Array<ProductColor> = [
  { name: 'Krem', hex: '#f1e7d7' },
  { name: 'Pasir', hex: '#d8c3a5' },
  { name: 'Langit', hex: '#a9cbe3' },
  { name: 'Toska', hex: '#4f9d97' },
  { name: 'Terracotta', hex: '#c0714d' },
  { name: 'Malam', hex: '#1f2937' },
]

function colorsForProduct(index: number): Array<ProductColor> {
  const start = index % COLOR_PALETTE.length
  return [0, 2, 4].map(
    (step) => COLOR_PALETTE[(start + step) % COLOR_PALETTE.length],
  )
}

const FALLBACK_IMAGES = [
  '/products/kemeja-aloha.jpg',
  '/products/dress-riviera.jpg',
  '/products/kaos-oversize.jpg',
  '/products/tote-kanvas.jpg',
  '/products/kacamata-pantai.jpg',
]

export function whatsappNumberFor(tenant?: LandingTenant | null): string {
  const raw = tenant?.contact?.whatsapp
  const digits = String(raw ?? '').replace(/[^0-9]/g, '')
  return digits || SITE.whatsappNumber
}

export function whatsappUrl(message: string, number?: string): string {
  return `https://wa.me/${number ?? SITE.whatsappNumber}?text=${encodeURIComponent(
    message,
  )}`
}

export function productWhatsappUrl(
  productName: string,
  number?: string,
): string {
  return whatsappUrl(
    `Halo ${SITE.name}, saya tertarik dengan ${productName}. Bisa info harga dan ketersediaan?`,
    number,
  )
}

export function productPriceLabel(product: PublicProduct): string {
  const min = product.min_price
  const max = product.max_price
  if (min === null && max === null) return 'Hubungi untuk Harga'
  if (min !== null && max !== null && Number(min) !== Number(max)) {
    return `${formatCurrency(min)} – ${formatCurrency(max)}`
  }
  return formatCurrency(min ?? max)
}

function productMeta(product: PublicProduct): string | null {
  const parts: Array<string> = []
  if (product.unit?.name) parts.push(product.unit.name)
  if (product.minimal_order !== null) {
    parts.push(`Min. ${product.minimal_order}`)
  }
  return parts.length > 0 ? parts.join(' · ') : null
}

export function toProductViews(
  products: Array<PublicProduct>,
  number?: string,
): Array<ProductView> {
  return products.map((product, index) => ({
    id: product.id,
    name: product.name,
    price: productPriceLabel(product),
    badge: product.promo_badge ?? null,
    meta: productMeta(product),
    image:
      product.thumbnail_url || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length],
    colors: colorsForProduct(index),
    whatsappUrl: productWhatsappUrl(product.name, number),
  }))
}

export function staticProductViews(number?: string): Array<ProductView> {
  return PRODUCTS.map((product, index) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    badge: product.badge ?? null,
    meta: `${product.unit} · ${product.code}`,
    image: product.image,
    colors: colorsForProduct(index),
    whatsappUrl: productWhatsappUrl(product.name, number),
  }))
}

export function categoryImage(category: PublicCategory, index: number): string {
  return category.image_url || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length]
}

export function collectionCategoryIds(
  categories: Array<PublicCategory>,
  keywords: Array<string>,
): Array<string> {
  return categories
    .filter((category) => {
      const haystack = `${category.name} ${category.slug ?? ''}`.toLowerCase()
      return keywords.some((keyword) => haystack.includes(keyword))
    })
    .map((category) => category.id)
}

export function productsForCollection(
  products: Array<PublicProduct>,
  categories: Array<PublicCategory>,
  keywords: Array<string>,
): Array<PublicProduct> {
  const ids = collectionCategoryIds(categories, keywords)
  if (ids.length > 0) {
    return products.filter(
      (product) =>
        product.category_id !== null && ids.includes(product.category_id),
    )
  }

  const matchedByName = products.filter((product) =>
    keywords.some((keyword) => product.name.toLowerCase().includes(keyword)),
  )
  return matchedByName
}
