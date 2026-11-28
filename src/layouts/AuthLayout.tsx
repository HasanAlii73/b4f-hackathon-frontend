import { Outlet } from 'react-router'
import { Card } from '@/components/Card'
import { APP_NAME } from '@/lib/constants'

export function AuthLayout() {
  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <h1 className="mb-6 text-center text-2xl font-bold">{APP_NAME}</h1>
        <Outlet />
      </Card>
    </div>
  )
}
