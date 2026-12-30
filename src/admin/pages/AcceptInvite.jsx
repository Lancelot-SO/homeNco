import { useState } from 'react'
import { Navigate } from 'react-router'
import checkIcon from '../assets/icons/check-white-12.svg'
import panelImage from '../assets/images/invite-panel.png'
import AuthLayout, { AuthHeading } from '../components/AuthLayout'
import Button from '../components/Button'
import Field from '../components/Field'
import { invite, passwordMeetsRule, passwordRule, phoneError } from '../data/staff'
import { stores } from '../data/stores'
import { useAdmin } from '../session/admin'

// Where a new member of staff lands from their invite link: they set a password and join the admin.
function AcceptInvite() {
  const { signedIn, signIn, switchStore } = useAdmin()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  // The password stays in this component's state only: the mock never stores or sends it.
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const passwordOk = passwordMeetsRule(password)

  if (signedIn) return <Navigate to="/admin" replace />

  const submit = (event) => {
    event.preventDefault()
    const next = {
      name: name.trim() ? '' : 'Enter your name',
      phone: phoneError(phone),
      password: passwordOk ? '' : 'Use at least 8 characters and one number',
    }
    setErrors(next)
    if (next.name || next.phone || next.password) return
    setPassword('')
    const store = stores.find((entry) => entry.name === invite.store)
    if (store) switchStore(store.id)
    signIn({ name: name.trim(), phone: phone.trim(), email: invite.email, role: `${invite.role} · ${invite.store}`, access: `${invite.role} · ${invite.store}` })
  }

  const edit = (field, setValue) => (event) => {
    setValue(event.target.value)
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  return (
    <AuthLayout image={panelImage}>
      <AuthHeading>Join HOME &amp; CO. admin</AuthHeading>
      <p className="text-[14px] text-[#4a4a4a]">
        {invite.invitedBy} invited you as a {invite.role} for {invite.store}. Set a password to get started.
      </p>
      <form onSubmit={submit} noValidate className="flex w-full flex-col gap-[18px]">
        <Field label="Email" name="email" type="email" autoComplete="username" inputClassName="rounded-[12px]" value={invite.email} readOnly />
        <div className="flex flex-col gap-[18px] sm:flex-row sm:gap-4">
          <Field label="Your name" className="flex-1" name="name" autoComplete="name" placeholder="Adwoa Mensah" value={name} onChange={edit('name', setName)} error={errors.name} />
          <Field label="WhatsApp" className="flex-1" name="tel" type="tel" autoComplete="tel" placeholder="024 551 7730" value={phone} onChange={edit('phone', setPhone)} error={errors.phone} />
        </div>
        <Field
          label="Create password"
          name="new-password"
          type="password"
          autoComplete="new-password"
          inputClassName="rounded-[12px]"
          aria-describedby="admin-invite-rule"
          value={password}
          onChange={edit('password', setPassword)}
          error={errors.password}
        />
        <p id="admin-invite-rule" className="flex items-center gap-2 text-[13px] text-[#4a4a4a]">
          <span className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] ${passwordOk ? 'bg-brand' : 'border border-[#d2d0cc] bg-white'}`}>{passwordOk && <img src={checkIcon} alt="" />}</span>
          {passwordRule}
          <span className="sr-only">{passwordOk ? ' (met)' : ' (not met yet)'}</span>
        </p>
        <Button type="submit" size="block">
          Accept and continue
        </Button>
      </form>
      <p className="text-[12px] text-[#6b6b6b]">This invite expires in {invite.expiresIn}.</p>
    </AuthLayout>
  )
}

export default AcceptInvite
