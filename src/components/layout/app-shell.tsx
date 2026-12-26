import type { ReactNode } from "react"

import { AmbientBackground } from "@/components/layout/ambient-background"
import { useLanguage } from "@/i18n/language-provider"
import { cn } from "@/lib/utils"
import type { PrayerName } from "@/types/prayer"

type AppShellProps = {
  phase?: PrayerName
  header?: ReactNode
  children: ReactNode
}

export function AppShell({ phase = "Isha", header, children }: AppShellProps) {
  const { isTransitioning } = useLanguage()
  const fadeClass = cn(
    "transition-opacity motion-reduce:transition-none",
    isTransitioning
      ? "opacity-0 duration-150 ease-in"
      : "opacity-100 duration-300 ease-out"
  )

  return (
    <div className="relative isolate flex min-h-svh flex-col text-foreground">
      <AmbientBackground phase={phase} />

      {header ? (
        <header className="sticky top-0 z-20 border-b border-border/60 bg-background/60 pt-[env(safe-area-inset-top)] backdrop-blur-md">
          <div
            className={cn(
              "mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4",
              fadeClass
            )}
          >
            {header}
          </div>
        </header>
      ) : null}

      <main
        className={cn(
          "mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 sm:py-8",
          fadeClass
        )}
      >
        {children}
      </main>
    </div>
  )
}
