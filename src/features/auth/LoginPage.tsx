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
      <div className="mb-6">
        <span
          aria-hidden="true"
          className="mb-4 flex size-11 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" />
            <path d="M10 17l5-5-5-5M15 12H3" />
          </svg>
        </span>
        <h2 className="text-2xl font-bold tracking-tight">تسجيل الدخول</h2>
        <p className="mt-1.5 text-sm text-muted">أدخل بياناتك للوصول إلى حسابك.</p>
      </div>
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
        <Button type="submit" size="lg" loading={submitting} className="w-full">
          تسجيل الدخول
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        ليس لديك حساب؟{' '}
        <Link
          to="/register"
          className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline"
        >
          إنشاء حساب
        </Link>
      </p>
      {USE_MOCK && (
        <div className="mt-5 rounded-xl border border-border-muted/40 bg-surface-dark/40 p-3 text-center text-xs leading-relaxed text-muted">
          <bdi dir="ltr" className="font-semibold text-foreground">
            shipper@example.com
          </bdi>{' '}
          أو{' '}
          <bdi dir="ltr" className="font-semibold text-foreground">
            driver@example.com
          </bdi>{' '}
          أو{' '}
          <bdi dir="ltr" className="font-semibold text-foreground">
            admin@example.com
          </bdi>{' '}
          (كلمة المرور{' '}
          <bdi dir="ltr" className="font-semibold text-foreground">
            Demo@1234567
          </bdi>
          )
        </div>
      )}
    </>
  )
}
