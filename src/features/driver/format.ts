const CURRENCY_LABEL = 'ل.س'

export function formatNumber(value: number) {
  return new Intl.NumberFormat('ar-SY', { maximumFractionDigits: 0 }).format(value)
}

export function formatMoney(value: number) {
  return `${formatNumber(value)} ${CURRENCY_LABEL}`
}

export function formatWeight(value: number) {
  return `${formatNumber(value)} كغ`
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('ar-SY', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
