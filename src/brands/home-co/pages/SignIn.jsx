import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAccount } from '../account/account'
import { AuthCheckbox, AuthField, AuthPasswordField } from '../components/AuthField'
import { AuthDivider, AuthNote, AuthTabbedLayout } from '../components/AuthLayout'
import AuthOtherWays from '../components/AuthOtherWays'
import { primaryButton, textLink } from '../components/authStyles'
import { accountPerks, authImages, identifierError, safeReturnPath } from '../data/auth'

function SignIn() {
  const { signedIn, signIn } = useAccount()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  // The password stays in this component's state only: the mock never checks, stores or sends it.
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})

  // Also where a successful sign-in lands: back where the visitor came from, or the account page.
  if (signedIn) return <Navigate to={safeReturnPath(location.state?.from)} replace />

  const submit = (event) => {
    event.preventDefault()
    const next = { identifier: identifierError(identifier), password: password ? '' : 'Enter your password' }
    setErrors(next)
    if (next.identifier || next.password) return
    setPassword('')
    signIn({ identifier: identifier.trim() })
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
        <button type="submit" className={primaryButton.ink}>
          Sign in
        </button>
      </form>
      <AuthDivider />
      <AuthOtherWays phone={identifier} />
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
