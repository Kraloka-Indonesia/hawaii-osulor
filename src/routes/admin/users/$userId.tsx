import { useEffect, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { ApiError, getStoredUser, usersApi } from '../../../lib/api'
import type { ApiUser, UserPayload } from '../../../lib/types'
import UserForm from '../../../components/admin/UserForm'
import { Alert, primaryButtonClass } from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/users/$userId')({
  component: EditUserPage,
})

function EditUserPage() {
  const { userId } = Route.useParams()
  const navigate = useNavigate()
  const isSuperAdmin = getStoredUser()?.role === 'super_admin'
  const [user, setUser] = useState<ApiUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    usersApi
      .show(userId)
      .then((data) => {
        if (!cancelled) setUser(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'User tidak ditemukan.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  async function handleSubmit(payload: UserPayload) {
    await usersApi.update(userId, payload)
    navigate({ to: '/admin/users' })
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-6">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-4 w-64 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 h-5 w-32 animate-pulse rounded bg-slate-200" />
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error || !user || (!isSuperAdmin && user.role !== 'staff')) {
    return (
      <div className="space-y-5">
        <Alert type="error" message={error ?? (user ? 'Anda tidak memiliki akses untuk mengubah user ini.' : 'User tidak ditemukan.')} />
        <Link to="/admin/users" className={primaryButtonClass}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Users
        </Link>
      </div>
    )
  }

  return (
    <UserForm
      key={user.id}
      initial={{
        name: user.name ?? '',
        username: user.username,
        email: user.email,
        no_hp: user.no_hp,
        role: user.role,
        tenant_id: user.tenant_id ?? undefined,
      }}
      mode="edit"
      submitLabel="Simpan Perubahan"
      onSubmit={handleSubmit}
      isSuperAdmin={isSuperAdmin}
    />
  )
}