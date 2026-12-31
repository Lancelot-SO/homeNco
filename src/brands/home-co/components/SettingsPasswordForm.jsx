import { useState } from 'react'
import { useAccount } from '../account/account'
import { validatePassword } from '../data/settings'
import { primaryButton, secondaryButton } from './overlayStyles'
import { SettingsField } from './SettingsField'

const empty = { current: '', next: '', confirm: '' }

// Change password. The values go to Supabase Auth and are dropped afterwards: nothing is stored here.
function SettingsPasswordForm({ onSaved, onCancel }) {
  const [values, setValues] = useState(empty)
  const { changePassword } = useAccount()
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const bind = (key) => ({
    type: 'password',
    value: values[key],
    error: errors[key],
    onChange: (event) => {
      setValues((current) => ({ ...current, [key]: event.target.value }))
      setErrors((current) => ({ ...current, [key]: undefined }))
    },
  })

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    const next = validatePassword(values)
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    const result = await changePassword({ current: values.current, next: values.next })
    setBusy(false)
    if (result.error) {
      setErrors({ [result.field ?? 'next']: result.error })
      return
    }
    setValues(empty)
    onSaved()
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-[14px]">
      <SettingsField label="Current password" autoComplete="current-password" {...bind('current')} />
      <SettingsField label="New password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number" {...bind('next')} />
      <SettingsField label="Confirm new password" autoComplete="new-password" {...bind('confirm')} />
      <div className="flex flex-col gap-[14px] lg:flex-row-reverse lg:justify-start lg:gap-2.5">
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? 'Updating…' : 'Update password'}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default SettingsPasswordForm
