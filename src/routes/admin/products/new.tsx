import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { productsApi } from '../../../lib/api'
import type { ProductPayload } from '../../../lib/types'
import ProductForm from '../../../components/admin/ProductForm'

export const Route = createFileRoute('/admin/products/new')({
  component: NewProductPage,
})

function NewProductPage() {
  const navigate = useNavigate()

  async function handleSubmit(payload: ProductPayload) {
    await productsApi.create(payload)
    navigate({ to: '/admin/products' })
  }

  return (
    <ProductForm
      mode="create"
      submitLabel="Simpan Produk"
      onSubmit={handleSubmit}
    />
  )
}
