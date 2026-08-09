import { createContext, useContext, useState, useEffect, useCallback } from 'react'

type Theme = 'dark' | 'light'

interface ThemeContextType {
  theme: Theme
  isDark: boolean
  toggleTheme: (e?: React.MouseEvent) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const STORAGE_KEY = 'atelier-theme'
const STYLE_ID = 'theme-transition-styles'

function getInitialTheme(): Theme {
  if (typeof window !== 'undefined' && window.localStorage) {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  }
  return 'dark'
}

/** Inject the view-transition CSS for the circle-reveal animation */
function injectTransitionCSS(x: number, y: number) {
  let styleEl = document.getElementById(STYLE_ID) as HTMLStyleElement | null
  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.id = STYLE_ID
    document.head.appendChild(styleEl)
  }

  // Calculate the max radius needed to cover the entire viewport from (x, y)
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  styleEl.textContent = `
    ::view-transition-group(root) {
      animation-duration: 1.2s;
      animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
    }

    ::view-transition-new(root) {
      animation-name: circle-reveal;
    }

    ::view-transition-old(root) {
      animation: none;
      z-index: -1;
    }

    @keyframes circle-reveal {
      from {
        clip-path: circle(0px at ${x}px ${y}px);
      }
      to {
        clip-path: circle(${maxRadius}px at ${x}px ${y}px);
      }
    }
  `
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  // Apply theme attribute on mount and changes
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light')
    } else {
      root.removeAttribute('data-theme')
    }
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const toggleTheme = useCallback((e?: React.MouseEvent) => {
    // Get click coordinates for the circle-reveal origin
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2

    if (e) {
      // Use the center of the button that was clicked
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
      x = rect.left + rect.width / 2
      y = rect.top + rect.height / 2
    }

    const switchTheme = () => {
      setTheme(prev => prev === 'dark' ? 'light' : 'dark')
    }

    // Use View Transitions API if available, otherwise just switch
    if (!document.startViewTransition) {
      switchTheme()
      return
    }

    injectTransitionCSS(x, y)
    document.startViewTransition(switchTheme)
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider')
  return ctx
}
