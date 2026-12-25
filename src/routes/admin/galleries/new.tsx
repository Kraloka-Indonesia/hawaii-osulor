import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { galleriesApi } from '../../../lib/api'
import type { GalleryPayload } from '../../../lib/types'
import GalleryForm from '../../../components/admin/GalleryForm'

export const Route = createFileRoute('/admin/galleries/new')({
  component: NewGalleryPage,
})

function NewGalleryPage() {
  const navigate = useNavigate()

  async function handleSubmit(payload: GalleryPayload) {
    await galleriesApi.create(payload)
    navigate({ to: '/admin/galleries' })
  }

  return (
    <GalleryForm mode="create" submitLabel="Simpan Galeri" onSubmit={handleSubmit} />
  )
}