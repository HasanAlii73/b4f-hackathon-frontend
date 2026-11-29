import { CITIES, delay } from './db'

// GET /cities is public (contract 1.1), so no requireMockUser here
export async function list() {
  await delay()
  return CITIES.map((city) => ({ ...city }))
}
