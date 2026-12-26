import { useCallback, useEffect, useState } from "react"

import {
  DEFAULT_PRAYER_SETTINGS,
  DEFAULT_SAVED_LOCATION,
  PRAYER_SETTINGS_STORAGE_KEY,
} from "@/constants/prayer"
import type { Language } from "@/i18n/translations"
import type {
  PrayerLocation,
  PrayerSettings,
  SavedLocation,
} from "@/types/prayer"

function createMigratedLocation(location: PrayerLocation): SavedLocation {
  if (location.type === "coordinates") {
    return {
      id: "gps-current",
      location,
      name: location.label || "Current location",
      isGps: true,
    }
  }

  if (
    location.city === "Makkah" &&
    location.country === "Saudi Arabia"
  ) {
    return DEFAULT_SAVED_LOCATION
  }

  return {
    id: `city-${location.city.toLowerCase()}-${location.country.toLowerCase()}`,
    location,
    name: location.city,
    country: location.country,
  }
}

function readStoredSettings(): PrayerSettings {
  try {
    const raw = window.localStorage.getItem(PRAYER_SETTINGS_STORAGE_KEY)
    if (!raw) {
      return DEFAULT_PRAYER_SETTINGS
    }

    const parsed = JSON.parse(raw) as Partial<PrayerSettings>
    if (!parsed || typeof parsed !== "object") {
      return DEFAULT_PRAYER_SETTINGS
    }

    const hasSavedList =
      Array.isArray(parsed.savedLocations) && parsed.savedLocations.length > 0

    if (!hasSavedList) {
      const migrated = createMigratedLocation(
        parsed.location ?? DEFAULT_PRAYER_SETTINGS.location
      )
      return {
        ...DEFAULT_PRAYER_SETTINGS,
        ...parsed,
        location: migrated.location,
        activeLocationId: migrated.id,
        savedLocations: [migrated],
      }
    }

    const savedLocations = parsed.savedLocations as SavedLocation[]
    const active =
      savedLocations.find((item) => item.id === parsed.activeLocationId) ??
      savedLocations[0]

    return {
      ...DEFAULT_PRAYER_SETTINGS,
      ...parsed,
      location: active.location,
      activeLocationId: active.id,
      savedLocations,
    }
  } catch {
    return DEFAULT_PRAYER_SETTINGS
  }
}

function hasStoredPrayerSettings(): boolean {
  try {
    return window.localStorage.getItem(PRAYER_SETTINGS_STORAGE_KEY) !== null
  } catch {
    return false
  }
}

export function usePrayerSettings() {
  const [isFirstVisit] = useState<boolean>(() => !hasStoredPrayerSettings())
  const [settings, setSettings] = useState<PrayerSettings>(readStoredSettings)

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PRAYER_SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      )
    } catch {
      // Ignore storage quota or privacy mode failures.
    }
  }, [settings])

  const updateSettings = useCallback((partial: Partial<PrayerSettings>) => {
    setSettings((current) => ({ ...current, ...partial }))
  }, [])

  const selectLocation = useCallback((id: string) => {
    setSettings((current) => {
      const target = current.savedLocations.find((item) => item.id === id)
      if (!target) {
        return current
      }

      return {
        ...current,
        activeLocationId: target.id,
        location: target.location,
      }
    })
  }, [])

  const addSavedLocation = useCallback(
    (entry: SavedLocation, makeActive = true) => {
      setSettings((current) => {
        const existingIndex = current.savedLocations.findIndex(
          (item) => item.id === entry.id
        )

        const savedLocations =
          existingIndex >= 0
            ? current.savedLocations.map((item, idx) =>
                idx === existingIndex ? entry : item
              )
            : [entry, ...current.savedLocations]

        return {
          ...current,
          savedLocations,
          activeLocationId: makeActive ? entry.id : current.activeLocationId,
          location: makeActive ? entry.location : current.location,
        }
      })
    },
    []
  )

  const removeSavedLocation = useCallback((id: string) => {
    setSettings((current) => {
      if (current.savedLocations.length <= 1) {
        return current
      }

      const savedLocations = current.savedLocations.filter(
        (item) => item.id !== id
      )
      if (savedLocations.length === 0) {
        return current
      }

      const removedActive = current.activeLocationId === id
      const nextActive = removedActive
        ? savedLocations[0]
        : (savedLocations.find((item) => item.id === current.activeLocationId) ??
          savedLocations[0])

      return {
        ...current,
        savedLocations,
        activeLocationId: nextActive.id,
        location: nextActive.location,
      }
    })
  }, [])

  const updateSavedLocationLabel = useCallback(
    (
      id: string,
      language: Language,
      label: string,
      name?: string,
      country?: string
    ) => {
      setSettings((current) => {
        const savedLocations = current.savedLocations.map((item) => {
          if (item.id !== id) {
            return item
          }

          return {
            ...item,
            name: name ?? item.name,
            country: country ?? item.country,
            labels: {
              ...item.labels,
              [language]: label,
            },
            location: {
              ...item.location,
              label,
            },
          }
        })

        const nextActive = savedLocations.find(
          (item) => item.id === current.activeLocationId
        )

        return {
          ...current,
          savedLocations,
          location: nextActive?.location ?? current.location,
        }
      })
    },
    []
  )

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_PRAYER_SETTINGS)
  }, [])

  const activeLocation =
    settings.savedLocations.find(
      (item) => item.id === settings.activeLocationId
    ) ?? settings.savedLocations[0]

  return {
    settings,
    activeLocation,
    isFirstVisit,
    updateSettings,
    selectLocation,
    addSavedLocation,
    removeSavedLocation,
    updateSavedLocationLabel,
    resetSettings,
  }
}
