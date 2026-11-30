import { describe, expect, it } from 'vitest'
import { buildWhatsAppLink } from './whatsapp'

describe('buildWhatsAppLink', () => {
  it('strips the plus sign from the phone', () => {
    expect(buildWhatsAppLink('+963912345678')).toBe('https://wa.me/963912345678')
  })

  it('removes spaces and dashes from the phone', () => {
    expect(buildWhatsAppLink('+963 912-345 678')).toBe('https://wa.me/963912345678')
  })

  it('URL-encodes an Arabic message', () => {
    const link = buildWhatsAppLink('+963912345678', 'مرحبًا، طلبك جاهز')
    expect(link.startsWith('https://wa.me/963912345678?text=')).toBe(true)
    expect(decodeURIComponent(link.split('?text=')[1])).toBe('مرحبًا، طلبك جاهز')
    expect(link).not.toContain('مرحبًا')
  })

  it('omits the text parameter when no message is given', () => {
    expect(buildWhatsAppLink('+963912345678')).not.toContain('?text=')
  })
})
