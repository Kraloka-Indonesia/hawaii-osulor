export type ApiUnit = {
  id: string
  name: string
  acronym: string | null
  tenant_id?: string | null
  created_at?: string | null
  updated_at?: string | null
}

export type ApiCategory = {
  id: string
  name: string
  slug: string | null
  image_url: string | null
  description: string | null
  tenant_id?: string | null
  created_at?: string | null
  updated_at?: string | null
}

export type Product = {
  id: string
  name: string
  slug: string | null
  description: string | null
  stock: number | null
  code: string | null
  min_price: number | null
  max_price: number | null
  images: Array<string> | null
  link: string | null
  discount: string | number | null
  discount_type: 'percent' | 'nominal' | null
  promo_badge: string | null
  promo_description: string | null
  minimal_order: number | null
  attributes: Record<string, unknown> | null
  thumbnail_url: string | null
  tenant_id: string | null
  unit_id: string | null
  category_id: string | null
  unit?: ApiUnit | null
  category?: ApiCategory | null
  created_at: string | null
  updated_at: string | null
}

export type ProductPayload = {
  name: string
  slug?: string | null
  description?: string | null
  stock?: number | null
  code?: string | null
  min_price?: number | null
  max_price?: number | null
  images?: Array<string>
  link?: string | null
  discount?: number | null
  discount_type?: 'percent' | 'nominal' | null
  promo_badge?: string | null
  promo_description?: string | null
  minimal_order?: number | null
  attributes?: Record<string, unknown> | null
  thumbnail_url?: string | null
  unit_id?: string | null
  category_id?: string | null
}

export type AuthTenant = {
  id?: string | null
  name?: string | null
  slug?: string | null
  domain?: string | null
  logo_url?: string | null
  [key: string]: unknown
}

export type AuthUser = {
  id: string
  name: string | null
  username?: string | null
  email: string | null
  no_hp?: string | null
  role: string | null
  tenant_id: string | null
  tenant?: AuthTenant | null
  [key: string]: unknown
}

export type PaginationMeta = {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type Paginated<T> = {
  data: Array<T>
  meta: PaginationMeta
}

export type ProductListParams = {
  search?: string
  category_id?: string
  unit_id?: string
  discount_type?: '' | 'percent' | 'nominal'
  sort_by?: string
  sort_dir?: 'asc' | 'desc'
  per_page?: number
  page?: number
}

export type UnitPayload = {
  name: string
  acronym?: string | null
}

export type UnitListParams = {
  search?: string
  sort_by?: string
  sort_dir?: 'asc' | 'desc'
  per_page?: number
  page?: number
}
