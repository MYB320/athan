import { useEffect, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Delete02Icon,
  Gps01Icon,
  Location01Icon,
  PlusSignIcon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"

import {
  formatPlaceLabel,
  searchCities,
  type CitySearchResult,
} from "@/api/geocoding"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useLanguage } from "@/i18n/language-provider"
import { cn } from "@/lib/utils"
import type { SavedLocation } from "@/types/prayer"

type CityManagerDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  savedLocations: SavedLocation[]
  activeLocationId: string
  isLocating: boolean
  geoError: string | null
  onSelectLocation: (id: string) => void
  onAddCity: (city: SavedLocation) => void
  onRemoveLocation: (id: string) => void
  onUseCurrentLocation: () => Promise<boolean>
}

export function getSavedLocationLabel(
  item: SavedLocation,
  language: "en" | "ar",
  currentLocationFallback: string
): string {
  const localized = item.labels?.[language]?.trim()
  if (localized) {
    return localized
  }

  if (item.isGps) {
    return currentLocationFallback
  }

  if (item.country) {
    return formatPlaceLabel(item.name, item.country, language)
  }

  return item.name || item.location.label || currentLocationFallback
}

export function CityManagerDialog({
  open,
  onOpenChange,
  savedLocations,
  activeLocationId,
  isLocating,
  geoError,
  onSelectLocation,
  onAddCity,
  onRemoveLocation,
  onUseCurrentLocation,
}: CityManagerDialogProps) {
  const { language, t } = useLanguage()
  const [query, setQuery] = useState("")
  const [searchState, setSearchState] = useState<{
    key: string
    results: CitySearchResult[]
    isSearching: boolean
    error: string | null
  }>({
    key: "",
    results: [],
    isSearching: false,
    error: null,
  })

  const trimmedQuery = query.trim()
  const shouldSearch = open && trimmedQuery.length >= 2
  const activeSearchKey = shouldSearch ? `${language}|${trimmedQuery}` : ""

  useEffect(() => {
    if (!activeSearchKey) {
      return
    }

    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setSearchState({
        key: activeSearchKey,
        results: [],
        isSearching: true,
        error: null,
      })

      searchCities(trimmedQuery, language, controller.signal)
        .then((items) => {
          if (controller.signal.aborted) {
            return
          }
          setSearchState({
            key: activeSearchKey,
            results: items,
            isSearching: false,
            error: null,
          })
        })
        .catch(() => {
          if (controller.signal.aborted) {
            return
          }
          setSearchState({
            key: activeSearchKey,
            results: [],
            isSearching: false,
            error: t.searchError,
          })
        })
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [activeSearchKey, language, t.searchError, trimmedQuery])

  const isStale = searchState.key !== activeSearchKey
  const isSearching = shouldSearch && (isStale || searchState.isSearching)
  const searchError = shouldSearch && !isStale ? searchState.error : null
  const results = shouldSearch && !isStale ? searchState.results : []

  function handlePickResult(result: CitySearchResult) {
    const id = `city-${result.id}`
    const label = formatPlaceLabel(result.name, result.country, language)

    onAddCity({
      id,
      name: result.name,
      country: result.country,
      region: result.admin1,
      labels: {
        [language]: label,
      },
      location: {
        type: "coordinates",
        latitude: result.latitude,
        longitude: result.longitude,
        label,
      },
    })

    setQuery("")
    onOpenChange(false)
  }

  function handleSelectSaved(id: string) {
    onSelectLocation(id)
    onOpenChange(false)
  }

  async function handleGpsClick() {
    const ok = await onUseCurrentLocation()
    if (ok) {
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-4 max-h-[85svh] translate-y-0 gap-4 overflow-y-auto p-4 sm:top-1/2 sm:-translate-y-1/2 sm:gap-5 sm:p-6">
        <DialogHeader>
          <DialogTitle>{t.manageLocations}</DialogTitle>
          <DialogDescription>{t.manageLocationsDescription}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="relative">
            <HugeiconsIcon
              icon={Search01Icon}
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.searchCityPlaceholder}
              className="h-11 ps-9 sm:h-9"
              autoFocus
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleGpsClick}
            disabled={isLocating}
            className="h-11 w-full justify-start gap-2 sm:h-8"
          >
            <HugeiconsIcon icon={Gps01Icon} className="size-4 text-primary" />
            <span>{isLocating ? t.locating : t.useCurrentLocation}</span>
          </Button>

          {geoError ? (
            <p role="alert" className="text-xs text-destructive">
              {geoError}
            </p>
          ) : null}
        </div>

        {trimmedQuery.length >= 2 ? (
          <div className="flex flex-col gap-1.5">
            {isSearching ? (
              <div
                role="status"
                aria-busy="true"
                aria-label={t.searching}
                className="divide-y divide-border overflow-hidden rounded-xl border border-border"
              >
                <span className="sr-only">{t.searching}</span>
                {[0, 1, 2].map((index) => (
                  <div
                    key={index}
                    className="flex min-h-12 items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <Skeleton className="h-3.5 w-32 rounded-md" />
                      <Skeleton className="h-3 w-20 rounded-md" />
                    </div>
                    <Skeleton className="size-4 shrink-0 rounded-full" />
                  </div>
                ))}
              </div>
            ) : searchError ? (
              <p className="px-2 py-3 text-center text-xs text-destructive">
                {searchError}
              </p>
            ) : results.length === 0 ? (
              <p className="px-2 py-3 text-center text-xs text-muted-foreground">
                {t.noResults}
              </p>
            ) : (
              <div className="max-h-56 divide-y divide-border overflow-y-auto rounded-xl border border-border">
                {results.map((result) => {
                  const id = `city-${result.id}`
                  const isSaved = savedLocations.some((item) => item.id === id)
                  const subParts = [result.admin1, result.country].filter(
                    Boolean
                  )

                  return (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => handlePickResult(result)}
                      className="flex min-h-12 w-full items-center justify-between gap-3 px-3.5 py-2.5 text-start text-sm transition-colors hover:bg-muted active:bg-muted"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium">
                          {result.name}
                        </div>
                        {subParts.length > 0 ? (
                          <div className="truncate text-xs text-muted-foreground">
                            {subParts.join(language === "ar" ? "، " : ", ")}
                          </div>
                        ) : null}
                      </div>

                      <HugeiconsIcon
                        icon={isSaved ? Tick02Icon : PlusSignIcon}
                        className={cn(
                          "size-4 shrink-0",
                          isSaved ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{t.savedCities}</span>
              <span>{t.typeToSearch}</span>
            </div>

            <div className="max-h-60 divide-y divide-border overflow-y-auto rounded-xl border border-border">
              {savedLocations.map((item) => {
                const isActive = item.id === activeLocationId
                const label = getSavedLocationLabel(
                  item,
                  language,
                  t.currentLocation
                )

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex min-h-12 items-center justify-between gap-2 px-3 py-2 transition-colors",
                      isActive && "bg-primary/10"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectSaved(item.id)}
                      className="flex min-h-8 min-w-0 flex-1 items-center gap-2.5 text-start text-sm"
                    >
                      <HugeiconsIcon
                        icon={item.isGps ? Gps01Icon : Location01Icon}
                        className={cn(
                          "size-4 shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                      <span
                        className={cn(
                          "truncate",
                          isActive && "font-medium text-primary"
                        )}
                      >
                        {label}
                      </span>
                      {item.isGps ? (
                        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {t.currentLocationBadge}
                        </span>
                      ) : null}
                    </button>

                    <div className="flex items-center gap-1">
                      {isActive ? (
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          className="size-4 text-primary"
                        />
                      ) : null}
                      {savedLocations.length > 1 ? (
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => onRemoveLocation(item.id)}
                          aria-label={t.removeCity}
                          className="size-9 text-muted-foreground hover:text-destructive sm:size-6"
                        >
                          <HugeiconsIcon icon={Delete02Icon} />
                        </Button>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
