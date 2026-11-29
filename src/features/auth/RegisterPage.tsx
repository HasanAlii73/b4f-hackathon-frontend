import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { USE_MOCK } from '@/lib/constants'
import { getErrorMessage } from '@/lib/errors'
import { useAuth } from './useAuth'
import { validateRegister, type FieldErrors, type RegisterValues } from './validation'

export function RegisterPage() {
  const { register } = useAuth()
  const [values, setValues] = useState<RegisterValues>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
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
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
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
        {submitError && <Alert>{submitError}</Alert>}
        <Button type="submit" loading={submitting} className="w-full">
          إنشاء حساب
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        لديك حساب بالفعل؟{' '}
        <Link to="/login" className="font-semibold text-link hover:underline">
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
