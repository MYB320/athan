import type { Language } from "@/i18n/translations"

const OPEN_METEO_GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
const BIGDATACLOUD_REVERSE_URL =
  "https://api.bigdatacloud.net/data/reverse-geocode-client"

export type CitySearchResult = {
  id: number
  name: string
  latitude: number
  longitude: number
  country?: string
  admin1?: string
  country_code?: string
  timezone?: string
}

type OpenMeteoSearchResponse = {
  results?: CitySearchResult[]
}

type BigDataCloudReverseResponse = {
  city?: string
  locality?: string
  principalSubdivision?: string
  countryName?: string
  countryCode?: string
}

export type ReverseGeocodeResult = {
  name: string
  country?: string
  label: string
}

export function formatPlaceLabel(
  name: string,
  country: string | undefined,
  language: Language
): string {
  const cleanName = name.trim()
  const cleanCountry = country?.trim()
  if (!cleanCountry || cleanCountry === cleanName) {
    return cleanName
  }

  const separator = language === "ar" ? "، " : ", "
  return `${cleanName}${separator}${cleanCountry}`
}

export async function searchCities(
  query: string,
  language: Language,
  signal?: AbortSignal
): Promise<CitySearchResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) {
    return []
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: "6",
    language,
    format: "json",
  })

  const response = await fetch(`${OPEN_METEO_GEOCODING_URL}?${params}`, {
    signal,
  })

  if (!response.ok) {
    throw new Error(`City search failed (${response.status})`)
  }

  const payload = (await response.json()) as OpenMeteoSearchResponse
  return payload.results ?? []
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
  language: Language,
  signal?: AbortSignal
): Promise<ReverseGeocodeResult> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    localityLanguage: language,
  })

  const response = await fetch(`${BIGDATACLOUD_REVERSE_URL}?${params}`, {
    signal,
  })

  if (!response.ok) {
    throw new Error(`Reverse geocoding failed (${response.status})`)
  }

  const payload = (await response.json()) as BigDataCloudReverseResponse
  const name =
    payload.city?.trim() ||
    payload.locality?.trim() ||
    payload.principalSubdivision?.trim() ||
    ""
  const country = payload.countryName?.trim() || undefined

  if (!name && !country) {
    throw new Error("No location name found")
  }

  const resolvedName = name || country || ""
  return {
    name: resolvedName,
    country: name ? country : undefined,
    label: formatPlaceLabel(resolvedName, name ? country : undefined, language),
  }
}
