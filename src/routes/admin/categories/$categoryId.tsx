import { useEffect, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { ApiError, categoriesApi } from '../../../lib/api'
import type { ApiCategory, CategoryPayload } from '../../../lib/types'
import CategoryForm from '../../../components/admin/CategoryForm'
import { Alert, primaryButtonClass } from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/categories/$categoryId')({
  component: EditCategoryPage,
})

function EditCategoryPage() {
  const { categoryId } = Route.useParams()
  const navigate = useNavigate()
  const [category, setCategory] = useState<ApiCategory | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    categoriesApi
      .show(categoryId)
      .then((data) => {
        if (!cancelled) setCategory(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Kategori tidak ditemukan.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [categoryId])

  async function handleSubmit(payload: CategoryPayload) {
    await categoriesApi.update(categoryId, payload)
    navigate({ to: '/admin/categories' })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <p className="font-sans text-sm font-medium normal-case text-blue-700">Memuat kategori…</p>
        <div className="h-48 animate-pulse rounded-lg bg-slate-100" />
      </div>
    )
  }

  if (error || !category) {
    return (
      <div className="space-y-5">
        <Alert type="error" message={error ?? 'Kategori tidak ditemukan.'} />
        <Link to="/admin/categories" className={primaryButtonClass}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Kategori
        </Link>
      </div>
    )
  }

  return (
    <CategoryForm
      key={category.id}
      initial={{
        name: category.name,
        slug: category.slug,
        image_url: category.image_url,
        description: category.description,
      }}
      mode="edit"
      submitLabel="Simpan Perubahan"
      onSubmit={handleSubmit}
    />
  )
}