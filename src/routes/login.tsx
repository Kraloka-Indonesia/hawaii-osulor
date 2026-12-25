import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Eye, EyeOff, Lock, LogIn, User } from 'lucide-react'
import { ApiError, authApi, isAuthenticated } from '../lib/api'
import {
  Alert,
  Field,
  inputClass,
  primaryButtonClass,
} from '../components/admin/ui'

export const Route = createFileRoute('/login')({
  component: Login,
})

function Login() {
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isAuthenticated()) {
      navigate({ to: '/admin', replace: true })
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
      await authApi.login(identifier.trim(), password)
      navigate({ to: '/admin', replace: true })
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
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img
          src="/hero/slide-1.jpg"
          alt="Koleksi Hawaii Osulor"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/40 to-blue-950/20" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <img
            src="/logo.webp"
            alt="Hawaii Osulor"
            className="h-20 w-auto object-contain"
          />
          <div>
            <p className="max-w-md font-elegant text-5xl leading-[1.05] font-medium tracking-[0.01em] text-white italic">
              Simple fashion, lasting impressions.
            </p>
            <p className="mt-5 max-w-sm font-serif text-lg leading-7 text-blue-100 italic">
              Ruang tenang untuk mengelola koleksi, kategori, dan galeri Hawaii
              Osulor.
            </p>
          </div>
        </div>
      </div>

      <div className="flex min-h-screen items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="mt-4 font-elegant text-5xl leading-none font-semibold tracking-[0.02em] text-slate-900 uppercase sm:text-6xl">
            Login
          </h1>
          <p className="mt-4 font-serif text-lg leading-7 text-slate-600 italic">
            Selamat datang, silahkan masuk dengan username dan password.
          </p>

          <form onSubmit={handleSubmit} className="mt-9">
            {error ? (
              <div className="mb-5">
                <Alert type="error" message={error} />
              </div>
            ) : null}

            <div className="space-y-5">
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
                      showPassword
                        ? 'Sembunyikan password'
                        : 'Tampilkan password'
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
              className={`${primaryButtonClass} mt-8 w-full py-3.5`}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Memproses…' : 'Masuk'}
            </button>

            <p className="mt-8 text-sm font-normal text-slate-500 normal-case">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-blue-700 normal-case hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Kembali Beranda
              </Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  )
}
