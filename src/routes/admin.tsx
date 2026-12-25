import { useEffect, useState } from 'react'
import {
  Link,
  Outlet,
  createFileRoute,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router'
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Images,
  Package,
  Ruler,
  Tags,
  ClipboardList,
  User,
  Users,
  X
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  SESSION_EXPIRED_EVENT,
  authApi,
  clearSession,
  getStoredUser,
  getToken,
  isAuthenticated,
} from '../lib/api'
import type { AuthUser } from '../lib/types'
import { primaryButtonClass } from '../components/admin/ui'

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ name: 'robots', content: 'noindex, nofollow' }, { title: 'Admin Panel | Hawaii Osulor' }] }),
  component: AdminLayout,
})

const NAV_ITEMS: Array<{
  label: string
  to: string
  icon: LucideIcon
  exact?: boolean
}> = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Produk', to: '/admin/products', icon: Package },
  { label: 'Units', to: '/admin/units', icon: Ruler },
  { label: 'Kategori', to: '/admin/categories', icon: Tags },
  { label: 'Galeri', to: '/admin/galleries', icon: Images },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: ClipboardList },
]

function roleLabel(role?: string | null) {
  if (role === 'super_admin') return 'Super Admin'
  if (role === 'owner') return 'Owner'
  if (role === 'staff') return 'Staff'
  return role ? role.replace(/_/g, ' ') : 'Admin'
}

function getInitials(name?: string | null) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'A'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function pageTitle(pathname: string) {
  if (pathname === '/admin/products/new') return 'Tambah Produk'
  if (pathname.startsWith('/admin/products/detail')) return 'Detail Produk'
  if (
    pathname.startsWith('/admin/products/') &&
    pathname !== '/admin/products/'
  ) {
    return 'Edit Produk'
  }
  if (pathname.startsWith('/admin/products')) return 'Katalog Produk'
  if (pathname === '/admin/units/new') return 'Tambah Unit'
  if (pathname.startsWith('/admin/units/') && pathname !== '/admin/units/') {
    return 'Edit Unit'
  }
  if (pathname.startsWith('/admin/units')) return 'Units'
  if (pathname === '/admin/categories/new') return 'Tambah Kategori'
  if (pathname.startsWith('/admin/categories/')) return 'Edit Kategori'
  if (pathname.startsWith('/admin/categories')) return 'Kategori'
  if (pathname === '/admin/galleries/new') return 'Tambah Galeri'
  if (pathname.startsWith('/admin/galleries/')) return 'Edit Galeri'
  if (pathname.startsWith('/admin/galleries')) return 'Galeri'
  if (pathname === '/admin/users/new') return 'Tambah User'
  if (pathname.startsWith('/admin/users/')) return 'Edit User'
  if (pathname.startsWith('/admin/users')) return 'Users'
  if (pathname.startsWith('/admin/audit-logs')) return 'Audit Logs'
  return 'Dashboard'
}

