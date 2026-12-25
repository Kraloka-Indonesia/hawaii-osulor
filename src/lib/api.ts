import type {
  ApiAuditLog,
  ApiCategory,
  AuditLogListParams,
  ApiGallery,
  ApiUnit,
  ApiUser,
  CategoryListParams,
  CategoryPayload,
  GalleryListParams,
  GalleryPayload,
  AuthUser,
  Paginated,
  Product,
  ProductListParams,
  ProductPayload,
  UnitListParams,
  UnitPayload,
  UserListParams,
  UserPayload,
} from './types'

function stripTrailingSlash(value: string) {
  return value.replace(/\/+$/, '')
}

function envString(key: string): string | null {
  const value = (import.meta.env as Record<string, unknown>)[key]
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

export const API_BASE_URL = stripTrailingSlash(
  envString('VITE_API_BASE_URL') ?? '/api/v1',
)

const LOGIN_PATH = envString('VITE_API_LOGIN_PATH') ?? '/auth/login'
const LOGOUT_PATH = envString('VITE_API_LOGOUT_PATH') ?? '/auth/logout'
const ME_PATH = envString('VITE_API_ME_PATH') ?? '/auth/me'
const REFRESH_PATH = envString('VITE_API_REFRESH_PATH') ?? '/auth/refresh'

export const TENANT_ID = envString('VITE_TENANT_ID')
export const TENANT_SLUG = envString('VITE_TENANT_SLUG')

const TOKEN_KEY = 'hawaii_osulor_admin_token'
const REFRESH_KEY = 'hawaii_osulor_admin_refresh_token'
const EXPIRES_KEY = 'hawaii_osulor_admin_token_expires_at'
const USER_KEY = 'hawaii_osulor_admin_user'

export const SESSION_EXPIRED_EVENT = 'hawaii-admin-session-expired'

export class ApiError extends Error {
  status: number
  errors?: Record<string, Array<string>>

  constructor(
    message: string,
    status: number,
    errors?: Record<string, Array<string>>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

function canUseStorage() {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  )
}

export function getToken(): string | null {
  if (!canUseStorage()) return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  if (!canUseStorage()) return null
  return window.localStorage.getItem(REFRESH_KEY)
}

export function getTokenExpiresAt(): string | null {
  if (!canUseStorage()) return null
  return window.localStorage.getItem(EXPIRES_KEY)
}

export function getStoredUser(): AuthUser | null {
  if (!canUseStorage()) return null
  const raw = window.localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

type SessionOptions = {
  refreshToken?: string | null
  expiresAt?: string | null
}

export function setSession(
  token: string,
  user: AuthUser | null,
  options?: SessionOptions,
) {
  if (!canUseStorage()) return
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token)
  }
  if (user) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  }
  if (options) {
    if (options.refreshToken === null)
      window.localStorage.removeItem(REFRESH_KEY)
    else if (options.refreshToken !== undefined) {
      window.localStorage.setItem(REFRESH_KEY, options.refreshToken)
    }

    if (options.expiresAt === null) window.localStorage.removeItem(EXPIRES_KEY)
    else if (options.expiresAt !== undefined) {
      window.localStorage.setItem(EXPIRES_KEY, options.expiresAt)
    }
  }
}

export function clearSession(notify = true) {
  if (!canUseStorage()) return
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(REFRESH_KEY)
  window.localStorage.removeItem(EXPIRES_KEY)
  window.localStorage.removeItem(USER_KEY)
  invalidateCache('')

  if (notify) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
  }
}

export function isAuthenticated() {
  return Boolean(getToken())
}

type QueryValue = string | number | boolean | null | undefined

type RequestOptions = {
  method?: string
  body?: unknown
  query?: Record<string, QueryValue>
  auth?: boolean
  skipRefresh?: boolean
  cacheTtlMs?: number
}

type CacheEntry = {
  expiresAt: number
  data: unknown
}

const responseCache = new Map<string, CacheEntry>()
const inFlightRequests = new Map<string, Promise<unknown>>()
const CACHE_KEY_PREFIX = 'hawaii_osulor_api_cache:'

