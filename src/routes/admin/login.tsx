import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Eye, EyeOff, Lock, LogIn, User } from 'lucide-react'
import { ApiError, authApi, getStoredUser, isAuthenticated } from '../../lib/api'
import {
  Alert,
  Field,
  inputClass,
  primaryButtonClass,
} from '../../components/admin/ui'

export const Route = createFileRoute('/admin/login')({
  head: () => ({ meta: [{ name: 'robots', content: 'noindex, nofollow' }, { title: 'Masuk Admin | Hawaii Osulor' }] }),
  component: AdminLogin,
})

function AdminLogin() {
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isAuthenticated()) {
      navigate({ to: getStoredUser()?.role === 'owner' ? '/admin' : '/admin/products', replace: true })
    }
  }, [navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!identifier.trim() || !password) {
      setError('Username dan password wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      const { user } = await authApi.login(identifier.trim(), password)
      navigate({ to: user?.role === 'owner' ? '/admin' : '/admin/products', replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Terjadi kesalahan saat login. Coba lagi.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-blue-950 px-4 py-12">
      <img
        src="/hero/slide-1.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-950/85 to-blue-900/70" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="inline-flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg bg-white shadow-lg">
            <img
              src="/logo.webp"
              alt="Hawaii Osulor"
              className="h-full w-full scale-110 object-contain"
            />
          </span>
          <p className="mt-5 font-sans text-sm font-medium tracking-normal text-sky-300 normal-case">
            Admin Panel
          </p>
          <h1 className="mt-2 font-sans text-3xl leading-tight font-bold tracking-normal text-white normal-case">
            Hawaii Osulor
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-white/10 bg-white p-6 shadow-2xl shadow-blue-950/40 sm:p-8"
        >
          <h2 className="font-sans text-2xl leading-tight font-bold tracking-normal text-slate-900 normal-case">
            Masuk Pengelola
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Gunakan akun admin toko Anda. Akun hanya dapat masuk ke website
            tenant yang sesuai.
          </p>

          {error ? (
            <div className="mt-5">
              <Alert type="error" message={error} />
            </div>
          ) : null}

          <div className="mt-6 space-y-4">
            <Field label="Username">
              <div className="relative">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="owner"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </Field>

            <Field label="Password">
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className={`${inputClass} pr-11 pl-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={
                    showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 transition hover:text-blue-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`${primaryButtonClass} mt-7 w-full py-3`}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Memproses…' : 'Masuk'}
          </button>

          <p className="mt-6 text-center text-sm font-normal text-slate-500 normal-case">
            Kembali ke{' '}
            <a href="/" className="text-blue-700 normal-case hover:underline">
              website utama
            </a>
          </p>
        </form>
      </div>
    </main>
  )
}