function AdminLayout() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const navigate = useNavigate()
  const isLoginPage = pathname === '/admin/login' || pathname === '/admin/login/'

  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const isForbiddenRoute = Boolean(user && (((pathname === '/admin' || pathname === '/admin/') && user.role !== 'owner') || (user.role === 'staff' && (pathname.startsWith('/admin/users') || pathname.startsWith('/admin/audit-logs')))))

  useEffect(() => {
    setMounted(true)
    setUser(getStoredUser())
  }, [])

  useEffect(() => {
    if (!mounted) return
    if (!isLoginPage && !isAuthenticated()) {
      navigate({ to: '/admin/login', replace: true })
      return
    }
    if (isLoginPage && isAuthenticated()) { navigate({ to: getStoredUser()?.role === 'owner' ? '/admin' : '/admin/products', replace: true }); return }
    if (!isLoginPage && isAuthenticated() && isForbiddenRoute) { navigate({ to: '/admin/products', replace: true }); return }
    if (!isLoginPage && isAuthenticated() && !getStoredUser()) {
      authApi
        .me()
        .then((me) => {
          if (me) setUser(me)
          else { clearSession(false); navigate({ to: '/admin/login', replace: true }) }
        })
        .catch(() => { clearSession(false); setUser(null); navigate({ to: '/admin/login', replace: true }) })
    }
  }, [mounted, isLoginPage, isForbiddenRoute, navigate])

  useEffect(() => {
    function handleSessionExpired() {
      setUser(null)
      navigate({ to: '/admin/login', replace: true })
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
    }
  }, [navigate])

  useEffect(() => {
    setSidebarOpen(false)
    setUserMenuOpen(false)
    if (!isLoginPage) {
      setUser(getStoredUser())
    }
  }, [pathname, isLoginPage])

  useEffect(() => {
    if (!userMenuOpen) return

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Element | null
      if (target?.closest('[data-user-menu-root]')) return
      setUserMenuOpen(false)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setUserMenuOpen(false)
    }

    window.addEventListener('pointerdown', handlePointerDown, true)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [userMenuOpen])

  if (isLoginPage) {
    return <Outlet />
  }

  if (!mounted || !getToken()) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F4F8FF]">
        <span
          className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-700"
          aria-hidden="true"
        />
        <p className="font-sans text-sm font-medium tracking-normal text-blue-700 normal-case">
          Memuat panel admin…
        </p>
      </div>
    )
  }

  async function handleLogout() {
    setLoggingOut(true)
    setUserMenuOpen(false)
    setProfileOpen(false)
    try { await authApi.logout() } finally { setUser(null); setLoggingOut(false); navigate({ to: '/admin/login', replace: true }) }
  }

  function isActive(to: string, exact?: boolean) {
    if (exact) return pathname === to || pathname === `${to}/`
    return pathname === to || pathname.startsWith(`${to}/`)
  }

  const userMenuItems = (
    <>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setUserMenuOpen(false)
          setProfileOpen(true)
        }}
        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left font-sans text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        <User className="h-4 w-4 text-slate-500" aria-hidden="true" />
        Profil
      </button>
      <div className="my-1 border-t border-slate-100" />
      <button
        type="button"
        role="menuitem"
        onClick={handleLogout}
        disabled={loggingOut}
        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left font-sans text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        {loggingOut ? 'Keluar…' : 'Keluar'}
      </button>
    </>
  )

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
          <img
            src="/logo.webp"
            alt="Hawaii Osulor"
            className="h-full w-full scale-110 object-contain"
          />
        </span>
        <div className="min-w-0">
          <p className="font-sans text-lg leading-tight font-bold tracking-normal text-white normal-case">
            Hawaii Osulor
          </p>
          <p className="mt-1 font-sans text-xs font-medium tracking-normal text-sky-300 normal-case">
            Kelola Katalog
          </p>
        </div>
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3" aria-label="Navigasi admin">
        {NAV_ITEMS.filter((item) => {
          if (item.to === '/admin') return user?.role === 'owner'
          if (item.to === '/admin/users' || item.to === '/admin/audit-logs') return user?.role === 'owner' || user?.role === 'super_admin'
          return true
        }).map((item) => {
          const Icon = item.icon
          const active = isActive(item.to, item.exact)
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 rounded-lg px-3.5 py-3 font-sans text-sm font-medium tracking-normal normal-case transition ${
                active
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-blue-200 hover:bg-blue-900/70 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mt-4 flex items-center gap-3 rounded-lg px-3.5 py-3 font-sans text-sm font-medium tracking-normal text-blue-200 normal-case transition hover:bg-blue-900/70 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          Lihat Website
        </a>
      </nav>

      <div className="border-t border-blue-900 p-4">
        <div
          className="relative flex items-center justify-between gap-2"
          data-user-menu-root
        >
          <div className="min-w-0">
            <p className="truncate font-sans text-sm font-semibold text-white">
              {user?.name ?? 'Admin'}
            </p>
            <p className="mt-0.5 truncate font-sans text-xs font-medium text-sky-300">
              {roleLabel(user?.role)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUserMenuOpen((open) => !open)}
            aria-label="Menu akun"
            aria-haspopup="menu"
            aria-expanded={userMenuOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 font-sans text-xs font-bold tracking-wide text-white shadow-sm ring-2 ring-blue-900 transition hover:bg-blue-800"
            title={user?.name ?? 'Admin'}
          >
            {getInitials(user?.name)}
          </button>

          {userMenuOpen ? (
            <div
              role="menu"
              className="absolute right-0 bottom-full z-[60] mb-2 w-48 rounded-lg border border-slate-200 bg-white p-1 shadow-xl shadow-blue-950/20"
            >
              {userMenuItems}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F4F8FF]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-blue-950 lg:block">
        {nav}
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-blue-950/60 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-blue-950 shadow-2xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup menu"
              className="absolute top-5 right-4 inline-flex h-9 w-9 items-center justify-center rounded-md text-blue-200 hover:bg-blue-900 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            {nav}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link to={user?.role === 'owner' ? '/admin' : '/admin/products'} className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                <img
                  src="/logo.webp"
                  alt="Hawaii Osulor"
                  className="h-full w-full scale-110 object-contain"
                />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-sans text-sm leading-tight font-semibold text-slate-900">
                  Hawaii Osulor
                </span>
                <span className="block truncate font-sans text-xs text-slate-500">
                  {pageTitle(pathname)}
                </span>
              </span>
            </Link>
          </div>
          <div className="relative shrink-0" data-user-menu-root>
            <button
              type="button"
              onClick={() => setUserMenuOpen((open) => !open)}
              aria-label="Menu akun"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-700 font-sans text-xs font-bold tracking-wide text-white shadow-sm ring-2 ring-white transition hover:bg-blue-800"
              title={user?.name ?? 'Admin'}
            >
              {getInitials(user?.name)}
            </button>
            {userMenuOpen ? (
              <div
                role="menu"
                className="absolute top-full right-0 z-50 mt-2 w-48 rounded-lg border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10"
              >
                {userMenuItems}
              </div>
            ) : null}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1800px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {user && !isForbiddenRoute ? <Outlet /> : <div className="flex min-h-[40vh] items-center justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-700" aria-hidden="true" /></div>}
        </main>
      </div>

      {profileOpen ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:px-4">
          <button
            type="button"
            aria-label="Tutup profil"
            onClick={() => setProfileOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-title"
            className="relative max-h-[88vh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-lg sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="profile-title"
                  className="truncate font-sans text-lg font-semibold tracking-normal text-slate-900"
                >
                  {user?.name ?? 'Admin'}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {roleLabel(user?.role)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                aria-label="Tutup profil"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-6 space-y-4 border-t border-slate-200 pt-5">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-sm text-slate-500">Nama</dt>
                <dd className="min-w-0 text-right text-sm font-medium break-words text-slate-900">
                  {user?.name ?? '—'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-sm text-slate-500">Username</dt>
                <dd className="min-w-0 text-right text-sm font-medium break-words text-slate-900">
                  {user?.username ?? '—'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-sm text-slate-500">Email</dt>
                <dd className="min-w-0 text-right text-sm font-medium break-words text-slate-900">
                  {user?.email ?? '—'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-sm text-slate-500">No. HP</dt>
                <dd className="min-w-0 text-right text-sm font-medium break-words text-slate-900">
                  {user?.no_hp ?? '—'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-sm text-slate-500">Role</dt>
                <dd className="min-w-0 text-right text-sm font-medium break-words text-slate-900">
                  {roleLabel(user?.role)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setProfileOpen(false)}
              className={`${primaryButtonClass} mt-6 w-full`}
            >
              Tutup
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
