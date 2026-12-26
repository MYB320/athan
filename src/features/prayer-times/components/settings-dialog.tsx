import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Clock01Icon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ASR_SCHOOLS, CALCULATION_METHODS } from "@/constants/prayer"
import { useLanguage } from "@/i18n/language-provider"
import { formatZonedClock } from "@/lib/prayer-time"
import { cn } from "@/lib/utils"
import type { AsrSchool, CalculationMethodId, TimeFormat } from "@/types/prayer"

type SettingsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  method: CalculationMethodId
  school: AsrSchool
  timeFormat: TimeFormat
  timezone?: string
  now: Date
  onChangeMethod: (method: CalculationMethodId) => void
  onChangeSchool: (school: AsrSchool) => void
  onChangeTimeFormat: (timeFormat: TimeFormat) => void
}

export function SettingsDialog({
  open,
  onOpenChange,
  method,
  school,
  timeFormat,
  timezone,
  now,
  onChangeMethod,
  onChangeSchool,
  onChangeTimeFormat,
}: SettingsDialogProps) {
  const { t } = useLanguage()
  const [filter, setFilter] = useState("")

  const query = filter.trim().toLowerCase()
  const filteredMethods = query
    ? CALCULATION_METHODS.filter(
        (option) =>
          option.name.toLowerCase().includes(query) ||
          option.shortName.toLowerCase().includes(query)
      )
    : CALCULATION_METHODS

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-4 max-h-[85svh] translate-y-0 gap-4 overflow-y-auto p-4 sm:top-1/2 sm:-translate-y-1/2 sm:gap-5 sm:p-6">
        <DialogHeader>
          <DialogTitle>{t.settingsTitle}</DialogTitle>
          <DialogDescription>{t.settingsDescription}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {t.timeFormat}
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(["12h", "24h"] as const).map((format) => {
              const isSelected = timeFormat === format
              const label = format === "12h" ? t.hour12 : t.hour24

              return (
                <Button
                  key={format}
                  type="button"
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => onChangeTimeFormat(format)}
                  className="h-9 justify-between gap-2 px-3 text-xs"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <HugeiconsIcon
                      icon={Clock01Icon}
                      className="size-3.5 shrink-0"
                    />
                    <span>{label}</span>
                  </span>
                  {isSelected ? (
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      className="size-3.5 shrink-0"
                    />
                  ) : null}
                </Button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {t.asrSchool}
          </span>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {ASR_SCHOOLS.map((option) => {
              const isSelected = school === option.id
              const label =
                option.id === 1 ? t.asrSchools.hanafi : t.asrSchools.standard

              return (
                <Button
                  key={option.id}
                  type="button"
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => onChangeSchool(option.id)}
                  className="h-auto min-h-9 justify-between gap-2 px-3 py-2 text-start text-xs leading-snug whitespace-normal"
                >
                  <span>{label}</span>
                  {isSelected ? (
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      className="size-3.5 shrink-0"
                    />
                  ) : null}
                </Button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {t.calculationMethod}
          </span>

          <div className="relative">
            <HugeiconsIcon
              icon={Search01Icon}
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder={t.filterMethodsPlaceholder}
              className="h-10 ps-9 sm:h-9"
            />
          </div>

          <div className="max-h-56 divide-y divide-border overflow-y-auto rounded-xl border border-border">
            {filteredMethods.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                {t.noResults}
              </p>
            ) : (
              filteredMethods.map((option) => {
                const isSelected = method === option.id

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onChangeMethod(option.id)}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-3 px-3.5 py-2 text-start text-sm transition-colors hover:bg-muted active:bg-muted",
                      isSelected && "bg-primary/10 text-primary"
                    )}
                  >
                    <div className="min-w-0">
                      <div
                        className={cn(
                          "truncate text-xs sm:text-sm",
                          isSelected && "font-medium"
                        )}
                      >
                        {option.name}
                      </div>
                      <div
                        className={cn(
                          "text-[11px] text-muted-foreground",
                          isSelected && "text-primary/70"
                        )}
                      >
                        {option.shortName}
                      </div>
                    </div>

                    {isSelected ? (
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        className="size-4 shrink-0 text-primary"
                      />
                    ) : null}
                  </button>
                )
              })
            )}
          </div>
        </div>

        {timezone ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <HugeiconsIcon icon={Clock01Icon} className="size-3.5 shrink-0" />
              <span>{t.timezoneLabel}:</span>
              <span className="font-mono text-foreground" dir="ltr">
                {timezone}
              </span>
            </span>
            <span className="font-mono text-foreground tabular-nums" dir="ltr">
              {formatZonedClock(now, timezone, timeFormat, {
                am: t.am,
                pm: t.pm,
              })}
            </span>
          </div>
        ) : null}

        <p className="text-center text-[11px] text-muted-foreground">
          {t.apiSource}
        </p>
      </DialogContent>
    </Dialog>
  )
}
