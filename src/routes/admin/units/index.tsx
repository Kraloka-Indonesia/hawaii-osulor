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
  RefreshCw,
  Ruler,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { ApiError, unitsApi } from '../../../lib/api'
import type { ApiUnit, PaginationMeta } from '../../../lib/types'
import { formatDate } from '../../../lib/format'
import {
  Alert,
  Card,
  dangerButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../../../components/admin/ui'

export const Route = createFileRoute('/admin/units/')({
  component: AdminUnitsPage,
})

const TABLE_COLUMNS: Array<{ label: string; sortKey?: string }> = [
  { label: 'Nama Unit', sortKey: 'name' },
  { label: 'Acronym', sortKey: 'acronym' },
  { label: 'Dibuat', sortKey: 'created_at' },
  { label: 'Diperbarui', sortKey: 'updated_at' },
  { label: 'Aksi' },
]

const MENU_WIDTH = 176
const MENU_HEIGHT = 100

function UnitActionMenu({
  unit,
  onDelete,
}: {
  unit: ApiUnit
  onDelete: (unit: ApiUnit) => void
}) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{
    top: number
    left: number
  } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (
        menuRef.current?.contains(target) ||
        buttonRef.current?.contains(target)
      )
        return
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

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-label={`Aksi unit ${unit.name}`}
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
              style={{
                top: position.top,
                left: position.left,
                width: MENU_WIDTH,
              }}
              className="fixed z-[80] rounded-lg border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10"
            >
              <Link
                role="menuitem"
                to="/admin/units/$unitId"
                params={{ unitId: unit.id }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md px-3 py-2 font-sans text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Pencil className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Edit Unit
              </Link>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  onDelete(unit)
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left font-sans text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Hapus Unit
              </button>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

function AdminUnitsPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [perPage, setPerPage] = useState(15)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const forceFreshRef = useRef(false)

  const [units, setUnits] = useState<Array<ApiUnit>>([])
  const [meta, setMeta] = useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ApiUnit | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)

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
    unitsApi
      .listPaginated({
        search: search || undefined,
        sort_by: sortBy || undefined,
        sort_dir: sortBy ? sortDir : undefined,
        per_page: perPage,
        page,
      })
      .then((result) => {
        if (cancelled) return
        setUnits(result.data)
        setMeta(result.meta)
      })
      .catch((err) => {
        if (cancelled) return
        setError(
          err instanceof ApiError ? err.message : 'Gagal memuat daftar unit.',
        )
      })
      .finally(() => {
        forceFreshRef.current = false
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [search, sortBy, sortDir, perPage, page, reloadKey])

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
      await unitsApi.remove(deleteTarget.id)
      setDeleteTarget(null)
      if (units.length === 1 && page > 1) setPage(page - 1)
      else {
        forceFreshRef.current = true
        setReloadKey((key) => key + 1)
      }
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : 'Gagal menghapus unit.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const activeFilterCount = (perPage !== 15 ? 1 : 0) + (sortBy ? 1 : 0)
  const pageNumbers: Array<number> = []
  for (let number = 1; number <= meta.last_page; number += 1) {
    if (
      number === 1 ||
      number === meta.last_page ||
      Math.abs(number - meta.current_page) <= 1
    ) {
      pageNumbers.push(number)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Units
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {meta.total} unit terdaftar. Satuan dipakai saat menentukan produk.
          </p>
        </div>
        <Link to="/admin/units/new" className={primaryButtonClass}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Unit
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
              placeholder="Cari nama atau acronym�"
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

          <div className="grid grid-cols-2 gap-2 lg:flex lg:shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className={`${secondaryButtonClass} w-full lg:hidden`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filter
              {activeFilterCount > 0 ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-blue-700 px-1.5 font-sans text-xs font-semibold text-white">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => {
                forceFreshRef.current = true
                setReloadKey((key) => key + 1)
              }}
              disabled={loading}
              aria-label="Muat ulang unit"
              className={`${secondaryButtonClass} w-full lg:w-auto`}
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>
          </div>
        </div>

        <div className="mt-4 hidden border-t border-slate-200 pt-4 lg:block">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className={labelClass}>Urutkan</label>
              <select
                value={sortBy ? `${sortBy}:${sortDir}` : ''}
                onChange={(event) => {
                  const [key, dir] = event.target.value.split(':')
                  setSortBy(key || '')
                  setSortDir(dir === 'desc' ? 'desc' : 'asc')
                  setPage(1)
                }}
                className={inputClass}
              >
                <option value="">Default</option>
                <option value="name:asc">Nama A�Z</option>
                <option value="name:desc">Nama Z�A</option>
                <option value="acronym:asc">Acronym A�Z</option>
                <option value="acronym:desc">Acronym Z�A</option>
                <option value="created_at:desc">Terbaru dibuat</option>
                <option value="updated_at:desc">Terbaru diubah</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Per Halaman</label>
              <select
                value={perPage}
                onChange={(event) => {
                  setPerPage(Number(event.target.value))
                  setPage(1)
                }}
                className={inputClass}
              >
                <option value={15}>15</option>
                <option value={30}>30</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
          {activeFilterCount > 0 ? (
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                {activeFilterCount} filter aktif
              </p>
              <button
                type="button"
                onClick={() => {
                  setSortBy('')
                  setSortDir('asc')
                  setPerPage(15)
                  setPage(1)
                }}
                className="font-sans text-xs font-semibold text-blue-700 hover:underline"
              >
                Reset filter
              </button>
            </div>
          ) : null}
        </div>

        {activeFilterCount > 0 ? (
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200 pt-3 lg:hidden">
            <p className="text-xs text-slate-500">
              {activeFilterCount} filter aktif
            </p>
            <button
              type="button"
              onClick={() => {
                setSortBy('')
                setSortDir('asc')
                setPerPage(15)
                setPage(1)
              }}
              className="font-sans text-xs font-semibold text-blue-700 hover:underline"
            >
              Reset filter
            </button>
          </div>
        ) : null}
      </Card>

      {error ? <Alert type="error" message={error} /> : null}

      <Card noPadding className="overflow-hidden">
        <div className="p-4 xl:hidden">
          {loading && units.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : units.length === 0 ? (
            <div className="py-12 text-center">
              <Ruler
                className="mx-auto h-10 w-10 text-slate-300"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-medium text-slate-700">
                {search ? 'Tidak ada unit yang cocok.' : 'Belum ada unit.'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {search
                  ? 'Coba kata kunci lain.'
                  : 'Tambahkan unit pertama seperti pcs, lusin, atau pack.'}
              </p>
              {!search ? (
                <Link
                  to="/admin/units/new"
                  className={`${primaryButtonClass} mt-5`}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah Unit
                </Link>
              ) : null}
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {units.map((unit) => (
                <article key={unit.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {unit.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Acronym: {unit.acronym || '�'}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        Diperbarui {formatDate(unit.updated_at)}
                      </p>
                    </div>
                    <UnitActionMenu
                      unit={unit}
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
                          className={`inline-flex items-center gap-1.5 font-sans text-xs font-semibold normal-case transition hover:text-blue-700 ${isActive ? 'text-blue-700' : 'text-slate-500'}`}
                        >
                          {column.label}
                          {isActive ? (
                            sortDir === 'asc' ? (
                              <ArrowUp
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowDown
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )
                          ) : (
                            <ArrowUpDown
                              className="h-3.5 w-3.5 opacity-40"
                              aria-hidden="true"
                            />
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
              {loading && units.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-16 text-center text-sm text-slate-500"
                  >
                    Memuat unit�
                  </td>
                </tr>
              ) : units.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <Ruler
                      className="mx-auto h-10 w-10 text-slate-300"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium text-slate-700">
                      {search
                        ? 'Tidak ada unit yang cocok.'
                        : 'Belum ada unit.'}
                    </p>
                    {!search ? (
                      <Link
                        to="/admin/units/new"
                        className={`${primaryButtonClass} mt-5`}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tambah Unit
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ) : (
                units.map((unit) => (
                  <tr
                    key={unit.id}
                    className="border-b border-blue-50 last:border-b-0 hover:bg-blue-50/40"
                  >
                    <td className="px-4 py-4 first:pl-5">
                      <p className="font-medium text-slate-900">{unit.name}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 font-sans text-xs font-semibold text-slate-700">
                        {unit.acronym || '�'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                      {formatDate(unit.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                      {formatDate(unit.updated_at)}
                    </td>
                    <td className="px-4 py-4 text-right last:pr-5">
                      <UnitActionMenu
                        unit={unit}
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
              Halaman {meta.current_page} dari {meta.last_page} � {meta.total}{' '}
              unit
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
                      <span className="px-1 text-xs text-slate-400">�</span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setPage(number)}
                      disabled={loading}
                      aria-current={
                        number === meta.current_page ? 'page' : undefined
                      }
                      className={`inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2 font-sans text-xs font-semibold transition ${number === meta.current_page ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'}`}
                    >
                      {number}
                    </button>
                  </span>
                )
              })}
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(meta.last_page, current + 1))
                }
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

      {filterOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:px-4">
          <button
            type="button"
            aria-label="Tutup filter"
            onClick={() => setFilterOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unit-filter-title"
            className="relative max-h-[88vh] w-full overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-lg sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="unit-filter-title"
                  className="font-sans text-lg font-semibold tracking-normal text-slate-900"
                >
                  Filter Units
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Atur urutan dan jumlah baris daftar unit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Tutup filter"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Urutkan</label>
                <select
                  value={sortBy ? `${sortBy}:${sortDir}` : ''}
                  onChange={(event) => {
                    const [key, dir] = event.target.value.split(':')
                    setSortBy(key || '')
                    setSortDir(dir === 'desc' ? 'desc' : 'asc')
                    setPage(1)
                  }}
                  className={inputClass}
                >
                  <option value="">Default</option>
                  <option value="name:asc">Nama A�Z</option>
                  <option value="name:desc">Nama Z�A</option>
                  <option value="acronym:asc">Acronym A�Z</option>
                  <option value="acronym:desc">Acronym Z�A</option>
                  <option value="created_at:desc">Terbaru dibuat</option>
                  <option value="updated_at:desc">Terbaru diubah</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Per Halaman</label>
                <select
                  value={perPage}
                  onChange={(event) => {
                    setPerPage(Number(event.target.value))
                    setPage(1)
                  }}
                  className={inputClass}
                >
                  <option value={15}>15</option>
                  <option value={30}>30</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  setSortBy('')
                  setSortDir('asc')
                  setPerPage(15)
                  setPage(1)
                }}
                disabled={activeFilterCount === 0}
                className={secondaryButtonClass}
              >
                Reset Filter
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className={primaryButtonClass}
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      ) : null}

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
            aria-labelledby="delete-unit-title"
            className="relative w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-600">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="delete-unit-title"
                  className="font-sans text-xl leading-tight font-semibold tracking-normal text-slate-900"
                >
                  Hapus Unit?
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Unit{' '}
                  <span className="font-medium text-slate-900">
                    {deleteTarget.name}
                  </span>{' '}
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
                {deleting ? 'Menghapus�' : 'Hapus Unit'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
