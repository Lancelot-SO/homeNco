import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAccount } from '../account/account'
import { AuthPasswordField } from '../components/AuthField'
import { AuthNote, AuthSimpleHeading, AuthSimpleLayout } from '../components/AuthLayout'
import { primaryButton, secondaryButton, textLink } from '../components/authStyles'
import { authImages, helpLine, passwordError, passwordRules } from '../data/auth'

const redirectDelay = 2500

function Rule({ met, children }) {
  return (
    <li className={met ? 'text-[#027a48]' : 'text-[#6b6b6b]'}>
      <span aria-hidden className="inline-block w-[21px]">
        {met ? '✓' : '○'}
      </span>
      {children}
      <span className="sr-only">{met ? ' (met)' : ' (not met yet)'}</span>
    </li>
  )
}

function NewPassword() {
  const navigate = useNavigate()
  // The emailed reset link signs the shopper in and brings them here.
  const { signedIn, setNewPassword } = useAccount()
  // Both values stay in this component's state until the new password is sent to Supabase Auth.
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  const matches = password !== '' && password === confirm

  useEffect(() => {
    if (!saved) return undefined
    const timer = window.setTimeout(() => navigate('/account', { replace: true }), redirectDelay)
    return () => window.clearTimeout(timer)
  }, [saved, navigate])

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    const next = { password: passwordError(password), confirm: !confirm ? 'Enter the password again' : matches ? '' : 'The passwords don’t match' }
    setErrors(next)
    if (next.password || next.confirm) return
    setBusy(true)
    // As the design says, the shopper stays signed in on this device and is signed out everywhere else.
    const result = await setNewPassword(password)
    setBusy(false)
    if (result.error) {
      setErrors({ password: result.error })
      return
    }
    setPassword('')
    setConfirm('')
    setSaved(true)
  }

  return (
    <AuthSimpleLayout barTitle="New password" backTo="/account/sign-in" image={authImages.dutchOven}>
      <Link to="/account/sign-in" className={`${textLink} hidden text-[14px] leading-[1.5] text-[#111] lg:block`}>
        Back to sign in
      </Link>
      {saved ? (
        <>
          <AuthSimpleHeading title="Password updated">You’re signed in on this device with your new password.</AuthSimpleHeading>
          <AuthNote role="status" className="rounded-[10px]">
            For your security, we’ve signed you out of other devices. Taking you to your account…
          </AuthNote>
          <Link to="/account" replace className={primaryButton.compact}>
            Go to my account
          </Link>
        </>
      ) : !signedIn ? (
        <>
          <AuthSimpleHeading title="This link has expired">Reset links work once and expire after a short while. Ask for a new one and we’ll email it to you.</AuthSimpleHeading>
          <Link to="/account/forgot-password" className={primaryButton.compact}>
            Send a new link
          </Link>
        </>
      ) : (
        <>
          <AuthSimpleHeading title="Set a new password">Use at least 8 characters. You’ll stay signed in on this device.</AuthSimpleHeading>
          <form onSubmit={submit} noValidate className="flex w-full flex-col gap-[18px]">
            <AuthPasswordField
              tone="soft"
              label="New password"
              name="new-password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setErrors((current) => ({ ...current, password: '' }))
              }}
              error={errors.password}
            />
            <AuthPasswordField
              tone="soft"
              label="Confirm new password"
              name="confirm-password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => {
                setConfirm(event.target.value)
                setErrors((current) => ({ ...current, confirm: '' }))
              }}
              error={errors.confirm}
            />
            <ul aria-label="Password rules" className="flex flex-col gap-1.5 text-[13px] leading-[normal]">
              {passwordRules.map((rule) => (
                <Rule key={rule.id} met={rule.test(password)}>
                  {rule.label}
                </Rule>
              ))}
              <Rule met={matches}>Passwords match</Rule>
            </ul>
            <button type="submit" className={primaryButton.compact}>
              Save new password
            </button>
          </form>
          <AuthNote className="rounded-[10px]">For your security, we’ll sign you out of other devices.</AuthNote>
        </>
      )}
      <p className="hidden text-[13px] leading-[1.5] text-[#6b6b6b] lg:block">{helpLine}</p>
      <Link to="/account/sign-in" className={`${secondaryButton} lg:hidden`}>
        Back to sign in
      </Link>
    </AuthSimpleLayout>
  )
}

export default NewPassword
