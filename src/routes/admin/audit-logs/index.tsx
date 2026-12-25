import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from 'lucide-react'
import { ApiError, auditLogsApi } from '../../../lib/api'
import type { ApiAuditLog, PaginationMeta } from '../../../lib/types'
import { formatDateTime } from '../../../lib/format'
import {
  Alert, Card, inputClass,
} from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/audit-logs/')({
  component: AdminAuditLogsPage,
})

function AdminAuditLogsPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [eventFilter, setEventFilter] = useState('')
  const [modelType, setModelType] = useState('')
  const [perPage, setPerPage] = useState(15)
  const [page, setPage] = useState(1)
  const forceFreshRef = useRef(false)

  const [logs, setLogs] = useState<Array<ApiAuditLog>>([])
  const [detailTarget, setDetailTarget] = useState<ApiAuditLog | null>(null)
  const [meta, setMeta] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
    auditLogsApi
      .listPaginated({
        search: search || undefined,
        event: eventFilter || undefined,
        model_type: modelType || undefined,
        per_page: perPage,
        page,
        sort_by: 'created_at',
        sort_dir: 'desc',
      })
      .then((result) => {
        if (cancelled) return
        setLogs(result.data)
        setMeta(result.meta)
      })
      .catch((err) => { if (!cancelled) setError(err instanceof ApiError ? err.message : 'Gagal memuat audit log.') })
      .finally(() => {
        forceFreshRef.current = false
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [search, eventFilter, modelType, perPage, page])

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
            Audit Logs
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {meta.total} aktivitas tercatat.
          </p>
        </div>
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
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari aktivitas…"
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
              value={eventFilter}
              onChange={(e) => {
                setEventFilter(e.target.value)
                setPage(1)
              }}
              className={inputClass}
            >
              <option value="">Semua event</option>
              <option value="created">Created</option>
              <option value="updated">Updated</option>
              <option value="deleted">Deleted</option>
            </select>
            <input
              type="text"
              value={modelType}
              onChange={(e) => {
                setModelType(e.target.value)
                setPage(1)
              }}
              placeholder="Model type"
              className={inputClass}
            />
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-end gap-2">
        <label className="text-sm text-slate-500">Per halaman</label>
        <select
          value={perPage}
          onChange={(e) => {
            setPerPage(Number(e.target.value))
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
          {loading && logs.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Tidak ada audit log.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {logs.map((log) => (
                <article
                  key={log.id}
                  onClick={() => setDetailTarget(log)}
                  className="cursor-pointer py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 font-sans text-xs font-semibold text-slate-700">
                          {log.event}
                        </span>
                        <span className="text-xs text-slate-500">{log.model_type}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-800">
                        {(log.actor as { name?: string } | null)?.name ?? log.user_id ?? '—'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTime(log.created_at)}
                      </p>
                    </div>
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
                <th className="px-4 py-3.5 font-sans text-xs font-semibold text-slate-500 first:pl-5">Event</th>
                <th className="px-4 py-3.5 font-sans text-xs font-semibold text-slate-500">Model</th>
                <th className="px-4 py-3.5 font-sans text-xs font-semibold text-slate-500">User</th>
                <th className="px-4 py-3.5 font-sans text-xs font-semibold text-slate-500">IP</th>
                <th className="px-4 py-3.5 font-sans text-xs font-semibold text-slate-500">Waktu</th>
              </tr>
            </thead>
            <tbody className={loading ? 'opacity-50' : ''}>
              {loading && logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center text-sm text-slate-500">
                    Memuat audit log…
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center text-sm text-slate-500">
                    Tidak ada audit log.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setDetailTarget(log)}
                    className="cursor-pointer border-b border-blue-50 last:border-b-0 hover:bg-blue-50/40"
                  >
                    <td className="px-4 py-4 first:pl-5">
                      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 font-sans text-xs font-semibold text-slate-700">
                        {log.event}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">
                      {log.model_type}
                      {log.model_id ? <span className="ml-1 text-xs text-slate-400">#{log.model_id.slice(0, 8)}</span> : null}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">
                      {(log.actor as { name?: string } | null)?.name ?? (log.user_id ? log.user_id.slice(0, 8) : '—')}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">{log.ip_address || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                      {formatDateTime(log.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {meta.total > 0 ? (
        <div className="flex flex-col gap-3 border-t border-blue-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Halaman {meta.current_page} dari {meta.last_page} · {meta.total} log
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

      {detailTarget ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:px-4">
          <button
            type="button"
            aria-label="Tutup detail audit log"
            onClick={() => setDetailTarget(null)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative max-h-[88vh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-2xl sm:rounded-lg sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-sans text-lg font-semibold text-slate-900">
                  Detail Audit Log
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {detailTarget.event} · {detailTarget.model_type}
                  {detailTarget.model_id ? ` · #${detailTarget.model_id}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                aria-label="Tutup detail"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">User</dt>
                <dd className="text-right text-slate-900">
                  {(detailTarget.actor as { name?: string; role?: string } | null)?.name ??
                    detailTarget.user_id ??
                    '—'}
                  {(detailTarget.actor as { role?: string } | null)?.role
                    ? ` (${(detailTarget.actor as { role?: string }).role})`
                    : ''}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">IP</dt>
                <dd className="text-right text-slate-900">
                  {detailTarget.ip_address ?? '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Waktu</dt>
                <dd className="text-right text-slate-900">
                  {formatDateTime(detailTarget.created_at)}
                </dd>
              </div>
            </dl>

            {detailTarget.metadata && typeof detailTarget.metadata === 'object' && Object.keys(detailTarget.metadata).length > 0 ? (
              <div className="mt-5">
                <h3 className="mb-2 text-sm font-semibold text-slate-900">
                  Perubahan Data
                </h3>
                <div className="space-y-2">
                  {Object.entries(detailTarget.metadata as Record<string, unknown>).map(
                    ([key, value]) => {
                      const v = value as { from?: unknown; to?: unknown } | null
                      return (
                        <div
                          key={key}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                        >
                          <p className="mb-1 font-semibold text-slate-700">{key}</p>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <p className="text-slate-400">Dari</p>
                              <p className="break-words text-slate-800">
                                {v && (v.from === null || v.from === undefined)
                                  ? '—'
                                  : typeof (v && v.from) === 'object'
                                    ? JSON.stringify(v && v.from)
                                    : String(v && v.from)}
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-400">Ke</p>
                              <p className="break-words text-slate-800">
                                {v && (v.to === null || v.to === undefined)
                                  ? '—'
                                  : typeof (v && v.to) === 'object'
                                    ? JSON.stringify(v && v.to)
                                    : String(v && v.to)}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    },
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}