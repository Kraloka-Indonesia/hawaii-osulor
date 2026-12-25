import { useEffect, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { ApiError, unitsApi } from '../../../lib/api'
import type { ApiUnit, UnitPayload } from '../../../lib/types'
import UnitForm from '../../../components/admin/UnitForm'
import { Alert, primaryButtonClass } from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/units/$unitId')({
  component: EditUnitPage,
})

function EditUnitPage() {
  const { unitId } = Route.useParams()
  const navigate = useNavigate()
  const [unit, setUnit] = useState<ApiUnit | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    unitsApi
      .show(unitId)
      .then((data) => {
        if (!cancelled) setUnit(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Unit tidak ditemukan.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [unitId])

  async function handleSubmit(payload: UnitPayload) {
    await unitsApi.update(unitId, payload)
    navigate({ to: '/admin/units' })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <p className="font-sans text-sm font-medium normal-case text-blue-700">Memuat unit…</p>
        <div className="h-48 animate-pulse rounded-lg bg-slate-100" />
      </div>
    )
  }

  if (error || !unit) {
    return (
      <div className="space-y-5">
        <Alert type="error" message={error ?? 'Unit tidak ditemukan.'} />
        <Link to="/admin/units" className={primaryButtonClass}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Units
        </Link>
      </div>
    )
  }

  return (
    <UnitForm
      key={unit.id}
      initial={{ name: unit.name, acronym: unit.acronym }}
      mode="edit"
      submitLabel="Simpan Perubahan"
      onSubmit={handleSubmit}
    />
  )
}