import { useRef, useState } from 'react'
import logoutIcon from '../assets/icons/logout-red-16.svg'
import Button from '../components/Button'
import Field from '../components/Field'
import PageHeader from '../components/PageHeader'
import { card, focusRing } from '../components/styles'
import { emailError, initialsOf, passwordMeetsRule, phoneError } from '../data/staff'
import { useAdmin } from '../session/admin'

const dangerLink = `rounded-[4px] text-[#b42318] font-semibold hover:underline ${focusRing}`

function Profile() {
  const { user, updateProfile, changePassword, signOutEverywhere } = useAdmin()
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone })
  const [passwords, setPasswords] = useState({ current: '', next: '' })
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState('')
  const [busy, setBusy] = useState(false)
  // Chosen photo, shown for this visit only; uploads start with the backend.
  const [photo, setPhoto] = useState(null)
  const photoInput = useRef(null)

  const edit = (group, setGroup, field) => (event) => {
    setGroup({ ...group, [field]: event.target.value })
    setSaved('')
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  const save = async (event) => {
    event.preventDefault()
    if (busy) return
    const changingPassword = Boolean(passwords.current || passwords.next)
    const next = {
      name: form.name.trim() ? '' : 'Enter your name',
      email: emailError(form.email),
      phone: phoneError(form.phone),
      current: changingPassword && !passwords.current ? 'Enter your current password' : '',
      next: changingPassword && !passwordMeetsRule(passwords.next) ? 'Use at least 8 characters and one number' : '',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    setBusy(true)
    const profile = await updateProfile({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() })
    if (profile.error) {
      setBusy(false)
      setErrors({ name: profile.error })
      return
    }
    if (changingPassword) {
      const password = await changePassword(passwords)
      if (password.error) {
        setBusy(false)
        setErrors({ [password.field ?? 'next']: password.error })
        return
      }
    }
    setBusy(false)
    setPasswords({ current: '', next: '' })
    setSaved(profile.emailPending ? `Profile saved. We sent a link to ${profile.emailPending}: your email changes once you open it.` : 'Profile saved.')
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-6">
      <PageHeader title="My profile" actions={<Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>}>
        Your login, contact details and sessions.
      </PageHeader>
      {saved && (
        <p role="status" className="-mt-3 text-[13px] font-medium text-[#027a48]">
          {saved}
        </p>
      )}
      <div className="flex flex-col items-start gap-6 xl:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
          <section aria-labelledby="admin-profile-details" className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="admin-profile-details" className="text-[16px] font-semibold text-[#111]">
              Details
            </h2>
            <div className="flex items-center gap-4">
              {photo ? (
                <img src={photo} alt="" className="size-16 shrink-0 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand text-[20px] font-semibold text-white">
                  {initialsOf(form.name) || user.initials}
                </span>
              )}
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  if (photo) URL.revokeObjectURL(photo)
                  setPhoto(URL.createObjectURL(file))
                }}
              />
              <Button variant="secondary" onClick={() => photoInput.current?.click()}>
                Change photo
              </Button>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Field label="Full name" className="flex-1" name="name" autoComplete="name" value={form.name} onChange={edit(form, setForm, 'name')} error={errors.name} />
              <Field label="Role" className="flex-1" name="role" value={user.role} readOnly />
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Field label="Email" className="flex-1" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={form.email} onChange={edit(form, setForm, 'email')} error={errors.email} />
              <Field label="WhatsApp" className="flex-1" name="tel" type="tel" autoComplete="tel" value={form.phone} onChange={edit(form, setForm, 'phone')} error={errors.phone} />
            </div>
          </section>
          <section aria-labelledby="admin-profile-password" className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="admin-profile-password" className="text-[16px] font-semibold text-[#111]">
              Password
            </h2>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Field label="Current password" className="flex-1" name="current-password" type="password" autoComplete="current-password" value={passwords.current} onChange={edit(passwords, setPasswords, 'current')} error={errors.current} />
              <Field label="New password" className="flex-1" name="new-password" type="password" autoComplete="new-password" value={passwords.next} onChange={edit(passwords, setPasswords, 'next')} error={errors.next} />
            </div>
          </section>
        </div>
        <div className="flex w-full flex-col gap-5 xl:w-[360px] xl:shrink-0">
          <section aria-labelledby="admin-profile-sessions" className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="admin-profile-sessions" className="text-[16px] font-semibold text-[#111]">
              Active sessions
            </h2>
            <div className="flex flex-col gap-0.5">
              <span className="truncate text-[13px] font-semibold text-[#111]">This device</span>
              <span className="text-[12px] text-[#6b6b6b]">Signed in now. A list of your other devices isn’t available yet; the button below signs all of them out.</span>
            </div>
          </section>
          <div className={`${card} flex p-6`}>
            {/* Signing out of this device too sends the visitor back to the sign-in screen (see AdminGate). */}
            <button type="button" onClick={signOutEverywhere} className={`${dangerLink} flex items-center gap-2.5 text-[13px]`}>
              <img src={logoutIcon} alt="" />
              Sign out of all devices
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}

export default Profile
