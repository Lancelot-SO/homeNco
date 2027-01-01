import { useEffect, useRef, useState } from 'react'
import { subscribe } from '../data/signups'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Accepts an email address or a phone number with 9 to 15 digits.
const validate = (value) => {
  const contact = value.trim()
  if (!contact) return 'Enter your WhatsApp number or email address.'
  if (contact.includes('@')) return emailPattern.test(contact) ? '' : 'Enter a valid email address.'
  const digits = contact.replace(/[\s()+-]/g, '')
  return /^\d{9,15}$/.test(digits) ? '' : 'Enter a valid WhatsApp number, e.g. 020 738 6135.'
}

// Back-in-stock request: the contact joins the shop's list for this product, which staff see in the admin.
function ProductNotifyForm({ product, restockDate }) {
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')
  const [sentTo, setSentTo] = useState(null)
  const [sending, setSending] = useState(false)
  const inputRef = useRef(null)

  // The form is mounted when the shopper asks for it, so bring it into view (the mobile button is far from it).
  useEffect(() => {
    inputRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    if (sending) return
    const message = validate(contact)
    setError(message)
    if (message) {
      inputRef.current?.focus()
      return
    }
    setSending(true)
    const failed = await subscribe(contact, 'stock', product.name)
    setSending(false)
    if (failed) setError(failed)
    else setSentTo(contact.trim())
  }

  return (
    <section id="product-notify" aria-label="Back in stock alert" className="rounded-xl border border-line bg-white p-[18px] lg:px-[22px] lg:py-5">
      {sentTo ? (
        <div role="status" className="flex flex-col gap-1">
          <p className="text-[15px] leading-[1.35] font-semibold text-[#1f1d1a]">You’re on the list</p>
          <p className="text-[13px] leading-[1.45] text-[#5b5853]">
            We’ll message {sentTo} the moment the {product.name} is back in stock{restockDate ? `, expected around ${restockDate}` : ''}.
          </p>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-[15px] leading-[1.35] font-semibold text-[#1f1d1a]">Get a message when it’s back</h2>
            <p className="text-[13px] leading-[1.45] text-[#5b5853]">Leave your WhatsApp number or email and we’ll tell you first. No spam.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="product-notify-contact" className="sr-only">
              WhatsApp number or email address
            </label>
            <input
              ref={inputRef}
              id="product-notify-contact"
              type="text"
              inputMode="email"
              autoComplete="email"
              placeholder="WhatsApp number or email"
              value={contact}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'product-notify-error' : undefined}
              onChange={(event) => {
                setContact(event.target.value)
                if (error) setError('')
              }}
              className={`min-w-0 flex-1 rounded-[10px] border bg-white px-[14px] py-3 text-[14px] leading-[1.4] text-[#1f1d1a] placeholder:text-[#7a7772] focus:outline-2 focus:outline-offset-1 focus:outline-brand ${error ? 'border-sale' : 'border-line'}`}
            />
            <button type="submit" className="rounded-[10px] bg-brand px-5 py-3 text-[14px] leading-[1.4] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410]">
              Notify me
            </button>
          </div>
          {error && (
            <p id="product-notify-error" role="alert" className="text-[12px] leading-[1.4] font-medium text-sale">
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  )
}

export default ProductNotifyForm
