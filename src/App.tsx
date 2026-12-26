import { useCallback, useEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { AlertCircleIcon, RefreshIcon } from "@hugeicons/core-free-icons"

import { reverseGeocode } from "@/api/geocoding"
import { AppShell } from "@/components/layout/app-shell"
import { Button } from "@/components/ui/button"
import {
  CityManagerDialog,
  getSavedLocationLabel,
} from "@/features/prayer-times/components/city-manager-dialog"
import { ExtraTimesCard } from "@/features/prayer-times/components/extra-times-card"
import { LocationBar } from "@/features/prayer-times/components/location-bar"
import { MonthlyCalendarDialog } from "@/features/prayer-times/components/monthly-calendar-dialog"
import { NextPrayerCard } from "@/features/prayer-times/components/next-prayer-card"
import { PrayerList } from "@/features/prayer-times/components/prayer-list"
import { PrayerTimesSkeleton } from "@/features/prayer-times/components/prayer-times-skeleton"
import { SettingsDialog } from "@/features/prayer-times/components/settings-dialog"
import { useGeolocation } from "@/hooks/use-geolocation"
import { useLocationName } from "@/hooks/use-location-name"
import { useNow } from "@/hooks/use-now"
import { usePrayerSettings } from "@/hooks/use-prayer-settings"
import { usePrayerTimes } from "@/hooks/use-prayer-times"
import { useLanguage } from "@/i18n/language-provider"
import {
  formatApiDate,
  formatGregorianDate,
  formatHijriDate,
  formatZonedClock,
  getCurrentPrayerPhase,
  getDeviceTimeZone,
  getNextPrayer,
} from "@/lib/prayer-time"
import { cn } from "@/lib/utils"
import type { SavedLocation } from "@/types/prayer"

export function App() {
  const now = useNow()
  const dateKey = formatApiDate(now)
  const { language, t } = useLanguage()
  const [citiesOpen, setCitiesOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const didAutoLocateRef = useRef(false)

  const {
    settings,
    activeLocation,
    isFirstVisit,
    updateSettings,
    selectLocation,
    addSavedLocation,
    removeSavedLocation,
    updateSavedLocationLabel,
  } = usePrayerSettings()

  const { isLocating, error: geoError, requestPosition } = useGeolocation()

  const { isResolving } = useLocationName({
    location: activeLocation,
    language,
    onResolved: updateSavedLocationLabel,
  })

  const { data, dataKey, error, isLoading, isFetching, refetch } =
    usePrayerTimes({
      location: activeLocation.location,
      method: settings.method,
      school: settings.school,
      dateKey,
    })

  const activeTimezone = data?.meta.timezone
  const deviceTimezone = getDeviceTimeZone()
  const showCityLocalTime = Boolean(
    activeTimezone && deviceTimezone && activeTimezone !== deviceTimezone
  )
  const cityLocalTime =
    showCityLocalTime && activeTimezone
      ? formatZonedClock(now, activeTimezone, settings.timeFormat, {
          am: t.am,
          pm: t.pm,
        })
      : undefined

  const nextPrayer = data
    ? getNextPrayer(data.timings, now, activeTimezone)
    : null
  const currentPhase = data
    ? getCurrentPrayerPhase(data.timings, now, activeTimezone)
    : "Isha"
  const hijriLabel = data
    ? formatHijriDate(data.date, language, t.hijriEra)
    : undefined
  const gregorianLabel = data
    ? formatGregorianDate(data.date, now, language, activeTimezone)
    : undefined
  const holidays = data?.date.hijri.holidays?.filter(Boolean)

  const activeLocationLabel = getSavedLocationLabel(
    activeLocation,
    language,
    t.currentLocation
  )

  const handleUseCurrentLocation = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}): Promise<boolean> => {
      const coords = await requestPosition({ silent })
      if (!coords) {
        return false
      }

      const baseEntry: SavedLocation = {
        id: "gps-current",
        name: t.currentLocation,
        isGps: true,
        location: {
          type: "coordinates",
          latitude: coords.latitude,
          longitude: coords.longitude,
          label: t.currentLocation,
        },
      }

      addSavedLocation(baseEntry, true)

      try {
        const resolved = await reverseGeocode(
          coords.latitude,
          coords.longitude,
          language
        )
        updateSavedLocationLabel(
          baseEntry.id,
          language,
          resolved.label,
          resolved.name,
          resolved.country
        )
      } catch {
        // Keep fallback label; useLocationName can retry when language changes.
      }

      return true
    },
    [
      addSavedLocation,
      language,
      requestPosition,
      t.currentLocation,
      updateSavedLocationLabel,
    ]
  )

  useEffect(() => {
    if (!isFirstVisit || didAutoLocateRef.current) {
      return
    }
    didAutoLocateRef.current = true
    void handleUseCurrentLocation({ silent: true })
  }, [handleUseCurrentLocation, isFirstVisit])

  function handleToggleTimeFormat() {
    updateSettings({
      timeFormat: settings.timeFormat === "12h" ? "24h" : "12h",
    })
  }

  return (
    <AppShell
      phase={currentPhase}
      header={
        <LocationBar
          locationLabel={activeLocationLabel}
          isGps={Boolean(activeLocation.isGps)}
          isResolvingName={isResolving}
          timeFormat={settings.timeFormat}
          isLocating={isLocating}
          onOpenCities={() => setCitiesOpen(true)}
          onOpenCalendar={() => setCalendarOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onUseCurrentLocation={() => void handleUseCurrentLocation()}
          onToggleTimeFormat={handleToggleTimeFormat}
        />
      }
    >
      {geoError && !citiesOpen ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive"
        >
          <HugeiconsIcon icon={AlertCircleIcon} className="size-4 shrink-0" />
          <span>{geoError}</span>
        </div>
      ) : null}

      {isLoading ? (
        <PrayerTimesSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="animate-fade-in flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive sm:p-6"
        >
          <p className="flex items-center gap-2">
            <HugeiconsIcon icon={AlertCircleIcon} className="size-4 shrink-0" />
            <span>{error}</span>
          </p>
          <Button variant="outline" size="sm" onClick={refetch}>
            <HugeiconsIcon icon={RefreshIcon} data-icon="inline-start" />
            <span>{t.retry}</span>
          </Button>
        </div>
      ) : data && nextPrayer ? (
        <div
          aria-busy={isFetching}
          className={cn(
            "transition-opacity duration-200 ease-out motion-reduce:transition-none",
            isFetching ? "opacity-40" : "opacity-100"
          )}
        >
          <div
            key={dataKey}
            className="animate-content-in flex flex-col gap-4 sm:gap-6"
          >
            <NextPrayerCard
              nextPrayer={nextPrayer}
              timeFormat={settings.timeFormat}
              gregorianDate={gregorianLabel}
              hijriDate={hijriLabel}
              holidays={holidays}
              cityLocalTime={cityLocalTime}
              timezone={activeTimezone}
              onOpenCalendar={() => setCalendarOpen(true)}
            />
            <PrayerList
              timings={data.timings}
              nextPrayerName={nextPrayer.name}
              timeFormat={settings.timeFormat}
            />
            <ExtraTimesCard
              timings={data.timings}
              timeFormat={settings.timeFormat}
            />
          </div>
        </div>
      ) : null}

      <CityManagerDialog
        open={citiesOpen}
        onOpenChange={setCitiesOpen}
        savedLocations={settings.savedLocations}
        activeLocationId={activeLocation.id}
        isLocating={isLocating}
        geoError={geoError}
        onSelectLocation={selectLocation}
        onAddCity={(city) => addSavedLocation(city, true)}
        onRemoveLocation={removeSavedLocation}
        onUseCurrentLocation={() => handleUseCurrentLocation()}
      />

      <MonthlyCalendarDialog
        open={calendarOpen}
        onOpenChange={setCalendarOpen}
        location={activeLocation.location}
        locationLabel={activeLocationLabel}
        method={settings.method}
        school={settings.school}
        timeFormat={settings.timeFormat}
        timezone={activeTimezone}
        now={now}
      />

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        method={settings.method}
        school={settings.school}
        timeFormat={settings.timeFormat}
        timezone={activeTimezone}
        now={now}
        onChangeMethod={(method) => updateSettings({ method })}
        onChangeSchool={(school) => updateSettings({ school })}
      />
    </AppShell>
  )
}

export default App
