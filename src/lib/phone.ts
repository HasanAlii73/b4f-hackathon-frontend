const SYRIAN_MOBILE_PATTERN = /^\+9639\d{8}$/

export function toE164(input: string): string {
  const stripped = input.replace(/[\s-]/g, '')
  if (stripped.startsWith('09')) return `+963${stripped.slice(1)}`
  if (stripped.startsWith('9639')) return `+${stripped}`
  return stripped
}

export function isValidSyrianMobile(e164: string): boolean {
  return SYRIAN_MOBILE_PATTERN.test(e164)
}
