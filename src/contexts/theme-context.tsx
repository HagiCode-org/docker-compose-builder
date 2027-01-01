import { useCallback, useEffect, useSyncExternalStore } from "react"
import { setThemeMode } from "@hagicode/hagilight-core/theme"
import { ThemeContext, type Theme } from "@/contexts/use-theme"

const THEME_CHANGE_EVENT = "hagicode:theme-changed"
let sessionTheme: Theme | null = null

function subscribeToTheme(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {}

  const handleStorageChange = () => {
    sessionTheme = null
    onStoreChange()
  }
  window.addEventListener("storage", handleStorageChange)
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange)
  return () => {
    window.removeEventListener("storage", handleStorageChange)
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange)
  }
}

function getStoredTheme(defaultTheme: Theme): Theme {
  if (sessionTheme) return sessionTheme
  try {
    const savedTheme = window.localStorage.getItem("theme")
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : defaultTheme
  } catch {
    return defaultTheme
  }
}

export function ThemeProvider({ children, defaultTheme = "dark" }: { children: React.ReactNode; defaultTheme?: Theme }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    () => (typeof window === "undefined" ? defaultTheme : getStoredTheme(defaultTheme)),
    () => defaultTheme,
  )
  const setTheme = useCallback((nextTheme: Theme) => {
    sessionTheme = nextTheme
    // Stores the choice under the existing `theme` key and applies it to <html>, through hagilight-core.
    setThemeMode(nextTheme, { storageKey: "theme" })
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT))
  }, [])

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(theme)
  }, [theme])

  const value = {
    theme,
    setTheme,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
