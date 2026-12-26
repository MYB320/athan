import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  Calendar03Icon,
  Gps01Icon,
  Location01Icon,
  Moon02Icon,
  Mosque01Icon,
  Settings01Icon,
  Sun02Icon,
  TranslationIcon,
} from "@hugeicons/core-free-icons"

import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/i18n/language-provider"

type LocationBarProps = {
  locationLabel: string
  isGps: boolean
  isResolvingName: boolean
  isLocating: boolean
  onOpenCities: () => void
  onOpenCalendar: () => void
  onOpenSettings: () => void
  onUseCurrentLocation: () => void
}

export function LocationBar({
  locationLabel,
  isGps,
  isResolvingName,
  isLocating,
  onOpenCities,
  onOpenCalendar,
  onOpenSettings,
  onUseCurrentLocation,
}: LocationBarProps) {
  const { language, t, toggleLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)

  function handleToggleTheme() {
    setTheme(isDark ? "light" : "dark")
  }

  return (
    <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex items-center justify-between gap-3 sm:min-w-0">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <HugeiconsIcon icon={Mosque01Icon} className="size-5" />
          </div>

          <div className="min-w-0">
            <h1 className="truncate font-heading text-lg leading-tight font-semibold tracking-tight">
              {t.appName}
            </h1>
            <div className="hidden max-w-full items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={onOpenCities}
                className="group flex max-w-full items-center gap-1 rounded-md text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <HugeiconsIcon
                  icon={isGps ? Gps01Icon : Location01Icon}
                  className="size-3.5 shrink-0 text-primary"
                />
                <span
                  key={isResolvingName ? "resolving" : locationLabel}
                  className="animate-fade-in truncate"
                >
                  {isResolvingName ? t.resolvingLocation : locationLabel}
                </span>
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  className="size-3 shrink-0 opacity-60 transition-opacity group-hover:opacity-100"
                />
              </button>
              <button
                type="button"
                onClick={onUseCurrentLocation}
                disabled={isLocating}
                aria-label={isLocating ? t.locating : t.useCurrentLocation}
                title={isLocating ? t.locating : t.useCurrentLocation}
                className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-primary disabled:opacity-50"
              >
                <HugeiconsIcon icon={Gps01Icon} className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:hidden">
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-xl bg-card/70 px-2.5"
            onClick={onOpenCalendar}
            aria-label={t.monthlyCalendar}
          >
            <HugeiconsIcon
              icon={Calendar03Icon}
              data-icon="inline-start"
              className="text-primary"
            />
            <span>{t.calendar}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-9 px-2.5"
            onClick={toggleLanguage}
            aria-label={t.switchLanguageLabel}
          >
            <HugeiconsIcon icon={TranslationIcon} data-icon="inline-start" />
            <span>{language === "en" ? "ع" : "EN"}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-9"
            onClick={handleToggleTheme}
            aria-label={t.toggleTheme}
            title={t.toggleTheme}
          >
            <HugeiconsIcon icon={isDark ? Sun02Icon : Moon02Icon} />
          </Button>
        </div>
      </div>

      <div className="flex w-full items-center gap-1.5 sm:hidden">
        <button
          type="button"
          onClick={onOpenCities}
          className="flex min-h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-start text-sm transition-colors active:bg-muted"
        >
          <span className="flex min-w-0 items-center gap-2">
            <HugeiconsIcon
              icon={isGps ? Gps01Icon : Location01Icon}
              className="size-4 shrink-0 text-primary"
            />
            <span
              key={isResolvingName ? "resolving" : locationLabel}
              className="animate-fade-in truncate font-medium"
            >
              {isResolvingName ? t.resolvingLocation : locationLabel}
            </span>
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            className="size-4 shrink-0 text-muted-foreground"
          />
        </button>

        <Button
          variant="outline"
          size="icon"
          className="size-10 shrink-0 rounded-xl bg-card/70"
          onClick={onUseCurrentLocation}
          disabled={isLocating}
          aria-label={isLocating ? t.locating : t.useCurrentLocation}
          title={isLocating ? t.locating : t.useCurrentLocation}
        >
          <HugeiconsIcon icon={Gps01Icon} className="text-primary" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          className="size-10 shrink-0 rounded-xl bg-card/70"
          onClick={onOpenSettings}
          aria-label={t.settings}
          title={t.settings}
        >
          <HugeiconsIcon icon={Settings01Icon} />
        </Button>
      </div>

      <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
        <Button
          variant="outline"
          size="sm"
          className="bg-card/70"
          onClick={onOpenCalendar}
          aria-label={t.monthlyCalendar}
        >
          <HugeiconsIcon
            icon={Calendar03Icon}
            data-icon="inline-start"
            className="text-primary"
          />
          <span>{t.calendar}</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleLanguage}
          aria-label={t.switchLanguageLabel}
        >
          <HugeiconsIcon icon={TranslationIcon} data-icon="inline-start" />
          <span>{t.toggleLanguageText}</span>
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenSettings}
          aria-label={t.settings}
          title={t.settings}
        >
          <HugeiconsIcon icon={Settings01Icon} />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleToggleTheme}
          aria-label={t.toggleTheme}
          title={t.toggleTheme}
        >
          <HugeiconsIcon icon={isDark ? Sun02Icon : Moon02Icon} />
        </Button>
      </div>
    </div>
  )
}
