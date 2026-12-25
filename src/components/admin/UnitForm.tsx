import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Save } from 'lucide-react'
import { ApiError } from '../../lib/api'
import type { UnitPayload } from '../../lib/types'
import {
  Alert,
  Card,
  Field,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ui'

type UnitFormProps = {
  initial?: UnitPayload
  mode: 'create' | 'edit'
  submitLabel: string
  onSubmit: (payload: UnitPayload) => Promise<void>
  onCancel?: () => void
}

export default function UnitForm({
  initial,
  mode,
  submitLabel,
  onSubmit,
  onCancel,
}: UnitFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [acronym, setAcronym] = useState(initial?.acronym ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const isEdit = mode === 'edit'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    const errors: Record<string, string> = {}
    if (!name.trim()) errors.name = 'Nama unit wajib diisi.'
    if (!acronym.trim()) errors.acronym = 'Acronym unit wajib diisi.'
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setFormError('Periksa kembali data yang wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        name: name.trim(),
        acronym: acronym.trim() ? acronym.trim() : null,
      })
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
        setFormError('Terjadi kesalahan saat menyimpan unit.')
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
              to="/admin/units"
              className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-slate-500 transition hover:text-blue-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Units
            </Link>
          ) : null}
          <h1 className="mt-2 font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {isEdit ? 'Edit Unit' : 'Tambah Unit'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {isEdit
              ? 'Perbarui informasi satuan produk.'
              : 'Tambahkan satuan baru untuk produk.'}
          </p>
        </div>
      </div>

      {formError ? <Alert type="error" message={formError} /> : null}

      <Card
        title="Informasi Unit"
        description="Nama dan singkatan satuan yang digunakan pada produk."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama Unit *" error={fieldErrors.name}>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Piece, Lusin, Pack"
              className={inputClass}
            />
          </Field>
          <Field
            label="Acronym *"
            error={fieldErrors.acronym}
            hint="Singkatan yang tampil di katalog, misalnya pcs, lsn."
          >
            <input
              type="text"
              value={acronym}
              onChange={(event) => setAcronym(event.target.value)}
              placeholder="pcs"
              className={inputClass}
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
          <Link to="/admin/units" className={secondaryButtonClass}>
            Batal
          </Link>
        )}
        <button
          type="submit"
          disabled={submitting}
          className={primaryButtonClass}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Menyimpan…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
