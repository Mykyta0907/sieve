import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

const STORAGE_KEY = 'sieve.theme'

function readStored(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'dark' || stored === 'light' ? stored : null
  } catch {
    return null
  }
}

function writeStored(next: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
  }
}

function readInitial(): Theme {
  const stored = readStored()
  if (stored) return stored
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
  writeStored(next)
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
