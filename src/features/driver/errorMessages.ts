import { getErrorMessage } from '@/lib/errors'

// Driver-facing errors go through the shared normaliser; all ErrorCode values
// already have Arabic messages in src/lib/errorMessages.ts.
export const driverErrorMessage = getErrorMessage
