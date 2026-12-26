import { HugeiconsIcon } from "@hugeicons/react"

import { DISPLAYED_PRAYERS, PRAYER_LABELS } from "@/constants/prayer"
import { PRAYER_ICONS } from "@/features/prayer-times/prayer-icons"
import { useLanguage } from "@/i18n/language-provider"
import { formatPrayerTime } from "@/lib/prayer-time"
import { cn } from "@/lib/utils"
import type {
  AlAdhanTimings,
  ObligatoryPrayerName,
  TimeFormat,
} from "@/types/prayer"

type PrayerListProps = {
  timings: AlAdhanTimings
  nextPrayerName: ObligatoryPrayerName
  timeFormat: TimeFormat
}

export function PrayerList({
  timings,
  nextPrayerName,
  timeFormat,
}: PrayerListProps) {
  const { language, t } = useLanguage()
  const secondaryDir = language === "ar" ? "ltr" : "rtl"

  return (
    <section
      aria-label={t.dailyPrayerTimes}
      className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-card/80 text-card-foreground shadow-sm backdrop-blur-md"
    >
      {DISPLAYED_PRAYERS.map((prayer) => {
        const isNext = prayer === nextPrayerName
        const isSunrise = prayer === "Sunrise"
        const label = PRAYER_LABELS[prayer]
        const primaryLabel = language === "ar" ? label.ar : label.en
        const secondaryLabel = language === "ar" ? label.en : label.ar

        return (
          <div
            key={prayer}
            className={cn(
              "flex min-h-14 items-center justify-between gap-3 px-4 py-3.5 text-sm transition-colors sm:min-h-0 sm:gap-4 sm:px-5",
              isNext && "bg-primary/10 font-medium text-primary",
              isSunrise && "text-muted-foreground"
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <HugeiconsIcon
                icon={PRAYER_ICONS[prayer]}
                className={cn(
                  "size-4 shrink-0",
                  isNext ? "text-primary" : "text-muted-foreground"
                )}
              />
              <div className="flex min-w-0 items-baseline gap-2.5 sm:gap-3">
                <span
                  className={cn(
                    "truncate text-[15px]",
                    isNext && "font-semibold"
                  )}
                >
                  {primaryLabel}
                </span>
                <span
                  className={cn(
                    "shrink-0 text-xs font-normal text-muted-foreground",
                    isNext && "text-primary/70"
                  )}
                  dir={secondaryDir}
                >
                  {secondaryLabel}
                </span>
              </div>
            </div>

            <span
              className={cn(
                "shrink-0 font-mono text-[15px] whitespace-nowrap tabular-nums",
                isNext && "font-semibold"
              )}
            >
              {formatPrayerTime(timings[prayer], timeFormat, {
                am: t.am,
                pm: t.pm,
              })}
            </span>
          </div>
        )
      })}
    </section>
  )
}
