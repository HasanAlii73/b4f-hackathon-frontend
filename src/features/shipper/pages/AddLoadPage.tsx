import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import { Input } from '@/components/Input'
import { PageHeader } from '@/components/PageHeader'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import { getErrorMessage } from '@/lib/errors'
import { useAsyncData } from '@/features/driver/useAsyncData'
import { SelectField } from '@/features/driver/components/SelectField'
import * as shipperService from '@/services/shipper/shipperService'
import type { City } from '@/types/domain'

type LoadFormValues = {
  productType: string
  weightKg: string
  pickupCityId: string
  dropoffCityId: string
  readyTime: string
  notes: string
}

type LoadFormErrors = Partial<Record<keyof LoadFormValues, string>>

const REQUIRED = 'هذا الحقل مطلوب'

function validate(values: LoadFormValues): LoadFormErrors {
  const errors: LoadFormErrors = {}
  const productType = values.productType.trim()
  if (!productType) errors.productType = REQUIRED
  else if (productType.length < 2 || productType.length > 50) {
    errors.productType = 'نوع المنتج يجب أن يكون بين حرفين و50 حرفًا'
  }

  const weight = Number(values.weightKg)
  if (!values.weightKg.trim()) errors.weightKg = REQUIRED
  else if (!Number.isInteger(weight) || weight < 1 || weight > 40000) {
    errors.weightKg = 'الوزن يجب أن يكون عددًا صحيحًا بين 1 و40000 كغ'
  }

  if (!values.pickupCityId) errors.pickupCityId = REQUIRED
  if (!values.dropoffCityId) errors.dropoffCityId = REQUIRED
  if (values.pickupCityId && values.pickupCityId === values.dropoffCityId) {
    errors.dropoffCityId = 'مدينة التسليم يجب أن تختلف عن مدينة الاستلام'
  }

  if (!values.readyTime) errors.readyTime = REQUIRED
  else if (Number.isNaN(new Date(values.readyTime).getTime())) {
    errors.readyTime = 'وقت الجاهزية غير صالح'
  }

  if (values.notes.length > 300) errors.notes = 'الملاحظات يجب ألا تتجاوز 300 حرف'
  return errors
}

function cityOptions(cities: City[]) {
  return [...cities]
    .sort((a, b) => a.corridorOrder - b.corridorOrder)
    .map((city) => ({ value: city.id, label: city.name }))
}

export function AddLoadPage() {
  const navigate = useNavigate()
  const cities = useAsyncData(() => shipperService.getCities(), [])
  const [values, setValues] = useState<LoadFormValues>({
    productType: '',
    weightKg: '',
    pickupCityId: '',
    dropoffCityId: '',
    readyTime: '',
    notes: '',
  })
  const [errors, setErrors] = useState<LoadFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.currentTarget
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const validationErrors = validate(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      const load = await shipperService.createLoad({
        productType: values.productType.trim(),
        weightKg: Number(values.weightKg),
        pickupCityId: values.pickupCityId,
        dropoffCityId: values.dropoffCityId,
        // datetime-local gives local time; the contract wants an ISO 8601 UTC string
        readyTime: new Date(values.readyTime).toISOString(),
        ...(values.notes.trim() ? { notes: values.notes.trim() } : {}),
      })
      navigate(`/shipper/loads/${load.id}/matches`, { replace: true })
    } catch (error) {
      setSubmitError(getErrorMessage(error))
      setSubmitting(false)
    }
  }

  if (cities.loading) {
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل المدن" />
      </Card>
    )
  }
  if (cities.error)
    return <ErrorState message={cities.error} onRetry={() => void cities.reload()} />

  const options = cityOptions(cities.data ?? [])
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        eyebrow="لوحة الشاحن"
        title="إضافة حمولة"
        description="صف حمولتك وسنطابقها مع الشاحنات المسافرة على ممر اللاذقية – دمشق."
      />
      <Card className="p-5 sm:p-6">
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="نوع المنتج"
            name="productType"
            placeholder="مثال: طماطم، بصل، حمضيات"
            required
            maxLength={50}
            value={values.productType}
            onChange={handleChange}
            error={errors.productType}
          />
          <Input
            label="الوزن (كغ)"
            name="weightKg"
            type="number"
            dir="ltr"
            inputMode="numeric"
            min={1}
            max={40000}
            step={1}
            required
            value={values.weightKg}
            onChange={handleChange}
            error={errors.weightKg}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="مدينة الاستلام"
              name="pickupCityId"
              required
              value={values.pickupCityId}
              onChange={handleChange}
              error={errors.pickupCityId}
            >
              <option value="" disabled>
                اختر المدينة
              </option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectField>
            <SelectField
              label="مدينة التسليم"
              name="dropoffCityId"
              required
              value={values.dropoffCityId}
              onChange={handleChange}
              error={errors.dropoffCityId}
            >
              <option value="" disabled>
                اختر المدينة
              </option>
              {options.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.value === values.pickupCityId}
                >
                  {option.label}
                </option>
              ))}
            </SelectField>
          </div>
          <Input
            label="وقت الجاهزية"
            name="readyTime"
            type="datetime-local"
            dir="ltr"
            required
            value={values.readyTime}
            onChange={handleChange}
            error={errors.readyTime}
            hint="متى تصبح الحمولة جاهزة للشحن"
          />
          <div className="flex flex-col gap-2">
            <label htmlFor="load-notes" className="text-sm font-semibold text-foreground/90">
              ملاحظات
            </label>
            <textarea
              id="load-notes"
              name="notes"
              rows={3}
              maxLength={300}
              value={values.notes}
              onChange={handleChange}
              placeholder="مثال: كراتين، يُحفظ في الظل"
              className="w-full rounded-xl border border-border/70 bg-surface-dark/80 px-3.5 py-2.5 text-start text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)] placeholder:text-muted/70 transition-[border-color,box-shadow,background-color] duration-200 ease-out hover:border-border focus-visible:border-primary focus-visible:bg-surface-dark focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-primary/15"
            />
            {errors.notes && (
              <p role="alert" className="text-sm text-danger">
                {errors.notes}
              </p>
            )}
          </div>
          {submitError && <Alert>{submitError}</Alert>}
          <Button
            type="submit"
            size="lg"
            loading={submitting}
            className="w-full sm:w-auto sm:self-end"
          >
            نشر الحمولة
          </Button>
        </form>
      </Card>
    </div>
  )
}
