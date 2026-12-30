import { useEffect, useId, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAccount } from '../account/account'
import { useCheckout } from '../checkout/checkout'
import CheckoutEmpty from '../components/CheckoutEmpty'
import { checkoutTotals, formatMoney, getDeliveryOption, isEmail, isGhanaPhone } from '../data/checkout'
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

// What a signed-in shopper's account fills in: their contact details and default address.
const accountDetails = (user, addresses) => {
  const address = addresses.find((entry) => entry.isDefault) ?? addresses[0]
  return {
    mode: 'account',
    contact: { name: address?.name || user.name, phone: address?.phone || user.phone, email: user.email, whatsappUpdates: user.whatsappUpdates },
    ...(address ? { delivery: { region: address.region, city: address.city, gps: address.gps, address: address.address } } : {}),
  }
}

// "3.9 Guest or sign in": sign in to use saved details, or check out as a guest.
function CheckoutStart() {
  const navigate = useNavigate()
  const { items, count, promo, subtotal } = useCart()
  const { details, update } = useCheckout()
  const { signedIn, user, customerId, addresses, signIn: accountSignIn } = useAccount()
  const [busy, setBusy] = useState(false)
  const hasItems = items.length > 0

  // Signed in (on arrival, or a moment ago with the form below): carry on with the account's details, once they
  // have loaded. Details already entered for this account are kept.
  useEffect(() => {
    if (!signedIn || !customerId || !hasItems) return undefined
    // Addresses arrive just after the profile.
    const timer = window.setTimeout(
      () => {
        if (details.mode !== 'account') update(accountDetails(user, addresses))
        navigate('/checkout', { replace: true })
      },
      addresses.length ? 0 : 600,
    )
    return () => window.clearTimeout(timer)
  }, [signedIn, customerId, hasItems, addresses, user, details.mode, update, navigate])

  const [signIn, setSignIn] = useState({ identifier: '', password: '' })
  const [signInErrors, setSignInErrors] = useState({})
  const [codeNote, setCodeNote] = useState('')
  const [guestContact, setGuestContact] = useState(details.mode === 'guest' ? details.contact.email || details.contact.phone : '')
  const [guestError, setGuestError] = useState('')

  if (items.length === 0) return <CheckoutEmpty />
  if (signedIn) {
    return (
      <p role="status" className="px-4 py-24 text-center text-[14px] leading-[1.5] text-[#6b6b6b] lg:py-40 lg:text-[15px]">
        Getting your saved details…
      </p>
    )
  }

  const { total } = checkoutTotals({ items, promo, fee: getDeliveryOption(details.delivery.method, subtotal)?.fee })

  // Signs in to the shopper's account; the effect above then fills in their details and moves on.
  const submitSignIn = async (event) => {
    event.preventDefault()
    if (busy) return
    const errors = {}
    if (!isContact(signIn.identifier)) errors.identifier = 'Enter your email address'
    else if (!isEmail(signIn.identifier)) errors.identifier = 'Sign in with your email address. Phone sign-in is coming soon'
    if (!signIn.password) errors.password = 'Enter your password'
    setSignInErrors(errors)
    if (Object.keys(errors).length) return
    setBusy(true)
    const result = await accountSignIn({ identifier: signIn.identifier.trim(), password: signIn.password })
    setBusy(false)
    if (result.error) setSignInErrors({ password: result.error })
  }

  const requestCode = () => {
    if (!isGhanaPhone(signIn.identifier)) {
      setSignInErrors({ identifier: 'Enter your phone number to get a code' })
      setCodeNote('')
      return
    }
    setSignInErrors({})
    setCodeNote('WhatsApp codes are coming soon. Sign in with your password or continue as guest.')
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
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? 'Signing in…' : 'Sign in and continue'}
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
