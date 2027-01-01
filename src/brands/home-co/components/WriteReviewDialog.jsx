import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import close19 from '../assets/icons/close-19.svg'
import close22 from '../assets/icons/close-22.svg'
import { useAccount } from '../account/account'
import { addReview } from '../data/reviews'
import Icon from '../../../shared/components/Icon'
import Photo from '../../../shared/components/Photo'
import Dialog, { Grabber } from './Dialog'
import { ReviewStarInput } from './ReviewStars'

const maxPhotos = 4
const minLength = 10

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const button = `inline-flex items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors lg:px-6 lg:py-[14px] lg:text-[14px] lg:leading-[1.5] ${focusRing}`
const primary = `${button} bg-brand text-white hover:bg-[#5a2410]`
const secondary = `${button} border border-line bg-white text-[#111] hover:border-[#111]`
const fieldLabel = 'text-[12px] leading-[1.5] font-medium text-[#6b6b6b]'
const input = 'w-full border bg-white text-[#111] placeholder:text-[#9a9a9a] focus:border-[#111] focus:outline-none'
const errorText = 'text-[12px] leading-[1.5] font-medium text-sale'

function Header({ title, onClose }) {
  return (
    <div className="flex items-start justify-between lg:items-center">
      <h2 id="write-review-title" className="text-[20px] leading-[1.5] font-semibold text-[#111] lg:text-[24px]">
        {title}
      </h2>
      <button type="button" onClick={onClose} aria-label="Close" className={`rounded-[4px] ${focusRing}`}>
        <Icon src={close22} mobileSrc={close19} />
      </button>
    </div>
  )
}

