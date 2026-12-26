export type PrayerName = "Fajr" | "Sunrise" | "Dhuhr" | "Asr" | "Maghrib" | "Isha"

export type ObligatoryPrayerName = Exclude<PrayerName, "Sunrise">

export type AlAdhanTimings = {
  Fajr: string
  Sunrise: string
  Dhuhr: string
  Asr: string
  Sunset: string
  Maghrib: string
  Isha: string
  Imsak: string
  Midnight: string
  Firstthird: string
  Lastthird: string
}

export type AlAdhanCalendarDate = {
  date: string
  format: string
  day: string
  weekday: {
    en: string
    ar?: string
  }
  month: {
    number: number
    en: string
    ar?: string
  }
  year: string
  designation: {
    abbreviated: string
    expanded: string
  }
  holidays?: string[]
}

export type AlAdhanDate = {
  readable: string
  timestamp: string
  gregorian: AlAdhanCalendarDate
  hijri: AlAdhanCalendarDate
}

export type AlAdhanMeta = {
  latitude: number
  longitude: number
  timezone: string
  method: {
    id: number
    name: string
    params: Record<string, number | string>
    location: {
      latitude: number
      longitude: number
    }
  }
  latitudeAdjustmentMethod: string
  midnightMode: string
  school: string
  offset: Record<string, number>
}

export type PrayerTimesData = {
  timings: AlAdhanTimings
  date: AlAdhanDate
  meta: AlAdhanMeta
}

export type AlAdhanResponse<T> = {
  code: number
  status: string
  data: T
}

export type AsrSchool = 0 | 1

export type CalculationMethodId =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23

export type CalculationMethodOption = {
  id: CalculationMethodId
  name: string
  shortName: string
}

export type PrayerLocation =
  | {
      type: "city"
      city: string
      country: string
      label?: string
    }
  | {
      type: "coordinates"
      latitude: number
      longitude: number
      label?: string
    }

export type SavedLocation = {
  id: string
  location: PrayerLocation
  name: string
  country?: string
  region?: string
  isGps?: boolean
  labels?: Partial<Record<"en" | "ar", string>>
}

export type TimeFormat = "12h" | "24h"

export type PrayerSettings = {
  location: PrayerLocation
  activeLocationId: string
  savedLocations: SavedLocation[]
  method: CalculationMethodId
  school: AsrSchool
  timeFormat: TimeFormat
}

export type NextPrayerInfo = {
  name: ObligatoryPrayerName
  time: string
  targetDate: Date
  isTomorrow: boolean
  remainingMs: number
}
