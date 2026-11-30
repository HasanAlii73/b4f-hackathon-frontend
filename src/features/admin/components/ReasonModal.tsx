import { useId, useState } from 'react'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { validateReason } from './reasonValidation'

type ReasonModalProps = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  error?: string | null
  loading?: boolean
  onConfirm: (reason: string) => void
  onCancel: () => void
}

export function ReasonModal({
  open,
  title,
  description,
  confirmLabel,
  error,
  loading = false,
  onConfirm,
  onCancel,
}: ReasonModalProps) {
  const reasonId = useId()
  const hintId = `${reasonId}-hint`
  const [reason, setReason] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)

  function confirm() {
    const validationMessage = validateReason(reason)
    setValidationError(validationMessage)
    if (validationMessage) return
    onConfirm(reason.trim())
  }

  function reset() {
    setReason('')
    setValidationError(null)
  }

  return (
    <ConfirmDialog
      open={open}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      error={error}
      loading={loading}
      onConfirm={confirm}
      onCancel={onCancel}
      onClosed={reset}
    >
      <div className="space-y-1.5">
        <label htmlFor={reasonId} className="text-sm font-semibold text-foreground">
          سبب الإجراء
        </label>
        <textarea
          id={reasonId}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            if (validationError) setValidationError(validateReason(event.target.value))
          }}
          rows={3}
          maxLength={300}
          required
          aria-invalid={Boolean(validationError)}
          aria-describedby={hintId}
          className="w-full rounded-lg border border-border bg-surface-dark px-3 py-2 text-start text-foreground placeholder:text-muted focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
        />
        <p id={hintId} className="flex justify-between gap-3 text-xs text-muted">
          <span>{validationError ?? 'أدخل سببًا من 5 إلى 300 حرف.'}</span>
          <span dir="ltr">{reason.trim().length}/300</span>
        </p>
      </div>
    </ConfirmDialog>
  )
}
