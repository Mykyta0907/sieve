import { en, type Dictionary, type MessageKey } from './en'

const dictionaries: Record<string, Dictionary> = { en }

let active: Dictionary = dictionaries.en

export function setLocale(locale: keyof typeof dictionaries) {
  active = dictionaries[locale] ?? dictionaries.en
}

export type Vars = Record<string, string | number>

export function t(key: MessageKey, vars?: Vars): string {
  const template = active[key] ?? key
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(vars, name) ? String(vars[name]) : match,
  )
}

export function tKey(key: string, vars?: Vars): string {
  return t(key as MessageKey, vars)
}

export type { MessageKey }
