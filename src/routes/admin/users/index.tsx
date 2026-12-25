import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { ApiError, getStoredUser, usersApi } from '../../../lib/api'
import type { ApiUser, PaginationMeta } from '../../../lib/types'
import { formatDateTime } from '../../../lib/format'
import {
  Alert,
  Card,
  dangerButtonClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/users/')({
  component: AdminUsersPage,
})

const TABLE_COLUMNS: Array<{ label: string; sortKey?: string }> = [
  { label: 'Nama', sortKey: 'name' },
  { label: 'Username', sortKey: 'username' },
  { label: 'Email' },
  { label: 'Role', sortKey: 'role' },
  { label: 'Dibuat', sortKey: 'created_at' },
  { label: 'Aksi' },
]

const MENU_WIDTH = 176
const MENU_HEIGHT = 100

function UserActionMenu({
  user,
  onDelete,
}: {
  user: ApiUser
  onDelete: (user: ApiUser) => void
}) {
  const actor = getStoredUser()
  const canEdit = actor?.role === 'super_admin' || (actor?.role === 'owner' && user.role === 'staff')
  const canDelete = canEdit && actor.id !== user.id
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return
      setOpen(false)
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    function close() {
      setOpen(false)
    }
    window.addEventListener('pointerdown', handlePointerDown, true)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  function openMenu() {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    const maxLeft = Math.max(8, window.innerWidth - MENU_WIDTH - 8)
    const left = Math.min(Math.max(8, rect.right - MENU_WIDTH), maxLeft)
    const spaceBelow = window.innerHeight - rect.bottom
    const top =
      spaceBelow >= MENU_HEIGHT + 12
        ? rect.bottom + 6
        : Math.max(8, rect.top - MENU_HEIGHT - 6)
    setPosition({ top, left })
    setOpen(true)
  }

  if (!canEdit) return null

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-label={`Aksi user ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && position && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
              className="fixed z-[80] rounded-lg border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10"
            >
              <Link
                role="menuitem"
                to="/admin/users/$userId"
                params={{ userId: user.id }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md px-3 py-2 font-sans text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Pencil className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Edit User
              </Link>
              {canDelete ? (
                <>
                  <div className="my-1 border-t border-slate-100" />
                  <button type="button" role="menuitem" onClick={() => { setOpen(false); onDelete(user) }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left font-sans text-sm font-medium text-red-600 transition hover:bg-red-50"><Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus User</button>
                </>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

function AdminUsersPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [sortBy, setSortBy] = useState('')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [perPage, setPerPage] = useState(15)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const forceFreshRef = useRef(false)

  const [users, setUsers] = useState<Array<ApiUser>>([])
  const [meta, setMeta] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ApiUser | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    usersApi
      .listPaginated({
        search: search || undefined,
        role: role || undefined,
        sort_by: sortBy || undefined,
        sort_dir: sortBy ? sortDir : undefined,
        per_page: perPage,
        page,
      })
      .then((result) => {
        if (cancelled) return
        setUsers(result.data)
        setMeta(result.meta)
      })
      .catch((err) => { if (!cancelled) setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar user.') })
      .finally(() => {
        forceFreshRef.current = false
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [search, role, sortBy, sortDir, perPage, page, reloadKey])

  function toggleSort(key: string) {
    if (sortBy === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else {
      setSortBy(key)
      setSortDir(key === 'created_at' || key === 'updated_at' ? 'desc' : 'asc')
    }
    setPage(1)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await usersApi.remove(deleteTarget.id)
      setDeleteTarget(null)
      if (users.length === 1 && page > 1) setPage(page - 1)
      else {
        forceFreshRef.current = true
        setReloadKey((key) => key + 1)
      }
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Gagal menghapus user.')
    } finally {
      setDeleting(false)
    }
  }

  const pageNumbers: Array<number> = []
  for (let number = 1; number <= meta.last_page; number += 1) {
    if (number === 1 || number === meta.last_page || Math.abs(number - meta.current_page) <= 1) {
      pageNumbers.push(number)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Users
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {meta.total} user terdaftar.
          </p>
        </div>
        <Link to="/admin/users/new" className={primaryButtonClass}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah User
        </Link>
      </div>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Cari nama, username, atau email…"
              className={`${inputClass} pl-10`}
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row lg:shrink-0">
            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value)
                setPage(1)
              }}
              className={inputClass}
            >
              <option value="">Semua role</option>
              <option value="staff">Staff</option>
              <option value="owner">Owner</option>
              {getStoredUser()?.role === 'super_admin' ? <option value="super_admin">Super Admin</option> : null}
            </select>
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-end gap-2">
        <label className="text-sm text-slate-500">Per halaman</label>
        <select
          value={perPage}
          onChange={(event) => {
            setPerPage(Number(event.target.value))
            setPage(1)
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        >
          <option value={15}>15</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </div>

      {error ? <Alert type="error" message={error} /> : null}

      <Card noPadding className="overflow-hidden">
        <div className="p-4 xl:hidden">
          {loading && users.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center">
              <p className="mt-3 text-sm font-medium text-slate-700">
                {search ? 'Tidak ada user yang cocok.' : 'Belum ada user.'}
              </p>
              {!search ? (
                <Link to="/admin/users/new" className={`${primaryButtonClass} mt-5`}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah User
                </Link>
              ) : null}
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {users.map((user) => (
                <article key={user.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{user.username || '—'} · {user.email || '—'}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {user.role} · {formatDateTime(user.created_at)}
                      </p>
                    </div>
                    <UserActionMenu
                      user={user}
                      onDelete={(target) => {
                        setDeleteError(null)
                        setDeleteTarget(target)
                      }}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="hidden overflow-x-auto xl:block">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-blue-100 bg-[#F4F8FF]">
                {TABLE_COLUMNS.map((column) => {
                  const isActive = column.sortKey === sortBy
                  return (
                    <th
                      key={column.label}
                      className="px-4 py-3.5 font-sans text-xs font-semibold tracking-normal text-slate-500 normal-case first:pl-5 last:pr-5"
                    >
                      {column.sortKey ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(column.sortKey ?? '')}
                          className={`inline-flex items-center gap-1.5 font-sans text-xs font-semibold normal-case transition hover:text-blue-700 ${
                            isActive ? 'text-blue-700' : 'text-slate-500'
                          }`}
                        >
                          {column.label}
                          {isActive ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-40" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody className={loading ? 'opacity-50' : ''}>
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center text-sm text-slate-500">
                    Memuat user…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <p className="mt-3 text-sm font-medium text-slate-700">
                      {search ? 'Tidak ada user yang cocok.' : 'Belum ada user.'}
                    </p>
                    {!search ? (
                      <Link to="/admin/users/new" className={`${primaryButtonClass} mt-5`}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tambah User
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-blue-50 last:border-b-0 hover:bg-blue-50/40"
                  >
                    <td className="px-4 py-4 first:pl-5">
                      <p className="font-medium text-slate-900">{user.name}</p>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">{user.username || '—'}</td>
                    <td className="px-4 py-4 text-sm text-slate-700">{user.email || '—'}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 font-sans text-xs font-semibold text-slate-700">
                        {user.role}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                      {formatDateTime(user.created_at)}
                    </td>
                    <td className="px-4 py-4 text-right last:pr-5">
                      <UserActionMenu
                        user={user}
                        onDelete={(target) => {
                          setDeleteError(null)
                          setDeleteTarget(target)
                        }}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {meta.total > 0 ? (
          <div className="flex flex-col gap-3 border-t border-blue-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Halaman {meta.current_page} dari {meta.last_page} · {meta.total} user
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={loading || meta.current_page <= 1}
                aria-label="Halaman sebelumnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-blue-200 text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              {pageNumbers.map((number, index) => {
                const previous = index > 0 ? pageNumbers[index - 1] : null
                const showEllipsis = previous !== null && number - previous > 1
                return (
                  <span key={number} className="flex items-center gap-1.5">
                    {showEllipsis ? (
                      <span className="px-1 text-xs text-slate-400">…</span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setPage(number)}
                      disabled={loading}
                      aria-current={number === meta.current_page ? 'page' : undefined}
                      className={`inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2 font-sans text-xs font-semibold transition ${
                        number === meta.current_page
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {number}
                    </button>
                  </span>
                )
              })}
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(meta.last_page, current + 1))}
                disabled={loading || meta.current_page >= meta.last_page}
                aria-label="Halaman berikutnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-blue-200 text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </Card>

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <button
            type="button"
            aria-label="Tutup dialog hapus"
            onClick={() => (deleting ? undefined : setDeleteTarget(null))}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            className="relative w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-600">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="delete-user-title"
                  className="font-sans text-xl leading-tight font-semibold tracking-normal text-slate-900"
                >
                  Hapus User?
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  User{' '}
                  <span className="font-medium text-slate-900">{deleteTarget.name}</span>{' '}
                  akan dihapus permanen.
                </p>
              </div>
            </div>
            {deleteError ? (
              <div className="mt-4">
                <Alert type="error" message={deleteError} />
              </div>
            ) : null}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className={secondaryButtonClass}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className={dangerButtonClass}
              >
                {deleting ? 'Menghapus…' : 'Hapus User'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}