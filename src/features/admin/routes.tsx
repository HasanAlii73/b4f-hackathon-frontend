import type { RouteObject } from 'react-router'
import { AdminPlaceholderPage } from './pages/AdminPlaceholderPage'

// absolute paths; role protection is applied where these are mounted in src/app/router.tsx
export const adminRoutes: RouteObject[] = [
  {
    path: '/admin',
    lazy: async () => {
      const { AdminLayout } = await import('./AdminLayout')
      return { Component: AdminLayout }
    },
    children: [
      {
        index: true,
        lazy: async () => {
          const { AdminDashboardPage } = await import('./AdminDashboardPage')
          return { Component: AdminDashboardPage }
        },
      },
      {
        path: 'users',
        lazy: async () => {
          const { AdminUsersPage } = await import('./pages/AdminUsersPage')
          return { Component: AdminUsersPage }
        },
      },
      {
        path: 'users/:id',
        lazy: async () => {
          const { AdminUserDetailsPage } = await import('./pages/AdminUserDetailsPage')
          return { Component: AdminUserDetailsPage }
        },
      },
      { path: 'trips', element: <AdminPlaceholderPage title="الرحلات" /> },
      { path: 'trips/:id', element: <AdminPlaceholderPage title="تفاصيل الرحلة" /> },
      { path: 'loads', element: <AdminPlaceholderPage title="الحمولات" /> },
      { path: 'loads/:id', element: <AdminPlaceholderPage title="تفاصيل الحمولة" /> },
      { path: 'requests', element: <AdminPlaceholderPage title="الطلبات" /> },
      { path: 'requests/:id', element: <AdminPlaceholderPage title="تفاصيل الطلب" /> },
      { path: 'ratings', element: <AdminPlaceholderPage title="التقييمات" /> },
      { path: 'audit-log', element: <AdminPlaceholderPage title="سجل التدقيق" /> },
        path: ':section',
        lazy: async () => {
          const { AdminSectionPlaceholderPage } = await import('./AdminSectionPlaceholderPage')
          return { Component: AdminSectionPlaceholderPage }
        },
      },
    ],
  },
]
