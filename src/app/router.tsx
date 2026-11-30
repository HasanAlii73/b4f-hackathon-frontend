import { createBrowserRouter } from 'react-router'
import { AuthLayout } from '@/layouts/AuthLayout'
import { AppLayout } from '@/layouts/AppLayout'
import { GuestRoute } from '@/features/auth/GuestRoute'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { HomePage } from '@/features/home/HomePage'
import { adminRoutes } from '@/features/admin/routes'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { driverRoutes } from '@/features/driver/routes'
import { shipperRoutes } from '@/features/shipper/routes'
import { statsRoutes } from '@/features/stats/routes'
import { ShowcasePage } from '@/features/dev/ShowcasePage'
import { ErrorPage } from '@/features/errors/ErrorPage'
import { NotFoundPage } from '@/features/errors/NotFoundPage'
export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: 'login', element: <LoginPage /> },
              { path: 'register', element: <RegisterPage /> },
            ],
          },
        ],
      },
      // landing page handles guests, loading and role redirects itself
      {
        path: '/',
        element: <PublicLayout />,
        children: [{ index: true, element: <HomePage /> }],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              ...statsRoutes,
              {
                element: <ProtectedRoute allowedRoles={['shipper']} />,
                children: shipperRoutes,
              },
              {
                element: <ProtectedRoute allowedRoles={['driver']} />,
                children: driverRoutes,
              },
              {
                element: <ProtectedRoute allowedRoles={['admin']} />,
                children: adminRoutes,
              },
              ...(import.meta.env.DEV
                ? [{ path: 'dev/components', element: <ShowcasePage /> }]
                : []),
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
