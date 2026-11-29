import { useId, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { USE_MOCK } from '@/lib/constants'
import { getErrorMessage } from '@/lib/errors'
import { toE164 } from '@/lib/phone'
import type { RegisterRole } from '@/types/domain'
import { useAuth } from './useAuth'
import { validateRegister, type FieldErrors, type RegisterValues } from './validation'

const ROLE_OPTIONS: { value: RegisterRole; label: string }[] = [
  { value: 'shipper', label: 'شاحن (مزارع / تاجر)' },
  { value: 'driver', label: 'سائق / ناقل' },
]

export function RegisterPage() {
  const { register } = useAuth()
  const location = useLocation()
  const roleErrorId = useId()
  const initialRole = (location.state as { role?: RegisterRole } | null)?.role
  const [values, setValues] = useState<RegisterValues>({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: initialRole === 'driver' ? 'driver' : 'shipper',
  })
  const [errors, setErrors] = useState<FieldErrors<RegisterValues>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.currentTarget
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const validationErrors = validateRegister(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      await register({
        email: values.email.trim(),
        password: values.password,
        name: values.name.trim(),
        phone: toE164(values.phone),
        role: values.role,
      })
    } catch (error) {
      setSubmitError(getErrorMessage(error))
      setSubmitting(false)
    }
  }

  return (
    <>
      <h2 className="mb-6 text-xl font-semibold">إنشاء حساب</h2>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="الاسم"
          name="name"
          autoComplete="name"
          required
          value={values.name}
          onChange={handleChange}
          error={errors.name}
        />
        <Input
          label="البريد الإلكتروني"
          name="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          inputMode="email"
          required
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />
        <Input
          label="رقم الهاتف"
          name="phone"
          type="tel"
          dir="ltr"
          autoComplete="tel"
          inputMode="tel"
          required
          hint="مثال: 0944123456"
          value={values.phone}
          onChange={handleChange}
          error={errors.phone}
        />
        <Input
          label="كلمة المرور"
          name="password"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Input
          label="تأكيد كلمة المرور"
          name="confirmPassword"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
        <fieldset aria-describedby={errors.role ? roleErrorId : undefined}>
          <legend className="mb-1.5 text-sm font-semibold text-foreground">نوع الحساب</legend>
          <div className="grid grid-cols-2 gap-2">
            {ROLE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center justify-center rounded-lg border border-border-muted bg-surface-dark px-3 py-2.5 text-center text-sm text-muted transition-colors hover:text-foreground has-[:checked]:border-primary has-[:checked]:bg-surface has-[:checked]:font-semibold has-[:checked]:text-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background"
              >
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={values.role === option.value}
                  onChange={handleChange}
                  className="peer sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
          {errors.role && (
            <p id={roleErrorId} role="alert" className="mt-1.5 text-sm text-danger">
              {errors.role}
            </p>
          )}
        </fieldset>
        {submitError && <Alert>{submitError}</Alert>}
        <Button type="submit" loading={submitting} className="w-full">
          إنشاء حساب
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        لديك حساب بالفعل؟{' '}
        <Link to="/login" className="text-primary hover:underline">
          تسجيل الدخول
        </Link>
      </p>
      {USE_MOCK && (
        <p className="mt-4 text-center text-xs text-muted">
          وضع تجريبي: لا تستخدم كلمة مرور حقيقية، تُحفظ البيانات في المتصفح فقط
        </p>
      )}
    </>
  )
}
