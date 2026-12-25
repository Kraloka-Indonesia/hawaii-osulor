import { API_BASE_URL, TENANT_ID, TENANT_SLUG } from './api'

export type PublicCategory = {
  id: string
  name: string
  slug: string | null
  image_url: string | null
  description: string | null
}

export type PublicProductUnit = {
  id: string
  name: string
  acronym: string | null
}

export type PublicProduct = {
  id: string
  name: string
  slug: string | null
  thumbnail_url: string | null
  min_price: number | null
  max_price: number | null
  discount: string | number | null
  discount_type: 'percent' | 'nominal' | null
  promo_badge: string | null
  promo_description: string | null
  minimal_order: number | null
  category_id: string | null
  unit: PublicProductUnit | null
}

export type PublicGallery = {
  id: string
  image: string
  title: string | null
  caption: string | null
}

export type LandingPageConfig = {
  hero?: {
    title?: string
    subtitle?: string
    banner_url?: string
  }
  tagline?: string
  advantages?: Array<string>
  theme?: {
    primary_color?: string
    secondary_color?: string
  }
  seo?: {
    meta_title?: string
    meta_description?: string
  }
}

export type LandingTenant = {
  id: string
  name: string
  logo_url: string | null
  description: string | null
  contact: Record<string, string> | null
  social_media: Record<string, string> | null
  address: string | null
  landing_page: LandingPageConfig | null
}

export type LandingPageData = {
  tenant: LandingTenant
  categories: Array<PublicCategory>
  products: Array<PublicProduct>
  galleries: Array<PublicGallery>
}

const TENANT_REFERENCE = TENANT_ID ?? TENANT_SLUG ?? 'hawaii-osulor'

function apiOrigin() {
  if (API_BASE_URL.startsWith('http')) return API_BASE_URL
  if (typeof window === 'undefined') return API_BASE_URL
  return `${window.location.origin}${API_BASE_URL}`
}

let cached: LandingPageData | null = null
let pending: Promise<LandingPageData> | null = null

export function getCachedLandingPage(): LandingPageData | null {
  return cached
}

/**
 * Ambil data landing page publik dari backend.
 * Hasil disimpan di memori selama halaman terbuka.
 */
export function fetchLandingPage(force = false): Promise<LandingPageData> {
  if (!force && cached) return Promise.resolve(cached)
  if (!force && pending) return pending

  const url = `${apiOrigin()}/public/tenants/${encodeURIComponent(
    TENANT_REFERENCE,
  )}/landing-page`

  pending = fetch(url, { headers: { Accept: 'application/json' } })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(
          `Permintaan landing page gagal (HTTP ${response.status})`,
        )
      }
      const payload: any = await response.json()
      const data = payload?.data ?? payload ?? {}
      const result: LandingPageData = {
        tenant: (data.tenant ?? {}) as LandingTenant,
        categories: Array.isArray(data.categories) ? data.categories : [],
        products: Array.isArray(data.products) ? data.products : [],
        galleries: Array.isArray(data.galleries) ? data.galleries : [],
      }
      cached = result
      return result
    })
    .finally(() => {
      pending = null
    })

  return pending
}
