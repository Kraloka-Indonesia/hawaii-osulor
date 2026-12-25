import type { ReactNode } from 'react'

export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400'

export const labelClass =
  'mb-1.5 block font-sans text-sm font-medium tracking-normal text-slate-700 normal-case'

export const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 font-sans text-sm font-semibold tracking-normal text-white normal-case transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60'

export const secondaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-sans text-sm font-semibold tracking-normal text-slate-700 normal-case transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-60'

export const dangerButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 font-sans text-sm font-semibold tracking-normal text-white normal-case transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60'

export function Field({
  label,
  hint,
  error,
  children,
  className = '',
}: {
  label: string
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label className={labelClass}>{label}</label>
      {children}
      {hint ? (
        <p className="mt-1.5 text-xs leading-5 text-slate-500">{hint}</p>
      ) : null}
      {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : null}
    </div>
  )
}

export function Card({
  title,
  description,
  children,
  className = '',
  noPadding = false,
}: {
  title?: string
  description?: string
  children: ReactNode
  className?: string
  noPadding?: boolean
}) {
  return (
    <section
      className={`rounded-lg border border-slate-200 bg-white ${noPadding ? '' : 'p-5 sm:p-6'} ${className}`}
    >
      {title ? (
        <div className="mb-5">
          <h2 className="font-sans text-base font-semibold tracking-normal text-slate-900 normal-case sm:text-lg">
            {title}
          </h2>
          {description ? (
            <p className="mt-1.5 text-sm leading-6 text-slate-500">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

export function SectionHeader({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <div className="mb-5">
      <h2 className="font-sans text-base font-semibold tracking-normal text-slate-900 normal-case">
        {title}
      </h2>
      {description ? (
        <p className="mt-1.5 text-sm leading-6 text-slate-500">{description}</p>
      ) : null}
    </div>
  )
}

export function Alert({
  type,
  message,
}: {
  type: 'error' | 'success' | 'info'
  message: string
}) {
  const styles = {
    error: 'border-red-200 bg-red-50 text-red-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    info: 'border-blue-200 bg-blue-50 text-blue-700',
  }[type]

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border px-4 py-3 text-sm leading-6 ${styles}`}
    >
      {message}
    </div>
  )
}
