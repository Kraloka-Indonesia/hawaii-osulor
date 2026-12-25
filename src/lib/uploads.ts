import { useEffect, useRef } from 'react'
import { uploadsApi } from './api'

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return 'Format gambar harus JPG, PNG, atau WebP.'
  if (file.size > 5 * 1024 * 1024) return 'Ukuran gambar maksimal 5MB.'
  return null
}

function bestEffortDelete(urls: Iterable<string>, exclude?: Set<string>) {
  for (const url of urls) {
    if (!url || exclude?.has(url)) continue
    uploadsApi.deleteImage(url).catch(() => undefined)
  }
}

export function useDraftUploads() {
  const draftsRef = useRef<Set<string>>(new Set())
  const committingRef = useRef<Set<string> | null>(null)
  const unmountedRef = useRef(false)

  useEffect(() => {
    unmountedRef.current = false
    const drafts = draftsRef.current
    return () => {
      unmountedRef.current = true
      const protectedUrls = committingRef.current
      if (protectedUrls) {
        for (const url of Array.from(drafts)) {
          if (!protectedUrls.has(url)) {
            drafts.delete(url)
            uploadsApi.deleteImage(url).catch(() => undefined)
          }
        }
        return
      }
      bestEffortDelete(drafts)
      drafts.clear()
    }
  }, [])

  return {
    trackUpload(url: string): boolean {
      if (!url) return !unmountedRef.current
      if (unmountedRef.current) {
        uploadsApi.deleteImage(url).catch(() => undefined)
        return false
      }
      draftsRef.current.add(url)
      return true
    },
    discardUpload(url: string, keep: Array<string> = []) {
      if (!url || !draftsRef.current.has(url) || keep.includes(url)) return
      draftsRef.current.delete(url)
      uploadsApi.deleteImage(url).catch(() => undefined)
    },
    async runWithCommit<T>(kept: Array<string>, action: () => Promise<T>): Promise<T> {
      const keptSet = new Set(kept.filter(Boolean))
      committingRef.current = keptSet
      try {
        const result = await action()
        bestEffortDelete(draftsRef.current, keptSet)
        draftsRef.current.clear()
        return result
      } catch (err) {
        if (unmountedRef.current) {
          bestEffortDelete(draftsRef.current)
          draftsRef.current.clear()
        }
        throw err
      } finally {
        committingRef.current = null
      }
    },
  }
}
