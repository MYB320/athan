import { ALADHAN_API_BASE_URL } from "@/constants/prayer"
import { formatApiDate } from "@/lib/prayer-time"
import type {
  AlAdhanResponse,
  AsrSchool,
  CalculationMethodId,
  PrayerLocation,
  PrayerTimesData,
} from "@/types/prayer"

export type FetchPrayerTimesParams = {
  location: PrayerLocation
  method: CalculationMethodId
  school: AsrSchool
  date?: Date
  signal?: AbortSignal
}

export type FetchMonthlyCalendarParams = {
  location: PrayerLocation
  method: CalculationMethodId
  school: AsrSchool
  year: number
  month: number
  signal?: AbortSignal
}

async function requestAlAdhan<T>(
  path: string,
  params: URLSearchParams,
  signal?: AbortSignal
): Promise<T> {
  const url = `${ALADHAN_API_BASE_URL}${path}?${params.toString()}`
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(`AlAdhan API request failed (${response.status})`)
  }

  const payload = (await response.json()) as AlAdhanResponse<T>

  if (payload.code !== 200 || !payload.data) {
    throw new Error(payload.status || "Unexpected response from AlAdhan API")
  }

  return payload.data
}

export async function fetchPrayerTimes({
  location,
  method,
  school,
  date = new Date(),
  signal,
}: FetchPrayerTimesParams): Promise<PrayerTimesData> {
  const formattedDate = formatApiDate(date)
  const params = new URLSearchParams({
    method: String(method),
    school: String(school),
  })

  if (location.type === "coordinates") {
    params.set("latitude", String(location.latitude))
    params.set("longitude", String(location.longitude))
    return requestAlAdhan<PrayerTimesData>(
      `/timings/${formattedDate}`,
      params,
      signal
    )
  }

  params.set("city", location.city)
  params.set("country", location.country)
  return requestAlAdhan<PrayerTimesData>(
    `/timingsByCity/${formattedDate}`,
    params,
    signal
  )
}

export async function fetchMonthlyCalendar({
  location,
  method,
  school,
  year,
  month,
  signal,
}: FetchMonthlyCalendarParams): Promise<PrayerTimesData[]> {
  const params = new URLSearchParams({
    method: String(method),
    school: String(school),
  })

  if (location.type === "coordinates") {
    params.set("latitude", String(location.latitude))
    params.set("longitude", String(location.longitude))
    return requestAlAdhan<PrayerTimesData[]>(
      `/calendar/${year}/${month}`,
      params,
      signal
    )
  }

  params.set("city", location.city)
  params.set("country", location.country)
  return requestAlAdhan<PrayerTimesData[]>(
    `/calendarByCity/${year}/${month}`,
    params,
    signal
  )
}
