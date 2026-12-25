import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import {
  ApiError,
  categoriesApi,
  productsApi,
  unitsApi,
} from '../../../lib/api'
import type {
  ApiCategory,
  ApiUnit,
  PaginationMeta,
  Product,
} from '../../../lib/types'
import {
  formatCurrency,
  formatDate,
  formatProductPrice,
} from '../../../lib/format'
import {
  Alert,
  Card,
  dangerButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/products/')({
  component: AdminProductsPage,
})

const TABLE_COLUMNS: Array<{ label: string; sortKey?: string }> = [
  { label: 'Produk', sortKey: 'name' },
  { label: 'Kategori & Satuan' },
  { label: 'Harga', sortKey: 'min_price' },
  { label: 'Stok', sortKey: 'stock' },
  { label: 'Diskon', sortKey: 'discount' },
  { label: 'Dibuat', sortKey: 'created_at' },
  { label: 'Diperbarui', sortKey: 'updated_at' },
  { label: 'Aksi' },
]

const ACTION_MENU_WIDTH = 176
const ACTION_MENU_HEIGHT = 136

function productDiscountLabel(product: Product) {
  if (product.discount === null || !product.discount_type) return null
  if (product.discount_type === 'percent') return `${Number(product.discount)}%`
  return formatCurrency(Number(product.discount))
}

function productUnitLabel(product: Product) {
  if (!product.unit) return '—'
  return `${product.unit.name}${product.unit.acronym ? ` (${product.unit.acronym})` : ''}`
}

