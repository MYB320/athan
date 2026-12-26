import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  Moon02Icon,
  StarsIcon,
} from "@hugeicons/core-free-icons"

import { useLanguage } from "@/i18n/language-provider"
import { formatPrayerTime } from "@/lib/prayer-time"
import { cn } from "@/lib/utils"
import type { AlAdhanTimings, TimeFormat } from "@/types/prayer"

type ExtraTimesCardProps = {
  timings: AlAdhanTimings
  timeFormat: TimeFormat
}

export function ExtraTimesCard({ timings, timeFormat }: ExtraTimesCardProps) {
  const { t } = useLanguage()
  const [expanded, setExpanded] = useState(false)

  const items = [
    { key: "Imsak", label: t.imsak, value: timings.Imsak, icon: StarsIcon },
    {
      key: "Midnight",
      label: t.midnight,
      value: timings.Midnight,
      icon: Moon02Icon,
    },
    {
      key: "Lastthird",
      label: t.lastThird,
      value: timings.Lastthird,
      icon: StarsIcon,
    },
  ]

  return (
    <section
      aria-label={t.nightTimes}
      className="overflow-hidden rounded-2xl border border-border/70 bg-card/80 text-card-foreground shadow-sm backdrop-blur-md"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-start text-sm transition-colors hover:bg-muted/40 sm:px-5"
      >
        <span className="inline-flex items-center gap-2 font-medium text-muted-foreground">
          <HugeiconsIcon icon={Moon02Icon} className="size-4" />
          <span>{t.nightTimes}</span>
        </span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-200",
            expanded && "rotate-180"
          )}
        />
      </button>

      {expanded ? (
        <div className="animate-fade-in divide-y divide-border/70 border-t border-border/70">
          {items.map((item) => (
            <div
              key={item.key}
              className="flex min-h-12 items-center justify-between gap-3 px-4 py-2.5 text-sm sm:px-5"
            >
              <span className="inline-flex items-center gap-3 text-muted-foreground">
                <HugeiconsIcon icon={item.icon} className="size-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              <span className="font-mono text-sm whitespace-nowrap tabular-nums">
                {formatPrayerTime(item.value, timeFormat, {
                  am: t.am,
                  pm: t.pm,
                })}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  )
}
