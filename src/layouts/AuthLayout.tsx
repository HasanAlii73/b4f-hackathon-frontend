import { Outlet } from 'react-router'
import { Card } from '@/components/Card'
import { BrandLink } from '@/components/layout/BrandLink'

export function AuthLayout() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-4">
      <BrandLink />
      <Card className="w-full max-w-md">
        <Outlet />
      </Card>
    </div>
  )
}
