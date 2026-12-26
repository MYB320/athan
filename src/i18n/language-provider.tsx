import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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

type LanguageContextValue = {
  language: Language
  dir: Direction
  isRtl: boolean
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

  const dir = getDirection(language)
  const t = TRANSLATIONS[language]

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next)
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    } catch {
      // Ignore storage access errors.
    }
  }, [])

  const toggleLanguage = useCallback(() => {
    setLanguageState((current) => {
      const next: Language = current === "en" ? "ar" : "en"
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
      } catch {
        // Ignore storage access errors.
      }
      return next
    })
  }, [])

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
      t,
      setLanguage,
      toggleLanguage,
    }),
    [dir, language, setLanguage, t, toggleLanguage]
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