function readCacheEntry(key: string): CacheEntry | null {
  const memory = responseCache.get(key)
  if (memory) {
    if (memory.expiresAt > Date.now()) return memory
    deleteCacheEntry(key)
    return null
  }
  if (!canUseStorage()) return null

  try {
    const raw = window.sessionStorage.getItem(`${CACHE_KEY_PREFIX}${key}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<CacheEntry> | null
    if (!parsed || typeof parsed.expiresAt !== 'number') return null
    const entry: CacheEntry = {
      expiresAt: parsed.expiresAt,
      data: parsed.data,
    }
    if (entry.expiresAt <= Date.now()) {
      deleteCacheEntry(key)
      return null
    }
    responseCache.set(key, entry)
    return entry
  } catch {
    return null
  }
}

function writeCacheEntry(key: string, entry: CacheEntry) {
  responseCache.set(key, entry)
  if (!canUseStorage()) return
  try {
    window.sessionStorage.setItem(
      `${CACHE_KEY_PREFIX}${key}`,
      JSON.stringify(entry),
    )
  } catch {
    // Abaikan jika storage penuh atau tidak tersedia.
  }
}

function deleteCacheEntry(key: string) {
  responseCache.delete(key)
  if (!canUseStorage()) return
  try {
    window.sessionStorage.removeItem(`${CACHE_KEY_PREFIX}${key}`)
  } catch {
    // Abaikan.
  }
}

const tenantHeaders = (): Record<string, string> => ({ ...(TENANT_ID ? { 'X-Tenant-ID': TENANT_ID } : {}), ...(TENANT_SLUG ? { 'X-Tenant-Slug': TENANT_SLUG } : {}) })

function invalidateCache(fragment: string) {
  for (const key of Array.from(responseCache.keys())) {
    if (key.includes(fragment)) deleteCacheEntry(key)
  }
  if (!canUseStorage()) return
  try {
    for (let index = window.sessionStorage.length - 1; index >= 0; index -= 1) {
      const key = window.sessionStorage.key(index)
      if (key && key.startsWith(CACHE_KEY_PREFIX) && key.includes(fragment)) {
        window.sessionStorage.removeItem(key)
      }
    }
  } catch {
    // Abaikan.
  }
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const base = API_BASE_URL.startsWith('http')
    ? API_BASE_URL
    : `${typeof window !== 'undefined' ? window.location.origin : 'http://localhost'}${API_BASE_URL}`

  const url = new URL(`${base}${path}`)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === '') continue
      url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

function extractData(raw: any) {
  return raw?.data ?? raw
}

function normalizeDomain(value: string | null | undefined): string | null {
  if (!value) return null
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '')
}

function isLocalHost(host: string) {
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.test') ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host)
  )
}

function validateTenantOwnership(user: AuthUser): string | null {
  if (user.role === 'super_admin') return null

  if (TENANT_ID && user.tenant_id !== TENANT_ID) {
    return 'Akun ini bukan milik tenant website ini. Login dibatalkan.'
  }

  if (TENANT_SLUG && user.tenant?.slug !== TENANT_SLUG) {
    return 'Akun ini bukan milik tenant website ini. Login dibatalkan.'
  }

  if (!TENANT_ID && !TENANT_SLUG && typeof window !== 'undefined') {
    const tenantDomain = normalizeDomain(user.tenant?.domain)
    const host = window.location.hostname.toLowerCase()
    if (
      tenantDomain &&
      !isLocalHost(host) &&
      host !== tenantDomain &&
      !host.endsWith(`.${tenantDomain}`)
    ) {
      return 'Akun ini bukan milik domain website ini. Login dibatalkan.'
    }
  }

  return null
}

let refreshInFlight: Promise<boolean> | null = null

async function refreshSession(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight

  const refreshToken = getRefreshToken()
  if (!refreshToken) return false

  refreshInFlight = (async () => {
    try {
      const response = await fetch(buildUrl(REFRESH_PATH), {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...tenantHeaders(),
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })

      if (!response.ok) {
        clearSession()
        return false
      }

      const payload: any = await response.json().catch(() => null)
      const data = extractData(payload)
      const token: string | undefined = data?.token ?? data?.access_token
      if (!token) {
        clearSession()
        return false
      }

      const user = (data?.user ?? getStoredUser()) as AuthUser | null
      setSession(token, user, {
        refreshToken: data?.refresh_token ?? null,
        expiresAt: data?.expires_at ?? null,
      })
      return true
    } catch {
      clearSession()
      return false
    }
  })()

  try {
    return await refreshInFlight
  } finally {
    refreshInFlight = null
  }
}

async function ensureFreshToken() {
  const expiresAt = getTokenExpiresAt()
  if (!expiresAt) return
  const expiresMs = Date.parse(expiresAt)
  if (Number.isNaN(expiresMs)) return
  if (expiresMs - Date.now() <= 30_000 && getRefreshToken()) {
    await refreshSession()
  }
}

async function executeRequest<T>(
  path: string,
  options: RequestOptions,
  hasRetried: boolean,
): Promise<T> {
  const {
    method = 'GET',
    body,
    query,
    auth = true,
    skipRefresh = false,
  } = options

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...tenantHeaders(),
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  let requestBody: BodyInit | undefined
  if (body !== undefined) {
    requestBody = body instanceof FormData ? body : JSON.stringify(body)
  }

  if (auth) {
    const token = getToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: requestBody,
    })
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server API.', 0)
  }

  if (
    response.status === 401 &&
    auth &&
    !skipRefresh &&
    !hasRetried &&
    getRefreshToken()
  ) {
    await response.text().catch(() => undefined)
    const refreshed = await refreshSession()
    if (refreshed) {
      return executeRequest<T>(path, options, true)
    }
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  let payload: any = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearSession()
    }
    const message =
      (payload && typeof payload.message === 'string' && payload.message) ||
      `Permintaan gagal (HTTP ${response.status}).`
    throw new ApiError(message, response.status, payload?.errors)
  }

  return payload as T
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase()
  const auth = options.auth ?? true
  const skipRefresh = options.skipRefresh ?? false

  if (auth && !skipRefresh) {
    await ensureFreshToken()
  }

  if (method !== 'GET') {
    return executeRequest<T>(path, options, false)
  }

  const url = buildUrl(path, options.query)
  const scope = auth ? (getStoredUser()?.id ?? 'auth') : 'pub'
  const key = `GET:${url}:${scope}`
  const ttl = options.cacheTtlMs ?? 0

  if (ttl > 0) {
    const cached = readCacheEntry(key)
    if (cached) {
      return cached.data as T
    }
  }

  const pending = inFlightRequests.get(key)
  if (pending) {
    return pending as Promise<T>
  }

  const promise = executeRequest<T>(path, options, false)
  inFlightRequests.set(key, promise)

  try {
    const result = await promise
    if (ttl > 0) {
      writeCacheEntry(key, { expiresAt: Date.now() + ttl, data: result })
    }
    return result
  } finally {
    inFlightRequests.delete(key)
  }
}

function normalizePagination<T>(raw: any): Paginated<T> {
  const data: Array<T> = Array.isArray(raw?.data)
    ? raw.data
    : Array.isArray(raw)
      ? raw
      : []
  const metaSource = raw?.meta ?? raw ?? {}
  return {
    data,
    meta: {
      current_page: Number(metaSource.current_page ?? 1),
      last_page: Number(metaSource.last_page ?? 1),
      per_page: Number(metaSource.per_page ?? data.length ?? 15),
      total: Number(metaSource.total ?? data.length),
    },
  }
}

export const authApi = {
  async login(
    username: string,
    password: string,
  ): Promise<{ token: string; user: AuthUser | null }> {
    const loginBody: Record<string, unknown> = {
      username,
      password,
      device_name: 'admin-panel',
    }
    if (TENANT_ID) loginBody.tenant_id = TENANT_ID
    if (TENANT_SLUG) loginBody.tenant_slug = TENANT_SLUG

    const raw: any = await request(LOGIN_PATH, {
      method: 'POST',
      auth: false,
      skipRefresh: true,
      body: loginBody,
    })

    const data = extractData(raw)
    const token: string | undefined = data?.token ?? data?.access_token
    if (!token) {
      throw new ApiError(
        'Login berhasil tetapi token tidak ditemukan pada respons.',
        500,
      )
    }

    const user = (data?.user ?? null) as AuthUser | null
    invalidateCache('')
    setSession(token, user, {
      refreshToken: data?.refresh_token ?? null,
      expiresAt: data?.expires_at ?? null,
    })

    if (user) {
      const tenantError = validateTenantOwnership(user)
      if (tenantError) {
        await request(LOGOUT_PATH, {
          method: 'POST',
          skipRefresh: true,
        }).catch(() => undefined)
        clearSession(false)
        throw new ApiError(tenantError, 403)
      }
    }

    return { token, user }
  },

  async me(): Promise<AuthUser | null> {
    const raw: any = await request(ME_PATH)
    const user = extractData(raw) as AuthUser | null
    if (!user || typeof user !== 'object') return null

    const tenantError = validateTenantOwnership(user)
    if (tenantError) {
      clearSession(false)
      throw new ApiError(tenantError, 403)
    }

    setSession(getToken() ?? '', user)
    return user
  },

  async logout() {
    try {
      await request(LOGOUT_PATH, { method: 'POST', skipRefresh: true })
    } catch {
      // Abaikan error jaringan saat logout, sesi lokal tetap dibersihkan.
    } finally {
      clearSession(false)
    }
  },
}

export const productsApi = {
  async list(
    params: ProductListParams = {},
    cacheTtlMs = 15_000,
  ): Promise<Paginated<Product>> {
    const raw = await request('/products', {
      cacheTtlMs,
      query: {
        search: params.search,
        category_id: params.category_id,
        unit_id: params.unit_id,
        discount_type: params.discount_type,
        trashed: params.trashed || undefined,
        sort_by: params.sort_by,
        sort_dir: params.sort_dir,
        per_page: params.per_page,
        page: params.page,
      },
    })
    return normalizePagination<Product>(raw)
  },

  async show(id: string): Promise<Product> {
    const raw: any = await request(`/products/${id}`)
    return (raw?.data ?? raw) as Product
  },

  async create(payload: ProductPayload): Promise<Product> {
    const raw: any = await request('/products', {
      method: 'POST',
      body: payload,
    })
    invalidateCache('/products')
    return (raw?.data ?? raw) as Product
  },

  async update(id: string, payload: Partial<ProductPayload>): Promise<Product> {
    const raw: any = await request(`/products/${id}`, {
      method: 'PATCH',
      body: payload,
    })
    invalidateCache('/products')
    return (raw?.data ?? raw) as Product
  },

  async remove(id: string): Promise<void> {
    await request(`/products/${id}`, { method: 'DELETE' })
    invalidateCache('/products')
  },
  async restore(id: string): Promise<void> {
    await request(`/products/${id}/restore`, { method: 'POST' })
    invalidateCache('/products')
  },
  async forceRemove(id: string): Promise<void> {
    await request(`/products/${id}/force`, { method: 'DELETE' })
    invalidateCache('/products')
  },
}

async function listAllSimple<T>(path: string): Promise<Array<T>> {
  const raw: any = await request(path, {
    query: { per_page: 100 },
    cacheTtlMs: 300_000,
  })
  const items = normalizePagination<T>(raw)
  if (items.data.length > 0) return items.data
  if (Array.isArray(raw?.data?.data)) {
    return raw.data.data as Array<T>
  }
  return []
}

export const categoriesApi = {
  list: () => listAllSimple<ApiCategory>('/categories'),
  async listPaginated(
    params: CategoryListParams = {},
    cacheTtlMs = 15_000,
  ): Promise<Paginated<ApiCategory>> {
    const raw = await request('/categories', {
      cacheTtlMs,
      query: {
        search: params.search,
        sort_by: params.sort_by,
        sort_dir: params.sort_dir,
        per_page: params.per_page,
        page: params.page,
      },
    })
    return normalizePagination<ApiCategory>(raw)
  },
  async show(id: string): Promise<ApiCategory> {
    const raw: any = await request(`/categories/${id}`)
    return (raw?.data ?? raw) as ApiCategory
  },
  async create(payload: CategoryPayload): Promise<ApiCategory> {
    const raw: any = await request('/categories', { method: 'POST', body: payload })
    invalidateCache('/categories')
    return (raw?.data ?? raw) as ApiCategory
  },
  async update(id: string, payload: Partial<CategoryPayload>): Promise<ApiCategory> {
    const raw: any = await request(`/categories/${id}`, {
      method: 'PATCH',
      body: payload,
    })
    invalidateCache('/categories')
    return (raw?.data ?? raw) as ApiCategory
  },
  async remove(id: string): Promise<void> {
    await request(`/categories/${id}`, { method: 'DELETE' })
    invalidateCache('/categories')
  },
}

export const galleriesApi = {
  list: () => listAllSimple<ApiGallery>('/galleries'),
  async listPaginated(
    params: GalleryListParams = {},
    cacheTtlMs = 15_000,
  ): Promise<Paginated<ApiGallery>> {
    const raw = await request('/galleries', {
      cacheTtlMs,
      query: {
        search: params.search,
        sort_by: params.sort_by,
        sort_dir: params.sort_dir,
        per_page: params.per_page,
        page: params.page,
      },
    })
    return normalizePagination<ApiGallery>(raw)
  },
  async show(id: string): Promise<ApiGallery> {
    const raw: any = await request(`/galleries/${id}`)
    return (raw?.data ?? raw) as ApiGallery
  },
  async create(payload: GalleryPayload): Promise<ApiGallery> {
    const raw: any = await request('/galleries', { method: 'POST', body: payload })
    invalidateCache('/galleries')
    return (raw?.data ?? raw) as ApiGallery
  },
  async update(id: string, payload: Partial<GalleryPayload>): Promise<ApiGallery> {
    const raw: any = await request(`/galleries/${id}`, {
      method: 'PATCH',
      body: payload,
    })
    invalidateCache('/galleries')
    return (raw?.data ?? raw) as ApiGallery
  },
  async remove(id: string): Promise<void> {
    await request(`/galleries/${id}`, { method: 'DELETE' })
    invalidateCache('/galleries')
  },
}

export const usersApi = {
  async listPaginated(
    params: UserListParams = {},
    cacheTtlMs = 15_000,
  ): Promise<Paginated<ApiUser>> {
    const raw = await request('/users', {
      cacheTtlMs,
      query: {
        search: params.search,
        role: params.role || undefined,
        tenant_id: params.tenant_id || undefined,
        sort_by: params.sort_by,
        sort_dir: params.sort_dir,
        per_page: params.per_page,
        page: params.page,
      },
    })
    return normalizePagination<ApiUser>(raw)
  },
  async show(id: string): Promise<ApiUser> {
    const raw: any = await request(`/users/${id}`)
    return (raw?.data ?? raw) as ApiUser
  },
  async create(payload: UserPayload): Promise<ApiUser> {
    const raw: any = await request('/users', { method: 'POST', body: payload })
    invalidateCache('/users')
    return (raw?.data ?? raw) as ApiUser
  },
  async update(id: string, payload: Partial<UserPayload>): Promise<ApiUser> {
    const raw: any = await request(`/users/${id}`, {
      method: 'PATCH',
      body: payload,
    })
    invalidateCache('/users')
    return (raw?.data ?? raw) as ApiUser
  },
  async remove(id: string): Promise<void> {
    await request(`/users/${id}`, { method: 'DELETE' })
    invalidateCache('/users')
  },
}

export const dashboardApi = {
  async get(): Promise<any> {
    const raw: any = await request('/dashboard')
    return raw?.data ?? raw
  },
}

export const auditLogsApi = {
  async listPaginated(
    params: AuditLogListParams = {},
    cacheTtlMs = 15_000,
  ): Promise<Paginated<ApiAuditLog>> {
    const raw = await request('/audit-logs', {
      cacheTtlMs,
      query: {
        search: params.search,
        event: params.event || undefined,
        model_type: params.model_type || undefined,
        user_id: params.user_id || undefined,
        auditable_id: params.auditable_id || undefined,
        tenant_id: params.tenant_id || undefined,
        sort_by: params.sort_by,
        sort_dir: params.sort_dir,
        per_page: params.per_page,
        page: params.page,
      },
    })
    return normalizePagination<ApiAuditLog>(raw)
  },
  async show(id: string): Promise<ApiAuditLog> {
    const raw: any = await request(`/audit-logs/${id}`)
    return (raw?.data ?? raw) as ApiAuditLog
  },
}

export const unitsApi = {
  list: () => listAllSimple<ApiUnit>('/units'),
  async listPaginated(
    params: UnitListParams = {},
    cacheTtlMs = 15_000,
  ): Promise<Paginated<ApiUnit>> {
    const raw = await request('/units', {
      cacheTtlMs,
      query: {
        search: params.search,
        sort_by: params.sort_by,
        sort_dir: params.sort_dir,
        per_page: params.per_page,
        page: params.page,
      },
    })
    return normalizePagination<ApiUnit>(raw)
  },
  async show(id: string): Promise<ApiUnit> {
    const raw: any = await request(`/units/${id}`)
    return (raw?.data ?? raw) as ApiUnit
  },
  async create(payload: UnitPayload): Promise<ApiUnit> {
    const raw: any = await request('/units', { method: 'POST', body: payload })
    invalidateCache('/units')
    return (raw?.data ?? raw) as ApiUnit
  },
  async update(id: string, payload: Partial<UnitPayload>): Promise<ApiUnit> {
    const raw: any = await request(`/units/${id}`, {
      method: 'PATCH',
      body: payload,
    })
    invalidateCache('/units')
    return (raw?.data ?? raw) as ApiUnit
  },
  async remove(id: string): Promise<void> {
    await request(`/units/${id}`, { method: 'DELETE' })
    invalidateCache('/units')
  },
}

export const uploadsApi = {
  async uploadImage(file: File, tenantId?: string | null): Promise<string> {
    const formData = new FormData()
    formData.append('image', file)
    if (tenantId) {
      formData.append('tenant_id', tenantId)
    }
    const raw: any = await request('/uploads', {
      method: 'POST',
      body: formData,
    })
    const url: string | undefined = raw?.data?.url ?? raw?.url
    if (!url) {
      throw new ApiError(
        'Upload berhasil tetapi URL gambar tidak ditemukan.',
        500,
      )
    }
    return url
  },
  async deleteImage(url: string): Promise<void> {
    if (!url) return
    await request('/uploads', {
      method: 'DELETE',
      query: { url },
    })
  },
}
