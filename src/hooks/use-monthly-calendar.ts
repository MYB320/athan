import { useEffect, useState } from "react"

import { fetchMonthlyCalendar } from "@/api/aladhan"
import type {
  AsrSchool,
  CalculationMethodId,
  PrayerLocation,
  PrayerTimesData,
} from "@/types/prayer"

type MonthlyCalendarState = {
  key: string
  data: PrayerTimesData[] | null
  error: string | null
  isLoading: boolean
}

export type UseMonthlyCalendarOptions = {
  enabled: boolean
  location: PrayerLocation
  method: CalculationMethodId
  school: AsrSchool
  year: number
  month: number
}

function buildCalendarKey({
  location,
  method,
  school,
  year,
  month,
}: Omit<UseMonthlyCalendarOptions, "enabled">): string {
  const locationKey =
    location.type === "city"
      ? `city:${location.city}:${location.country}`
      : `coords:${location.latitude.toFixed(4)}:${location.longitude.toFixed(4)}`

  return `${year}-${String(month).padStart(2, "0")}|${method}|${school}|${locationKey}`
}

export function useMonthlyCalendar({
  enabled,
  location,
  method,
  school,
  year,
  month,
}: UseMonthlyCalendarOptions) {
  const requestKey = buildCalendarKey({ location, method, school, year, month })
  const [reloadNonce, setReloadNonce] = useState(0)
  const [state, setState] = useState<MonthlyCalendarState>({
    key: "",
    data: null,
    error: null,
    isLoading: false,
  })

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()

    fetchMonthlyCalendar({
      location,
      method,
      school,
      year,
      month,
      signal: controller.signal,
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
          err instanceof Error
            ? err.message
            : "Failed to load monthly calendar."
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
  }, [enabled, location, method, month, reloadNonce, requestKey, school, year])

  const refetch = () => {
    setReloadNonce((n) => n + 1)
  }

  const isStale = state.key !== requestKey

  return {
    data: isStale ? null : state.data,
    error: isStale ? null : state.error,
    isLoading: enabled && (isStale || state.isLoading),
    refetch,
  }
}
