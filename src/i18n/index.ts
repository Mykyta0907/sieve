import { en, type Dictionary, type MessageKey } from './en'

/**
 * Minimal message layer. One dictionary today; adding `uk` means adding a file
 * and switching `active`, with no component touched.
 */
const dictionaries: Record<string, Dictionary> = { en }

let active: Dictionary = dictionaries.en

export function setLocale(locale: keyof typeof dictionaries) {
  active = dictionaries[locale] ?? dictionaries.en
}

export type Vars = Record<string, string | number>

/** `t('inbox.subtitle', { done: 4, pending: 2 })` → "4 analysed · 2 in flight". */
export function t(key: MessageKey, vars?: Vars): string {
  const template = active[key] ?? key
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  )
}

/** Escape hatch for keys assembled at runtime (`status.${job.status}`). */
export function tKey(key: string, vars?: Vars): string {
  return t(key as MessageKey, vars)
}

export type { MessageKey }
