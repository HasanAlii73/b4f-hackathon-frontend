import { Alert } from './Alert'
import { Button } from './Button'

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="animate-enter space-y-3 rounded-2xl border border-danger/25 bg-surface/40 p-4 shadow-card">
      <Alert>{message}</Alert>
      <Button variant="secondary" onClick={onRetry}>
        إعادة المحاولة
      </Button>
    </div>
  )
}
