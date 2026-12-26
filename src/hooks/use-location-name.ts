import { useEffect, useState } from "react"

import { reverseGeocode } from "@/api/geocoding"
import type { Language } from "@/i18n/translations"
import type { SavedLocation } from "@/types/prayer"

type UseLocationNameOptions = {
  location: SavedLocation
  language: Language
  onResolved: (
    id: string,
    language: Language,
    label: string,
    name?: string,
    country?: string
  ) => void
}

export function useLocationName({
  location,
  language,
  onResolved,
}: UseLocationNameOptions) {
  const [resolvingKey, setResolvingKey] = useState<string | null>(null)

  const needsLookup =
    location.isGps === true &&
    location.location.type === "coordinates" &&
    !location.labels?.[language]

  const lat =
    location.location.type === "coordinates"
      ? location.location.latitude
      : null
  const lon =
    location.location.type === "coordinates"
      ? location.location.longitude
      : null

  const lookupKey =
    needsLookup && lat !== null && lon !== null
      ? `${location.id}|${language}|${lat.toFixed(4)}|${lon.toFixed(4)}`
      : null

  useEffect(() => {
    if (!lookupKey || lat === null || lon === null) {
      return
    }

    const controller = new AbortController()
    let active = true

    Promise.resolve()
      .then(() => {
        if (!active) {
          return null
        }
        setResolvingKey(lookupKey)
        return reverseGeocode(lat, lon, language, controller.signal)
      })
      .then((result) => {
        if (!active || !result || controller.signal.aborted) {
          return
        }
        onResolved(
          location.id,
          language,
          result.label,
          result.name,
          result.country
        )
      })
      .catch(() => {
        // Silently keep fallback label when offline or lookup fails.
      })
      .finally(() => {
        if (active) {
          setResolvingKey((prev) => (prev === lookupKey ? null : prev))
        }
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [language, lat, location.id, lookupKey, lon, onResolved])

  return {
    isResolving: lookupKey !== null && resolvingKey === lookupKey,
  }
}
