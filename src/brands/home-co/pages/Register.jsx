import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { useAccount } from '../account/account'
import { AuthCheckbox, AuthField, AuthPasswordField } from '../components/AuthField'
import { AuthDivider, AuthTabbedLayout } from '../components/AuthLayout'
import AuthOtherWays from '../components/AuthOtherWays'
import { primaryButton, textLink } from '../components/authStyles'
import { authImages, emailError, formatGhanaPhone, nameError, newAccountPasswordError, phoneError } from '../data/auth'

const empty = { name: '', email: '', phone: '' }

function Register() {
  const { signedIn, register } = useAccount()
  const location = useLocation()
  const [form, setForm] = useState(empty)
  // The password stays in this component's state only: it is validated here and never passed on.
  const [password, setPassword] = useState('')
  const [whatsappUpdates, setWhatsappUpdates] = useState(true)
  const [errors, setErrors] = useState({})

  // Also where a new account lands once it is created.
  if (signedIn) return <Navigate to="/account" replace />

  const edit = (field) => (event) => {
    const { value } = event.target
    if (field === 'password') setPassword(value)
    else setForm((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  const submit = (event) => {
    event.preventDefault()
    const next = { name: nameError(form.name), email: emailError(form.email), phone: phoneError(form.phone), password: newAccountPasswordError(password) }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    setPassword('')
    register({ name: form.name.trim(), email: form.email.trim(), phone: formatGhanaPhone(form.phone), whatsappUpdates })
  }

  return (
    <AuthTabbedLayout
      active="register"
      barTitle="Create account"
      image={authImages.airFryer}
      panelTitle={['Track orders, save addresses,', 'and check out faster']}
      copyClass="bottom-2 w-[calc(100%-39px)] text-[clamp(24px,2.315vw,40px)]"
      formClass="lg:mx-auto lg:max-w-[460px]"
      title="Create your account"
      intro="It takes less than a minute. One account works across HOME & CO., Nev Gray and Miss Keela."
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-[14px] lg:gap-5">
        <AuthField label="Full name" name="name" type="text" autoComplete="name" placeholder="e.g. Ama Mensah" value={form.name} onChange={edit('name')} error={errors.name} />
        <AuthField
          label="Email address"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="ama@example.com"
          value={form.email}
          onChange={edit('email')}
          error={errors.email}
        />
        <AuthField label="Phone / WhatsApp" name="tel" type="tel" inputMode="tel" autoComplete="tel" placeholder="024 123 4567" value={form.phone} onChange={edit('phone')} error={errors.phone} />
        <AuthPasswordField label="Password" name="new-password" autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={edit('password')} error={errors.password} />
        <AuthCheckbox checked={whatsappUpdates} onChange={setWhatsappUpdates}>
          Send me order updates and offers on WhatsApp
        </AuthCheckbox>
        <button type="submit" className={primaryButton.brand}>
          Create account
        </button>
      </form>
      <AuthDivider />
      <AuthOtherWays phone={form.phone} />
      <p className="text-center text-[14px] leading-[1.5] font-medium text-[#111] lg:text-left lg:leading-[normal] lg:text-[#1f1d1a]">
        Already have an account?{' '}
        <Link to="/account/sign-in" state={location.state} className={`${textLink} underline lg:font-medium lg:no-underline`}>
          Sign in
        </Link>
      </p>
      <p className="text-center text-[12px] leading-[1.5] text-[#6b6b6b] lg:text-left lg:text-[#7a7772]">By creating an account you agree to our Terms &amp; Conditions and Privacy Policy.</p>
    </AuthTabbedLayout>
  )
}

export default Register
