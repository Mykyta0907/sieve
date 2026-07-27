import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

const STORAGE_KEY = 'sieve.theme'

function readInitial(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'dark' || stored === 'light') return stored
  // Dark is the product default; the OS only decides when the user has not.
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

let theme: Theme = readInitial()
const listeners = new Set<() => void>()

function apply(next: Theme) {
  document.documentElement.classList.toggle('dark', next === 'dark')
}

apply(theme)

export function setTheme(next: Theme) {
  theme = next
  localStorage.setItem(STORAGE_KEY, next)
  apply(next)
  for (const listener of listeners) listener()
}

export function toggleTheme() {
  setTheme(theme === 'dark' ? 'light' : 'dark')
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => theme,
    () => theme,
  )
}
