/**
 * ThemeContext -- global light/dark/system theme state.
 *
 * Provides:
 *   theme         -- explicit user choice: 'light' | 'dark' | 'system'
 *   resolvedTheme -- the actual theme currently applied: 'light' | 'dark'
 *                    (matches `theme` unless `theme === 'system'`, in which case
 *                    it tracks the OS preference live via matchMedia)
 *   setTheme(t)   -- updates the choice, persists to localStorage, and flips
 *                    the `dark` class on <html> immediately
 *   palette       -- severity palette ('standard' | 'cvd'), as data-palette on <html>
 *   style         -- overall look ('lookout' | 'classic'), as data-style on <html>;
 *                    'classic' swaps the CSS tokens back to the pre-Lookout design
 *
 * The provider toggles the `dark` class on document.documentElement so
 * Tailwind's `darkMode: ["class"]` config picks it up.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'firewatch.theme'
const PALETTE_STORAGE_KEY = 'firewatch.palette'
const STYLE_STORAGE_KEY = 'firewatch.style'

export type Theme = 'light' | 'dark' | 'system'
export type SeverityPalette = 'standard' | 'cvd'
/** Overall look: 'lookout' (default) or 'classic' (the original slate/blue shadcn look). */
export type ThemeStyle = 'lookout' | 'classic'

interface ThemeContextValue {
  theme: Theme
  resolvedTheme: 'light' | 'dark'
  setTheme: (t: Theme) => void
  palette: SeverityPalette
  setPalette: (p: SeverityPalette) => void
  style: ThemeStyle
  setStyle: (s: ThemeStyle) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function readStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  return 'light'
}

function readStoredPalette(): SeverityPalette {
  if (typeof window === 'undefined') return 'standard'
  try {
    const raw = window.localStorage.getItem(PALETTE_STORAGE_KEY)
    if (raw === 'cvd') return 'cvd'
  } catch {
    // Storage may be unavailable in private mode; ignore.
  }
  return 'standard'
}

function readStoredStyle(): ThemeStyle {
  if (typeof window === 'undefined') return 'lookout'
  try {
    if (window.localStorage.getItem(STYLE_STORAGE_KEY) === 'classic') return 'classic'
  } catch {
    // Storage may be unavailable in private mode; ignore.
  }
  return 'lookout'
}

function systemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function applyThemeClass(resolved: 'light' | 'dark'): void {
  const root = document.documentElement
  if (resolved === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

function applyPaletteAttribute(palette: SeverityPalette): void {
  const root = document.documentElement
  if (palette === 'cvd') {
    root.dataset.palette = 'cvd'
  } else {
    delete root.dataset.palette
  }
}

function applyStyleAttribute(style: ThemeStyle): void {
  const root = document.documentElement
  if (style === 'classic') {
    root.dataset.style = 'classic'
  } else {
    delete root.dataset.style
  }
}

export function ThemeProvider({ children }: { readonly children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => readStoredTheme())
  const [systemDark, setSystemDark] = useState<boolean>(() => systemPrefersDark())

  // Track OS-level changes only when the user has chosen 'system'.
  useEffect(() => {
    if (theme !== 'system') return
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    setSystemDark(mq.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [theme])

  const resolvedTheme: 'light' | 'dark' = useMemo(() => {
    if (theme === 'system') return systemDark ? 'dark' : 'light'
    return theme
  }, [theme, systemDark])

  // Apply the class before paint, so charts reading computed styles right
  // after a switch never see the stale theme.
  useLayoutEffect(() => {
    applyThemeClass(resolvedTheme)
  }, [resolvedTheme])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage may be unavailable in private mode; ignore.
    }
  }, [])

  const [palette, setPaletteState] = useState<SeverityPalette>(() => readStoredPalette())

  useLayoutEffect(() => {
    applyPaletteAttribute(palette)
  }, [palette])

  const setPalette = useCallback((next: SeverityPalette) => {
    setPaletteState(next)
    try {
      window.localStorage.setItem(PALETTE_STORAGE_KEY, next)
    } catch {
      // Storage may be unavailable in private mode; ignore.
    }
  }, [])

  const [style, setStyleState] = useState<ThemeStyle>(() => readStoredStyle())

  useLayoutEffect(() => {
    applyStyleAttribute(style)
  }, [style])

  const setStyle = useCallback((next: ThemeStyle) => {
    setStyleState(next)
    try {
      window.localStorage.setItem(STYLE_STORAGE_KEY, next)
    } catch {
      // Storage may be unavailable in private mode; ignore.
    }
  }, [])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, palette, setPalette, style, setStyle }),
    [theme, resolvedTheme, setTheme, palette, setPalette, style, setStyle],
  )

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within <ThemeProvider>')
  return ctx
}

/**
 * Reads just the active severity palette, defaulting to 'standard' when
 * rendered outside a <ThemeProvider> (e.g. a component test that renders a
 * page in isolation). Severity components use this instead of useTheme() so
 * they degrade to the default look rather than crashing pages/tests that
 * don't need to exercise theming.
 */
export function usePalette(): SeverityPalette {
  const ctx = useContext(ThemeContext)
  return ctx?.palette ?? 'standard'
}
