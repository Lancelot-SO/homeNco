import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import checkIcon from '../assets/icons/check-white-12.svg'
import panelImage from '../assets/images/invite-panel.png'
import AuthLayout, { AuthHeading } from '../components/AuthLayout'
import Button from '../components/Button'
import Field from '../components/Field'
import { textLink } from '../components/styles'
import { emailError, passwordMeetsRule, passwordRule, phoneError } from '../data/staff'
import { useAdmin } from '../session/admin'

// Where a new member of staff goes once the owner has invited them: they create an account with the invited
// email address, confirm it from their inbox, and are let into the admin.
function AcceptInvite() {
  const { status, accountEmail, join, signOut } = useAdmin()
  const [form, setForm] = useState({ email: '', name: '', phone: '', password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const passwordOk = passwordMeetsRule(form.password)

  if (status === 'loading') return null
  if (status === 'staff') return <Navigate to="/admin" replace />

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    const next = {
      email: emailError(form.email).replace('work email', 'email address'),
      name: form.name.trim() ? '' : 'Enter your name',
      phone: phoneError(form.phone),
      password: passwordOk ? '' : 'Use at least 8 characters and one number',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    setBusy(true)
    const result = await join({ email: form.email.trim(), name: form.name.trim(), phone: form.phone.trim(), password: form.password })
    setBusy(false)
    if (result.error) {
      setErrors({ password: result.error })
      return
    }
    setForm((current) => ({ ...current, password: '' }))
    if (result.needsConfirmation) setSentTo(form.email.trim())
  }

  const edit = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value })
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  // Signed in, but no invite is waiting for this account.
  if (status === 'not-staff') {
    return (
      <AuthLayout image={panelImage}>
        <AuthHeading>No invite found</AuthHeading>
        <p role="alert" className="text-[14px] text-[#4a4a4a]">
          There is no open invite for {accountEmail}. Invites last 7 days and are tied to the email address the owner entered. Ask them to invite this address, then reload this page.
        </p>
        <Button variant="secondary" size="block" onClick={signOut}>
          Sign out and use another account
        </Button>
      </AuthLayout>
    )
  }

  if (sentTo) {
    return (
      <AuthLayout image={panelImage}>
        <AuthHeading>Check your inbox</AuthHeading>
        <p role="status" className="text-[14px] text-[#4a4a4a]">
          We sent a confirmation link to {sentTo}. Open it on this device and you’ll be taken straight into the admin.
        </p>
        <Link to="/admin/sign-in" className={`${textLink} text-[13px]`}>
          Back to sign in
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout image={panelImage}>
      <AuthHeading>Join HOME &amp; CO. admin</AuthHeading>
      <p className="text-[14px] text-[#4a4a4a]">Use the email address your invite was sent to, and set a password to get started.</p>
      <form onSubmit={submit} noValidate className="flex w-full flex-col gap-[18px]">
        <Field label="Email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} inputClassName="rounded-[12px]" value={form.email} onChange={edit('email')} error={errors.email} />
        <div className="flex flex-col gap-[18px] sm:flex-row sm:gap-4">
          <Field label="Your name" className="flex-1" name="name" autoComplete="name" placeholder="Adwoa Mensah" value={form.name} onChange={edit('name')} error={errors.name} />
          <Field label="WhatsApp" className="flex-1" name="tel" type="tel" autoComplete="tel" placeholder="024 551 7730" value={form.phone} onChange={edit('phone')} error={errors.phone} />
        </div>
        <Field
          label="Create password"
          name="new-password"
          type="password"
          autoComplete="new-password"
          inputClassName="rounded-[12px]"
          aria-describedby="admin-invite-rule"
          value={form.password}
          onChange={edit('password')}
          error={errors.password}
        />
        <p id="admin-invite-rule" className="flex items-center gap-2 text-[13px] text-[#4a4a4a]">
          <span className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] ${passwordOk ? 'bg-brand' : 'border border-[#d2d0cc] bg-white'}`}>{passwordOk && <img src={checkIcon} alt="" />}</span>
          {passwordRule}
          <span className="sr-only">{passwordOk ? ' (met)' : ' (not met yet)'}</span>
        </p>
        <Button type="submit" size="block" disabled={busy}>
          {busy ? 'Creating your account…' : 'Accept and continue'}
        </Button>
      </form>
      <p className="text-[12px] text-[#6b6b6b]">
        Already have an account with that email?{' '}
        <Link to="/admin/sign-in" className={textLink}>
          Sign in
        </Link>{' '}
        and your invite is picked up automatically. Invites last 7 days.
      </p>
    </AuthLayout>
  )
}

export default AcceptInvite
