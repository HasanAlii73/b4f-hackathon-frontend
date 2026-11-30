import type { Role, User } from '@/types/auth'

export type NavItem = {
  to: string
  label: string
  roles?: Role[]
}

// roles omitted = visible to every authenticated role; guests see none
export const navItems: NavItem[] = [
  { to: '/shipper/loads', label: 'حمولاتي', roles: ['shipper'] },
  { to: '/shipper/loads/new', label: 'إضافة حمولة', roles: ['shipper'] },
  { to: '/shipper/requests', label: 'طلباتي', roles: ['shipper'] },
  { to: '/driver/trips', label: 'رحلاتي', roles: ['driver'] },
  { to: '/driver/trips/new', label: 'إضافة رحلة', roles: ['driver'] },
  { to: '/driver/trucks', label: 'شاحناتي', roles: ['driver'] },
  { to: '/driver/requests', label: 'الطلبات الواردة', roles: ['driver'] },
  { to: '/stats', label: 'أثر الممر', roles: ['shipper', 'driver'] },
  { to: '/admin', label: 'لوحة الإدارة', roles: ['admin'] },
]

export const guestNavItems: NavItem[] = [
  { to: '/login', label: 'تسجيل الدخول' },
  { to: '/register', label: 'إنشاء حساب' },
]

export const homeSectionNavItems = [
  { to: '#home-hero', label: 'الرئيسية' },
  { to: '#home-route', label: 'مسارنا' },
  { to: '#home-accounts', label: 'التسجيل' },
  { to: '#home-services', label: 'الخدمات' },
  { to: '#home-how-it-works', label: 'كيف يعمل' },
] as const

export function visibleNavItems(user: User | null): NavItem[] {
  if (!user) return []
  return navItems.filter((item) => !item.roles || item.roles.includes(user.role))
}

export const ROLE_LABELS: Record<Role, string> = {
  shipper: 'شاحن',
  driver: 'سائق',
  admin: 'مدير',
}
