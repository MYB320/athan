import { Skeleton } from "@/components/ui/skeleton"
import { DISPLAYED_PRAYERS } from "@/constants/prayer"
import { useLanguage } from "@/i18n/language-provider"

const ROW_LABEL_WIDTHS = [
  "w-12",
  "w-16",
  "w-14",
  "w-10",
  "w-16",
  "w-12",
] as const

export function PrayerTimesSkeleton() {
  const { t } = useLanguage()

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={t.loading}
      className="animate-fade-in flex flex-col gap-4 sm:gap-6"
    >
      <span className="sr-only">{t.loading}</span>

      <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/80 p-4 shadow-sm backdrop-blur-md sm:gap-3 sm:p-6">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-3.5 w-24 rounded-md" />
          <Skeleton className="h-3.5 w-48 rounded-md" />
        </div>

        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-xl" />
            <div className="flex min-w-0 items-baseline gap-2.5 sm:gap-3">
              <Skeleton className="h-9 w-28 rounded-lg sm:h-10 sm:w-32" />
              <Skeleton className="h-5 w-14 rounded-md sm:h-6 sm:w-16" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-background/50 px-3.5 py-2.5 sm:flex-col sm:items-end sm:gap-1.5 sm:bg-transparent sm:p-0">
            <Skeleton className="h-8 w-28 rounded-lg sm:h-9 sm:w-32" />
            <Skeleton className="h-3.5 w-16 rounded-md" />
          </div>
        </div>
      </div>

      <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-card/80 shadow-sm backdrop-blur-md">
        {DISPLAYED_PRAYERS.map((prayer, index) => (
          <div
            key={prayer}
            className="flex min-h-14 items-center justify-between gap-3 px-4 py-3.5 sm:min-h-0 sm:gap-4 sm:px-5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Skeleton className="size-4 shrink-0 rounded-full" />
              <div className="flex items-center gap-2.5 sm:gap-3">
                <Skeleton
                  className={`h-4 rounded-md ${ROW_LABEL_WIDTHS[index] ?? "w-14"}`}
                />
                <Skeleton className="h-3.5 w-10 rounded-md" />
              </div>
            </div>

            <Skeleton className="h-4 w-16 shrink-0 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  )
}
