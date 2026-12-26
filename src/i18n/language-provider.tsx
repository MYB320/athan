import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

import {
  getDirection,
  TRANSLATIONS,
  type Direction,
  type Language,
  type TranslationDict,
} from "@/i18n/translations"

const LANGUAGE_STORAGE_KEY = "athan-language"
const LANGUAGE_FADE_OUT_MS = 150

type LanguageContextValue = {
  language: Language
  dir: Direction
  isRtl: boolean
  isTransitioning: boolean
  t: TranslationDict
  setLanguage: (language: Language) => void
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
)

function isLanguage(value: string | null): value is Language {
  return value === "en" || value === "ar"
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

function readStoredLanguage(defaultLanguage: Language): Language {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (isLanguage(stored)) {
      return stored
    }
  } catch {
    // Ignore storage access errors.
  }

  return defaultLanguage
}

function persistLanguage(next: Language) {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
  } catch {
    // Ignore storage access errors.
  }
}

type LanguageProviderProps = {
  children: ReactNode
  defaultLanguage?: Language
}

export function LanguageProvider({
  children,
  defaultLanguage = "en",
}: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(() =>
    readStoredLanguage(defaultLanguage)
  )
  const [isTransitioning, setIsTransitioning] = useState(false)
  const transitionTimerRef = useRef<number | null>(null)
  const languageRef = useRef<Language>(language)

  useEffect(() => {
    languageRef.current = language
  }, [language])

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current)
      }
    }
  }, [])

  const dir = getDirection(language)
  const t = TRANSLATIONS[language]

  const switchLanguageWithFade = useCallback((next: Language) => {
    if (next === languageRef.current) {
      return
    }

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current)
      transitionTimerRef.current = null
    }

    if (prefersReducedMotion()) {
      setLanguageState(next)
      persistLanguage(next)
      setIsTransitioning(false)
      return
    }

    setIsTransitioning(true)
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null
      setLanguageState(next)
      persistLanguage(next)
      setIsTransitioning(false)
    }, LANGUAGE_FADE_OUT_MS)
  }, [])

  const setLanguage = useCallback(
    (next: Language) => {
      switchLanguageWithFade(next)
    },
    [switchLanguageWithFade]
  )

  const toggleLanguage = useCallback(() => {
    const next: Language = languageRef.current === "en" ? "ar" : "en"
    switchLanguageWithFade(next)
  }, [switchLanguageWithFade])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = dir
    document.title = t.documentTitle
  }, [dir, language, t.documentTitle])

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage) {
        return
      }
      if (event.key !== LANGUAGE_STORAGE_KEY) {
        return
      }
      setLanguageState(
        isLanguage(event.newValue) ? event.newValue : defaultLanguage
      )
    }

    window.addEventListener("storage", handleStorageChange)
    return () => {
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [defaultLanguage])

  const value = useMemo(
    () => ({
      language,
      dir,
      isRtl: dir === "rtl",
      isTransitioning,
      t,
      setLanguage,
      toggleLanguage,
    }),
    [dir, isTransitioning, language, setLanguage, t, toggleLanguage]
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
