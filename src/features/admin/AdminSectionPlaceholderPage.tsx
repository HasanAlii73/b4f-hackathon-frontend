import { useParams, useSearchParams } from 'react-router'
import { ButtonLink } from '@/components/ButtonLink'
import { EmptyState } from '@/components/EmptyState'

const SECTION_LABELS: Record<string, string> = {
  users: 'المستخدمون',
  trips: 'الرحلات',
  loads: 'الحمولات',
  requests: 'الطلبات',
  ratings: 'التقييمات',
  'audit-log': 'سجل التدقيق',
}

export function AdminSectionPlaceholderPage() {
  const { section } = useParams()
  const [searchParams] = useSearchParams()
  const label = section ? SECTION_LABELS[section] : undefined

  if (!label) {
<<<<<<< HEAD
    return (
      <EmptyState
        title="القسم غير موجود"
        action={<ButtonLink to="/admin">العودة للنظرة العامة</ButtonLink>}
      />
    )
=======
    return <EmptyState title="القسم غير موجود" action={<ButtonLink to="/admin">العودة للنظرة العامة</ButtonLink>} />
>>>>>>> 46df3bc78f27048c0276f1952c59e97d1f8bcae6
  }

  const filters = searchParams.toString()

  return (
    <div className="space-y-5">
      <ButtonLink to="/admin" variant="secondary" size="sm">
        العودة للنظرة العامة
      </ButtonLink>
      <EmptyState
        title={`${label} — قريبًا`}
        description={
          filters
            ? `القائمة والفلاتر (${filters}) ستتوفر في المرحلة التالية.`
            : 'ستتوفر هذه القائمة في المرحلة التالية.'
        }
      />
    </div>
  )
}
