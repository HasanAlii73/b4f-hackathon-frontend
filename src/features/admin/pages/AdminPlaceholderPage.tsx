import { Card } from '@/components/Card'

type AdminPlaceholderPageProps = {
  title: string
  description?: string
}

export function AdminPlaceholderPage({ title, description }: AdminPlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      </div>
      <Card className="p-8">
        <p className="font-bold">قيد الإنشاء</p>
        <p className="mt-2 text-sm text-muted">هذه الشاشة جاهزة كمسار مؤقت وستُبنى في المهمة التالية.</p>
      </Card>
    </div>
  )
}
