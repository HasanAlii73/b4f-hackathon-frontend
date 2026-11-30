import * as admin from './admin'
import * as cities from './cities'
import * as loads from './loads'
import * as requests from './requests'
import * as stats from './stats'
import * as trucks from './trucks'
import * as trips from './trips'

// The shared mock backend: one method per contract endpoint. Both the shipper
// and driver services call this when USE_MOCK is on. Matching, capacity and
// price are computed only here (contract section 3).
export const mockApi = {
  admin,
  cities,
  trucks,
  trips,
  loads,
  requests,
  stats,
}
