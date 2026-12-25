import { useEffect, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { ApiError, productsApi } from '../../../lib/api'
import type { Product, ProductPayload } from '../../../lib/types'
import ProductForm from '../../../components/admin/ProductForm'
import { Alert, primaryButtonClass } from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/products/$productId')({
  component: EditProductPage,
})

function EditProductPage() {
  const { productId } = Route.useParams()
  const navigate = useNavigate()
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

  async function handleSubmit(payload: ProductPayload) {
    await productsApi.update(productId, payload)
    navigate({ to: '/admin/products' })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <p className="font-sans text-sm font-medium normal-case text-blue-700">
          Memuat produk…
        </p>
        <div className="h-64 animate-pulse rounded-lg border border-blue-100 bg-white" />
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

  return (
    <ProductForm
      key={product.id}
      initial={product}
      mode="edit"
      submitLabel="Simpan Perubahan"
      onSubmit={handleSubmit}
    />
  )
}
