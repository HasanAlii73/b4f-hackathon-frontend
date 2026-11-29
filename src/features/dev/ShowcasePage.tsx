// TODO: temporary showcase, remove when the real pages exist
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Input } from '@/components/Input'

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

const swatches = [
  { name: 'background', hex: '#f6f8f7', className: 'bg-background' },
  { name: 'surface', hex: '#ffffff', className: 'bg-surface' },
  { name: 'surface-muted', hex: '#edf2f0', className: 'bg-surface-muted' },
  { name: 'foreground', hex: '#102321', className: 'bg-foreground' },
  { name: 'muted', hex: '#60716e', className: 'bg-muted' },
  { name: 'border', hex: '#dce5e1', className: 'bg-border' },
  { name: 'border-strong', hex: '#6c9293', className: 'bg-border-strong' },
  { name: 'primary', hex: '#1dc444', className: 'bg-primary' },
  { name: 'primary-hover', hex: '#24a551', className: 'bg-primary-hover' },
  { name: 'link', hex: '#1d5c3c', className: 'bg-link' },
  { name: 'nav', hex: '#041414', className: 'bg-nav' },
  { name: 'nav-muted', hex: '#9fb6b9', className: 'bg-nav-muted' },
  { name: 'danger', hex: '#c2413b', className: 'bg-danger' },
  { name: 'success', hex: '#1d5c3c', className: 'bg-success' },
  { name: 'warning', hex: '#b7791f', className: 'bg-warning' },
]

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
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">معكوس (على خلفية داكنة)</h2>
        <div className="flex flex-wrap items-center gap-4 rounded-lg bg-nav p-4">
          {sizes.map((size) => (
            <Button key={size.value} variant="inverse" size={size.value}>
              {size.label}
            </Button>
          ))}
          <Button variant="inverse" disabled>
            معطّل
          </Button>
        </div>
      </section>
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
      </section>
      <section className="flex flex-col gap-6">
        <h1 className="text-3xl font-bold">الألوان</h1>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {swatches.map((swatch) => (
            <li key={swatch.name} className="flex flex-col gap-2">
              <span className={`h-12 rounded-lg border border-border ${swatch.className}`} />
              <span className="text-sm font-semibold" dir="ltr">
                {swatch.name}
              </span>
              <span className="text-xs text-muted" dir="ltr">
                {swatch.hex}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
