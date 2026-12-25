import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ImagePlus, Plus, Save, Trash2, Upload } from 'lucide-react'
import {
  ApiError,
  categoriesApi,
  getStoredUser,
  unitsApi,
  uploadsApi,
} from '../../lib/api'
import type {
  ApiCategory,
  ApiUnit,
  Product,
  ProductPayload,
} from '../../lib/types'
import { numberOrNull, slugify, textOrNull } from '../../lib/format'
import { useDraftUploads, validateImageFile } from '../../lib/uploads'
import {
  Alert,
  Card,
  Field,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './ui'

const PRICE_NOTE_ATTR = 'price_note'

type PriceMode = 'single' | 'range' | 'call'
type DiscountType = 'none' | 'percent' | 'nominal'
type AttributeRow = {
  id: string
  key: string
  value: string
  isList: boolean
}

type ProductFormProps = {
  initial?: Product
  mode: 'create' | 'edit'
  submitLabel: string
  onSubmit: (payload: ProductPayload) => Promise<void>
}

function newRowId() {
  return Math.random().toString(36).slice(2, 10)
}

function attributesToRows(
  attributes: Record<string, unknown> | null | undefined,
): Array<AttributeRow> {
  if (!attributes || typeof attributes !== 'object') return []
  return Object.entries(attributes)
    .filter(([key]) => key !== PRICE_NOTE_ATTR)
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        return {
          id: newRowId(),
          key,
          value: value.map((item) => String(item)).join(', '),
          isList: true,
        }
      }
      if (value !== null && typeof value === 'object') {
        return {
          id: newRowId(),
          key,
          value: JSON.stringify(value),
          isList: false,
        }
      }
      return {
        id: newRowId(),
        key,
        value: value === null || value === undefined ? '' : String(value),
        isList: false,
      }
    })
}

function getInitialPriceMode(product?: Product): PriceMode {
  if (!product) return 'single'
  if (product.min_price === null && product.max_price === null) return 'call'
  if (
    product.min_price !== null &&
    product.max_price !== null &&
    Number(product.min_price) !== Number(product.max_price)
  ) {
    return 'range'
  }
  return 'single'
}

