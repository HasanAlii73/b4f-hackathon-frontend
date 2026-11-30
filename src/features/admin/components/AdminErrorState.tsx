import { ErrorState } from '@/components/ErrorState'
import { getAdminErrorMessage } from '../adminErrors'

type AdminErrorStateProps = {
  error: unknown
  onRetry: () => void
}

export function AdminErrorState({ error, onRetry }: AdminErrorStateProps) {
  return <ErrorState message={getAdminErrorMessage(error)} onRetry={onRetry} />
}
