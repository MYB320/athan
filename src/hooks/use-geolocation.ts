import { useCallback, useState } from "react"

export type RequestPositionOptions = {
  silent?: boolean
}

export type GeolocationState = {
  isLocating: boolean
  error: string | null
  requestPosition: (
    options?: RequestPositionOptions
  ) => Promise<{ latitude: number; longitude: number } | null>
}

export function useGeolocation(): GeolocationState {
  const [isLocating, setIsLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestPosition = useCallback(
    async ({ silent = false }: RequestPositionOptions = {}) => {
      if (!("geolocation" in navigator)) {
        if (!silent) {
          setError("Geolocation is not supported by your browser.")
        }
        return null
      }

      setIsLocating(true)
      if (!silent) {
        setError(null)
      }

      return new Promise<{ latitude: number; longitude: number } | null>(
        (resolve) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setIsLocating(false)
              setError(null)
              resolve({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              })
            },
            (geoError) => {
              setIsLocating(false)
              if (!silent) {
                setError(
                  geoError.message || "Unable to retrieve your location."
                )
              }
              resolve(null)
            },
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
          )
        }
      )
    },
    []
  )

  return { isLocating, error, requestPosition }
}
