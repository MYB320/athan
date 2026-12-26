import { useEffect, useState } from "react"

import { fetchPrayerTimes } from "@/api/aladhan"
import { formatApiDate } from "@/lib/prayer-time"
import type {
  AsrSchool,
  CalculationMethodId,
  PrayerLocation,
  PrayerTimesData,
} from "@/types/prayer"

type PrayerTimesState = {
  key: string
  data: PrayerTimesData | null
  error: string | null
  isLoading: boolean
}

export type UsePrayerTimesOptions = {
  location: PrayerLocation
  method: CalculationMethodId
  school: AsrSchool
  dateKey: string
}

function buildRequestKey({
  location,
  method,
  school,
  dateKey,
}: UsePrayerTimesOptions): string {
  const locationKey =
    location.type === "city"
      ? `city:${location.city}:${location.country}`
      : `coords:${location.latitude.toFixed(4)}:${location.longitude.toFixed(4)}`

  return `${dateKey}|${method}|${school}|${locationKey}`
}

export function usePrayerTimes(options: UsePrayerTimesOptions) {
  const { location, method, school, dateKey } = options
  const requestKey = buildRequestKey(options)
  const [reloadNonce, setReloadNonce] = useState(0)
  const [state, setState] = useState<PrayerTimesState>({
    key: "",
    data: null,
    error: null,
    isLoading: true,
  })

  useEffect(() => {
    const controller = new AbortController()
    const [day, month, year] = dateKey.split("-").map(Number)
    const targetDate =
      day && month && year ? new Date(year, month - 1, day) : new Date()

    fetchPrayerTimes({
      location,
      method,
      school,
      date: targetDate,
      signal: controller.signal,
    })
      .then((initialData) => {
        if (controller.signal.aborted) {
          return initialData
        }

        const zonedDateKey = formatApiDate(
          new Date(),
          initialData.meta.timezone
        )
        if (zonedDateKey === dateKey) {
          return initialData
        }

        const [zDay, zMonth, zYear] = zonedDateKey.split("-").map(Number)
        if (!zDay || !zMonth || !zYear) {
          return initialData
        }

        return fetchPrayerTimes({
          location,
          method,
          school,
          date: new Date(zYear, zMonth - 1, zDay),
          signal: controller.signal,
        })
      })
      .then((data) => {
        if (controller.signal.aborted) {
          return
        }

        setState({
          key: requestKey,
          data,
          error: null,
          isLoading: false,
        })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        const message =
          err instanceof Error ? err.message : "Failed to load prayer times."
        setState({
          key: requestKey,
          data: null,
          error: message,
          isLoading: false,
        })
      })

    return () => {
      controller.abort()
    }
  }, [dateKey, location, method, reloadNonce, requestKey, school])

  const refetch = () => {
    setReloadNonce((n) => n + 1)
  }

  const isStale = state.key !== requestKey

  return {
    data: state.data,
    dataKey: state.key,
    error: isStale ? null : state.error,
    isLoading: state.data === null && (isStale || state.isLoading),
    isFetching: isStale || state.isLoading,
    refetch,
  }
}
