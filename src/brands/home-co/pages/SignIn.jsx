import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAccount } from '../account/account'
import { AuthCheckbox, AuthField, AuthPasswordField } from '../components/AuthField'
import { AuthDivider, AuthNote, AuthTabbedLayout } from '../components/AuthLayout'
import AuthOtherWays from '../components/AuthOtherWays'
import { primaryButton, textLink } from '../components/authStyles'
import { accountPerks, authImages, identifierError, isGhanaPhone, safeReturnPath } from '../data/auth'

function SignIn() {
  const { signedIn, isStaff, signIn } = useAccount()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  // The password stays in this component's state until it is sent to Supabase Auth; it is never stored here.
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  // Where a successful sign-in lands. One sign-in page serves everyone:
  //   staff    → the admin (the admin page they were after, or the dashboard), unless they were in the
  //              middle of something in the shop, such as checkout;
  //   shoppers → back where they came from, or their account page. Never the admin.
  if (signedIn) {
    if (isStaff === undefined) return null
    const from = location.state?.from
    const toAdmin = typeof from === 'string' && /^\/admin(\/|\?|$)/.test(from)
    const toAccount = typeof from !== 'string' || from === '/account'
    if (isStaff) return <Navigate to={toAdmin ? from : toAccount ? '/admin' : safeReturnPath(from)} replace />
    return <Navigate to={toAdmin ? '/account' : safeReturnPath(from)} replace />
  }

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    const next = { identifier: identifierError(identifier), password: password ? '' : 'Enter your password' }
    // Accounts are signed in by email for now.
    if (!next.identifier && isGhanaPhone(identifier)) next.identifier = 'Sign in with your email address. Phone sign-in is coming soon'
    setErrors(next)
    if (next.identifier || next.password) return
    setBusy(true)
    const result = await signIn({ identifier: identifier.trim(), password, remember })
    setBusy(false)
    if (result.error) setErrors({ password: result.error })
    else setPassword('')
  }

  const edit = (field, setValue) => (event) => {
    setValue(event.target.value)
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  const forgot = (
    <Link to="/account/forgot-password" className={`${textLink} text-[#111] lg:text-[#1f1d1a]`}>
      Forgot password?
    </Link>
  )

  return (
    <AuthTabbedLayout
      active="sign-in"
      barTitle="Sign in"
      image={authImages.dutchOven}
      panelTitle={['Sign in to see your orders', 'and wishlist']}
      copyClass="bottom-[22px] w-[calc(100%-20px)] text-[clamp(24px,2.2vw,38px)]"
      formClass="lg:max-w-[881px]"
      title="Sign in to HOME & CO."
      intro="One account for HOME & CO., Nev Gray and Miss Keela."
    >
      {location.state?.passwordUpdated && <AuthNote role="status">Password updated. Sign in with your new password.</AuthNote>}
      <form onSubmit={submit} noValidate className="flex flex-col gap-[14px] lg:gap-5">
        <AuthField
          label="Email or phone number"
          name="username"
          type="text"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="ama@example.com or 024 123 4567"
          value={identifier}
          onChange={edit('identifier', setIdentifier)}
          error={errors.identifier}
        />
        <AuthPasswordField
          label="Password"
          name="password"
          placeholder="Enter your password"
          value={password}
          onChange={edit('password', setPassword)}
          error={errors.password}
          labelAside={<span className="hidden text-[13px] leading-[normal] lg:block">{forgot}</span>}
        />
        <div className="flex items-center justify-between gap-3">
          <AuthCheckbox checked={remember} onChange={setRemember}>
            Keep me signed in
          </AuthCheckbox>
          <span className="text-[14px] leading-[1.5] lg:hidden">{forgot}</span>
        </div>
        <button type="submit" disabled={busy} className={primaryButton.ink}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <AuthDivider />
      <AuthOtherWays />
      <p className="text-center text-[14px] leading-[1.5] font-medium text-[#111] lg:text-left lg:leading-[normal] lg:text-[#1f1d1a]">
        New to HOME &amp; CO.?{' '}
        <Link to="/account/register" state={location.state} className={`${textLink} underline lg:font-medium lg:no-underline`}>
          Create an account
        </Link>
      </p>
      <div className="flex flex-col gap-2 rounded-[12px] border border-line bg-white p-4 leading-[1.5] lg:hidden">
        <p className="text-[13px] font-medium text-[#6b6b6b]">With an account you can</p>
        <ul className="flex flex-col gap-2 text-[14px] text-[#111]">
          {accountPerks.map((perk) => (
            <li key={perk}>{perk}</li>
          ))}
        </ul>
      </div>
    </AuthTabbedLayout>
  )
}

export default SignIn
