import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { getStoredUser, usersApi } from '../../../lib/api'
import type { UserPayload } from '../../../lib/types'
import UserForm from '../../../components/admin/UserForm'

export const Route = createFileRoute('/admin/users/new')({
  component: NewUserPage,
})

function NewUserPage() {
  const navigate = useNavigate()
  const isSuperAdmin = getStoredUser()?.role === 'super_admin'

  async function handleSubmit(payload: UserPayload) {
    await usersApi.create(payload)
    navigate({ to: '/admin/users' })
  }

  return (
    <UserForm
      mode="create"
      submitLabel="Simpan User"
      onSubmit={handleSubmit}
      isSuperAdmin={isSuperAdmin}
    />
  )
}