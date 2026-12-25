import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { unitsApi } from '../../../lib/api'
import type { UnitPayload } from '../../../lib/types'
import UnitForm from '../../../components/admin/UnitForm'

export const Route = createFileRoute('/admin/units/new')({
  component: NewUnitPage,
})

function NewUnitPage() {
  const navigate = useNavigate()

  async function handleSubmit(payload: UnitPayload) {
    await unitsApi.create(payload)
    navigate({ to: '/admin/units' })
  }

  return (
    <UnitForm mode="create" submitLabel="Simpan Unit" onSubmit={handleSubmit} />
  )
}
