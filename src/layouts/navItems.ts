import type { Role } from '@/types/auth'

type NavItem = {
  to: string
  label: string
  roles?: Role[]
}

// roles omitted = visible to every authenticated role
export const navItems: NavItem[] = [
  { to: '/shipper/loads', label: 'حمولاتي', roles: ['shipper'] },
  { to: '/shipper/loads/new', label: 'إضافة حمولة', roles: ['shipper'] },
  { to: '/shipper/requests', label: 'طلباتي', roles: ['shipper'] },
  { to: '/driver/trips', label: 'رحلاتي', roles: ['driver'] },
  { to: '/driver/trips/new', label: 'إضافة رحلة', roles: ['driver'] },
  { to: '/driver/trucks', label: 'شاحناتي', roles: ['driver'] },
  { to: '/driver/requests', label: 'الطلبات الواردة', roles: ['driver'] },
  { to: '/stats', label: 'أثر الممر', roles: ['shipper', 'driver'] },
]
