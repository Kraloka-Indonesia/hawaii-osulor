import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ImagePlus, Save, Upload } from 'lucide-react'
import { ApiError, getStoredUser, uploadsApi } from '../../lib/api'
import type { GalleryPayload } from '../../lib/types'
import { useDraftUploads, validateImageFile } from '../../lib/uploads'
import {
  Alert,
  Card,
  dangerButtonClass,
  Field,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ui'

type GalleryFormProps = {
  initial?: GalleryPayload
  mode: 'create' | 'edit'
  submitLabel: string
  onSubmit: (payload: GalleryPayload) => Promise<void>
  onCancel?: () => void
}

export default function GalleryForm({
  initial,
  mode,
  submitLabel,
  onSubmit,
  onCancel,
}: GalleryFormProps) {
  const [image, setImage] = useState(initial?.image ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [caption, setCaption] = useState(initial?.caption ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { trackUpload, discardUpload, runWithCommit } = useDraftUploads()

  const isEdit = mode === 'edit'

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
      const previous = image
      setImage(url)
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
    if (!image.trim()) errors.image = 'Gambar wajib diunggah.'
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setFormError('Periksa kembali data yang wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      const finalImage = image.trim()
      await runWithCommit([finalImage], () =>
        onSubmit({
          image: finalImage,
          title: title.trim() ? title.trim() : null,
          caption: caption.trim() ? caption.trim() : null,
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
        setFormError('Terjadi kesalahan saat menyimpan galeri.')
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
              to="/admin/galleries"
              className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-slate-500 transition hover:text-blue-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Galeri
            </Link>
          ) : null}
          <h1 className="mt-2 font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {isEdit ? 'Edit Galeri' : 'Tambah Galeri'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {isEdit ? 'Perbarui foto galeri.' : 'Tambahkan foto galeri baru.'}
          </p>
        </div>
      </div>

      {formError ? <Alert type="error" message={formError} /> : null}

      <Card title="Gambar Galeri">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="aspect-square w-full max-w-full overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 sm:max-w-[240px]">
            {image ? (
              <img src={image} alt="Preview galeri" className="h-full w-full object-cover" />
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
            {image ? (
              <button
                type="button"
                onClick={() => {
                  discardUpload(image)
                  setImage('')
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

      <Card title="Informasi Galeri" description="Judul dan keterangan foto.">
        <div className="space-y-4">
          <Field label="Judul (Opsional)" error={fieldErrors.title}>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Judul foto"
              className={inputClass}
            />
          </Field>
          <Field label="Keterangan (Opsional)" error={fieldErrors.caption}>
            <textarea
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Keterangan foto"
              className={inputClass}
              rows={3}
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
          <Link to="/admin/galleries" className={secondaryButtonClass}>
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