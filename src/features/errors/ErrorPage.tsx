import { useEffect } from 'react'
import { useRouteError } from 'react-router'
import { ButtonLink } from '@/components/ButtonLink'

export function ErrorPage() {
  const error = useRouteError()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-4">
      <h1 className="text-3xl font-bold text-foreground">حدث خطأ غير متوقع</h1>
      <p className="text-muted">يرجى المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية</p>
      <ButtonLink to="/">العودة إلى الرئيسية</ButtonLink>
    </div>
  )
}
