import { useCallback, useEffect, useState } from 'react'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import Checkbox from '../../components/Checkbox'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import Breadcrumb from '../../components/products/Breadcrumb'
import PillTabs from '../../components/products/PillTabs'
import { loadReviews, saveReview } from '../../data/merchandising'
import { reviewTabs } from '../../data/productsMerchandising'
import { useAdmin } from '../../session/admin'

const emptyQueues = { pending: 'No reviews are waiting for approval.', published: 'No published reviews yet.', hidden: 'No hidden reviews.' }

function Stars({ count, className = '' }) {
  return (
    <span role="img" aria-label={`${count} out of 5 stars`} className={className}>
      {'★'.repeat(count)}
      {'☆'.repeat(5 - count)}
    </span>
  )
}

// Write the public reply under a review. Hiding the review instead is the other way out.
function ReplyModal({ review, storeName, onPost, onHide, onClose }) {
  const firstName = review.name.split(' ')[0]
  const [reply, setReply] = useState(review.reply ?? '')
  const [whatsApp, setWhatsApp] = useState(true)
  const [featured, setFeatured] = useState(Boolean(review.featured))
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!reply.trim()) return setError('Write a reply before posting.')
    return onPost({ reply: reply.trim(), featured }, whatsApp)
  }

  return (
    <Modal title={`Reply to ${review.name}`} subtitle={`${review.product} · ${review.stars} star${review.stars === 1 ? '' : 's'} · ${review.date}`} onClose={onClose} width="max-w-[560px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-1.5 rounded-[12px] bg-[#f5f5f5] p-4 text-[14px]">
          <Stars count={review.stars} className="text-[#e3a400]" />
          <p className="text-[#111]">“{review.text}”</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className={`flex flex-col gap-2 rounded-[12px] border bg-white p-[14px] focus-within:border-brand ${error ? 'border-[#b42318]' : 'border-line'}`}>
            <textarea
              autoFocus
              rows={3}
              value={reply}
              onChange={(event) => {
                setReply(event.target.value)
                setError('')
              }}
              aria-label={`Your reply to ${review.name}`}
              aria-describedby="reply-hint"
              aria-invalid={error ? true : undefined}
              placeholder={`Thank you, ${firstName}. … — ${storeName}`}
              className="w-full resize-y bg-transparent text-[14px] text-[#111] outline-none placeholder:text-[#6b6b6b]"
            />
            <p id="reply-hint" className="text-[12px] text-[#6b6b6b]">
              Shown publicly under the review
            </p>
          </div>
          {error && (
            <p role="alert" className="text-[12px] font-medium text-[#b42318]">
              {error}
            </p>
          )}
        </div>
        <Checkbox size="sm" checked={whatsApp} onChange={setWhatsApp} className="self-start">
          Also send to {firstName} on WhatsApp
        </Checkbox>
        <Checkbox size="sm" checked={featured} onChange={setFeatured} className="-mt-2 self-start">
          Feature this review on the product page
        </Checkbox>
        <ModalActions>
          <Button variant="secondary" onClick={onHide}>
            Hide review
          </Button>
          <Button type="submit">Post reply</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function Reviews() {
  const { store } = useAdmin()
  const [reviews, setReviews] = useState([])
  const [failed, setFailed] = useState('')

  const show = useCallback((result) => {
    if (result.error) return setFailed('Reviews couldn’t be loaded. Check your connection and reload the page.')
    return setReviews(result.reviews)
  }, [])
  const read = useCallback(() => loadReviews(store.id).then(show), [store.id, show])
  useEffect(() => {
    loadReviews(store.id).then(show)
  }, [store.id, show])
  const [tab, setTab] = useState('pending')
  const [replyingTo, setReplyingTo] = useState(null)
  const [notice, setNotice] = useState('')

  const update = (id, patch, message) => {
    setReviews(reviews.map((review) => (review.id === id ? { ...review, ...patch } : review)))
    setNotice('')
    saveReview(id, patch).then(({ error }) => {
      setFailed(error ? 'That change couldn’t be saved. Check your connection and try again.' : '')
      if (!error) setNotice(message)
      return read()
    })
  }
  const shown = reviews.filter((review) => review.state === tab)
  const replying = reviews.find((review) => review.id === replyingTo)

  return (
    <>
      <Breadcrumb to="/admin/products" parent="Products">
        Reviews
      </Breadcrumb>
      <PageHeader
        title="Reviews"
        actions={
          <Button variant="secondary" to="/admin/settings">
            Settings
          </Button>
        }
      >
        Approve customer reviews and photos before they go live.
      </PageHeader>
      <PillTabs label="Review queue" active={tab} onChange={setTab} tabs={reviewTabs.map((entry) => ({ ...entry, count: reviews.filter((review) => review.state === entry.id).length }))} />
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {failed && (
        <p role="alert" className="-my-2 text-[13px] font-medium text-[#b42318]">
          {failed}
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {shown.map((review) => (
          <li key={review.id} className="flex flex-col gap-5 rounded-[14px] border border-line bg-white p-5 leading-[1.5] sm:flex-row sm:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Avatar initials={review.initials} className="text-[11px] !font-semibold" />
                <p className="text-[14px] font-semibold text-[#111]">
                  {review.name}
                  {review.area && ` · ${review.area}`}
                </p>
                <span className="rounded-[10px] bg-[#edf7f0] px-2.5 py-1 text-[12px] font-semibold text-[#218c54]">Verified purchase</span>
                {review.featured && <span className="rounded-[10px] bg-[#fff9e6] px-2.5 py-1 text-[12px] font-semibold text-[#1f1d1a]">Featured</span>}
              </div>
              <p className="text-[13px] font-medium text-[#6b6b6b]">
                <Stars count={review.stars} className="mr-2 text-[#e8a317]" />
                on {review.product}
              </p>
              <p className="max-w-[640px] text-[15px] text-[#111]">“{review.text}”</p>
              {review.photos > 0 && (
                <>
                  <div className="flex gap-2">
                    {Array.from({ length: review.photos }, (_, index) => (
                      <span key={index} aria-hidden="true" className="size-16 rounded-[8px] bg-[#f5f5f5]" />
                    ))}
                  </div>
                  <p className="text-[12px] text-[#6b6b6b]">
                    {review.photos} photo{review.photos === 1 ? '' : 's'}
                  </p>
                </>
              )}
              {review.reply && (
                <div className="mt-1 flex max-w-[640px] flex-col gap-0.5 rounded-[12px] bg-[#f5f5f5] px-[14px] py-3">
                  <p className="text-[12px] font-semibold text-[#4a4a4a]">Your reply</p>
                  <p className="text-[14px] text-[#111]">{review.reply}</p>
                </div>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap items-start gap-2 sm:flex-col">
              {review.state !== 'published' && (
                <Button className="leading-[1.5]" onClick={() => update(review.id, { state: 'published' }, `${review.name}’s review is now live.`)} aria-label={`${review.state === 'hidden' ? 'Publish' : 'Approve'} ${review.name}’s review`}>
                  {review.state === 'hidden' ? 'Publish' : 'Approve'}
                </Button>
              )}
              <Button variant="secondary" className="leading-[1.5]" onClick={() => setReplyingTo(review.id)} aria-label={`Reply to ${review.name}`}>
                {review.reply ? 'Edit reply' : 'Reply'}
              </Button>
              {review.state !== 'hidden' && (
                <Button variant="secondary" className="leading-[1.5]" onClick={() => update(review.id, { state: 'hidden', featured: false }, `${review.name}’s review is hidden from shoppers.`)} aria-label={`Hide ${review.name}’s review`}>
                  Hide
                </Button>
              )}
            </div>
          </li>
        ))}
        {shown.length === 0 && <li className="rounded-[14px] border border-line bg-white px-5 py-10 text-center text-[14px] text-[#5b5853]">{emptyQueues[tab]}</li>}
      </ul>
      {replying && (
        <ReplyModal
          key={replying.id}
          review={replying}
          storeName={store.name}
          onClose={() => setReplyingTo(null)}
          onHide={() => {
            update(replying.id, { state: 'hidden', featured: false }, `${replying.name}’s review is hidden from shoppers.`)
            setReplyingTo(null)
          }}
          onPost={(patch, whatsApp) => {
            update(replying.id, patch, `Reply posted under ${replying.name}’s review.${whatsApp ? ' WhatsApp isn’t connected yet, so it wasn’t sent there.' : ''}`)
            setReplyingTo(null)
          }}
        />
      )}
    </>
  )
}

export default Reviews
