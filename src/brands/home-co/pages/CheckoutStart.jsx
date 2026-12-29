import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useCheckout } from '../checkout/checkout'
import CheckoutEmpty from '../components/CheckoutEmpty'
import { checkoutTotals, formatMoney, getDeliveryOption, isEmail, isGhanaPhone, mockAccount } from '../data/checkout'
import { useCart } from '../../../shared/context/cart'

const primaryButton =
  'flex w-full items-center justify-center rounded-[10px] bg-brand px-5 py-4 text-[15px] font-semibold text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]'
const secondaryButton =
  'flex w-full items-center justify-center rounded-[10px] border border-line bg-white px-5 py-4 text-[15px] font-semibold text-[#111] transition-colors hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]'
const cardClass = 'flex w-full flex-col gap-3 border border-line bg-white p-4 lg:w-[440px] lg:gap-[14px] lg:p-8'
const cardTitle = 'text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[22px]'
const cardText = 'text-[13px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]'

const isContact = (value) => isEmail(value) || isGhanaPhone(value)

function Field({ label, mobileLabel, error, ...props }) {
  const id = useId()
  return (
    <div className="flex w-full flex-col gap-1.5">
      <label htmlFor={id} className="text-[12px] font-medium text-[#6b6b6b] lg:leading-[1.5]">
        {mobileLabel ? (
          <>
            <span className="lg:hidden">{mobileLabel}</span>
            <span className="hidden lg:inline">{label}</span>
          </>
        ) : (
          label
        )}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-[10px] border bg-white p-[14px] text-[15px] text-[#111] outline-none placeholder:text-[#6b6b6b] focus:border-[#1f1d1a] lg:px-4 lg:leading-[1.5] ${error ? 'border-sale' : 'border-line'}`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-[12px] leading-[1.4] text-sale">
          {error}
        </p>
      )}
    </div>
  )
}

// "3.9 Guest or sign in": choose between a (mock) account sign-in and guest checkout.
function CheckoutStart() {
  const navigate = useNavigate()
  const { items, count, promo, subtotal } = useCart()
  const { details, update } = useCheckout()

  const [signIn, setSignIn] = useState({ identifier: '', password: '' })
  const [signInErrors, setSignInErrors] = useState({})
  const [codeNote, setCodeNote] = useState('')
  const [guestContact, setGuestContact] = useState(details.mode === 'guest' ? details.contact.email || details.contact.phone : '')
  const [guestError, setGuestError] = useState('')

  if (items.length === 0) return <CheckoutEmpty />

  const { total } = checkoutTotals({ items, promo, fee: getDeliveryOption(details.delivery.method, subtotal)?.fee })

  // Mock sign-in: the fields are only checked for shape, nothing is sent or stored, and a sample account is loaded.
  const submitSignIn = (event) => {
    event.preventDefault()
    const errors = {}
    if (!isContact(signIn.identifier)) errors.identifier = 'Enter your email address or phone number'
    if (signIn.password.length < 6) errors.password = 'Enter your password (at least 6 characters)'
    setSignInErrors(errors)
    if (Object.keys(errors).length) return
    update({ mode: 'account', ...mockAccount })
    navigate('/checkout')
  }

  const requestCode = () => {
    if (!isGhanaPhone(signIn.identifier)) {
      setSignInErrors({ identifier: 'Enter your phone number to get a code' })
      setCodeNote('')
      return
    }
    setSignInErrors({})
    setCodeNote('WhatsApp codes aren’t switched on in this preview yet. Sign in with your password or continue as guest.')
  }

  const submitGuest = (event) => {
    event.preventDefault()
    const value = guestContact.trim()
    if (!isContact(value)) {
      setGuestError('Enter an email address or a WhatsApp number')
      return
    }
    update({ mode: 'guest', contact: isEmail(value) ? { email: value } : { phone: value } })
    navigate('/checkout')
  }

  return (
    <div className="mx-auto flex max-w-[1728px] flex-col items-center gap-4 px-4 pt-2 pb-10 lg:gap-8 lg:px-14 lg:pt-12 lg:pb-[120px]">
      <h1 className="w-full text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:w-auto lg:text-[36px] lg:leading-[1.1] lg:tracking-[-0.02em]">
        How would you like to check out?
      </h1>

      <div className="flex w-full flex-col items-start gap-4 lg:w-auto lg:flex-row lg:gap-6">
        <form noValidate onSubmit={submitSignIn} className={`${cardClass} rounded-[14px]`}>
          <h2 className={cardTitle}>Sign in</h2>
          <p className={cardText}>
            <span className="lg:hidden">Use saved addresses and MoMo, and track your order.</span>
            <span className="hidden lg:inline">Use your saved addresses and MoMo number, track your order and earn referral credit.</span>
          </p>
          <Field
            label="Email or phone number"
            mobileLabel="Email or phone"
            name="username"
            autoComplete="username"
            placeholder="ama@example.com"
            value={signIn.identifier}
            onChange={(event) => setSignIn({ ...signIn, identifier: event.target.value })}
            error={signInErrors.identifier}
          />
          <Field
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={signIn.password}
            onChange={(event) => setSignIn({ ...signIn, password: event.target.value })}
            error={signInErrors.password}
          />
          <button type="submit" className={primaryButton}>
            Sign in and continue
          </button>
          <button type="button" onClick={requestCode} className={secondaryButton}>
            Get a code on WhatsApp
          </button>
          {codeNote && (
            <p role="status" className="text-[12px] leading-[1.4] text-[#5b5853]">
              {codeNote}
            </p>
          )}
        </form>

        <form noValidate onSubmit={submitGuest} className={`${cardClass} rounded-[12px]`}>
          <h2 className={cardTitle}>Continue as guest</h2>
          <p className={cardText}>
            <span className="lg:hidden">No account needed. Create one after paying if you like.</span>
            <span className="hidden lg:inline">
              No account needed. We’ll send order updates to your email or WhatsApp. You can create an account after paying.
            </span>
          </p>
          <Field
            label="Email or WhatsApp for updates"
            name="contact"
            autoComplete="email"
            placeholder="ama@example.com"
            value={guestContact}
            onChange={(event) => {
              setGuestContact(event.target.value)
              setGuestError('')
            }}
            error={guestError}
          />
          <button type="submit" className={primaryButton}>
            Continue as guest
          </button>
        </form>
      </div>

      <Link
        to="/cart"
        className="hidden items-center gap-4 rounded-[10px] border border-line px-5 py-[14px] text-[14px] leading-[1.5] whitespace-nowrap transition-colors hover:bg-[#f5f5f5] lg:flex"
      >
        <span className="font-medium text-[#4a4a4a]">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
        <span className="font-semibold text-[#111]">Total {formatMoney(total)}</span>
        <span className="font-semibold text-[#6b6b6b]">Edit basket</span>
      </Link>
    </div>
  )
}

export default CheckoutStart
