import { Outlet } from 'react-router'
import { Card } from '@/components/Card'
import { APP_NAME, APP_TAGLINE } from '@/lib/constants'

function RouteMotif() {
  return (
    <div aria-hidden="true" className="mt-4 flex w-full max-w-xs items-center gap-2">
      <span className="size-3 shrink-0 rounded-full bg-primary" />
      <span className="flex-1 border-t-2 border-dashed border-nav-muted/40" />
      <span className="size-3 shrink-0 rounded-full bg-primary" />
      <span className="flex-1 border-t-2 border-dashed border-nav-muted/40" />
      <span className="size-3 shrink-0 rounded-full bg-primary" />
    </div>
  )
}

export function AuthLayout() {
  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1">
      <div className="flex flex-col items-center justify-center gap-2 bg-nav p-8 text-center text-nav-foreground md:p-12">
        <h1 className="text-3xl font-extrabold">{APP_NAME}</h1>
        <p className="text-nav-muted">{APP_TAGLINE}</p>
        <RouteMotif />
      </div>
      <main className="flex items-center justify-center bg-background p-4 md:p-8">
        <Card className="w-full max-w-md">
          <Outlet />
        </Card>
      </main>
    </div>
  )
}
