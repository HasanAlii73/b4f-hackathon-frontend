import { Alert } from './Alert'
import { Button } from './Button'

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="space-y-3">
      <Alert>{message}</Alert>
      <Button variant="secondary" onClick={onRetry}>
        إعادة المحاولة
      </Button>
    </div>
  )
}
