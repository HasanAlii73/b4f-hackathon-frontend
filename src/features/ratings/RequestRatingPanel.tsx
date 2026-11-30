import { useId, useState, type FormEvent } from 'react'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { getErrorMessage } from '@/lib/errors'
import type { CreateRatingPayload, MyRating, RatingResponse } from '@/types/domain'

type RequestRatingPanelProps = {
  myRating: MyRating | null
  otherRating: MyRating | null
  otherPartyName: string
  onSubmit: (payload: CreateRatingPayload) => Promise<RatingResponse>
}

function RatingReview({ title, rating }: { title: string; rating: MyRating }) {
  return (
    <div className="space-y-1">
      <p className="font-semibold">{title}</p>
      <p className="text-sm text-primary" aria-label={`التقييم ${rating.score} من 5`}>
        <span aria-hidden="true" dir="ltr">
          {'★'.repeat(rating.score)}
          {'☆'.repeat(5 - rating.score)}
        </span>{' '}
        <span className="text-foreground">{rating.score}/5</span>
      </p>
      {rating.comment && <p className="text-sm text-muted">{rating.comment}</p>}
    </div>
  )
}

export function RequestRatingPanel({
  myRating,
  otherRating,
  otherPartyName,
  onSubmit,
}: RequestRatingPanelProps) {
  const commentId = useId()
  const [score, setScore] = useState(0)
  const [comment, setComment] = useState('')
  const [savedRating, setSavedRating] = useState<MyRating | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const visibleMyRating = savedRating ?? myRating

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (score < 1 || score > 5) {
      setError('اختر تقييمًا من نجمة إلى 5 نجوم')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      const result = await onSubmit({ score, comment: comment.trim() || undefined })
      setSavedRating({ score: result.score, comment: result.comment })
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="space-y-5 p-5">
      <div>
        <h2 className="text-lg font-bold">تقييم الطلب</h2>
        <p className="mt-1 text-sm text-muted">يمكن لكل طرف تقييم الطرف الآخر مرة واحدة.</p>
      </div>

      {visibleMyRating ? (
        <RatingReview title="تقييمك" rating={visibleMyRating} />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && <Alert>{error}</Alert>}
          <fieldset className="space-y-2" disabled={submitting}>
            <legend className="text-sm font-semibold">تقييمك من 5</legend>
            <div className="flex items-center gap-1" role="group" aria-label="اختر عدد النجوم">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} من 5 نجوم`}
                  aria-pressed={score === value}
                  onClick={() => {
                    setScore(value)
                    setError('')
                  }}
                  className={`rounded-md p-1 text-3xl leading-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary ${
                    value <= score ? 'text-primary' : 'text-muted'
                  }`}
                >
                  <span aria-hidden="true">★</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2">
            <label htmlFor={commentId} className="text-sm font-semibold">
              تعليق (اختياري)
            </label>
            <textarea
              id={commentId}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={300}
              rows={3}
              className="w-full rounded-lg border border-border bg-surface-dark px-3 py-2 text-start text-foreground placeholder:text-muted focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              placeholder="شارك تجربتك باختصار"
            />
            <p className="text-xs text-muted">{comment.length}/300</p>
          </div>

          <Button type="submit" loading={submitting} disabled={score === 0}>
            إرسال التقييم
          </Button>
        </form>
      )}

      <div className="border-t border-border-muted pt-4">
        {otherRating ? (
          <RatingReview title={`تقييم ${otherPartyName}`} rating={otherRating} />
        ) : (
          <p className="text-sm text-muted">لم يضف {otherPartyName} تقييمه بعد.</p>
        )}
      </div>
    </Card>
  )
}