function ProductActionMenu({
  product,
  onDelete,
}: {
  product: Product
  onDelete: (product: Product) => void
}) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{
    top: number
    left: number
  } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (
        menuRef.current?.contains(target) ||
        buttonRef.current?.contains(target)
      ) {
        return
      }
      setOpen(false)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    function closeOnViewportChange() {
      setOpen(false)
    }

    window.addEventListener('pointerdown', handlePointerDown, true)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', closeOnViewportChange, true)
    window.addEventListener('resize', closeOnViewportChange)

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', closeOnViewportChange, true)
      window.removeEventListener('resize', closeOnViewportChange)
    }
  }, [open])

  function openMenu() {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const maxLeft = Math.max(8, viewportWidth - ACTION_MENU_WIDTH - 8)
    const left = Math.min(Math.max(8, rect.right - ACTION_MENU_WIDTH), maxLeft)
    const spaceBelow = viewportHeight - rect.bottom
    const top =
      spaceBelow >= ACTION_MENU_HEIGHT + 12
        ? rect.bottom + 6
        : Math.max(8, rect.top - ACTION_MENU_HEIGHT - 6)

    setPosition({ top, left })
    setOpen(true)
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-label={`Aksi produk ${product.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && position && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              style={{
                top: position.top,
                left: position.left,
                width: ACTION_MENU_WIDTH,
              }}
              className="fixed z-[80] rounded-lg border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10"
            >
              <Link
                role="menuitem"
                to="/admin/products/detail/$productId"
                params={{ productId: product.id }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md px-3 py-2 font-sans text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Eye className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Detail Produk
              </Link>
              <Link
                role="menuitem"
                to="/admin/products/$productId"
                params={{ productId: product.id }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md px-3 py-2 font-sans text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Pencil className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Edit Produk
              </Link>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  onDelete(product)
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left font-sans text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Hapus Produk
              </button>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

function AdminProductsPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [unitId, setUnitId] = useState('')
  const [discountType, setDiscountType] = useState<'' | 'percent' | 'nominal'>(
    '',
  )
  const [sortBy, setSortBy] = useState('')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [perPage, setPerPage] = useState(15)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const forceFreshRef = useRef(false)

  const [products, setProducts] = useState<Array<Product>>([])
  const [meta, setMeta] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [categories, setCategories] = useState<Array<ApiCategory>>([])
  const [units, setUnits] = useState<Array<ApiUnit>>([])

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      categoriesApi.list().catch(() => []),
      unitsApi.list().catch(() => []),
    ]).then(([categoryList, unitList]) => {
      if (cancelled) return
      setCategories(categoryList)
      setUnits(unitList)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const cacheTtlMs = forceFreshRef.current ? 0 : 15_000

    productsApi
      .list(
        {
          search: search || undefined,
          category_id: categoryId || undefined,
          unit_id: unitId || undefined,
          discount_type: discountType || undefined,
          sort_by: sortBy || undefined,
          sort_dir: sortBy ? sortDir : undefined,
          per_page: perPage,
          page,
        },
        cacheTtlMs,
      )
      .then((result) => {
        if (cancelled) return
        setProducts(result.data)
        setMeta(result.meta)
      })
      .catch((err) => {
        if (cancelled) return
        setError(
          err instanceof ApiError ? err.message : 'Gagal memuat daftar produk.',
        )
      })
      .finally(() => {
        forceFreshRef.current = false
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [
    search,
    categoryId,
    unitId,
    discountType,
    sortBy,
    sortDir,
    perPage,
    page,
    reloadKey,
  ])

  const hasActiveFilters =
    searchInput !== '' ||
    search !== '' ||
    categoryId !== '' ||
    unitId !== '' ||
    discountType !== ''

  const activeFilterCount =
    (categoryId ? 1 : 0) +
    (unitId ? 1 : 0) +
    (discountType ? 1 : 0) +
    (perPage !== 15 ? 1 : 0)

  function resetFilterFields() {
    setCategoryId('')
    setUnitId('')
    setDiscountType('')
    setPerPage(15)
    setPage(1)
  }

  function resetFilters() {
    setSearchInput('')
    setSearch('')
    setCategoryId('')
    setUnitId('')
    setDiscountType('')
    setSortBy('')
    setSortDir('asc')
    setPerPage(15)
    setPage(1)
  }

  function updateFilter<T extends string>(
    setter: (value: T) => void,
    value: T,
  ) {
    setter(value)
    setPage(1)
  }

  function toggleSort(key: string) {
    if (sortBy === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(key)
      setSortDir(key === 'updated_at' || key === 'created_at' ? 'desc' : 'asc')
    }
    setPage(1)
  }

  function requestDelete(product: Product) {
    setDeleteError(null)
    setDeleteTarget(product)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await productsApi.remove(deleteTarget.id)
      setDeleteTarget(null)
      if (products.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        setReloadKey((key) => key + 1)
      }
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : 'Gagal menghapus produk.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const pageNumbers: Array<number> = []
  for (let number = 1; number <= meta.last_page; number += 1) {
    if (
      number === 1 ||
      number === meta.last_page ||
      Math.abs(number - meta.current_page) <= 1
    ) {
      pageNumbers.push(number)
    }
  }

  const filterFields = (
    <>
      <div>
        <label className={labelClass}>Kategori</label>
        <select
          value={categoryId}
          onChange={(event) => updateFilter(setCategoryId, event.target.value)}
          className={inputClass}
        >
          <option value="">Semua kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass}>Satuan</label>
        <select
          value={unitId}
          onChange={(event) => updateFilter(setUnitId, event.target.value)}
          className={inputClass}
        >
          <option value="">Semua satuan</option>
          {units.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
              {unit.acronym ? ` (${unit.acronym})` : ''}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass}>Tipe Diskon</label>
        <select
          value={discountType}
          onChange={(event) =>
            updateFilter(
              setDiscountType,
              event.target.value as '' | 'percent' | 'nominal',
            )
          }
          className={inputClass}
        >
          <option value="">Semua tipe</option>
          <option value="percent">Persen</option>
          <option value="nominal">Nominal</option>
        </select>
      </div>

      <div>
        <label className={labelClass}>Per Halaman</label>
        <select
          value={perPage}
          onChange={(event) => {
            setPerPage(Number(event.target.value))
            setPage(1)
          }}
          className={inputClass}
        >
          <option value={15}>15</option>
          <option value={30}>30</option>
          <option value={50}>50</option>
        </select>
      </div>
    </>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Produk
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {meta.total} produk di katalog. Klik judul kolom untuk mengurutkan.
          </p>
        </div>
        <Link to="/admin/products/new" className={primaryButtonClass}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Produk
        </Link>
      </div>

      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Cari nama, kode, atau deskripsi…"
              className={`${inputClass} pl-10`}
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2 lg:flex lg:shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className={`${secondaryButtonClass} w-full lg:hidden`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filter
              {activeFilterCount > 0 ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-blue-700 px-1.5 font-sans text-xs font-semibold text-white">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => {
                forceFreshRef.current = true
                setReloadKey((key) => key + 1)
              }}
              disabled={loading}
              aria-label="Muat ulang produk"
              className={`${secondaryButtonClass} w-full lg:w-auto`}
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>
          </div>
        </div>

        <div className="mt-4 hidden border-t border-slate-200 pt-4 lg:block">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {filterFields}
          </div>
          {activeFilterCount > 0 ? (
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                {activeFilterCount} filter aktif
              </p>
              <button
                type="button"
                onClick={resetFilterFields}
                className="font-sans text-xs font-semibold text-blue-700 hover:underline"
              >
                Reset filter
              </button>
            </div>
          ) : null}
        </div>

        {activeFilterCount > 0 ? (
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200 pt-3 lg:hidden">
            <p className="text-xs text-slate-500">
              {activeFilterCount} filter aktif
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="font-sans text-xs font-semibold text-blue-700 hover:underline"
            >
              Reset filter
            </button>
          </div>
        ) : null}
      </Card>

      {error ? <Alert type="error" message={error} /> : null}

      <Card noPadding className="overflow-hidden">
        <div className="p-4 xl:hidden">
          {loading && products.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-36 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-12 text-center">
              <Package
                className="mx-auto h-10 w-10 text-slate-300"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-medium text-slate-700">
                {hasActiveFilters
                  ? 'Tidak ada produk yang cocok dengan filter.'
                  : 'Belum ada produk.'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {hasActiveFilters
                  ? 'Coba ubah kata kunci atau reset filter.'
                  : 'Tambahkan produk pertama untuk mulai mengisi katalog.'}
              </p>
              {!hasActiveFilters ? (
                <Link
                  to="/admin/products/new"
                  className={`${primaryButtonClass} mt-5`}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah Produk
                </Link>
              ) : null}
            </div>
          ) : (
            <>
              {loading ? (
                <p className="mb-3 text-xs text-slate-500">Memperbarui…</p>
              ) : null}
              <div className="divide-y divide-slate-200">
                {products.map((product) => {
                  const discountValue = productDiscountLabel(product)
                  return (
                    <article
                      key={product.id}
                      className="py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                          {product.thumbnail_url ? (
                            <img
                              src={product.thumbnail_url}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package
                              className="h-5 w-5 text-slate-300"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {product.name}
                          </p>
                          {product.code ? (
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {product.code}
                            </p>
                          ) : null}
                          <p className="mt-1 font-sans text-sm font-semibold text-blue-700">
                            {formatProductPrice(product)}
                          </p>
                        </div>
                        <ProductActionMenu
                          product={product}
                          onDelete={requestDelete}
                        />
                      </div>

                      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4">
                        <div className="min-w-0">
                          <dt className="text-xs text-slate-500">Kategori</dt>
                          <dd className="mt-0.5 truncate text-sm text-slate-800">
                            {product.category?.name ?? '—'}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-xs text-slate-500">Satuan</dt>
                          <dd className="mt-0.5 truncate text-sm text-slate-800">
                            {productUnitLabel(product)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500">Stok</dt>
                          <dd className="mt-1">
                            <span
                              className={`inline-flex min-w-[42px] justify-center rounded-md px-2.5 py-1 font-sans text-xs font-semibold ${
                                product.stock === null
                                  ? 'bg-slate-100 text-slate-500'
                                  : product.stock <= 0
                                    ? 'bg-red-50 text-red-600'
                                    : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {product.stock === null ? '—' : product.stock}
                            </span>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500">Diskon</dt>
                          <dd className="mt-1">
                            {discountValue ? (
                              <span className="inline-flex rounded-md bg-amber-50 px-2.5 py-1 font-sans text-xs font-semibold text-amber-700">
                                {discountValue}
                              </span>
                            ) : (
                              <span className="text-sm text-slate-400">—</span>
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500">Dibuat</dt>
                          <dd className="mt-0.5 text-sm text-slate-800">
                            {formatDate(product.created_at)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500">Diperbarui</dt>
                          <dd className="mt-0.5 text-sm text-slate-800">
                            {formatDate(product.updated_at)}
                          </dd>
                        </div>
                      </dl>

                      {product.promo_badge ? (
                        <p className="mt-3 truncate border-t border-slate-100 pt-3 text-xs text-slate-500">
                          Promo: {product.promo_badge}
                        </p>
                      ) : null}
                    </article>
                  )
                })}
              </div>
            </>
          )}
        </div>

        <div className="hidden overflow-x-auto xl:block">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead>
              <tr className="border-b border-blue-100 bg-[#F4F8FF]">
                {TABLE_COLUMNS.map((column) => {
                  const isActive = column.sortKey === sortBy
                  return (
                    <th
                      key={column.label}
                      className="px-4 py-3.5 font-sans text-xs font-semibold tracking-normal text-slate-500 normal-case first:pl-5 last:pr-5"
                    >
                      {column.sortKey ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(column.sortKey ?? '')}
                          className={`inline-flex items-center gap-1.5 font-sans text-xs font-semibold normal-case transition hover:text-blue-700 ${
                            isActive ? 'text-blue-700' : 'text-slate-500'
                          }`}
                        >
                          {column.label}
                          {isActive ? (
                            sortDir === 'asc' ? (
                              <ArrowUp
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowDown
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )
                          ) : (
                            <ArrowUpDown
                              className="h-3.5 w-3.5 opacity-40"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody className={loading ? 'opacity-50' : ''}>
              {loading && products.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-16 text-center text-sm text-slate-500"
                  >
                    Memuat produk…
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <Package
                      className="mx-auto h-10 w-10 text-blue-300"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium text-slate-700">
                      {hasActiveFilters
                        ? 'Tidak ada produk yang cocok dengan filter.'
                        : 'Belum ada produk.'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {hasActiveFilters
                        ? 'Coba ubah kata kunci atau reset filter.'
                        : 'Tambahkan produk pertama untuk mulai mengisi katalog.'}
                    </p>
                    {!hasActiveFilters ? (
                      <Link
                        to="/admin/products/new"
                        className={`${primaryButtonClass} mt-5`}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tambah Produk
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const discountValue =
                    product.discount !== null && product.discount_type
                      ? product.discount_type === 'percent'
                        ? `${Number(product.discount)}%`
                        : formatCurrency(Number(product.discount))
                      : null

                  return (
                    <tr
                      key={product.id}
                      className="border-b border-blue-50 last:border-b-0 hover:bg-blue-50/40"
                    >
                      <td className="px-4 py-4 first:pl-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-blue-100 bg-blue-50">
                            {product.thumbnail_url ? (
                              <img
                                src={product.thumbnail_url}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package
                                className="h-5 w-5 text-blue-300"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {product.name}
                            </p>
                            {product.code ? (
                              <p className="mt-1 truncate font-sans text-xs text-slate-500">
                                {product.code}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-sm text-slate-800">
                          {product.category?.name ?? '—'}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {product.unit
                            ? `${product.unit.name}${product.unit.acronym ? ` (${product.unit.acronym})` : ''}`
                            : '—'}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-sans text-sm font-semibold text-blue-700">
                          {formatProductPrice(product)}
                        </p>
                        {product.minimal_order !== null ? (
                          <p className="mt-1 text-[11px] text-slate-500">
                            Min. order {product.minimal_order}
                          </p>
                        ) : null}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex min-w-[42px] justify-center rounded-md px-2.5 py-1 font-sans text-xs font-semibold ${
                            product.stock === null
                              ? 'bg-slate-100 text-slate-500'
                              : product.stock <= 0
                                ? 'bg-red-50 text-red-600'
                                : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {product.stock === null ? '—' : product.stock}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        {discountValue ? (
                          <span className="inline-flex rounded-md bg-amber-50 px-2.5 py-1 font-sans text-xs font-semibold text-amber-700">
                            {discountValue}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">—</span>
                        )}
                        {product.promo_badge ? (
                          <p className="mt-1 max-w-[130px] truncate text-[11px] text-slate-500">
                            {product.promo_badge}
                          </p>
                        ) : null}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                        {formatDate(product.created_at)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                        {formatDate(product.updated_at)}
                      </td>

                      <td className="px-4 py-4 text-right last:pr-5">
                        <ProductActionMenu
                          product={product}
                          onDelete={requestDelete}
                        />
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {meta.total > 0 ? (
          <div className="flex flex-col gap-3 border-t border-blue-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Halaman {meta.current_page} dari {meta.last_page} · {meta.total}{' '}
              produk
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={loading || meta.current_page <= 1}
                aria-label="Halaman sebelumnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-blue-200 text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              {pageNumbers.map((number, index) => {
                const previous = index > 0 ? pageNumbers[index - 1] : null
                const showEllipsis = previous !== null && number - previous > 1
                return (
                  <span key={number} className="flex items-center gap-1.5">
                    {showEllipsis ? (
                      <span className="px-1 text-xs text-slate-400">…</span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setPage(number)}
                      disabled={loading}
                      aria-current={
                        number === meta.current_page ? 'page' : undefined
                      }
                      className={`inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2 font-sans text-xs font-semibold transition ${
                        number === meta.current_page
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {number}
                    </button>
                  </span>
                )
              })}

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(meta.last_page, current + 1))
                }
                disabled={loading || meta.current_page >= meta.last_page}
                aria-label="Halaman berikutnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-blue-200 text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </Card>

      {filterOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:px-4">
          <button
            type="button"
            aria-label="Tutup filter"
            onClick={() => setFilterOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="filter-title"
            className="relative max-h-[88vh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-lg sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="filter-title"
                  className="font-sans text-lg font-semibold tracking-normal text-slate-900"
                >
                  Filter Produk
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Saring produk berdasarkan kategori, satuan, diskon, dan jumlah
                  baris.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Tutup filter"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">{filterFields}</div>

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={resetFilterFields}
                disabled={activeFilterCount === 0}
                className={secondaryButtonClass}
              >
                Reset Filter
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className={primaryButtonClass}
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <button
            type="button"
            aria-label="Tutup dialog hapus"
            onClick={() => (deleting ? undefined : setDeleteTarget(null))}
            className="absolute inset-0 bg-blue-950/50 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            className="relative w-full max-w-md rounded-lg border border-blue-100 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-600">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="delete-product-title"
                  className="font-sans text-xl leading-tight font-bold tracking-normal text-slate-900 normal-case"
                >
                  Hapus Produk?
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Produk{' '}
                  <span className="font-medium text-slate-900">
                    {deleteTarget.name}
                  </span>{' '}
                  akan dihapus permanen dari katalog dan tidak dapat
                  dikembalikan.
                </p>
              </div>
            </div>

            {deleteError ? (
              <div className="mt-4">
                <Alert type="error" message={deleteError} />
              </div>
            ) : null}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className={secondaryButtonClass}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className={dangerButtonClass}
              >
                {deleting ? 'Menghapus…' : 'Hapus Produk'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
