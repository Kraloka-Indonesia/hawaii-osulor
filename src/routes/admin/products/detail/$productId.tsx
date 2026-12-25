import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowLeft,
  ExternalLink,
  ImageOff,
  Package,
  Pencil,
} from 'lucide-react'
import { ApiError, productsApi } from '../../../../lib/api'
import type { Product } from '../../../../lib/types'
import {
  formatCurrency,
  formatDateTime,
  formatProductPrice,
} from '../../../../lib/format'
import {
  Alert,
  Card,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../../../components/admin/ui'

export const Route = createFileRoute('/admin/products/detail/$productId')({
  component: ProductDetailPage,
})

const isSafeHttpUrl = (url: string | null | undefined): url is string => { try { return Boolean(url && /^https?:$/.test(new URL(url).protocol)) } catch { return false } }

function formatAttributeValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(', ')
  }
  if (value !== null && typeof value === 'object') {
    return JSON.stringify(value)
  }
  return String(value)
}

function DetailItem({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="min-w-0">
      <p className="font-sans text-xs font-medium text-slate-500">{label}</p>
      <div className="mt-1 text-sm text-slate-900">{children}</div>
    </div>
  )
}

function ProductDetailPage() {
  const { productId } = Route.useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    productsApi
      .show(productId)
      .then((data) => {
        if (!cancelled) setProduct(data)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : 'Produk tidak ditemukan.',
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [productId])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <div className="aspect-square animate-pulse rounded-lg bg-slate-100" />
          <div className="h-80 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="space-y-5">
        <Alert type="error" message={error ?? 'Produk tidak ditemukan.'} />
        <Link to="/admin/products" className={primaryButtonClass}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Produk
        </Link>
      </div>
    )
  }

  const images = (product.images ?? [])
    .map((image) => image.trim())
    .filter(Boolean)
  const attributes = Object.entries(product.attributes ?? {}).filter(
    ([key, value]) =>
      key !== 'price_note' &&
      value !== null &&
      value !== undefined &&
      value !== '',
  )
  const discountLabel =
    product.discount !== null && product.discount_type
      ? product.discount_type === 'percent'
        ? `${Number(product.discount)}%`
        : formatCurrency(Number(product.discount))
      : null

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-slate-500 transition hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Produk
          </Link>
          <h1 className="mt-2 truncate font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Detail produk · Diperbarui {formatDateTime(product.updated_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/products" className={secondaryButtonClass}>
            Kembali
          </Link>
          <Link
            to="/admin/products/$productId"
            params={{ productId: product.id }}
            className={primaryButtonClass}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit Produk
          </Link>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <Card noPadding className="overflow-hidden">
          <div className="aspect-square w-full bg-slate-50">
            {product.thumbnail_url ? (
              <img
                src={product.thumbnail_url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-slate-300">
                <ImageOff className="h-10 w-10" aria-hidden="true" />
                <p className="mt-2 text-sm text-slate-500">
                  Tidak ada thumbnail
                </p>
              </div>
            )}
          </div>
          {images.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 border-t border-slate-200 p-3">
              {images.filter(isSafeHttpUrl).map((image, index) => (
                <a
                  key={`${image}-${index}`}
                  href={image}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative aspect-square overflow-hidden rounded-md border border-slate-200 bg-slate-50"
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                </a>
              ))}
            </div>
          ) : null}
        </Card>

        <div className="space-y-6">
          <Card title="Detail Produk">
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <DetailItem label="Kategori">
                {product.category?.name ?? '—'}
              </DetailItem>
              <DetailItem label="Satuan">
                {product.unit
                  ? `${product.unit.name}${product.unit.acronym ? ` (${product.unit.acronym})` : ''}`
                  : '—'}
              </DetailItem>
              <DetailItem label="Kode Produk">{product.code ?? '—'}</DetailItem>
              <DetailItem label="Stok">
                {product.stock === null ? (
                  '—'
                ) : (
                  <span
                    className={`inline-flex rounded-md px-2.5 py-1 font-sans text-xs font-semibold ${
                      product.stock <= 0
                        ? 'bg-red-50 text-red-600'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {product.stock}
                  </span>
                )}
              </DetailItem>
              <DetailItem label="Harga">
                <span className="font-sans text-base font-semibold text-blue-700">
                  {formatProductPrice(product)}
                </span>
              </DetailItem>
              <DetailItem label="Minimal Order">
                {product.minimal_order === null
                  ? '—'
                  : `${product.minimal_order} ${product.unit?.acronym ?? product.unit?.name ?? ''}`.trim()}
              </DetailItem>
              <DetailItem label="Diskon">
                {discountLabel ? (
                  <span className="inline-flex rounded-md bg-amber-50 px-2.5 py-1 font-sans text-xs font-semibold text-amber-700">
                    {discountLabel} ({product.discount_type})
                  </span>
                ) : (
                  '—'
                )}
              </DetailItem>
              <DetailItem label="Promo Badge">
                {product.promo_badge ?? '—'}
              </DetailItem>
              <DetailItem label="Deskripsi Promo">
                {product.promo_description ?? '—'}
              </DetailItem>
              <DetailItem label="Dibuat">
                {formatDateTime(product.created_at)}
              </DetailItem>
              <DetailItem label="Diperbarui">
                {formatDateTime(product.updated_at)}
              </DetailItem>
              <DetailItem label="Link Eksternal">
                {isSafeHttpUrl(product.link) ? (
                  <a
                    href={product.link}
                    target="_blank"
                    rel="noreferrer"
                    title={product.link}
                    className="flex max-w-full items-center gap-1.5 font-sans text-sm font-medium text-blue-700 hover:underline"
                  >
                    <span className="truncate">{product.link}</span>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  '—'
                )}
              </DetailItem>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <DetailItem label="Deskripsi">
                <p className="whitespace-pre-line leading-6 text-slate-700">
                  {product.description || '—'}
                </p>
              </DetailItem>
            </div>
          </Card>

          <Card title="Spesifikasi">
            {attributes.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">
                <Package
                  className="h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                Belum ada atribut tambahan.
              </div>
            ) : (
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {attributes.map(([key, value]) => (
                  <div key={key} className="min-w-0">
                    <dt className="font-sans text-xs font-medium text-slate-500">
                      {key}
                    </dt>
                    <dd className="mt-1 break-words text-sm text-slate-900">
                      {formatAttributeValue(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
