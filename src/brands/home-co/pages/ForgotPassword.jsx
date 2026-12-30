import { useState } from 'react'
import { Link } from 'react-router'
import { useAccount } from '../account/account'
import { AuthField } from '../components/AuthField'
import { AuthNote, AuthSimpleHeading, AuthSimpleLayout } from '../components/AuthLayout'
import { primaryButton, secondaryButton, textLink } from '../components/authStyles'
import { authImages, emailError, helpLine, phoneError, resetLinkMinutes } from '../data/auth'

const methods = [
  { id: 'email', label: 'Email link' },
  { id: 'whatsapp', label: 'WhatsApp code' },
]

function ForgotPassword() {
  const { sendPasswordReset } = useAccount()
  const [busy, setBusy] = useState(false)
  const [method, setMethod] = useState('email')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  // The address the reset link went to.
  const [sentTo, setSentTo] = useState('')

  const choose = (id) => {
    setMethod(id)
    setError('')
    setSentTo('')
  }

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    // Codes by WhatsApp are not connected yet.
    const problem = method === 'email' ? emailError(email) : phoneError(phone) || 'Reset by WhatsApp is coming soon. Use the email link for now'
    setError(problem)
    if (problem) return
    setBusy(true)
    const result = await sendPasswordReset(email.trim())
    setBusy(false)
    if (result.error) setError(result.error)
    else setSentTo(email.trim())
  }

  return (
    <AuthSimpleLayout barTitle="Reset password" backTo="/account/sign-in" image={authImages.dutchOven}>
      <Link to="/account/sign-in" className={`${textLink} hidden text-[14px] leading-[1.5] text-[#111] lg:block`}>
        Back to sign in
      </Link>
      <AuthSimpleHeading title="Reset your password">
        <span className="lg:hidden">Enter the email or phone on your account. We’ll send a link by email or a code on WhatsApp.</span>
        <span className="hidden lg:inline">Enter the email or phone number on your account. We’ll email you a reset link, or send a code to your WhatsApp.</span>
      </AuthSimpleHeading>

      <div role="group" aria-label="How to reset" className="flex w-full gap-1 rounded-[10px] bg-[#f5f5f5] p-1 lg:w-auto">
        {methods.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={method === option.id}
            onClick={() => choose(option.id)}
            className={`flex-1 rounded-[10px] py-2.5 text-[14px] leading-[1.5] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:flex-none lg:px-[22px] ${method === option.id ? 'bg-white font-semibold text-[#111]' : 'font-medium text-[#6b6b6b] hover:text-[#111]'}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="flex w-full flex-col gap-[18px]">
        {method === 'email' ? (
          <AuthField
            key="email"
            tone="soft"
            label="Email address"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="ama@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setError('')
            }}
            error={error}
          />
        ) : (
          <AuthField
            key="phone"
            tone="soft"
            label="Phone / WhatsApp"
            name="tel"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="024 123 4567"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value)
              setError('')
            }}
            error={error}
          />
        )}
        <button type="submit" disabled={busy} className={primaryButton.compact}>
          {busy ? 'Sending…' : method === 'email' ? (sentTo ? 'Send again' : 'Send reset link') : 'Send code'}
        </button>
      </form>

      <div role="status" className="w-full empty:hidden">
        {sentTo && (
          <AuthNote>
            <span className="hidden lg:inline">Check your inbox. </span>
            If {sentTo} has an account, a reset link is on its way. It expires in {resetLinkMinutes} minutes.
          </AuthNote>
        )}
      </div>

      <p className="hidden text-[13px] leading-[1.5] text-[#6b6b6b] lg:block">{helpLine}</p>
      <Link to="/account/sign-in" className={`${secondaryButton} lg:hidden`}>
        Back to sign in
      </Link>
    </AuthSimpleLayout>
  )
}

export default ForgotPassword
