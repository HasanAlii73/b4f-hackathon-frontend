import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import { Input } from '@/components/Input'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import * as driverService from '@/services/driver/driverService'
import { formatKg } from '@/lib/format'
import type { CreateTruckPayload, TruckType } from '@/types/domain'
import { SelectField } from './components/SelectField'
import { driverErrorMessage } from './errorMessages'
import { TRUCK_TYPE_LABELS } from './labels'
import { useAsyncData } from './useAsyncData'

const TRUCK_TYPES: TruckType[] = ['open', 'covered', 'refrigerated']

type TruckFormErrors = {
  type?: string
  capacityKg?: string
  plateNumber?: string
}

export function MyTrucksPage() {
  const trucks = useAsyncData(() => driverService.getMyTrucks(), [])
  const [type, setType] = useState<TruckType>('covered')
  const [capacityKg, setCapacityKg] = useState('')
  const [plateNumber, setPlateNumber] = useState('')
  const [fieldErrors, setFieldErrors] = useState<TruckFormErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors: TruckFormErrors = {}
    const capacity = Number(capacityKg)
    const plate = plateNumber.trim()

    if (!TRUCK_TYPES.includes(type)) errors.type = 'اختر نوع الشاحنة'
    if (!Number.isInteger(capacity) || capacity < 100 || capacity > 40000) {
      errors.capacityKg = 'السعة يجب أن تكون بين 100 و40000 كغ'
    }
    if (plate.length < 2) errors.plateNumber = 'أدخل رقم لوحة صحيحًا'

    setFieldErrors(errors)
    setSubmitError('')
    setNotice('')
    if (Object.keys(errors).length > 0) return

    const payload: CreateTruckPayload = { type, capacityKg: capacity, plateNumber: plate }
    setSubmitting(true)
    try {
      await driverService.createTruck(payload)
    } catch (error) {
      setSubmitError(driverErrorMessage(error))
      setSubmitting(false)
      return
    }

    setCapacityKg('')
    setPlateNumber('')
    setNotice('تمت إضافة الشاحنة بنجاح')
    setSubmitting(false)
    await Promise.allSettled([trucks.reload()])
  }

  const truckList = trucks.data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">شاحناتي</h1>
        <p className="mt-2 text-sm text-muted">أضف شاحناتك واستخدمها لنشر رحلات على الممر.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card className="h-fit p-5">
          <h2 className="text-lg font-bold">إضافة شاحنة</h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
            {submitError && <Alert>{submitError}</Alert>}
            {notice && (
              <div
                role="status"
                className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm font-semibold text-primary"
              >
                {notice}
              </div>
            )}

            <SelectField
              label="نوع الشاحنة"
              value={type}
              onChange={(event) => setType(event.target.value as TruckType)}
              error={fieldErrors.type}
              required
            >
              {TRUCK_TYPES.map((truckType) => (
                <option key={truckType} value={truckType}>
                  {TRUCK_TYPE_LABELS[truckType]}
                </option>
              ))}
            </SelectField>

            <Input
              label="السعة (كغ)"
              type="number"
              min={100}
              max={40000}
              step={1}
              inputMode="numeric"
              value={capacityKg}
              onChange={(event) => setCapacityKg(event.target.value)}
              error={fieldErrors.capacityKg}
              required
            />

            <Input
              label="رقم اللوحة"
              value={plateNumber}
              onChange={(event) => setPlateNumber(event.target.value)}
              error={fieldErrors.plateNumber}
              placeholder="مثال: اللاذقية 123456"
              required
            />

            <Button type="submit" size="lg" loading={submitting} className="w-full">
              إضافة الشاحنة
            </Button>
          </form>
        </Card>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">الشاحنات المسجلة</h2>
            {trucks.data && (
              <span className="rounded-full border border-border-muted px-3 py-1 text-xs font-bold text-muted">
                {truckList.length}
              </span>
            )}
          </div>

          {trucks.loading ? (
            <Card className="flex min-h-48 items-center justify-center p-6">
              <TruckLoader size={120} label="جارٍ تحميل الشاحنات" />
            </Card>
          ) : trucks.error ? (
            <ErrorState message={trucks.error} onRetry={() => void trucks.reload()} />
          ) : truckList.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="font-bold">لا توجد شاحنات بعد</p>
              <p className="mt-2 text-sm text-muted">أضف أول شاحنة من النموذج لبدء نشر الرحلات.</p>
            </Card>
          ) : (
            <div className="grid gap-4">
              {truckList.map((truck) => (
                <Card key={truck.id} className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-lg font-bold">{truck.plateNumber}</h3>
                      <p className="mt-1 text-sm text-muted">السعة: {formatKg(truck.capacityKg)}</p>
                      <p className="mt-1 text-xs text-muted" dir="ltr">
                        {truck.id}
                      </p>
                    </div>
                    <span className="inline-flex w-fit rounded-full border border-border-muted px-3 py-1 text-xs font-bold text-muted">
                      {TRUCK_TYPE_LABELS[truck.type]}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
