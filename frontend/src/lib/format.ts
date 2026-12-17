/** Shared display helpers. The API returns UTC timestamps, sometimes without a zone suffix. */

export function parseUtc(value: string): Date {
  const hasZone = /(Z|[+-]\d\d:?\d\d)$/.test(value)
  return new Date(hasZone ? value : `${value}Z`)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '\u2014'
  const date = parseUtc(value)
  if (Number.isNaN(date.getTime())) return '\u2014'
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '\u2014'
  const date = parseUtc(value)
  if (Number.isNaN(date.getTime())) return '\u2014'
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** null / undefined means "not scoreable": show a dash, never 0. */
export function formatScore(total: number | null | undefined): string {
  if (total === null || total === undefined) return '\u2014'
  return Number.isInteger(total) ? String(total) : total.toFixed(1)
}

export function shortAddress(address: string): string {
  if (address.length <= 14) return address
  return `${address.slice(0, 6)}...${address.slice(-6)}`
}