export default function ProductForm({
  initial,
  mode,
  submitLabel,
  onSubmit,
}: ProductFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug))
  const [description, setDescription] = useState(initial?.description ?? '')
  const [code, setCode] = useState(initial?.code ?? '')
  const [stock, setStock] = useState(
    initial?.stock === null || initial?.stock === undefined
      ? ''
      : String(initial.stock),
  )
  const [priceMode, setPriceMode] = useState<PriceMode>(
    getInitialPriceMode(initial),
  )
  const [minPrice, setMinPrice] = useState(
    initial?.min_price === null || initial?.min_price === undefined
      ? ''
      : String(initial.min_price),
  )
  const [maxPrice, setMaxPrice] = useState(
    initial?.max_price === null || initial?.max_price === undefined
      ? ''
      : String(initial.max_price),
  )
  const [unitId, setUnitId] = useState(initial?.unit_id ?? '')
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? '')
  const [images, setImages] = useState<Array<string>>(initial?.images ?? [])
  const [newImageUrl, setNewImageUrl] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnail_url ?? '')
  const [priceNote, setPriceNote] = useState(
    typeof initial?.attributes?.[PRICE_NOTE_ATTR] === 'string'
      ? initial.attributes[PRICE_NOTE_ATTR]
      : '',
  )
  const [link, setLink] = useState(initial?.link ?? '')
  const [discountType, setDiscountType] = useState<DiscountType>(
    (initial?.discount_type as DiscountType | null) ?? 'none',
  )
  const [discount, setDiscount] = useState(
    initial?.discount === null || initial?.discount === undefined
      ? ''
      : String(initial.discount),
  )
  const [promoBadge, setPromoBadge] = useState(initial?.promo_badge ?? '')
  const [promoDescription, setPromoDescription] = useState(
    initial?.promo_description ?? '',
  )
  const [minimalOrder, setMinimalOrder] = useState(
    initial?.minimal_order === null || initial?.minimal_order === undefined
      ? ''
      : String(initial.minimal_order),
  )
  const [attributeRows, setAttributeRows] = useState<Array<AttributeRow>>(
    attributesToRows(initial?.attributes),
  )

  const [categories, setCategories] = useState<Array<ApiCategory>>([])
  const [units, setUnits] = useState<Array<ApiUnit>>([])
  const [optionsLoading, setOptionsLoading] = useState(true)
  const [optionsError, setOptionsError] = useState<string | null>(null)

  const [uploadingThumbnail, setUploadingThumbnail] = useState(false)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const thumbnailInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const { trackUpload, discardUpload, runWithCommit } = useDraftUploads()

  useEffect(() => {
    let cancelled = false
    async function loadOptions() {
      setOptionsLoading(true)
      setOptionsError(null)
      try {
        const [categoryList, unitList] = await Promise.all([
          categoriesApi.list(),
          unitsApi.list(),
        ])
        if (cancelled) return
        setCategories(categoryList)
        setUnits(unitList)
      } catch (err) {
        if (cancelled) return
        setOptionsError(
          err instanceof ApiError
            ? `Gagal memuat kategori/satuan: ${err.message}`
            : 'Gagal memuat kategori dan satuan.',
        )
      } finally {
        if (!cancelled) setOptionsLoading(false)
      }
    }
    loadOptions()
    return () => {
      cancelled = true
    }
  }, [])

  function handleNameChange(value: string) {
    setName(value)
    if (!slugTouched) {
      setSlug(slugify(value))
    }
  }

  function addImageUrl() {
    const trimmed = newImageUrl.trim()
    if (!trimmed) return
    setImages((current) => [...current, trimmed])
    setNewImageUrl('')
    if (!thumbnailUrl) setThumbnailUrl(trimmed)
  }

  function removeImage(index: number) {
    const removed = images[index]
    const next = images.filter((_, itemIndex) => itemIndex !== index)
    setImages(next)
    if (removed) discardUpload(removed, [thumbnailUrl, ...next])
  }

  function addAttributeRow() {
    setAttributeRows((current) => [
      ...current,
      { id: newRowId(), key: '', value: '', isList: false },
    ])
  }

  function updateAttributeRow(id: string, patch: Partial<AttributeRow>) {
    setAttributeRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    )
  }

  function removeAttributeRow(id: string) {
    setAttributeRows((current) => current.filter((row) => row.id !== id))
  }

  async function uploadFiles(
    files: Array<File>,
    target: 'thumbnail' | 'gallery',
  ) {
    setUploadError(null)
    if (files.length === 0) return

    for (const file of files) {
      const validation = validateImageFile(file)
      if (validation) {
        setUploadError(validation)
        if (thumbnailInputRef.current) thumbnailInputRef.current.value = ''
        if (galleryInputRef.current) galleryInputRef.current.value = ''
        return
      }
    }

    const tenantId = getStoredUser()?.tenant_id ?? null
    const isThumbnail = target === 'thumbnail'
    if (isThumbnail) setUploadingThumbnail(true)
    else setUploadingImages(true)

    const uploadedUrls: Array<string> = []
    try {
      for (const file of files) {
        const url = await uploadsApi.uploadImage(file, tenantId)
        if (!trackUpload(url)) return
        uploadedUrls.push(url)
      }
      if (isThumbnail) {
        const previous = thumbnailUrl
        setThumbnailUrl(uploadedUrls[0])
        discardUpload(previous, [uploadedUrls[0], ...images])
      } else {
        setImages((current) => [...current, ...uploadedUrls])
        setThumbnailUrl((current) => current || uploadedUrls[0])
      }
    } catch (err) {
      uploadedUrls.forEach((url) => discardUpload(url, [thumbnailUrl, ...images]))
      setUploadError(
        err instanceof ApiError ? err.message : 'Gagal mengunggah gambar.',
      )
    } finally {
      if (isThumbnail) setUploadingThumbnail(false)
      else setUploadingImages(false)
      if (thumbnailInputRef.current) thumbnailInputRef.current.value = ''
      if (galleryInputRef.current) galleryInputRef.current.value = ''
    }
  }

  function buildAttributes(): Record<string, unknown> {
    const result: Record<string, unknown> = {}
    for (const row of attributeRows) {
      const key = row.key.trim()
      if (!key) continue
      if (row.isList) {
        result[key] = row.value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      } else {
        result[key] = row.value.trim()
      }
    }
    return result
  }

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {}
    if (!name.trim()) errors.name = 'Nama produk wajib diisi.'
    if (!unitId.trim()) errors.unit_id = 'Satuan produk wajib dipilih.'

    const min = numberOrNull(minPrice)
    const max = numberOrNull(maxPrice)

    if (priceMode === 'single') {
      if (min === null)
        errors.min_price = 'Harga wajib diisi untuk mode harga tunggal.'
      else if (min < 0) errors.min_price = 'Harga tidak boleh negatif.'
    }
    if (priceMode === 'range') {
      if (min === null) errors.min_price = 'Harga minimum wajib diisi.'
      else if (min < 0) errors.min_price = 'Harga tidak boleh negatif.'
      if (max === null) errors.max_price = 'Harga maksimum wajib diisi.'
      else if (max < 0) errors.max_price = 'Harga tidak boleh negatif.'
      if (min !== null && max !== null && max < min) {
        errors.max_price =
          'Harga maksimum tidak boleh lebih kecil dari harga minimum.'
      }
    }

    if (stock.trim() !== '') {
      const parsedStock = Number(stock)
      if (Number.isNaN(parsedStock) || parsedStock < 0)
        errors.stock = 'Stok harus angka 0 atau lebih.'
    }

    if (minimalOrder.trim() !== '') {
      const parsedMinOrder = Number(minimalOrder)
      if (Number.isNaN(parsedMinOrder) || parsedMinOrder < 1) {
        errors.minimal_order = 'Minimal order harus angka 1 atau lebih.'
      }
    }

    if (link.trim() !== '') { try { if (!/^https?:$/.test(new URL(link.trim()).protocol)) errors.link = 'Link harus menggunakan http:// atau https://.' } catch { errors.link = 'Format URL link tidak valid.' } }

    if (discountType !== 'none') {
      const parsedDiscount = discount.trim() === '' ? null : Number(discount)
      if (
        parsedDiscount === null ||
        Number.isNaN(parsedDiscount) ||
        parsedDiscount < 0
      ) {
        errors.discount = 'Nilai diskon harus angka 0 atau lebih.'
      } else if (discountType === 'percent' && parsedDiscount > 100) {
        errors.discount = 'Diskon persen maksimal 100.'
      }
    }

    return errors
  }

  function buildPayload(): ProductPayload {
    const min = priceMode === 'call' ? null : numberOrNull(minPrice)
    const max = priceMode === 'range' ? numberOrNull(maxPrice) : null
    const attributes = buildAttributes()
    if (priceMode === 'call' && priceNote.trim()) {
      attributes[PRICE_NOTE_ATTR] = priceNote.trim()
    }

    return {
      name: name.trim(),
      slug: slug.trim() ? slug.trim() : slugify(name),
      description: textOrNull(description),
      code: textOrNull(code),
      stock: numberOrNull(stock),
      min_price: min,
      max_price: max,
      images: images.map((image) => image.trim()).filter(Boolean),
      link: textOrNull(link),
      discount: discountType === 'none' ? null : numberOrNull(discount),
      discount_type: discountType === 'none' ? null : discountType,
      promo_badge: discountType === 'none' ? null : textOrNull(promoBadge),
      promo_description:
        discountType === 'none' ? null : textOrNull(promoDescription),
      minimal_order: numberOrNull(minimalOrder),
      attributes,
      thumbnail_url: textOrNull(thumbnailUrl),
      unit_id: textOrNull(unitId),
      category_id: textOrNull(categoryId),
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setFormError('Periksa kembali data yang wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      const payload = buildPayload()
      await runWithCommit(
        [payload.thumbnail_url ?? '', ...(payload.images ?? [])],
        () => onSubmit(payload),
      )
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.errors) {
          const mapped: Record<string, string> = {}
          for (const [field, messages] of Object.entries(err.errors)) {
            if (messages.length > 0) mapped[field] = messages[0]
          }
          setFieldErrors(mapped)
        }
      } else {
        setFormError('Terjadi kesalahan saat menyimpan produk.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const isEdit = mode === 'edit'

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-slate-500 transition hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Produk
          </Link>
          <h1 className="mt-2 font-sans text-2xl leading-tight font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {isEdit ? 'Edit Produk' : 'Tambah Produk'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {isEdit
              ? 'Perbarui detail produk di katalog.'
              : 'Lengkapi detail produk baru untuk katalog.'}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Link to="/admin/products" className={secondaryButtonClass}>
            Batal
          </Link>
          <button
            type="submit"
            disabled={submitting || uploadingThumbnail || uploadingImages}
            className={primaryButtonClass}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Menyimpan…' : submitLabel}
          </button>
        </div>
      </div>

      {formError ? <Alert type="error" message={formError} /> : null}
      {uploadError ? <Alert type="error" message={uploadError} /> : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <Card
            title="Informasi Produk"
            description="Nama dan deskripsi yang tampil di katalog."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Nama Produk *"
                error={fieldErrors.name}
                className="sm:col-span-2"
              >
                <input
                  type="text"
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="Contoh: Kemeja Linen Aloha"
                  className={inputClass}
                />
              </Field>

              <Field label="Slug (Otomatis)" hint="Dibuat otomatis dari nama, bisa diedit.">
                <input
                  type="text"
                  value={slug}
                  onChange={(event) => {
                    setSlug(event.target.value)
                    setSlugTouched(true)
                  }}
                  className={inputClass}
                />
              </Field>

              <Field
                label="Kode Produk (Opsional)"
                error={fieldErrors.code}
                hint="Contoh: HO-17080"
              >
                <input
                  type="text"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="HO-17080"
                  className={inputClass}
                />
              </Field>

              <Field
                label="Deskripsi (Opsional)"
                error={fieldErrors.description}
                className="sm:col-span-2"
              >
                <textarea
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Jelaskan bahan, potongan, dan keunggulan produk."
                  className={inputClass}
                />
              </Field>

              <Field
                label="Link Eksternal (Opsional)"
                error={fieldErrors.link}
                hint="Bisa diisi link produk Shopee, Tokopedia, atau marketplace lainnya."
                className="sm:col-span-2"
              >
                <input
                  type="url"
                  value={link}
                  onChange={(event) => setLink(event.target.value)}
                  placeholder="https://shopee.co.id/produk"
                  className={inputClass}
                />
              </Field>
            </div>
          </Card>

          <Card
            title="Harga & Stok"
            description="Pilih mode harga sesuai kebutuhan produk."
          >
            <div className="mb-5">
              <span className={labelClass}>Mode Harga</span>
              <div className="grid gap-2 sm:grid-cols-3">
                {(
                  [
                    {
                      value: 'single',
                      label: 'Harga Tunggal',
                      hint: 'Cukup isi harga minimum',
                    },
                    {
                      value: 'range',
                      label: 'Rentang Harga',
                      hint: 'Min & maks berbeda',
                    },
                    {
                      value: 'call',
                      label: 'Call for Price',
                      hint: 'Kosongkan harga',
                    },
                  ] as Array<{
                    value: PriceMode
                    label: string
                    hint: string
                  }>
                ).map((option) => {
                  const active = priceMode === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPriceMode(option.value)}
                      className={`rounded-lg border px-4 py-3 text-left transition ${
                        active
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`block font-sans text-sm font-semibold normal-case ${
                          active ? 'text-blue-700' : 'text-slate-600'
                        }`}
                      >
                        {option.label}
                      </span>
                      <span className="mt-1 block text-xs text-slate-500">
                        {option.hint}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {priceMode !== 'call' ? (
                <Field
                  label={
                    priceMode === 'range'
                      ? 'Harga Minimum (Rp) *'
                      : 'Harga (Rp) *'
                  }
                  error={fieldErrors.min_price}
                >
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                    placeholder="189000"
                    className={inputClass}
                  />
                </Field>
              ) : null}

              {priceMode === 'range' ? (
                <Field
                  label="Harga Maksimum (Rp) *"
                  error={fieldErrors.max_price}
                >
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                    placeholder="250000"
                    className={inputClass}
                  />
                </Field>
              ) : null}

              <Field
                label="Stok (Opsional)"
                error={fieldErrors.stock}
                hint="Biarkan kosong jika tidak melacak stok."
              >
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  placeholder="25"
                  className={inputClass}
                />
              </Field>

              <Field
                label="Minimal Order (Opsional)"
                error={fieldErrors.minimal_order}
                hint="Jumlah minimum pembelian, misalnya 1 atau 3."
                className={priceMode === 'single' ? 'sm:col-span-2' : ''}
              >
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={minimalOrder}
                  onChange={(event) => setMinimalOrder(event.target.value)}
                  placeholder="1"
                  className={inputClass}
                />
              </Field>

              {priceMode === 'call' ? (
                <Field
                  label="Label Harga"
                  error={fieldErrors.price_note}
                  hint="Teks yang tampil sebagai harga, misalnya Call for Price atau Hubungi kami."
                  className="sm:col-span-2"
                >
                  <input
                    type="text"
                    value={priceNote}
                    onChange={(event) => setPriceNote(event.target.value)}
                    placeholder="Call for Price"
                    className={inputClass}
                  />
                </Field>
              ) : null}
            </div>
          </Card>

          <Card
            title="Diskon & Promo"
            description={
              discountType === 'none'
                ? undefined
                : 'Semua field promo bersifat opsional.'
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Tipe Diskon"
                className={discountType === 'none' ? 'sm:col-span-2' : ''}
              >
                <select
                  value={discountType}
                  onChange={(event) =>
                    setDiscountType(event.target.value as DiscountType)
                  }
                  className={inputClass}
                >
                  <option value="none">Tanpa diskon</option>
                  <option value="percent">Persen (%)</option>
                  <option value="nominal">Nominal (Rp)</option>
                </select>
              </Field>

              {discountType !== 'none' ? (
                <>
                  <Field label="Nilai Diskon" error={fieldErrors.discount}>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      value={discount}
                      onChange={(event) => setDiscount(event.target.value)}
                      placeholder={discountType === 'percent' ? '10' : '15000'}
                      className={inputClass}
                    />
                  </Field>

                  <Field
                    label="Promo Badge (Opsional)"
                    error={fieldErrors.promo_badge}
                  >
                    <input
                      type="text"
                      value={promoBadge}
                      onChange={(event) => setPromoBadge(event.target.value)}
                      placeholder="Best Seller / Beli 2 Gratis 1"
                      className={inputClass}
                    />
                  </Field>

                  <Field
                    label="Deskripsi Promo (Opsional)"
                    error={fieldErrors.promo_description}
                  >
                    <input
                      type="text"
                      value={promoDescription}
                      onChange={(event) =>
                        setPromoDescription(event.target.value)
                      }
                      placeholder="Berlaku sampai akhir bulan"
                      className={inputClass}
                    />
                  </Field>
                </>
              ) : null}
            </div>
          </Card>

          <Card
            title="Spesifikasi Dinamis"
            description="Atribut bebas untuk ukuran, warna, bahan, dan lainnya. Centang 'List' agar nilai dipecah per koma menjadi array."
          >
            {attributeRows.length === 0 ? (
              <div className="rounded-lg border border-dashed border-blue-200 bg-blue-50/40 px-4 py-6 text-center text-sm text-slate-500">
                Belum ada atribut tambahan.
              </div>
            ) : (
              <div className="space-y-3">
                {attributeRows.map((row) => (
                  <div
                    key={row.id}
                    className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto_auto] sm:items-center"
                  >
                    <input
                      type="text"
                      value={row.key}
                      onChange={(event) =>
                        updateAttributeRow(row.id, {
                          key: event.target.value,
                        })
                      }
                      placeholder="Nama atribut (mis. bahan)"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={row.value}
                      onChange={(event) =>
                        updateAttributeRow(row.id, {
                          value: event.target.value,
                        })
                      }
                      placeholder={row.isList ? 'S, M, L, XL' : 'katun'}
                      className={inputClass}
                    />
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 select-none">
                      <input
                        type="checkbox"
                        checked={row.isList}
                        onChange={(event) =>
                          updateAttributeRow(row.id, {
                            isList: event.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                      />
                      List
                    </label>
                    <button
                      type="button"
                      onClick={() => removeAttributeRow(row.id)}
                      aria-label="Hapus atribut"
                      className="inline-flex h-10 w-10 items-center justify-center justify-self-end rounded-md border border-slate-200 text-slate-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={addAttributeRow}
              className={`${secondaryButtonClass} mt-4`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Atribut
            </button>
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card title="Kategori & Satuan">
            {optionsError ? (
              <div className="mb-4">
                <Alert type="info" message={optionsError} />
              </div>
            ) : null}
            <div className="space-y-4">
              <Field
                label="Kategori (Opsional)"
                error={fieldErrors.category_id}
              >
                <select
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  disabled={optionsLoading}
                  className={inputClass}
                >
                  <option value="">Tanpa kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                  {initial &&
                  initial.category_id &&
                  initial.category &&
                  !categories.some(
                    (category) => category.id === initial.category_id,
                  ) ? (
                    <option value={initial.category_id}>
                      {initial.category.name}
                    </option>
                  ) : null}
                </select>
              </Field>

              <Field label="Satuan *" error={fieldErrors.unit_id}>
                <select
                  value={unitId}
                  onChange={(event) => setUnitId(event.target.value)}
                  disabled={optionsLoading}
                  className={inputClass}
                >
                  <option value="">Tanpa satuan</option>
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name}
                      {unit.acronym ? ` (${unit.acronym})` : ''}
                    </option>
                  ))}
                  {initial &&
                  initial.unit_id &&
                  initial.unit &&
                  !units.some((unit) => unit.id === initial.unit_id) ? (
                    <option value={initial.unit_id}>
                      {initial.unit.name}
                      {initial.unit.acronym ? ` (${initial.unit.acronym})` : ''}
                    </option>
                  ) : null}
                </select>
              </Field>
            </div>
            {optionsLoading ? (
              <p className="mt-3 text-xs text-slate-500">
                Memuat kategori dan satuan…
              </p>
            ) : null}
          </Card>

          <Card
            title="Gambar Produk"
            description="Upload atau tempel URL gambar."
          >
            <div className="space-y-5">
              <div>
                <span className={labelClass}>Thumbnail Utama</span>
                <div className="aspect-square w-full max-w-[280px] overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
                  {thumbnailUrl ? (
                    <img
                      src={thumbnailUrl}
                      alt="Preview thumbnail"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-slate-300">
                      <ImagePlus className="h-9 w-9" aria-hidden="true" />
                      <p className="mt-2 text-xs text-slate-500">
                        Belum ada thumbnail
                      </p>
                    </div>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <input
                    ref={thumbnailInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) uploadFiles([file], 'thumbnail')
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => thumbnailInputRef.current?.click()}
                    disabled={uploadingThumbnail || uploadingImages}
                    className={secondaryButtonClass}
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    {uploadingThumbnail ? 'Mengunggah…' : 'Upload Thumbnail'}
                  </button>
                </div>
                <div className="mt-3">
                  <Field
                    label="Atau Tempel URL Thumbnail"
                    error={fieldErrors.thumbnail_url}
                  >
                    <input
                      type="url"
                      value={thumbnailUrl}
                      onChange={(event) => setThumbnailUrl(event.target.value)}
                      placeholder="https://cdn.example.com/gambar.webp"
                      className={inputClass}
                    />
                  </Field>
                </div>
              </div>

              <div className="border-t border-blue-50 pt-5">
                <span className={labelClass}>
                  Galeri Foto ({images.length})
                </span>

                {images.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {images.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                      >
                        <img
                          src={image}
                          alt={`Foto ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          aria-label={`Hapus foto ${index + 1}`}
                          className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-slate-600 shadow-sm transition hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {thumbnailUrl === image ? (
                          <span className="absolute bottom-2 left-2 rounded-md bg-blue-700 px-2 py-0.5 font-sans text-[11px] font-semibold normal-case text-white">
                            Thumbnail
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setThumbnailUrl(image)}
                            className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-0.5 font-sans text-[11px] font-semibold normal-case text-blue-700 shadow-sm hover:bg-white"
                          >
                            Jadikan thumbnail
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs leading-5 text-slate-500">
                    Belum ada foto galeri. Foto tambahan tampil di halaman
                    detail produk.
                  </p>
                )}

                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? [])
                    if (files.length > 0) uploadFiles(files, 'gallery')
                  }}
                />

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={uploadingThumbnail || uploadingImages}
                    className={secondaryButtonClass}
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    {uploadingImages ? 'Mengunggah…' : 'Upload Foto'}
                  </button>
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(event) => setNewImageUrl(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        addImageUrl()
                      }
                    }}
                    placeholder="https://cdn.example.com/foto.webp"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={addImageUrl}
                    aria-label="Tambah URL foto"
                    className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-white text-blue-700 transition hover:border-blue-700 hover:bg-blue-50"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Maks 5MB per gambar (JPG, PNG, WebP).
                </p>
              </div>
            </div>
          </Card>

          {fieldErrors.attributes ? (
            <Alert type="error" message={fieldErrors.attributes} />
          ) : null}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-blue-100 pt-6 sm:flex-row sm:justify-end">
        <Link to="/admin/products" className={secondaryButtonClass}>
          Batal
        </Link>
        <button
          type="submit"
          disabled={submitting || uploadingThumbnail || uploadingImages}
          className={primaryButtonClass}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Menyimpan…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
