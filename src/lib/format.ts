const LOCALE = 'ar-u-nu-latn'

const numberFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })

const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const timeFormat = new Intl.DateTimeFormat(LOCALE, { hour: 'numeric', minute: '2-digit' })

export function formatNumber(n: number): string {
  return numberFormat.format(n)
}

export function formatKg(n: number): string {
  return `${formatNumber(n)} كغ`
}

export function formatSyp(n: number): string {
  return `${formatNumber(n)} ل.س`
}

export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso))
}

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso))
}

export function formatTime(iso: string): string {
  return timeFormat.format(new Date(iso))
}
