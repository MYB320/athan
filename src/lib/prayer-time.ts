import { DISPLAYED_PRAYERS, OBLIGATORY_PRAYERS } from "@/constants/prayer"
import type { Language } from "@/i18n/translations"
import type {
  AlAdhanDate,
  AlAdhanTimings,
  NextPrayerInfo,
  PrayerLocation,
  PrayerName,
  TimeFormat,
} from "@/types/prayer"

/**
 * Strips any trailing timezone tag returned by AlAdhan (e.g. "05:12 (UTC)" -> "05:12").
 */
export function cleanTimeString(raw: string): string {
  return raw.trim().split(" ")[0] ?? raw.trim()
}

export function parseTimeToDate(rawTime: string, baseDate: Date): Date {
  const cleaned = cleanTimeString(rawTime)
  const [hoursStr = "0", minutesStr = "0"] = cleaned.split(":")
  const hours = Number.parseInt(hoursStr, 10)
  const minutes = Number.parseInt(minutesStr, 10)

  const result = new Date(baseDate)
  result.setHours(
    Number.isFinite(hours) ? hours : 0,
    Number.isFinite(minutes) ? minutes : 0,
    0,
    0
  )
  return result
}

export function formatPrayerTime(
  rawTime: string,
  timeFormat: TimeFormat,
  periodLabels: { am: string; pm: string } = { am: "AM", pm: "PM" }
): string {
  const cleaned = cleanTimeString(rawTime)
  if (timeFormat === "24h") {
    return cleaned
  }

  const [hoursStr = "0", minutesStr = "00"] = cleaned.split(":")
  const hours24 = Number.parseInt(hoursStr, 10)
  if (!Number.isFinite(hours24)) {
    return cleaned
  }

  const period = hours24 >= 12 ? periodLabels.pm : periodLabels.am
  const hours12 = hours24 % 12 || 12
  return `${hours12}:${minutesStr} ${period}`
}

export function getCurrentPrayerPhase(
  timings: AlAdhanTimings,
  now: Date
): PrayerName {
  let current: PrayerName = "Isha"

  for (const name of DISPLAYED_PRAYERS) {
    const prayerDate = parseTimeToDate(timings[name], now)
    if (prayerDate.getTime() <= now.getTime()) {
      current = name
    } else {
      break
    }
  }

  return current
}

export function getNextPrayer(
  timings: AlAdhanTimings,
  now: Date
): NextPrayerInfo {
  for (const name of OBLIGATORY_PRAYERS) {
    const targetDate = parseTimeToDate(timings[name], now)
    if (targetDate.getTime() > now.getTime()) {
      return {
        name,
        time: cleanTimeString(timings[name]),
        targetDate,
        isTomorrow: false,
        remainingMs: targetDate.getTime() - now.getTime(),
      }
    }
  }

  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const fajrTomorrow = parseTimeToDate(timings.Fajr, tomorrow)

  return {
    name: "Fajr",
    time: cleanTimeString(timings.Fajr),
    targetDate: fajrTomorrow,
    isTomorrow: true,
    remainingMs: Math.max(0, fajrTomorrow.getTime() - now.getTime()),
  }
}

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":")
}

export function formatApiDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}

export function getLocationLabel(
  location: PrayerLocation,
  fallbackLabels?: { currentLocation: string; defaultLocation: string }
): string {
  if (location.type === "coordinates") {
    if (
      fallbackLabels &&
      (!location.label?.trim() || location.label === "Current location")
    ) {
      return fallbackLabels.currentLocation
    }
    return (
      location.label?.trim() ||
      `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`
    )
  }

  if (
    fallbackLabels &&
    location.city === "Makkah" &&
    location.country === "Saudi Arabia" &&
    (!location.label?.trim() || location.label === "Makkah, Saudi Arabia")
  ) {
    return fallbackLabels.defaultLocation
  }

  return location.label?.trim() || `${location.city}, ${location.country}`
}

export function formatHijriDate(
  date: AlAdhanDate,
  language: Language,
  eraLabel: string
): string {
  const month =
    language === "ar"
      ? (date.hijri.month.ar ?? date.hijri.month.en)
      : date.hijri.month.en

  return `${date.hijri.day} ${month} ${date.hijri.year} ${eraLabel}`
}

export function formatGregorianDate(
  date: AlAdhanDate,
  now: Date,
  language: Language
): string {
  if (language === "en") {
    return date.readable
  }

  try {
    return new Intl.DateTimeFormat("ar-u-nu-latn", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now)
  } catch {
    return date.readable
  }
}
