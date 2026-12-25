import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Package, Plus, Tag } from 'lucide-react'
import { ApiError, productsApi } from '../../lib/api'
import type { Product } from '../../lib/types'
import { formatDate, formatProductPrice } from '../../lib/format'
import {
  Alert,
  Card,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../components/admin/ui'

export const Route = createFileRoute('/admin/')({
  component: AdminDashboard,
})

function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totalProducts, setTotalProducts] = useState(0)
  const [products, setProducts] = useState<Array<Product>>([])

  useEffect(() => {
    let cancelled = false

    productsApi
      .list({ per_page: 15, page: 1 })
      .then((result) => {
        if (cancelled) return
        setTotalProducts(result.meta.total)
        setProducts(result.data)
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Kelola katalog produk Hawaii Osulor.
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

      <Card
        title="Produk"
        description={
          loading
            ? 'Memuat produk…'
            : `${totalProducts} produk terdaftar di katalog.`
        }
      >
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 px-5 py-12 text-center">
            <Tag
              className="mx-auto h-8 w-8 text-slate-300"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-slate-700">
              Belum ada produk
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tambahkan produk pertama untuk mulai mengisi katalog.
            </p>
            <Link
              to="/admin/products/new"
              className={`${primaryButtonClass} mt-5`}
            >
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
                      <Package
                        className="h-5 w-5 text-slate-300"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {product.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {product.category?.name ?? 'Tanpa kategori'} ·{' '}
                      {formatProductPrice(product)}
                    </p>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-xs text-slate-500">
                      {formatDate(product.updated_at)}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
