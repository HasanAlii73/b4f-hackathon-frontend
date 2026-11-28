import type { Role } from '@/types/auth'

type NavItem = {
  to: string
  label: string
  roles?: Role[]
}

export const navItems: NavItem[] = [{ to: '/', label: 'الرئيسية' }]
