import { Outlet, useLocation } from 'react-router'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'

export function AppLayout() {
  const location = useLocation()

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main id="main-content" className="mx-auto w-full min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div key={location.pathname} className="animate-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