function ReviewForm({ product, onClose, onSubmitted }) {
  const { user } = useAccount()
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState('')
  const [rating, setRating] = useState(0)
  const [body, setBody] = useState('')
  const [name, setName] = useState(user?.name ?? '')
  const [photos, setPhotos] = useState([])
  const [errors, setErrors] = useState({})
  const firstStarRef = useRef(null)
  const bodyRef = useRef(null)
  const fileRef = useRef(null)
  // Preview URLs still owned by the form; a submitted review takes its URLs with it.
  const previewsRef = useRef([])

  useEffect(() => {
    previewsRef.current = photos
  }, [photos])
  useEffect(() => () => previewsRef.current.forEach((item) => URL.revokeObjectURL(item.url)), [])

  const addPhotos = (event) => {
    const picked = [...event.target.files].filter((file) => file.type.startsWith('image/'))
    event.target.value = ''
    setPhotos((current) => [...current, ...picked.slice(0, maxPhotos - current.length).map((file) => ({ url: URL.createObjectURL(file), name: file.name, file }))])
  }

  const removePhoto = (item) => {
    URL.revokeObjectURL(item.url)
    setPhotos((current) => current.filter((other) => other !== item))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const text = body.trim()
    const found = {}
    if (rating === 0) found.rating = 'Choose a star rating.'
    if (text === '') found.body = 'Tell us what you think of it.'
    else if (text.length < minLength) found.body = `Write at least ${minLength} characters.`
    setErrors(found)
    if (found.rating) return firstStarRef.current.focus()
    if (found.body) return bodyRef.current.focus()

    setSending(true)
    setFailed('')
    const { error } = await addReview(product, { name: name.trim(), rating, body: text, files: photos.map((item) => item.file) })
    setSending(false)
    if (error) return setFailed(error)
    return onSubmitted()
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4 px-5 pt-3 pb-7 lg:gap-5 lg:p-8">
      <Grabber />
      <Header title="Write a review" onClose={onClose} />

      <div className="flex items-center gap-3 rounded-[12px] border border-line bg-white p-2.5 lg:gap-[14px] lg:p-3">
        <Photo photo={product.photo} background="bg-[#f5f5f5]" className="size-11 shrink-0 rounded-[10px] lg:size-14" />
        <div className="flex min-w-0 flex-1 flex-col leading-[1.5] lg:gap-0.5">
          <p className="truncate text-[14px] font-semibold text-[#111] lg:text-[15px]">
            {product.name}
          </p>
          <p className="truncate text-[12px] text-[#6b6b6b] lg:text-[13px]">
            {product.category}
          </p>
        </div>
      </div>

      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="sr-only lg:not-sr-only lg:mb-2 lg:text-[14px] lg:leading-[1.5] lg:font-semibold lg:text-[#111]">How would you rate it?</legend>
        <ReviewStarInput
          value={rating}
          onChange={(value) => {
            setRating(value)
            setErrors((current) => ({ ...current, rating: undefined }))
          }}
          invalid={Boolean(errors.rating)}
          describedBy={errors.rating ? 'write-review-rating-error' : undefined}
          firstRef={firstStarRef}
        />
        {errors.rating && (
          <p id="write-review-rating-error" role="alert" className={errorText}>
            {errors.rating}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="write-review-body" className={fieldLabel}>
          Your review
        </label>
        <textarea
          ref={bodyRef}
          id="write-review-body"
          rows={2}
          maxLength={1000}
          value={body}
          onChange={(event) => {
            setBody(event.target.value)
            if (errors.body) setErrors((current) => ({ ...current, body: undefined }))
          }}
          placeholder="What do you like or dislike? How do you use it?"
          aria-invalid={errors.body ? true : undefined}
          aria-describedby={errors.body ? 'write-review-body-error' : undefined}
          className={`${input} field-sizing-content max-h-[200px] min-h-[72px] lg:min-h-[76px] resize-none rounded-[14px] p-[14px] text-[14px] leading-[1.5] lg:px-4 lg:text-[15px] ${
            errors.body ? 'border-sale' : 'border-line'
          }`}
        />
        {errors.body && (
          <p id="write-review-body-error" role="alert" className={errorText}>
            {errors.body}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <p id="write-review-photos-label" className={`${fieldLabel} max-lg:sr-only`}>
          Add photos (optional)
        </p>
        <ul aria-labelledby="write-review-photos-label" className="flex flex-wrap gap-2 lg:gap-2.5">
          {photos.map((item, index) => (
            <li key={item.url} className="relative">
              <img src={item.url} alt={`Your photo ${index + 1}`} className="size-[60px] rounded-[10px] bg-[#f5f5f5] object-cover lg:size-[72px] lg:rounded-[14px]" />
              <button
                type="button"
                onClick={() => removePhoto(item)}
                aria-label={`Remove photo ${index + 1}`}
                className={`absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-[#111] text-[14px] leading-none text-white ${focusRing}`}
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
          {photos.length < maxPhotos && (
            <li>
              <button
                type="button"
                onClick={() => fileRef.current.click()}
                aria-label="Add photos"
                className={`flex size-[60px] flex-col items-center justify-center gap-0.5 rounded-[10px] border-[1.5px] border-dashed border-[#ccc] leading-[1.5] text-[#6b6b6b] transition-colors hover:border-[#111] hover:text-[#111] lg:size-[72px] lg:rounded-[14px] ${focusRing}`}
              >
                <span aria-hidden="true" className="text-[20px] lg:text-[22px]">
                  +
                </span>
                <span aria-hidden="true" className="hidden text-[11px] font-medium lg:block">
                  Add
                </span>
              </button>
            </li>
          )}
        </ul>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={addPhotos} />
      </div>

      <div className="hidden flex-col gap-1.5 lg:flex">
        <label htmlFor="write-review-name" className={fieldLabel}>
          Name shown with your review
        </label>
        <input
          id="write-review-name"
          type="text"
          autoComplete="off"
          maxLength={60}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ama M. · East Legon"
          className={`${input} rounded-[10px] border-line px-4 py-[14px] text-[15px] leading-[1.5]`}
        />
      </div>

      <div className="flex gap-2.5 lg:justify-end">
        <button type="button" onClick={onClose} className={`max-lg:hidden ${secondary}`}>
          Cancel
        </button>
        <button type="submit" disabled={sending} className={`max-lg:flex-1 ${primary}`}>
          {sending ? 'Sending…' : 'Submit review'}
        </button>
      </div>
      {failed && (
        <p role="alert" className={errorText}>
          {failed}
        </p>
      )}

      <p className="text-center text-[12px] leading-[1.5] text-[#6b6b6b] lg:text-left">
        <span className="lg:hidden">Reviews are checked before going live, usually within a day.</span>
        <span className="hidden lg:inline">Reviews are checked before they go live, usually within a day.</span>
      </p>
    </form>
  )
}

function Submitted({ product, onClose }) {
  return (
    <div className="flex flex-col gap-4 px-5 pt-3 pb-7 lg:gap-5 lg:p-8">
      <Grabber />
      <Header title="Thanks for your review" onClose={onClose} />
      <p role="status" className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">
        We check reviews before they go live, usually within a day. Until then only you can see yours, at the top of the reviews for {product.name}.
      </p>
      <div className="flex flex-col gap-2.5 lg:flex-row-reverse lg:justify-start">
        <button type="button" onClick={onClose} className={primary}>
          Done
        </button>
        <Link to={`/products/${product.slug}/reviews`} onClick={onClose} className={secondary}>
          See all reviews
        </Link>
      </div>
    </div>
  )
}

// "2.6 Write a review": a sheet on mobile, a modal from `lg`. A signed-in shopper's review is saved and waits
// for staff to approve it; a visitor is asked to sign in first.
function SignInFirst({ product, onClose }) {
  return (
    <div className="flex flex-col gap-4 px-5 pt-3 pb-7 lg:gap-5 lg:p-8">
      <Grabber />
      <Header title="Sign in to write a review" onClose={onClose} />
      <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">Reviews come from shoppers with an account, so others know they are real. Sign in, then come back to {product.name}.</p>
      <div className="flex flex-col gap-2.5 lg:flex-row-reverse lg:justify-start">
        <Link to="/account/sign-in" state={{ from: `/products/${product.slug}/reviews?write=1` }} onClick={onClose} className={primary}>
          Sign in
        </Link>
        <button type="button" onClick={onClose} className={secondary}>
          Not now
        </button>
      </div>
    </div>
  )
}

function WriteReviewDialog({ open, onClose, product }) {
  const [done, setDone] = useState(false)
  const { signedIn } = useAccount()

  if (!open || !product) return null

  const close = () => {
    setDone(false)
    onClose()
  }

  return (
    <Dialog onClose={close} labelledBy="write-review-title" className="rounded-t-[24px] lg:w-[600px]">
      {!signedIn ? <SignInFirst product={product} onClose={close} /> : done ? <Submitted product={product} onClose={close} /> : <ReviewForm product={product} onClose={close} onSubmitted={() => setDone(true)} />}
    </Dialog>
  )
}

export default WriteReviewDialog
