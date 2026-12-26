import { HugeiconsIcon } from "@hugeicons/react"
import {
  Calendar03Icon,
  Clock01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons"

import { PRAYER_LABELS } from "@/constants/prayer"
import { PRAYER_ICONS } from "@/features/prayer-times/prayer-icons"
import { useLanguage } from "@/i18n/language-provider"
import { formatCountdown, formatPrayerTime } from "@/lib/prayer-time"
import type { NextPrayerInfo, TimeFormat } from "@/types/prayer"

type NextPrayerCardProps = {
  nextPrayer: NextPrayerInfo
  timeFormat: TimeFormat
  hijriDate?: string
  gregorianDate?: string
  holidays?: string[]
  cityLocalTime?: string
  timezone?: string
  onOpenCalendar?: () => void
}

export function NextPrayerCard({
  nextPrayer,
  timeFormat,
  hijriDate,
  gregorianDate,
  holidays,
  cityLocalTime,
  timezone,
  onOpenCalendar,
}: NextPrayerCardProps) {
  const { language, t } = useLanguage()
  const label = PRAYER_LABELS[nextPrayer.name]
  const prayerIcon = PRAYER_ICONS[nextPrayer.name]
  const primaryLabel = language === "ar" ? label.ar : label.en
  const secondaryLabel = language === "ar" ? label.en : label.ar
  const secondaryDir = language === "ar" ? "ltr" : "rtl"
  const dateText = [gregorianDate, hijriDate].filter(Boolean).join(" · ")

  return (
    <section
      aria-label={t.nextPrayer}
      className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/80 p-4 text-card-foreground shadow-sm backdrop-blur-md sm:gap-3 sm:p-6"
    >
      <div className="flex flex-col gap-1.5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium text-primary sm:font-normal sm:text-muted-foreground">
            <HugeiconsIcon
              icon={Clock01Icon}
              className="size-3.5 text-primary"
            />
            <span>
              {t.nextPrayer}
              {nextPrayer.isTomorrow ? ` ${t.tomorrow}` : ""}
            </span>
          </span>
          {cityLocalTime ? (
            <span
              title={timezone}
              className="inline-flex items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5 text-[11px] text-muted-foreground"
            >
              <span>{t.localTimeBadge}:</span>
              <span className="font-mono tabular-nums" dir="ltr">
                {cityLocalTime}
              </span>
            </span>
          ) : null}
        </div>
        {dateText ? (
          onOpenCalendar ? (
            <button
              type="button"
              onClick={onOpenCalendar}
              title={t.monthlyCalendar}
              className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2.5 py-1 text-start text-foreground/80 transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            >
              <HugeiconsIcon
                icon={Calendar03Icon}
                className="size-3.5 shrink-0 text-primary"
              />
              <span className="truncate">{dateText}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <HugeiconsIcon
                icon={Calendar03Icon}
                className="size-3.5 shrink-0"
              />
              <span className="truncate">{dateText}</span>
            </span>
          )
        ) : null}
      </div>

      {holidays && holidays.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {holidays.map((holiday) => (
            <span
              key={holiday}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary"
            >
              <HugeiconsIcon icon={SparklesIcon} className="size-3 shrink-0" />
              <span>{holiday}</span>
            </span>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <HugeiconsIcon icon={prayerIcon} className="size-6" />
          </div>
          <div className="flex min-w-0 items-baseline gap-2.5 sm:gap-3">
            <h2 className="truncate font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              {primaryLabel}
            </h2>
            <span
              className="shrink-0 text-base font-normal text-muted-foreground sm:text-lg"
              dir={secondaryDir}
            >
              {secondaryLabel}
            </span>
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-3 rounded-xl bg-background/50 px-3.5 py-2.5 sm:block sm:bg-transparent sm:p-0 sm:text-end">
          <div
            className="font-mono text-2xl font-medium tracking-tight tabular-nums sm:text-3xl"
            dir="ltr"
          >
            {formatCountdown(nextPrayer.remainingMs)}
          </div>
          <div className="text-xs whitespace-nowrap text-muted-foreground sm:mt-0.5">
            {t.atTime}{" "}
            <span className="font-mono tabular-nums">
              {formatPrayerTime(nextPrayer.time, timeFormat, {
                am: t.am,
                pm: t.pm,
              })}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
