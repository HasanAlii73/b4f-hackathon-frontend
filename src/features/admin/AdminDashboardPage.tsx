import { Card } from '@/components/Card'

export function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">نظرة عامة</h1>
        <p className="mt-2 text-sm text-muted">ملخص المنصة ومؤشرات الممر.</p>
      </div>
      <Card className="p-8">
        <p className="font-bold">لوحة الإدارة جاهزة للربط</p>
        <p className="mt-2 text-sm text-muted">
          ستظهر هنا الإحصائيات والتنبيهات بعد توصيل واجهات الإدارة.
        </p>
      </Card>
    </div>
  )
}
