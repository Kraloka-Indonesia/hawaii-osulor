import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ImagePlus, Save, Upload } from 'lucide-react'
import { ApiError, getStoredUser, uploadsApi } from '../../lib/api'
import { slugify } from '../../lib/format'
import { useDraftUploads, validateImageFile } from '../../lib/uploads'
import type { CategoryPayload } from '../../lib/types'
import {
  Alert,
  Card,
  Field,
  dangerButtonClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ui'

type CategoryFormProps = {
  initial?: CategoryPayload
  mode: 'create' | 'edit'
  submitLabel: string
  onSubmit: (payload: CategoryPayload) => Promise<void>
  onCancel?: () => void
}

export default function CategoryForm({
  initial,
  mode,
  submitLabel,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug))
  const [imageUrl, setImageUrl] = useState(initial?.image_url ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { trackUpload, discardUpload, runWithCommit } = useDraftUploads()

  const isEdit = mode === 'edit'

  function handleNameChange(value: string) {
    setName(value)
    if (!slugTouched) {
      setSlug(slugify(value))
    }
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const validation = validateImageFile(file)
    if (validation) {
      setUploadError(validation)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    setUploadError(null)
    setUploading(true)
    try {
      const tenantId = getStoredUser()?.tenant_id ?? null
      const url = await uploadsApi.uploadImage(file, tenantId)
      if (!trackUpload(url)) return
      const previous = imageUrl
      setImageUrl(url)
      discardUpload(previous, [url])
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : 'Gagal mengunggah gambar.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    const errors: Record<string, string> = {}
    if (!name.trim()) errors.name = 'Nama kategori wajib diisi.'
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setFormError('Periksa kembali data yang wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      const finalImageUrl = imageUrl.trim() ? imageUrl.trim() : null
      await runWithCommit(finalImageUrl ? [finalImageUrl] : [], () =>
        onSubmit({
          name: name.trim(),
          slug: slug.trim() ? slug.trim() : null,
          image_url: finalImageUrl,
          description: description.trim() ? description.trim() : null,
        }),
      )
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.errors) {
          const mapped: Record<string, string> = {}
          for (const [field, messages] of Object.entries(err.errors)) {
            if (messages.length > 0) mapped[field] = messages[0]
          }
          setFieldErrors(mapped)
        }
      } else {
        setFormError('Terjadi kesalahan saat menyimpan kategori.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          {!onCancel ? (
            <Link
              to="/admin/categories"
              className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-slate-500 transition hover:text-blue-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kategori
            </Link>
          ) : null}
          <h1 className="mt-2 font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {isEdit ? 'Edit Kategori' : 'Tambah Kategori'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {isEdit
              ? 'Perbarui informasi kategori produk.'
              : 'Tambahkan kategori baru untuk produk.'}
          </p>
        </div>
      </div>

      {formError ? <Alert type="error" message={formError} /> : null}

      <Card title="Gambar Kategori">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="aspect-square w-full max-w-full overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 sm:max-w-[200px]">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Preview gambar kategori"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-slate-300">
                <ImagePlus className="h-9 w-9" aria-hidden="true" />
                <p className="mt-2 text-xs text-slate-500">Belum ada gambar</p>
              </div>
            )}
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className={`${secondaryButtonClass} w-full sm:w-auto`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {uploading ? 'Mengunggah…' : 'Upload Gambar'}
            </button>
            {imageUrl ? (
              <button
                type="button"
                onClick={() => {
                  discardUpload(imageUrl)
                  setImageUrl('')
                }}
                className={`${dangerButtonClass} w-full sm:w-auto`}
              >
                Hapus Gambar
              </button>
            ) : null}
            <p className="text-xs text-slate-500">
              Format JPG, PNG, WebP. Maks 5MB.
            </p>
            {uploadError ? <Alert type="error" message={uploadError} /> : null}
          </div>
        </div>
      </Card>

      <Card
        title="Informasi Kategori"
        description="Nama dan deskripsi kategori yang digunakan pada produk."
      >
        <div className="space-y-4">
          <Field label="Nama Kategori *" error={fieldErrors.name}>
            <input
              type="text"
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="Contoh: Gamis, Kemeja"
              className={inputClass}
            />
          </Field>
          <Field label="Slug (Otomatis)" hint="Dibuat otomatis dari nama.">
            <input
              type="text"
              value={slug}
              onChange={(event) => {
                setSlug(event.target.value)
                setSlugTouched(true)
              }}
              className={inputClass}
            />
          </Field>
          <Field label="Deskripsi (Opsional)" error={fieldErrors.description}>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Deskripsi kategori"
              className={inputClass}
              rows={4}
            />
          </Field>
        </div>
      </Card>
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className={secondaryButtonClass}
          >
            Batal
          </button>
        ) : (
          <Link to="/admin/categories" className={secondaryButtonClass}>
            Batal
          </Link>
        )}
        <button
          type="submit"
          disabled={submitting || uploading}
          className={primaryButtonClass}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Menyimpan…' : submitLabel}
        </button>
      </div>
    </form>
  )
}