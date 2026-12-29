import { useEffect, useId, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAccount } from '../account/account'
import AuthCodeInput from '../components/AuthCodeInput'
import { AuthField } from '../components/AuthField'
import { AuthSimpleHeading, AuthSimpleLayout } from '../components/AuthLayout'
import { primaryButton, textLink } from '../components/authStyles'
import { authImages, clock, codeLength, formatGhanaPhone, isGhanaPhone, phoneError, resendSeconds, safeReturnPath } from '../data/auth'

// Mock rule: any complete code is accepted, except this one, which is treated as a wrong code.
const rejectedCode = '000000'

const emptyCode = () => Array(codeLength).fill('')

function WhatsAppCode() {
  const titleId = useId()
  const errorId = useId()
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAccount()
  // The number arrives in router state (never the URL); opened directly, the screen asks for it first.
  const arrived = location.state?.phone
  const [phone, setPhone] = useState(isGhanaPhone(arrived) ? arrived : '')
  const [draft, setDraft] = useState('')
  const [draftError, setDraftError] = useState('')
  // The code stays in this component's state only and is cleared as soon as it is checked.
  const [digits, setDigits] = useState(emptyCode)
  const [error, setError] = useState('')
  const [cooldown, setCooldown] = useState(resendSeconds)
  const [sent, setSent] = useState(0)
  const [focusKey, setFocusKey] = useState(0)

  useEffect(() => {
    if (!phone) return undefined
    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      const left = Math.max(resendSeconds - Math.floor((Date.now() - startedAt) / 1000), 0)
      setCooldown(left)
      if (left === 0) window.clearInterval(timer)
    }, 250)
    return () => window.clearInterval(timer)
  }, [phone, sent])

  const restart = () => {
    setDigits(emptyCode())
    setError('')
    setCooldown(resendSeconds)
  }

  const sendCode = (event) => {
    event.preventDefault()
    const problem = phoneError(draft)
    setDraftError(problem)
    if (problem) return
    restart()
    setPhone(draft)
  }

  const changeNumber = () => {
    setDraft(phone)
    setPhone('')
  }

  const resend = () => {
    restart()
    setSent((value) => value + 1)
    setFocusKey((value) => value + 1)
  }

  const verify = (event) => {
    event.preventDefault()
    const code = digits.join('')
    if (code.length < codeLength) {
      setError(`Enter the ${codeLength}-digit code from WhatsApp.`)
      setFocusKey((value) => value + 1)
      return
    }
    setDigits(emptyCode())
    if (code === rejectedCode) {
      setError('That code isn’t right. Check the message and try again.')
      setFocusKey((value) => value + 1)
      return
    }
    if (location.state?.reset) {
      navigate('/account/new-password', { replace: true })
      return
    }
    signIn({ identifier: formatGhanaPhone(phone) })
    navigate(safeReturnPath(location.state?.from), { replace: true })
  }

  const badge = <p className="rounded-[6px] bg-[#edf7f0] px-2.5 py-[5px] text-[12px] leading-[1.5] font-semibold text-[#027a48] lg:rounded-[10px] lg:px-3 lg:py-1.5">WhatsApp</p>
  const back = (
    <button type="button" onClick={() => navigate(-1)} className={`${textLink} hidden text-[14px] leading-[1.5] text-[#111] lg:block`}>
      Back
    </button>
  )
  const usePassword = (
    <Link to="/account/sign-in" className={`${textLink} text-[14px] leading-[1.5] text-[#6b6b6b]`}>
      Use email and password instead
    </Link>
  )

  if (!phone) {
    return (
      <AuthSimpleLayout barTitle="Verify" image={authImages.kettle} imageHeight="lg:h-[600px]">
        {back}
        {badge}
        <AuthSimpleHeading small title="Get a code on WhatsApp">
          Enter the WhatsApp number on your account and we’ll send you a {codeLength}-digit code.
        </AuthSimpleHeading>
        <form onSubmit={sendCode} noValidate className="flex w-full flex-col gap-[18px]">
          <AuthField
            tone="soft"
            label="Phone / WhatsApp"
            name="tel"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="024 123 4567"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              setDraftError('')
            }}
            error={draftError}
          />
          <button type="submit" className={primaryButton.compact}>
            Send code
          </button>
        </form>
        {usePassword}
      </AuthSimpleLayout>
    )
  }

  const number = formatGhanaPhone(phone)
  const change = (
    <button type="button" onClick={changeNumber} className={`${textLink} font-normal lg:font-semibold lg:text-[#111]`}>
      Change number
    </button>
  )

  return (
    <AuthSimpleLayout barTitle="Verify" image={authImages.kettle} imageHeight="lg:h-[600px]">
      {back}
      {badge}
      <h1 id={titleId} className="text-[26px] leading-[1.15] font-semibold tracking-[-0.39px] text-[#111] lg:text-[40px] lg:leading-[1.1] lg:tracking-[-0.8px]">
        Enter the code we sent you
      </h1>
      <p className="max-w-[520px] text-[15px] leading-[1.5] text-[#4a4a4a] lg:text-[16px]">
        <span className="lg:hidden">
          {codeLength}-digit code sent to {number}.
        </span>
        <span className="hidden lg:inline">
          We sent a {codeLength}-digit code to {number} on WhatsApp.
        </span>{' '}
        {change}
      </p>
      <form onSubmit={verify} noValidate className="flex w-full flex-col items-start gap-[18px]">
        <AuthCodeInput digits={digits} onChange={(next) => { setDigits(next); setError('') }} invalid={Boolean(error)} labelledBy={titleId} describedBy={error ? errorId : undefined} focusKey={focusKey} />
        {error && (
          <p id={errorId} role="alert" className="text-[13px] leading-[1.5] text-sale">
            {error}
          </p>
        )}
        <button type="submit" className={primaryButton.compact}>
          Verify and sign in
        </button>
      </form>
      <p className="flex gap-1.5 text-[14px] leading-[1.5]">
        <span className="hidden text-[#6b6b6b] lg:inline">No code yet?</span>
        {cooldown > 0 ? (
          <span className="font-semibold text-[#6b6b6b] tabular-nums lg:text-[#111]">Resend in {clock(cooldown)}</span>
        ) : (
          <button type="button" onClick={resend} className={`${textLink} text-[#111] underline`}>
            Resend code
          </button>
        )}
      </p>
      <p role="status" className="sr-only">
        {sent > 0 ? 'A new code has been sent.' : ''}
      </p>
      {usePassword}
    </AuthSimpleLayout>
  )
}

export default WhatsAppCode
