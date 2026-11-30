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
      {
        path: 'trips',
        lazy: async () => {
          const { AdminTripsPage } = await import('./pages/AdminTripsPage')
          return { Component: AdminTripsPage }
        },
      },
      {
        path: 'trips/:id',
        lazy: async () => {
          const { AdminTripDetailsPage } = await import('./pages/AdminTripDetailsPage')
          return { Component: AdminTripDetailsPage }
        },
      },
      {
        path: 'loads',
        lazy: async () => {
          const { AdminLoadsPage } = await import('./pages/AdminLoadsPage')
          return { Component: AdminLoadsPage }
        },
      },
      {
        path: 'loads/:id',
        lazy: async () => {
          const { AdminLoadDetailsPage } = await import('./pages/AdminLoadDetailsPage')
          return { Component: AdminLoadDetailsPage }
        },
      },
      {
        path: 'requests',
        lazy: async () => {
          const { AdminRequestsPage } = await import('./pages/AdminRequestsPage')
          return { Component: AdminRequestsPage }
        },
      },
      {
        path: 'requests/:id',
        lazy: async () => {
          const { AdminRequestDetailsPage } = await import('./pages/AdminRequestDetailsPage')
          return { Component: AdminRequestDetailsPage }
        },
      },
      {
        path: 'ratings',
        lazy: async () => {
          const { AdminRatingsPage } = await import('./pages/AdminRatingsPage')
          return { Component: AdminRatingsPage }
        },
      },
      {
        path: 'audit-log',
        lazy: async () => {
          const { AdminAuditLogPage } = await import('./pages/AdminAuditLogPage')
          return { Component: AdminAuditLogPage }
        },
      },
    ],
  },
]
