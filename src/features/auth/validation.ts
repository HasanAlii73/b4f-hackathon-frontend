import { isValidSyrianMobile, toE164 } from '@/lib/phone'
import { REGISTERABLE_ROLES, type RegisterRole } from '@/types/domain'

export type LoginValues = {
  email: string
  password: string
}

export type RegisterValues = {
  name: string
  email: string
  phone: string
  password: string
  confirmPassword: string
  role: RegisterRole
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>

const REQUIRED_MESSAGE = 'هذا الحقل مطلوب'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// TODO: confirm the minimum length with the backend
const MIN_PASSWORD_LENGTH = 12
const MIN_NAME_LENGTH = 2

function validateEmail(email: string) {
  if (!email.trim()) return REQUIRED_MESSAGE
  if (!EMAIL_PATTERN.test(email.trim())) return 'البريد الإلكتروني غير صالح'
}

function validateRequired(value: string) {
  if (!value) return REQUIRED_MESSAGE
}

function validateNewPassword(password: string) {
  if (!password) return REQUIRED_MESSAGE
  if (password.length < MIN_PASSWORD_LENGTH) return 'كلمة المرور يجب ألا تقل عن 12 حرفًا'
}

function validateName(name: string) {
  if (!name.trim()) return REQUIRED_MESSAGE
  if (name.trim().length < MIN_NAME_LENGTH) return 'يجب أن يتكون الاسم من حرفين على الأقل'
}

function validatePhone(phone: string) {
  if (!phone.trim()) return REQUIRED_MESSAGE
  if (!isValidSyrianMobile(toE164(phone))) return 'رقم الهاتف غير صالح'
}

function validateRole(role: string) {
  if (!(REGISTERABLE_ROLES as readonly string[]).includes(role)) return 'اختر نوع الحساب'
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
    password: validateRequired(values.password),
  })
}

export function validateRegister(values: RegisterValues): FieldErrors<RegisterValues> {
  return compact<RegisterValues>({
    name: validateName(values.name),
    email: validateEmail(values.email),
    phone: validatePhone(values.phone),
    password: validateNewPassword(values.password),
    confirmPassword: validateConfirmPassword(values.confirmPassword, values.password),
    role: validateRole(values.role),
  })
}
