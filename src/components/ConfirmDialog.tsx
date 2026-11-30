import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'

type ConfirmDialogProps = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  error?: string | null
  loading?: boolean
  children?: ReactNode
  onConfirm: () => void
  onCancel: () => void
  onClosed?: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'تراجع',
  error,
  loading = false,
  children,
  onConfirm,
  onCancel,
  onClosed,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={onClosed}
      onCancel={(event) => {
        event.preventDefault()
        if (!loading) onCancel()
      }}
      className="dialog-panel m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-b from-surface to-surface-dark/95 p-0 text-foreground shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop:bg-black/65 backdrop:backdrop-blur-sm"
    >
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-l from-danger via-danger/50 to-transparent"
      />
      <div className="space-y-4 p-6">
        <div>
          <h2 id={titleId} className="text-xl font-bold tracking-tight">
            {title}
          </h2>
          <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-muted">
            {description}
          </p>
        </div>
        {children}
        {error && <Alert>{error}</Alert>}
        <div className="flex justify-end gap-3 border-t border-border-muted/60 pt-4">
          <Button variant="secondary" disabled={loading} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            loading={loading}
            className="bg-danger text-white not-disabled:hover:bg-danger/85"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
