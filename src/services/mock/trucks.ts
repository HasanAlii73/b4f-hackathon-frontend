import { AppError } from '@/lib/errors'
import { COLLECTION_KEYS, delay, newId, nowIso, writeCollection } from './db'
import { readTrucks, requireRole, viewer, type StoredTruck } from './shared'
import type { CreateTruckPayload, Truck } from '@/types/domain'

// GET /trucks/mine (driver)
export async function mine() {
  await delay()
  const view = viewer()
  requireRole(view.role, ['driver'])
  return readTrucks()
    .filter((truck) => truck.ownerId === view.id)
    .map(({ id, type, capacityKg, plateNumber }) => ({ id, type, capacityKg, plateNumber }))
}

// POST /trucks (driver): capacityKg integer 100..40000
export async function create(payload: CreateTruckPayload): Promise<Truck> {
  await delay()
  const view = viewer()
  requireRole(view.role, ['driver'])
  if (
    !Number.isInteger(payload.capacityKg) ||
    payload.capacityKg < 100 ||
    payload.capacityKg > 40000
  ) {
    throw new AppError('السعة يجب أن تكون عددًا صحيحًا بين 100 و40000 كغ', undefined, 400)
  }
  const truck: StoredTruck = {
    id: newId(),
    ownerId: view.id,
    type: payload.type,
    capacityKg: payload.capacityKg,
    plateNumber: payload.plateNumber.trim(),
    createdAt: nowIso(),
  }
  writeCollection(COLLECTION_KEYS.trucks, [...readTrucks(), truck])
  return {
    id: truck.id,
    type: truck.type,
    capacityKg: truck.capacityKg,
    plateNumber: truck.plateNumber,
  }
}

// shared with trips.create: resolve a truck the caller owns
export function findOwnedTruck(truckId: string, ownerId: string): StoredTruck {
  const truck = readTrucks().find((candidate) => candidate.id === truckId)
  if (!truck) throw new AppError('الشاحنة غير موجودة', 'TRUCK_NOT_FOUND', 404)
  if (truck.ownerId !== ownerId) throw new AppError('هذه الشاحنة لا تخصك', 'TRUCK_NOT_YOURS', 403)
  return truck
}
