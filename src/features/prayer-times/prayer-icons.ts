import {
  Moon02Icon,
  StarsIcon,
  Sun01Icon,
  Sun03Icon,
  SunriseIcon,
  SunsetIcon,
} from "@hugeicons/core-free-icons"
import type { IconSvgElement } from "@hugeicons/react"

import type { PrayerName } from "@/types/prayer"

export const PRAYER_ICONS: Record<PrayerName, IconSvgElement> = {
  Fajr: StarsIcon,
  Sunrise: SunriseIcon,
  Dhuhr: Sun03Icon,
  Asr: Sun01Icon,
  Maghrib: SunsetIcon,
  Isha: Moon02Icon,
}
