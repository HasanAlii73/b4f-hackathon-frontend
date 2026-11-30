import { useId, useState, type ReactNode } from 'react'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { validateReason } from './reasonValidation'

type ConfirmActionDialogProps = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  affected?: ReactNode
  error?: string | string[] | null
  loading?: boolean
  onConfirm: (reason: string) => void
  onCancel: () => void
  children?: ReactNode
}

function ActionError({ error }: { error: string | string[] }) {
  const items = Array.isArray(error) ? error : [error]
  return (
    <div role="alert" className="rounded-lg border border-danger bg-surface-dark p-3 text-sm text-danger">
      {items.length === 1 ? (
        items[0]
      ) : (
        <ul className="list-disc space-y-1 ps-5">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ConfirmActionDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  affected,
  error,
  loading = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmActionDialogProps) {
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
      cancelLabel={cancelLabel}
      loading={loading}
      onConfirm={confirm}
      onCancel={onCancel}
      onClosed={reset}
    >
      {affected && (
        <div className="rounded-lg border border-border-muted bg-surface-dark p-3 text-sm text-foreground">
          {affected}
        </div>
      )}
      {children}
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
          disabled={loading}
          aria-invalid={Boolean(validationError)}
          aria-describedby={hintId}
          className="w-full rounded-lg border border-border bg-surface-dark px-3 py-2 text-start text-foreground placeholder:text-muted focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
        />
        <p id={hintId} className="flex justify-between gap-3 text-xs text-muted">
          <span>{validationError ?? 'أدخل سببًا من 5 إلى 300 حرف.'}</span>
          <span dir="ltr">{reason.trim().length}/300</span>
        </p>
      </div>
      {error && <ActionError error={error} />}
    </ConfirmDialog>
  )
}
