import type {
  AsrSchool,
  CalculationMethodOption,
  ObligatoryPrayerName,
  PrayerName,
  PrayerSettings,
  SavedLocation,
} from "@/types/prayer"

export const ALADHAN_API_BASE_URL = "https://api.aladhan.com/v1"

export const DISPLAYED_PRAYERS: readonly PrayerName[] = [
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
]

export const OBLIGATORY_PRAYERS: readonly ObligatoryPrayerName[] = [
  "Fajr",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
]

export const PRAYER_LABELS: Record<PrayerName, { en: string; ar: string }> = {
  Fajr: { en: "Fajr", ar: "الفجر" },
  Sunrise: { en: "Sunrise", ar: "الشروق" },
  Dhuhr: { en: "Dhuhr", ar: "الظهر" },
  Asr: { en: "Asr", ar: "العصر" },
  Maghrib: { en: "Maghrib", ar: "المغرب" },
  Isha: { en: "Isha", ar: "العشاء" },
}

export const CALCULATION_METHODS: readonly CalculationMethodOption[] = [
  { id: 3, name: "Muslim World League", shortName: "MWL" },
  { id: 2, name: "Islamic Society of North America", shortName: "ISNA" },
  { id: 5, name: "Egyptian General Authority of Survey", shortName: "Egypt" },
  { id: 4, name: "Umm Al-Qura University, Makkah", shortName: "Makkah" },
  {
    id: 1,
    name: "University of Islamic Sciences, Karachi",
    shortName: "Karachi",
  },
  { id: 7, name: "Institute of Geophysics, Tehran", shortName: "Tehran" },
  { id: 0, name: "Shia Ithna-Ashari (Jafari)", shortName: "Jafari" },
  { id: 8, name: "Gulf Region", shortName: "Gulf" },
  { id: 9, name: "Kuwait", shortName: "Kuwait" },
  { id: 10, name: "Qatar", shortName: "Qatar" },
  { id: 11, name: "Majlis Ugama Islam Singapura", shortName: "MUIS" },
  { id: 12, name: "Union Organization Islamic de France", shortName: "UOIF" },
  { id: 13, name: "Diyanet İşleri Başkanlığı, Turkey", shortName: "Diyanet" },
  {
    id: 14,
    name: "Spiritual Administration of Muslims of Russia",
    shortName: "Russia",
  },
  { id: 15, name: "Moonsighting Committee Worldwide", shortName: "Moonsighting" },
  { id: 16, name: "Dubai", shortName: "Dubai" },
  { id: 17, name: "Jabatan Kemajuan Islam Malaysia", shortName: "JAKIM" },
  { id: 18, name: "Tunisia", shortName: "Tunisia" },
  { id: 19, name: "Algeria", shortName: "Algeria" },
  { id: 20, name: "Kementerian Agama Indonesia", shortName: "KEMENAG" },
  { id: 21, name: "Morocco", shortName: "Morocco" },
  { id: 22, name: "Comunidade Islamica de Lisboa", shortName: "Lisbon" },
  {
    id: 23,
    name: "Ministry of Awqaf, Jordan",
    shortName: "Jordan",
  },
]

export const ASR_SCHOOLS: readonly { id: AsrSchool; label: string }[] = [
  { id: 0, label: "Standard (Shafi / Maliki / Hanbali)" },
  { id: 1, label: "Hanafi" },
]

export const DEFAULT_SAVED_LOCATION: SavedLocation = {
  id: "default-makkah",
  location: {
    type: "city",
    city: "Makkah",
    country: "Saudi Arabia",
    label: "Makkah, Saudi Arabia",
  },
  name: "Makkah",
  country: "Saudi Arabia",
  labels: {
    en: "Makkah, Saudi Arabia",
    ar: "مكة المكرمة، السعودية",
  },
}

export const DEFAULT_PRAYER_SETTINGS: PrayerSettings = {
  location: DEFAULT_SAVED_LOCATION.location,
  activeLocationId: DEFAULT_SAVED_LOCATION.id,
  savedLocations: [DEFAULT_SAVED_LOCATION],
  method: 4,
  school: 0,
  timeFormat: "12h",
}

export const PRAYER_SETTINGS_STORAGE_KEY = "athan-prayer-settings"
