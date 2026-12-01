import { useEffect } from 'react'
import { useRouteError } from 'react-router'
import { ButtonLink } from '@/components/ButtonLink'

export function ErrorPage() {
  const error = useRouteError()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <div className="animate-scale-in flex w-full max-w-md flex-col items-center gap-5 rounded-2xl border border-border-muted/60 bg-surface/80 p-8 text-center shadow-card backdrop-blur">
        <span
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-full bg-danger/10 text-2xl text-danger ring-1 ring-danger/20"
        >
          !
        </span>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">حدث خطأ غير متوقع</h1>
          <p className="text-sm text-muted">يرجى المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية</p>
        </div>
        <ButtonLink to="/" size="lg">
          العودة إلى الرئيسية
        </ButtonLink>
      </div>
    </main>
  )
}
