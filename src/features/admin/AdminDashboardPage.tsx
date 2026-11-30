import { Card } from '@/components/Card'

// Placeholder until Task 3 builds the full admin dashboard.
export function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">لوحة الإدارة</h1>
        <p className="mt-2 text-sm text-muted">نظرة عامة على أداء الممر من بيانات /stats/corridor.</p>
      </div>
      <Card className="p-8 text-center">
        <p className="font-bold">لوحة الإدارة قيد الإنشاء</p>
        <p className="mt-2 text-sm text-muted">ستظهر هنا مؤشرات الممر وإحصائيات التسليم.</p>
      </Card>
    </div>
  )
}
