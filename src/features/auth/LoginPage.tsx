import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { USE_MOCK } from '@/lib/constants'
import { getErrorMessage, parseApiError } from '@/lib/errors'
import { useAuth } from './useAuth'
import { validateLogin, type FieldErrors, type LoginValues } from './validation'

export function LoginPage() {
  const { authNotice, clearAuthNotice, login, retrySessionCheck } = useAuth()
  const [values, setValues] = useState<LoginValues>({ email: '', password: '' })
  const [errors, setErrors] = useState<FieldErrors<LoginValues>>({})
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

    const validationErrors = validateLogin(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    clearAuthNotice()
    try {
      await login({ email: values.email.trim(), password: values.password })
    } catch (error) {
      setSubmitError(
        parseApiError(error).status === 401
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
          : getErrorMessage(error),
      )
      setSubmitting(false)
    }
  }

  return (
    <>
      <h2 className="mb-6 text-xl font-semibold">تسجيل الدخول</h2>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          autoComplete="current-password"
          required
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        {authNotice ? (
          <div className="space-y-3">
            <Alert>{authNotice.message}</Alert>
            {authNotice.canRetry && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => void retrySessionCheck()}
                className="w-full"
              >
                إعادة المحاولة
              </Button>
            )}
          </div>
        ) : (
          submitError && <Alert>{submitError}</Alert>
        )}
        <Button type="submit" loading={submitting} className="w-full">
          تسجيل الدخول
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        ليس لديك حساب؟{' '}
        <Link to="/register" className="text-primary hover:underline">
          إنشاء حساب
        </Link>
      </p>
      {USE_MOCK && (
        <p className="mt-4 text-center text-xs text-muted">
          <bdi dir="ltr">shipper@example.com</bdi> أو <bdi dir="ltr">driver@example.com</bdi> أو{' '}
          <bdi dir="ltr">admin@example.com</bdi> (كلمة المرور <bdi dir="ltr">Demo@1234567</bdi>)
        </p>
      )}
    </>
  )
}
