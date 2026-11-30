import type { RouteObject } from 'react-router'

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
        path: ':section',
        lazy: async () => {
          const { AdminSectionPlaceholderPage } = await import('./AdminSectionPlaceholderPage')
          return { Component: AdminSectionPlaceholderPage }
        },
      },
    ],
  },
]
