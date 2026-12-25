import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowRight,
  FolderTree,
  Image as ImageIcon,
  Package,
  Plus,
  Tag,
  Users,
} from 'lucide-react'
import { ApiError, dashboardApi, getStoredUser } from '../../lib/api'
import type { Product } from '../../lib/types'
import { formatDateTime, formatProductPrice } from '../../lib/format'
import {
  Alert,
  Card,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/admin/ui'

export const Route = createFileRoute('/admin/')({
  component: AdminDashboard,
})

type DashboardData = {
  tenant?: { name?: string }
  stats?: Record<string, number>
  products_by_category?: Array<{ id: string; name: string; products_count: number }>
  recent_products?: Array<Product>
  recent_galleries?: Array<{ id: string; image: string; title: string | null }>
  recent_activities?: Array<{ id: string; event: string; model_type: string; created_at: string | null }>
}

function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    if (getStoredUser()?.role !== 'owner') { setLoading(false); return }
    let cancelled = false
    dashboardApi
      .get()
      .then((result: any) => {
        if (cancelled) return
        setData(result as DashboardData)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err instanceof ApiError ? err.message : 'Gagal memuat data.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const stats = data?.stats ?? {}
  const products = data?.recent_products ?? []

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {data?.tenant?.name ? `Ringkasan ${data.tenant.name}.` : 'Kelola katalog produk Hawaii Osulor.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/products" className={secondaryButtonClass}>
            <Package className="h-4 w-4" aria-hidden="true" />
            Kelola Produk
          </Link>
          <Link to="/admin/products/new" className={primaryButtonClass}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Produk
          </Link>
        </div>
      </div>

      {error ? <Alert type="error" message={error} /> : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Produk', value: stats.products, icon: Package },
          { label: 'Kategori', value: stats.categories, icon: FolderTree },
          { label: 'Unit', value: stats.units, icon: Tag },
          { label: 'Galeri', value: stats.galleries, icon: ImageIcon },
          { label: 'Staff', value: stats.staff, icon: Users },
          { label: 'Promo', value: stats.promo_products, icon: Tag },
          { label: 'Call for Price', value: stats.call_for_price, icon: Package },
          { label: 'Stok Total', value: stats.total_stock, icon: Package },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.label} className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{item.label}</p>
                <Icon className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {loading ? '…' : item.value}
              </p>
            </Card>
          )
        })}
      </div>

      {data?.products_by_category && data.products_by_category.length > 0 ? (
        <Card title="Produk per Kategori" description="Jumlah produk pada tiap kategori.">
          <ul className="divide-y divide-slate-200">
            {data.products_by_category.map((category) => (
              <li key={category.id} className="flex items-center justify-between py-2.5">
                <span className="text-sm text-slate-700">{category.name}</span>
                <span className="inline-flex min-w-[32px] justify-center rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                  {category.products_count}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card
        title="Produk Terbaru"
        description={
          loading
            ? 'Memuat produk…'
            : `${stats.products || products.length} produk terdaftar di katalog.`
        }
      >
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 px-5 py-12 text-center">
            <Tag className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-700">Belum ada produk</p>
            <p className="mt-1 text-xs text-slate-500">
              Tambahkan produk pertama untuk mulai mengisi katalog.
            </p>
            <Link to="/admin/products/new" className={`${primaryButtonClass} mt-5`}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Produk
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {products.slice(0, 5).map((product) => (
              <li key={product.id}>
                <Link
                  to="/admin/products/$productId"
                  params={{ productId: product.id }}
                  className="-mx-3 flex items-center gap-4 rounded-lg px-3 py-3.5 transition hover:bg-slate-50"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {product.thumbnail_url ? (
                      <img
                        src={product.thumbnail_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-5 w-5 text-slate-300" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{product.name}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {product.category?.name ?? 'Tanpa kategori'} · {formatProductPrice(product)}
                    </p>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-xs text-slate-500">{formatDateTime(product.updated_at)}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}