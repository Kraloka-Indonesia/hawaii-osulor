import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { categoriesApi } from '../../../lib/api'
import type { CategoryPayload } from '../../../lib/types'
import CategoryForm from '../../../components/admin/CategoryForm'

export const Route = createFileRoute('/admin/categories/new')({
  component: NewCategoryPage,
})

function NewCategoryPage() {
  const navigate = useNavigate()

  async function handleSubmit(payload: CategoryPayload) {
    await categoriesApi.create(payload)
    navigate({ to: '/admin/categories' })
  }

  return (
    <CategoryForm mode="create" submitLabel="Simpan Kategori" onSubmit={handleSubmit} />
  )
}