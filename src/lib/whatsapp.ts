// https://wa.me/<digits only, no plus>; optional prefilled message (contract 1.1)
export function buildWhatsAppLink(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '')
  const base = `https://wa.me/${digits}`
  return message === undefined ? base : `${base}?text=${encodeURIComponent(message)}`
}
