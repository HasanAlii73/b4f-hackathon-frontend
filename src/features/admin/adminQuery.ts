// Shared URL-query parsing for admin list pages (page/limit + enum filters).

export function parsePage(value: string | null) {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export function parseLimit(value: string | null) {
  const limit = Number(value)
  return Number.isInteger(limit) && limit > 0 ? Math.min(100, limit) : 20
}

export function parseEnum<T extends string>(
  value: string | null,
  allowed: readonly T[],
): T | undefined {
  return allowed.includes(value as T) ? (value as T) : undefined
}

export function parseBooleanParam(value: string | null): boolean | undefined {
  if (value === 'true') return true
  if (value === 'false') return false
  return undefined
}
