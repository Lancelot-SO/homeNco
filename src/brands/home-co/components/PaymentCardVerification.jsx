import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useCheckout } from '../checkout/checkout'
import { formatMoney } from '../data/basket'
import { cardBrand } from '../data/checkout'
import { maskedPhone } from '../data/orders'
import Dialog from './Dialog'
import { primaryButton } from './overlayStyles'

const codeLength = 6
const resendSeconds = 45
const verifyDelay = 1200
// Mock rule: any complete code is accepted, except this one, which the "bank" declines.
const declinedCode = '000000'

const link = 'rounded-[4px] text-[13px] leading-[1.5] font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const emptyCode = () => Array(codeLength).fill('')
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

function PaymentCardVerification({ amount, onClose, onSuccess, onFailure }) {
  const titleId = useId()
  const errorId = useId()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const forceFail = searchParams.get('pay') === 'fail'
  const { details } = useCheckout()
  const { number = '' } = details.payment.card ?? {}
  const brand = cardBrand(number) ?? 'Card'
  const lastDigits = number.replace(/\D/g, '').slice(-4)
  const phone = maskedPhone(details.contact.phone) || 'your phone'

  const [digits, setDigits] = useState(emptyCode)
  const [error, setError] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [cooldown, setCooldown] = useState(resendSeconds)
  const [resent, setResent] = useState(0)
  const inputs = useRef([])

  const handlers = useRef({ onSuccess, onFailure })
  useEffect(() => {
    handlers.current = { onSuccess, onFailure }
  })

  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  useEffect(() => {
    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      const left = Math.max(resendSeconds - Math.floor((Date.now() - startedAt) / 1000), 0)
      setCooldown(left)
      if (left === 0) window.clearInterval(timer)
    }, 250)
    return () => window.clearInterval(timer)
  }, [resent])

  const code = digits.join('')

  useEffect(() => {
    if (!verifying) return undefined
    const timer = window.setTimeout(() => {
      if (forceFail || code === declinedCode) handlers.current.onFailure('declined')
      else handlers.current.onSuccess()
    }, verifyDelay)
    return () => window.clearTimeout(timer)
  }, [verifying, forceFail, code])

  const focusBox = (index) => inputs.current[Math.min(Math.max(index, 0), codeLength - 1)]?.focus()

  // Writes one or more digits starting at `index` (typing, pasting or a one-time-code autofill).
  const fill = (index, text) => {
    const entered = text.replace(/\D/g, '').slice(0, codeLength - index)
    if (!entered) return
    setDigits((current) => current.map((digit, position) => entered[position - index] ?? digit))
    setError('')
    focusBox(index + entered.length)
  }

  // A box holds one digit: typing over a filled box keeps the new digit.
  const change = (index, value) => {
    if (value === '') setDigits((current) => current.map((digit, position) => (position === index ? '' : digit)))
    else fill(index, value.length > 1 && digits[index] ? value.replace(digits[index], '') || value : value)
  }

  const keyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault()
      setDigits((current) => current.map((digit, position) => (position === index - 1 ? '' : digit)))
      focusBox(index - 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const paste = (index, event) => {
    event.preventDefault()
    fill(index, event.clipboardData.getData('text'))
  }

  const submit = (event) => {
    event.preventDefault()
    if (verifying) return
    if (code.length < codeLength) {
      setError(`Enter the ${codeLength}-digit code from your bank.`)
      focusBox(digits.findIndex((digit) => !digit))
      return
    }
    setVerifying(true)
  }

  const resend = () => {
    setDigits(emptyCode())
    setError('')
    setCooldown(resendSeconds)
    setResent((value) => value + 1)
    focusBox(0)
  }

  const cancel = () => {
    onClose()
    navigate('/checkout')
  }

  return (
    <Dialog onClose={onClose} labelledBy={titleId} className="max-lg:rounded-t-[20px] lg:w-[480px]">
      <form onSubmit={submit} noValidate className="flex flex-col items-center gap-[14px] px-5 pt-5 pb-7 text-center lg:gap-[18px] lg:p-8">
        <div className="flex items-center gap-2.5">
          <span className={`rounded-[6px] px-2.5 py-[5px] text-[12px] leading-[1.5] font-bold text-white uppercase ${brand === 'Mastercard' ? 'bg-[#111]' : 'bg-[#1a3399]'}`}>{brand}</span>
          <span className="hidden text-[13px] leading-[1.5] font-medium text-[#6b6b6b] lg:inline">Verified by your bank</span>
        </div>
        <h2 id={titleId} className="text-[22px] leading-[1.5] font-semibold text-[#111] lg:text-[24px]">
          Enter your verification code
        </h2>
        <p className="text-[14px] leading-[1.5] text-[#4a4a4a]">
          <span className="lg:hidden">
            Your bank sent a code to {phone} for {formatMoney(amount)} to HOME &amp; CO.
          </span>
          <span className="hidden lg:inline">
            Your bank sent a {codeLength}-digit code to {phone} to confirm a payment of {formatMoney(amount)} to HOME &amp; CO. with {lastDigits ? `${brand} ···· ${lastDigits}` : 'your card'}.
          </span>
        </p>

        <div role="group" aria-labelledby={titleId} aria-describedby={error ? errorId : undefined} className="flex gap-2 lg:gap-2.5">
          {digits.map((digit, index) => (
            <input
              // The boxes are fixed positions, so the index is a stable key.
              key={index}
              ref={(node) => {
                inputs.current[index] = node
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${index + 1} of ${codeLength}`}
              aria-invalid={Boolean(error) && !digit}
              value={digit}
              disabled={verifying}
              onChange={(event) => change(index, event.target.value)}
              onKeyDown={(event) => keyDown(index, event)}
              onPaste={(event) => paste(index, event)}
              onFocus={(event) => event.target.select()}
              className="h-[52px] w-[44px] rounded-[10px] border border-line bg-white text-center text-[20px] leading-[1.5] font-semibold text-[#111] outline-none focus:border-2 focus:border-[#111] disabled:opacity-60 lg:h-[60px] lg:w-[52px] lg:text-[24px]"
            />
          ))}
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-[13px] leading-[1.5] text-sale">
            {error}
          </p>
        )}

        <button type="submit" disabled={verifying} className={`${primaryButton} w-full disabled:opacity-70`}>
          {verifying ? 'Verifying…' : 'Verify and pay'}
        </button>

        <p className="flex gap-1.5 text-[13px] leading-[1.5]">
          <span className="hidden text-[#6b6b6b] lg:inline">Didn’t get it?</span>
          {cooldown > 0 ? (
            <span className="font-semibold text-[#6b6b6b] tabular-nums lg:text-[#111]">Resend in {clock(cooldown)}</span>
          ) : (
            <button type="button" onClick={resend} disabled={verifying} className={`${link} text-[#111] underline`}>
              Resend code
            </button>
          )}
        </p>
        <p role="status" className="sr-only">
          {resent > 0 ? 'A new code has been sent.' : ''}
        </p>
        <button type="button" onClick={cancel} className={`${link} text-[#6b6b6b]`}>
          Cancel and choose another method
        </button>
        <p className="hidden text-[12px] leading-[1.5] font-medium text-[#6b6b6b] lg:block">Paystack · 3-D Secure</p>
      </form>
    </Dialog>
  )
}

export default PaymentCardVerification
