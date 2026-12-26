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

type ZonedDateParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

/**
 * Strips any trailing timezone tag returned by AlAdhan (e.g. "05:12 (UTC)" -> "05:12").
 */
export function cleanTimeString(raw: string): string {
  return raw.trim().split(" ")[0] ?? raw.trim()
}

function parseTimeParts(rawTime: string): { hours: number; minutes: number } {
  const cleaned = cleanTimeString(rawTime)
  const [hoursStr = "0", minutesStr = "0"] = cleaned.split(":")
  const hours = Number.parseInt(hoursStr, 10)
  const minutes = Number.parseInt(minutesStr, 10)

  return {
    hours: Number.isFinite(hours) ? hours : 0,
    minutes: Number.isFinite(minutes) ? minutes : 0,
  }
}

export function getZonedDateParts(
  date: Date,
  timeZone?: string
): ZonedDateParts {
  if (timeZone) {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      })
      const parts = formatter.formatToParts(date)
      const getPart = (type: Intl.DateTimeFormatPartTypes): number => {
        const value = parts.find((part) => part.type === type)?.value
        return Number.parseInt(value ?? "0", 10)
      }

      const rawHour = getPart("hour")
      return {
        year: getPart("year"),
        month: getPart("month"),
        day: getPart("day"),
        hour: rawHour === 24 ? 0 : rawHour,
        minute: getPart("minute"),
        second: getPart("second"),
      }
    } catch {
      // Fall back to device local time if the timezone tag is invalid.
    }
  }

  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: date.getHours(),
    minute: date.getMinutes(),
    second: date.getSeconds(),
  }
}

function toVirtualUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0,
  ms = 0
): number {
  return Date.UTC(year, month - 1, day, hour, minute, second, ms)
}

export function parseTimeToDate(rawTime: string, baseDate: Date): Date {
  const { hours, minutes } = parseTimeParts(rawTime)
  const result = new Date(baseDate)
  result.setHours(hours, minutes, 0, 0)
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

export function formatZonedClock(
  date: Date,
  timeZone: string,
  timeFormat: TimeFormat,
  periodLabels: { am: string; pm: string } = { am: "AM", pm: "PM" }
): string {
  const { hour, minute } = getZonedDateParts(date, timeZone)
  const hh = String(hour).padStart(2, "0")
  const mm = String(minute).padStart(2, "0")
  return formatPrayerTime(`${hh}:${mm}`, timeFormat, periodLabels)
}

export function getDeviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return ""
  }
}

export function getCurrentPrayerPhase(
  timings: AlAdhanTimings,
  now: Date,
  timeZone?: string
): PrayerName {
  const parts = getZonedDateParts(now, timeZone)
  const nowVirtualMs = toVirtualUtcMs(
    parts.year,
    parts.month,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    now.getMilliseconds()
  )
  let current: PrayerName = "Isha"

  for (const name of DISPLAYED_PRAYERS) {
    const { hours, minutes } = parseTimeParts(timings[name])
    const prayerVirtualMs = toVirtualUtcMs(
      parts.year,
      parts.month,
      parts.day,
      hours,
      minutes
    )
    if (prayerVirtualMs <= nowVirtualMs) {
      current = name
    } else {
      break
    }
  }

  return current
}

export function getNextPrayer(
  timings: AlAdhanTimings,
  now: Date,
  timeZone?: string
): NextPrayerInfo {
  const parts = getZonedDateParts(now, timeZone)
  const nowVirtualMs = toVirtualUtcMs(
    parts.year,
    parts.month,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    now.getMilliseconds()
  )

  for (const name of OBLIGATORY_PRAYERS) {
    const { hours, minutes } = parseTimeParts(timings[name])
    const targetVirtualMs = toVirtualUtcMs(
      parts.year,
      parts.month,
      parts.day,
      hours,
      minutes
    )
    if (targetVirtualMs > nowVirtualMs) {
      const remainingMs = targetVirtualMs - nowVirtualMs
      return {
        name,
        time: cleanTimeString(timings[name]),
        targetDate: new Date(now.getTime() + remainingMs),
        isTomorrow: false,
        remainingMs,
      }
    }
  }

  const { hours: fajrHours, minutes: fajrMinutes } = parseTimeParts(
    timings.Fajr
  )
  const fajrTomorrowVirtualMs = toVirtualUtcMs(
    parts.year,
    parts.month,
    parts.day + 1,
    fajrHours,
    fajrMinutes
  )
  const remainingMs = Math.max(0, fajrTomorrowVirtualMs - nowVirtualMs)

  return {
    name: "Fajr",
    time: cleanTimeString(timings.Fajr),
    targetDate: new Date(now.getTime() + remainingMs),
    isTomorrow: true,
    remainingMs,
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

export function formatApiDate(date: Date, timeZone?: string): string {
  const { day, month, year } = getZonedDateParts(date, timeZone)
  return `${String(day).padStart(2, "0")}-${String(month).padStart(2, "0")}-${year}`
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
  language: Language,
  timeZone?: string
): string {
  if (language === "en") {
    return date.readable
  }

  try {
    return new Intl.DateTimeFormat("ar-u-nu-latn", {
      timeZone,
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now)
  } catch {
    return date.readable
  }
}

export function formatMonthYear(
  year: number,
  month: number,
  language: Language
): string {
  const date = new Date(Date.UTC(year, month - 1, 15))
  try {
    return new Intl.DateTimeFormat(
      language === "ar" ? "ar-u-nu-latn" : "en-US",
      {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }
    ).format(date)
  } catch {
    return `${year}-${String(month).padStart(2, "0")}`
  }
}
