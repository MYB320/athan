export type Language = "en" | "ar"
export type Direction = "ltr" | "rtl"

export type TranslationDict = {
  appName: string
  documentTitle: string
  useGps: string
  locating: string
  currentLocation: string
  defaultLocation: string
  hour12: string
  hour24: string
  am: string
  pm: string
  nextPrayer: string
  tomorrow: string
  atTime: string
  dailyPrayerTimes: string
  loading: string
  retry: string
  fetchError: string
  geolocationUnsupported: string
  geolocationError: string
  apiSource: string
  hijriEra: string
  switchLanguageLabel: string
  toggleLanguageText: string
  toggleTheme: string
  cities: string
  manageLocations: string
  manageLocationsDescription: string
  searchCityPlaceholder: string
  searching: string
  noResults: string
  searchError: string
  savedCities: string
  useCurrentLocation: string
  currentLocationBadge: string
  resolvingLocation: string
  removeCity: string
  active: string
  typeToSearch: string
  asrSchools: {
    standard: string
    hanafi: string
  }
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    appName: "Athan",
    documentTitle: "Athan — Prayer Times",
    useGps: "Use GPS",
    locating: "Locating...",
    currentLocation: "Current location",
    defaultLocation: "Makkah, Saudi Arabia",
    hour12: "12h",
    hour24: "24h",
    am: "AM",
    pm: "PM",
    nextPrayer: "Next prayer",
    tomorrow: "(tomorrow)",
    atTime: "at",
    dailyPrayerTimes: "Daily prayer times",
    loading: "Loading prayer times...",
    retry: "Retry",
    fetchError: "Failed to load prayer times.",
    geolocationUnsupported: "Geolocation is not supported by your browser.",
    geolocationError: "Unable to retrieve your location.",
    apiSource: "AlAdhan Prayer Times API",
    hijriEra: "AH",
    switchLanguageLabel: "Switch language to Arabic",
    toggleLanguageText: "العربية",
    toggleTheme: "Toggle theme",
    cities: "Cities",
    manageLocations: "Cities & Location",
    manageLocationsDescription:
      "Use your current GPS location or search to add and switch between cities.",
    searchCityPlaceholder: "Search for a city...",
    searching: "Searching...",
    noResults: "No matching cities found.",
    searchError: "Unable to search cities right now.",
    savedCities: "Saved cities",
    useCurrentLocation: "Use current location (GPS)",
    currentLocationBadge: "GPS",
    resolvingLocation: "Finding location name...",
    removeCity: "Remove city",
    active: "Active",
    typeToSearch: "Type at least 2 characters to search.",
    asrSchools: {
      standard: "Standard (Shafi / Maliki / Hanbali)",
      hanafi: "Hanafi",
    },
  },
  ar: {
    appName: "الأذان",
    documentTitle: "الأذان — مواقيت الصلاة",
    useGps: "تحديد الموقع",
    locating: "جارٍ التحديد...",
    currentLocation: "موقعي الحالي",
    defaultLocation: "مكة المكرمة، السعودية",
    hour12: "12س",
    hour24: "24س",
    am: "ص",
    pm: "م",
    nextPrayer: "الصلاة القادمة",
    tomorrow: "(غداً)",
    atTime: "في",
    dailyPrayerTimes: "مواقيت الصلاة اليومية",
    loading: "جارٍ تحميل مواقيت الصلاة...",
    retry: "إعادة المحاولة",
    fetchError: "تعذر تحميل مواقيت الصلاة.",
    geolocationUnsupported: "المتصفح لا يدعم تحديد الموقع الجغرافي.",
    geolocationError: "تعذر تحديد موقعك الحالي.",
    apiSource: "واجهة الأذان لمواقيت الصلاة",
    hijriEra: "هـ",
    switchLanguageLabel: "تغيير اللغة إلى الإنجليزية",
    toggleLanguageText: "EN",
    toggleTheme: "تبديل المظهر",
    cities: "المدن",
    manageLocations: "المدن والموقع",
    manageLocationsDescription:
      "استخدم موقعك الحالي عبر GPS أو ابحث لإضافة مدن جديدة والتبديل بينها.",
    searchCityPlaceholder: "ابحث عن مدينة...",
    searching: "جارٍ البحث...",
    noResults: "لم يتم العثور على مدن مطابقة.",
    searchError: "تعذر البحث عن المدن حالياً.",
    savedCities: "المدن المحفوظة",
    useCurrentLocation: "استخدام موقعي الحالي (GPS)",
    currentLocationBadge: "GPS",
    resolvingLocation: "جارٍ تحديد اسم الموقع...",
    removeCity: "حذف المدينة",
    active: "نشط",
    typeToSearch: "اكتب حرفين على الأقل للبحث.",
    asrSchools: {
      standard: "الجمهور (الشافعي / المالكي / الحنبلي)",
      hanafi: "الحنفي",
    },
  },
}

export function getDirection(language: Language): Direction {
  return language === "ar" ? "rtl" : "ltr"
}
