export type LoginValues = {
  email: string
  password: string
}

export type RegisterValues = {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>

const REQUIRED_MESSAGE = 'هذا الحقل مطلوب'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 6
const MIN_NAME_LENGTH = 2

function validateEmail(email: string) {
  if (!email.trim()) return REQUIRED_MESSAGE
  if (!EMAIL_PATTERN.test(email.trim())) return 'البريد الإلكتروني غير صالح'
}

function validatePassword(password: string) {
  if (!password) return REQUIRED_MESSAGE
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `يجب أن تتكون كلمة المرور من ${MIN_PASSWORD_LENGTH} أحرف على الأقل`
  }
}

function validateName(name: string) {
  if (!name.trim()) return REQUIRED_MESSAGE
  if (name.trim().length < MIN_NAME_LENGTH) return 'يجب أن يتكون الاسم من حرفين على الأقل'
}

function validateConfirmPassword(confirmPassword: string, password: string) {
  if (!confirmPassword) return REQUIRED_MESSAGE
  if (confirmPassword !== password) return 'كلمتا المرور غير متطابقتين'
}

function compact<T>(errors: Record<keyof T, string | undefined>): FieldErrors<T> {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined),
  ) as FieldErrors<T>
}

export function validateLogin(values: LoginValues): FieldErrors<LoginValues> {
  return compact<LoginValues>({
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  })
}

export function validateRegister(values: RegisterValues): FieldErrors<RegisterValues> {
  return compact<RegisterValues>({
    name: validateName(values.name),
    email: validateEmail(values.email),
    password: validatePassword(values.password),
    confirmPassword: validateConfirmPassword(values.confirmPassword, values.password),
  })
}
