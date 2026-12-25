import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Save } from 'lucide-react'
import { ApiError } from '../../lib/api'
import type { UserPayload } from '../../lib/types'
import {
  Alert,
  Card,
  Field,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ui'

type UserFormProps = {
  initial?: Partial<UserPayload>
  mode: 'create' | 'edit'
  submitLabel: string
  onSubmit: (payload: UserPayload) => Promise<void>
  onCancel?: () => void
  isSuperAdmin?: boolean
}

export default function UserForm({
  initial,
  mode,
  submitLabel,
  onSubmit,
  onCancel,
  isSuperAdmin = false,
}: UserFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [username, setUsername] = useState(initial?.username ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [noHp, setNoHp] = useState(initial?.no_hp ?? '')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [role, setRole] = useState(initial?.role ?? 'staff')
  const [tenantId, setTenantId] = useState(initial?.tenant_id ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const isEdit = mode === 'edit'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    const errors: Record<string, string> = {}
    if (!name.trim()) errors.name = 'Nama wajib diisi.'
    if (!username.trim()) errors.username = 'Username wajib diisi.'
    if (!isEdit && !password.trim()) errors.password = 'Password wajib diisi.'
    else if (password.trim() && password.trim().length < 8) errors.password = 'Password minimal 8 karakter.'
    else if (password.trim() && password !== passwordConfirm) errors.password = 'Konfirmasi password tidak cocok.'
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setFormError('Periksa kembali data yang wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        name: name.trim(),
        username: username.trim() ? username.trim() : null,
        email: email.trim() ? email.trim() : null,
        no_hp: noHp.trim() ? noHp.trim() : null,
        password: password.trim() ? password.trim() : null,
        role,
        tenant_id: tenantId.trim() ? tenantId.trim() : null,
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
        setFormError('Terjadi kesalahan saat menyimpan user.')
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
              to="/admin/users"
              className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-slate-500 transition hover:text-blue-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Users
            </Link>
          ) : null}
          <h1 className="mt-2 font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {isEdit ? 'Edit User' : 'Tambah User'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {isEdit ? 'Perbarui akun pengguna.' : 'Tambahkan akun pengguna baru.'}
          </p>
        </div>
      </div>

      {formError ? <Alert type="error" message={formError} /> : null}

      <Card title="Informasi User" description="Data akun pengguna.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama *" error={fieldErrors.name}>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Username *" error={fieldErrors.username}>
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Email" error={fieldErrors.email}>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="No. HP" error={fieldErrors.no_hp}>
            <input
              type="text"
              value={noHp}
              onChange={(event) => setNoHp(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field
            label={isEdit ? 'Password (kosongkan jika tidak diubah)' : 'Password *'}
            error={fieldErrors.password}
          >
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Konfirmasi Password" error={fieldErrors.password}>
            <input
              type="password"
              value={passwordConfirm}
              onChange={(event) => setPasswordConfirm(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Role" error={fieldErrors.role} className="sm:col-span-2">
            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className={inputClass}
              disabled={isEdit || !isSuperAdmin}
            >
              <option value="staff">Staff</option>
              {isSuperAdmin ? <option value="owner">Owner</option> : null}
              {isSuperAdmin ? <option value="super_admin">Super Admin</option> : null}
            </select>
          </Field>
          {isSuperAdmin ? (
            <Field label="Tenant ID" error={fieldErrors.tenant_id}>
              <input
                type="text"
                value={tenantId}
                onChange={(event) => setTenantId(event.target.value)}
                className={inputClass}
              />
            </Field>
          ) : null}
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
          <Link to="/admin/users" className={secondaryButtonClass}>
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