import { useCallback, useEffect, useState } from 'react'
import { getCachedLandingPage, fetchLandingPage } from './public-api'
import type { LandingPageData } from './public-api'

export function useLandingPage() {
  const [data, setData] = useState<LandingPageData | null>(getCachedLandingPage)
  const [loading, setLoading] = useState(!data)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    let active = true
    setLoading(true)
    setFailed(false)

    fetchLandingPage()
      .then((result) => {
        if (!active) return
        setData(result)
      })
      .catch(() => {
        if (!active) return
        setFailed(true)
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => load(), [load])

  return { data, loading, failed, reload: load }
}
