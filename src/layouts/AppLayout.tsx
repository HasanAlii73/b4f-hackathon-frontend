import { Outlet } from 'react-router'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'

export function AppLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main id="main-content" className="min-w-0 flex-1 p-4 sm:p-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
