import { useState } from 'react'
import { addReview, getOrderReviews } from '../api'
import { useData } from './useData'
import { useApp } from '../context/AppContext'
import { Button, Card, Field } from './ui'

export const Stars = ({ value }) => (
  <span role="img" aria-label={`${value} out of 5 stars`} className="text-[#b86e00]">
    {'★'.repeat(Math.round(value))}<span className="text-[#c7c7cc]">{'★'.repeat(5 - Math.round(value))}</span>
  </span>
)

export function ReviewList({ reviews }) {
  if (!reviews) return null
  if (!reviews.length) return <Card className="text-muted">No reviews yet. Buyers can review after completing an order.</Card>
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {reviews.map((r) => (
        <Card key={r.id}>
          <Stars value={r.stars} />
          <p>{r.comment}</p>
          <p className="text-sm text-muted">{r.author} · bought {r.item} · {new Date(r.at).toLocaleDateString('en-KE')}</p>
        </Card>
      ))}
    </div>
  )
}

// One form for each different item in the order.
export function OrderReviews({ order }) {
  const { data, reload } = useData(() => getOrderReviews(order.id), [order.id])
  if (!data) return null
  const lines = [...new Map(order.lines.map((l) => [l.id, l])).values()]
  return lines.map((line) => <ReviewForm key={line.id} orderId={order.id} line={line} review={data.find((r) => r.listingId === line.id)} reload={reload} />)
}

function ReviewForm({ orderId, line, review, reload }) {
  const { run } = useApp()
  const [stars, setStars] = useState(0)
  const [comment, setComment] = useState('')
  if (review) return <Card><p className="font-semibold">Your review of {line.name}</p><Stars value={review.stars} /><p className="text-sm text-muted">{review.comment}</p></Card>

  const submit = async () => { if (await run(addReview(orderId, line.id, { stars, comment }), 'Thank you for your review')) reload() }
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="font-bold">How was {line.name}?</h2>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={stars === n} onClick={() => setStars(n)} className={`size-11 text-3xl ${n <= stars ? 'text-[#b86e00]' : 'text-[#c7c7cc]'}`}>★</button>
        ))}
      </div>
      <Field label="Comment (optional)" as="textarea" rows="3" maxLength="500" value={comment} onChange={(e) => setComment(e.target.value)} />
      <Button disabled={!stars} onClick={submit}>Post review</Button>
    </Card>
  )
}
