import { createBrowserRouter } from 'react-router'
import { AuthLayout } from '@/layouts/AuthLayout'
import { AppLayout } from '@/layouts/AppLayout'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { ShowcasePage } from '@/features/dev/ShowcasePage'
import { ErrorPage } from '@/features/errors/ErrorPage'
import { NotFoundPage } from '@/features/errors/NotFoundPage'

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      // TODO: wrap AppLayout routes in ProtectedRoute once auth exists
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          ...(import.meta.env.DEV ? [{ path: 'dev/components', element: <ShowcasePage /> }] : []),
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
