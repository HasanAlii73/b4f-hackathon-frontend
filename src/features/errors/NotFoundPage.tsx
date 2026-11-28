import { ButtonLink } from '@/components/ButtonLink'

// TODO: final 404 design
export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-4">
      <h1 className="text-3xl font-bold">الصفحة غير موجودة</h1>
      <ButtonLink to="/">العودة إلى الرئيسية</ButtonLink>
    </div>
  )
}
