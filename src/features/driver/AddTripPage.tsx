import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { ButtonLink } from '@/components/ButtonLink'
import { Card } from '@/components/Card'
import { ErrorState } from '@/components/ErrorState'
import { Input } from '@/components/Input'
import { PageHeader } from '@/components/PageHeader'
import TruckLoader from '@/components/truck-loader/TruckLoader'
import * as driverService from '@/services/driver/driverService'
import type { CreateTripPayload } from '@/types'
import { formatDateTime, formatKg } from '@/lib/format'
import { EmptyState, RouteLine, SelectField } from './common'
import { driverErrorMessage } from './errorMessages'
import { TRUCK_TYPE_LABELS, useAsyncData } from './helpers'

type StopDraft = { cityId: string; expectedTime: string }
type FormErrors = { truckId?: string; pricePerKg?: string; returnOfTripId?: string; stops?: string }

const emptyStop = (): StopDraft => ({ cityId: '', expectedTime: '' })

export function AddTripPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const data = useAsyncData(
    () =>
      Promise.all([
        driverService.getCities(),
        driverService.getMyTrucks(),
        driverService.getMyTrips(),
      ]),
    [],
  )
  const cities = data.data?.[0] ?? []
  const trucks = data.data?.[1] ?? []
  const trips = data.data?.[2] ?? []

  const [truckId, setTruckId] = useState('')
  const [pricePerKg, setPricePerKg] = useState('')
  const [returnOfTripId, setReturnOfTripId] = useState(searchParams.get('returnOfTripId') ?? '')
  const [stops, setStops] = useState<StopDraft[]>([emptyStop(), emptyStop()])
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const cityNameById = new Map(cities.map((city) => [city.id, city.name]))
  const selectedTruck = trucks.find((truck) => truck.id === truckId)

  function updateStop(index: number, patch: Partial<StopDraft>) {
    setStops((current) => current.map((stop, i) => (i === index ? { ...stop, ...patch } : stop)))
  }
  function moveStop(index: number, direction: -1 | 1) {
    setStops((current) => {
      const next = [...current]
      const target = index + direction
      if (target < 0 || target >= next.length) return current
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }
  function removeStop(index: number) {
    setStops((current) => (current.length <= 2 ? current : current.filter((_, i) => i !== index)))
  }
  function addStop() {
    setStops((current) => (current.length >= 10 ? current : [...current, emptyStop()]))
  }

  function validate(): FormErrors {
    const next: FormErrors = {}
    const price = Number(pricePerKg)
    if (!truckId) next.truckId = 'اختر الشاحنة'
    if (!Number.isInteger(price) || price < 1) next.pricePerKg = 'أدخل سعرًا صحيحًا للكيلو'
    if (stops.length < 2) next.stops = 'أضف محطتين على الأقل'
    const cityIds = stops.map((stop) => stop.cityId).filter(Boolean)
    if (new Set(cityIds).size !== cityIds.length) next.stops = 'لا يمكن تكرار المدينة في الرحلة'
    if (stops.some((stop) => !stop.cityId || !stop.expectedTime))
      next.stops = next.stops ?? 'أكمل جميع المحطات'
    const times = stops
      .map((stop) => Date.parse(stop.expectedTime))
      .filter((time) => !Number.isNaN(time))
    if (times.length === stops.length && stops.length > 0) {
      for (let i = 1; i < times.length; i += 1)
        if (times[i] <= times[i - 1]) {
          next.stops = 'أوقات المحطات يجب أن تكون متزايدة'
          break
        }
      if (times[0] <= Date.now()) next.stops = next.stops ?? 'أول محطة يجب أن تكون في المستقبل'
    }
    return next
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length > 0) return

    const payload: CreateTripPayload = {
      truckId,
      pricePerKg: Number(pricePerKg),
      stops: stops.map((stop) => ({
        cityId: stop.cityId,
        expectedTime: new Date(stop.expectedTime).toISOString(),
      })),
      returnOfTripId: returnOfTripId || null,
    }
    setSubmitting(true)
    try {
      const trip = await driverService.createTrip(payload)
      navigate(`/driver/trips/${trip.id}`)
    } catch (error) {
      setSubmitError(driverErrorMessage(error))
      setSubmitting(false)
    }
  }

  if (data.loading) {
    return (
      <Card className="flex min-h-64 items-center justify-center p-6">
        <TruckLoader size={120} label="جارٍ تحميل البيانات" />
      </Card>
    )
  }
  if (data.error) return <ErrorState message={data.error} onRetry={() => void data.reload()} />

  if (trucks.length === 0) {
    return (
      <EmptyState
        title="لا توجد شاحنات بعد"
        description="أضف شاحنة أولًا ثم عد لنشر رحلتك."
        action={
          <ButtonLink to="/driver/trucks" size="lg">
            إضافة شاحنة
          </ButtonLink>
        }
      />
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        eyebrow="لوحة السائق"
        title="أضف رحلة"
        description="اختر الشاحنة والسعر، ثم رتّب محطات الممر وأوقاتها."
      />

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {submitError && <Alert>{submitError}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="الشاحنة"
              value={truckId}
              onChange={(event) => setTruckId(event.target.value)}
              error={errors.truckId}
              required
            >
              <option value="">اختر شاحنة</option>
              {trucks.map((truck) => (
                <option key={truck.id} value={truck.id}>
                  {truck.plateNumber} — {TRUCK_TYPE_LABELS[truck.type]} —{' '}
                  {formatKg(truck.capacityKg)}
                </option>
              ))}
            </SelectField>
            <Input
              label="سعر الكيلو (ل.س)"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={pricePerKg}
              onChange={(event) => setPricePerKg(event.target.value)}
              error={errors.pricePerKg}
              required
            />
          </div>

          <SelectField
            label="رحلة العودة (اختياري)"
            value={returnOfTripId}
            onChange={(event) => setReturnOfTripId(event.target.value)}
            hint="تُستخدم فقط إذا كانت هذه الرحلة عودة لرحلة سابقة"
            error={errors.returnOfTripId}
          >
            <option value="">بدون</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.stops[0]?.cityName} ← {trip.stops[trip.stops.length - 1]?.cityName} •{' '}
                {formatDateTime(trip.departureTime)}
              </option>
            ))}
          </SelectField>

          <div className="space-y-3 border-t border-border-muted/50 pt-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold">محطات الرحلة</h2>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={addStop}
                disabled={stops.length >= 10}
              >
                + إضافة محطة
              </Button>
            </div>
            {errors.stops && (
              <p role="alert" className="text-sm text-danger">
                {errors.stops}
              </p>
            )}

            <div className="space-y-3">
              {stops.map((stop, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-border-muted/50 bg-surface-dark/40 p-3 transition-colors hover:border-border-muted/80"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-muted">
                      <span className="flex size-6 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>
                      المحطة {index + 1}
                    </span>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => moveStop(index, -1)}
                        disabled={index === 0}
                        aria-label="تحريك للأعلى"
                      >
                        ↑
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => moveStop(index, 1)}
                        disabled={index === stops.length - 1}
                        aria-label="تحريك للأسفل"
                      >
                        ↓
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeStop(index)}
                        disabled={stops.length <= 2}
                        aria-label="حذف المحطة"
                      >
                        ✕
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SelectField
                      label="المدينة"
                      value={stop.cityId}
                      onChange={(event) => updateStop(index, { cityId: event.target.value })}
                      required
                    >
                      <option value="">اختر مدينة</option>
                      {cities.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </SelectField>
                    <Input
                      label="الوقت المتوقع"
                      type="datetime-local"
                      value={stop.expectedTime}
                      onChange={(event) => updateStop(index, { expectedTime: event.target.value })}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-border-muted/50 bg-surface-dark/30 p-3">
              <p className="mb-2 text-xs font-bold text-muted">معاينة المسار</p>
              <RouteLine
                stops={stops.map((stop) => ({ cityName: cityNameById.get(stop.cityId) ?? '—' }))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border-muted/50 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              {selectedTruck
                ? `السعة: ${formatKg(selectedTruck.capacityKg)}`
                : 'اختر شاحنة لعرض السعة'}
            </p>
            <Button type="submit" size="lg" loading={submitting} className="w-full sm:w-auto">
              نشر الرحلة
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
