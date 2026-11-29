// TODO: temporary showcase, remove when the real pages exist
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Input } from '@/components/Input'
import TruckLoader  from '../../components/truck-loader/TruckLoader'
import TruckLoadingAnimation from '../../components/truck-loader2/TruckLoadingAnimation'
import TruckWheel from '../../components/truck404/Truck404'
const variants = [
  { value: 'primary', label: 'أساسي' },
  { value: 'secondary', label: 'ثانوي' },
  { value: 'ghost', label: 'شفاف' },
] as const

const sizes = [
  { value: 'sm', label: 'صغير' },
  { value: 'md', label: 'متوسط' },
  { value: 'lg', label: 'كبير' },
] as const

export function ShowcasePage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <h1 className="text-3xl font-bold">الأزرار</h1>
      {variants.map((variant) => (
        <section key={variant.value} className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">{variant.label}</h2>
          <div className="flex flex-wrap items-center gap-4">
            {sizes.map((size) => (
              <Button key={size.value} variant={variant.value} size={size.value}>
                {size.label}
              </Button>
            ))}
            <Button variant={variant.value} disabled>
              معطّل
            </Button>
            <Button variant={variant.value} loading>
              جارٍ التحميل
            </Button>
          </div>
        </section>
      ))}
      <section className="flex max-w-md flex-col gap-6">
        <h1 className="text-3xl font-bold">الحقول</h1>
        <Input label="الاسم الكامل" placeholder="أدخل اسمك" />
        <Input label="رقم الهاتف" hint="سنستخدمه فقط للتواصل معك" />
        <Input
          label="اسم المستخدم"
          defaultValue="ab"
          error="يجب أن يتكون اسم المستخدم من 3 أحرف على الأقل"
        />
        <Input label="رمز الشركة" defaultValue="FM-001" disabled />
        <Input label="البريد الإلكتروني" type="email" dir="ltr" placeholder="name@example.com" />
        <Input label="كلمة المرور" type="password" dir="ltr" />
      </section>
      <section className="flex max-w-md flex-col gap-6">
        <h1 className="text-3xl font-bold">البطاقات</h1>
        <Card>
          <h2 className="mb-2 text-xl font-semibold">عنوان البطاقة</h2>
          <p className="text-muted">نص قصير يوضح محتوى البطاقة.</p>
        </Card>
        <div>
          <TruckLoader />
          <TruckLoadingAnimation width={200} />
          <TruckWheel />
        </div>
      </section>
    </div>
  )
}
