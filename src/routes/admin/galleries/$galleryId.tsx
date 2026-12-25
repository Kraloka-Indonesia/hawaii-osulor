import { useEffect, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { ApiError, galleriesApi } from '../../../lib/api'
import type { ApiGallery, GalleryPayload } from '../../../lib/types'
import GalleryForm from '../../../components/admin/GalleryForm'
import { Alert, primaryButtonClass } from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/galleries/$galleryId')({
  component: EditGalleryPage,
})

function EditGalleryPage() {
  const { galleryId } = Route.useParams()
  const navigate = useNavigate()
  const [gallery, setGallery] = useState<ApiGallery | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    galleriesApi
      .show(galleryId)
      .then((data) => {
        if (!cancelled) setGallery(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Galeri tidak ditemukan.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [galleryId])

  async function handleSubmit(payload: GalleryPayload) {
    await galleriesApi.update(galleryId, payload)
    navigate({ to: '/admin/galleries' })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <p className="font-sans text-sm font-medium normal-case text-blue-700">Memuat galeri…</p>
        <div className="h-48 animate-pulse rounded-lg bg-slate-100" />
      </div>
    )
  }

  if (error || !gallery) {
    return (
      <div className="space-y-5">
        <Alert type="error" message={error ?? 'Galeri tidak ditemukan.'} />
        <Link to="/admin/galleries" className={primaryButtonClass}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Galeri
        </Link>
      </div>
    )
  }

  return (
    <GalleryForm
      key={gallery.id}
      initial={{
        image: gallery.image,
        title: gallery.title,
        caption: gallery.caption,
      }}
      mode="edit"
      submitLabel="Simpan Perubahan"
      onSubmit={handleSubmit}
    />
  )
}