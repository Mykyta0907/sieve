/** Joins class names, dropping falsy entries. */
export const cx = (...parts: Array<string | false | undefined | null>): string =>
  parts.filter(Boolean).join(' ')
