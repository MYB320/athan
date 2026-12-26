import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  RefreshIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { DISPLAYED_PRAYERS, PRAYER_LABELS } from "@/constants/prayer"
import { useMonthlyCalendar } from "@/hooks/use-monthly-calendar"
import { useLanguage } from "@/i18n/language-provider"
import {
  formatMonthYear,
  formatPrayerTime,
  getZonedDateParts,
} from "@/lib/prayer-time"
import { cn } from "@/lib/utils"
import type {
  AsrSchool,
  CalculationMethodId,
  PrayerLocation,
  TimeFormat,
} from "@/types/prayer"

type MonthlyCalendarDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  location: PrayerLocation
  locationLabel: string
  method: CalculationMethodId
  school: AsrSchool
  timeFormat: TimeFormat
  timezone?: string
  now: Date
}

type YearMonth = {
  year: number
  month: number
}

function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
  const total = year * 12 + (month - 1) + delta
  return {
    year: Math.floor(total / 12),
    month: (total % 12) + 1,
  }
}

export function MonthlyCalendarDialog({
  open,
  onOpenChange,
  location,
  locationLabel,
  method,
  school,
  timeFormat,
  timezone,
  now,
}: MonthlyCalendarDialogProps) {
  const { language, isRtl, t } = useLanguage()
  const todayParts = getZonedDateParts(now, timezone)
  const [selected, setSelected] = useState<YearMonth>(() => ({
    year: todayParts.year,
    month: todayParts.month,
  }))

  const { data, error, isLoading, refetch } = useMonthlyCalendar({
    enabled: open,
    location,
    method,
    school,
    year: selected.year,
    month: selected.month,
  })

  const periodLabels = { am: t.am, pm: t.pm }
  const isCurrentMonth =
    selected.year === todayParts.year && selected.month === todayParts.month
  const todayDateString = `${String(todayParts.day).padStart(2, "0")}-${String(todayParts.month).padStart(2, "0")}-${todayParts.year}`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-4 max-h-[88svh] translate-y-0 gap-4 overflow-hidden p-4 sm:top-1/2 sm:max-w-3xl sm:-translate-y-1/2 sm:p-6">
        <DialogHeader>
          <DialogTitle>{t.monthlyCalendar}</DialogTitle>
          <DialogDescription>
            {locationLabel} · {t.monthlyCalendarDescription}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={t.previousMonth}
              onClick={() => setSelected((curr) => shiftMonth(curr, -1))}
            >
              <HugeiconsIcon
                icon={isRtl ? ArrowRight01Icon : ArrowLeft01Icon}
              />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={t.nextMonth}
              onClick={() => setSelected((curr) => shiftMonth(curr, 1))}
            >
              <HugeiconsIcon
                icon={isRtl ? ArrowLeft01Icon : ArrowRight01Icon}
              />
            </Button>
          </div>

          <h3 className="font-heading text-sm font-semibold sm:text-base">
            {formatMonthYear(selected.year, selected.month, language)}
          </h3>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isCurrentMonth}
            onClick={() =>
              setSelected({ year: todayParts.year, month: todayParts.month })
            }
          >
            {t.today}
          </Button>
        </div>

        <div className="max-h-[58svh] overflow-auto rounded-xl border border-border/80">
          {isLoading ? (
            <div
              role="status"
              aria-busy="true"
              aria-label={t.loading}
              className="divide-y divide-border/70 p-3"
            >
              <span className="sr-only">{t.loading}</span>
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="grid grid-cols-7 items-center gap-2 py-2.5"
                >
                  <Skeleton className="h-4 w-12 rounded-md" />
                  {DISPLAYED_PRAYERS.map((prayer) => (
                    <Skeleton
                      key={prayer}
                      className="ms-auto h-4 w-12 rounded-md"
                    />
                  ))}
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 p-6 text-center text-sm text-destructive"
            >
              <p className="flex items-center gap-2">
                <HugeiconsIcon
                  icon={AlertCircleIcon}
                  className="size-4 shrink-0"
                />
                <span>{t.calendarError}</span>
              </p>
              <Button variant="outline" size="sm" onClick={refetch}>
                <HugeiconsIcon icon={RefreshIcon} data-icon="inline-start" />
                <span>{t.retry}</span>
              </Button>
            </div>
          ) : data ? (
            <table className="animate-fade-in w-full min-w-[600px] border-collapse text-xs">
              <thead className="sticky top-0 z-10 border-b border-border bg-muted/90 backdrop-blur-sm">
                <tr className="text-muted-foreground">
                  <th className="sticky start-0 bg-muted/95 px-3 py-2.5 text-start font-medium">
                    {t.dateColumn}
                  </th>
                  <th className="px-2 py-2.5 text-start font-medium">
                    {t.hijriColumn}
                  </th>
                  {DISPLAYED_PRAYERS.map((prayer) => (
                    <th
                      key={prayer}
                      className="px-2.5 py-2.5 text-end font-medium whitespace-nowrap"
                    >
                      {language === "ar"
                        ? PRAYER_LABELS[prayer].ar
                        : PRAYER_LABELS[prayer].en}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {data.map((entry) => {
                  const isToday = entry.date.gregorian.date === todayDateString
                  const holidays = entry.date.hijri.holidays ?? []
                  const hijriMonth =
                    language === "ar"
                      ? (entry.date.hijri.month.ar ?? entry.date.hijri.month.en)
                      : entry.date.hijri.month.en

                  return (
                    <tr
                      key={entry.date.gregorian.date}
                      className={cn(
                        "transition-colors hover:bg-muted/40",
                        isToday && "bg-primary/10 font-medium text-primary"
                      )}
                    >
                      <td
                        className={cn(
                          "sticky start-0 px-3 py-2 text-start whitespace-nowrap",
                          isToday ? "bg-primary/10 font-semibold" : "bg-popover"
                        )}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span className="font-mono tabular-nums">
                            {Number.parseInt(entry.date.gregorian.day, 10)}
                          </span>
                          {holidays.length > 0 ? (
                            <span
                              title={holidays.join(" · ")}
                              aria-label={holidays.join(" · ")}
                              className="inline-flex text-primary"
                            >
                              <HugeiconsIcon
                                icon={SparklesIcon}
                                className="size-3"
                              />
                            </span>
                          ) : null}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-start whitespace-nowrap text-muted-foreground">
                        <span className="font-mono tabular-nums">
                          {Number.parseInt(entry.date.hijri.day, 10)}
                        </span>{" "}
                        <span className="text-[11px]">{hijriMonth}</span>
                      </td>
                      {DISPLAYED_PRAYERS.map((prayer) => (
                        <td
                          key={prayer}
                          className={cn(
                            "px-2.5 py-2 text-end font-mono whitespace-nowrap tabular-nums",
                            prayer === "Sunrise" &&
                              !isToday &&
                              "text-muted-foreground"
                          )}
                        >
                          {formatPrayerTime(
                            entry.timings[prayer],
                            timeFormat,
                            periodLabels
                          )}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
