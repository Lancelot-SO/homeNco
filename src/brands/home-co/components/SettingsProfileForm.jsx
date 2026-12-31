import { useState } from 'react'
import { useAccount } from '../account/account'
import { profileFields, profilePatch, profileValues, validateProfile } from '../data/settings'
import { primaryButton, secondaryButton } from './overlayStyles'
import { SettingsField } from './SettingsField'

// Edits the shopper's details. With every field it is the desktop "Personal details" form;
// with a single field it is the body of the mobile edit sheet (then `onCancel` adds a second button).
function SettingsProfileForm({ fields = profileFields, onSaved, onCancel }) {
  const { user, updateProfile } = useAccount()
  const [values, setValues] = useState(() => profileValues(user))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const has = (field) => fields.includes(field)

  const bind = (key) => ({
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
    const next = validateProfile(values, fields)
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    const result = await updateProfile(profilePatch(values, fields))
    setBusy(false)
    if (result.error) {
      // Shown under the first field of the form.
      setErrors({ [fields.includes('name') ? 'firstName' : fields[0]]: result.error })
      return
    }
    // A new email address only takes effect once it has been confirmed.
    onSaved?.(result.emailPending ? 'Check your new email address for a link to confirm the change' : undefined)
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-[14px]">
      {has('name') && (
        <div className="flex flex-col gap-[14px] sm:flex-row sm:gap-3">
          <SettingsField label="First name" autoComplete="given-name" className="flex-1" {...bind('firstName')} />
          <SettingsField label="Last name" autoComplete="family-name" className="flex-1" {...bind('lastName')} />
        </div>
      )}
      {has('email') && <SettingsField label="Email address" type="email" inputMode="email" autoComplete="email" {...bind('email')} />}
      {has('phone') && <SettingsField label="Phone / WhatsApp" type="tel" inputMode="tel" autoComplete="tel" {...bind('phone')} />}
      {has('birthday') && <SettingsField label="Birthday (optional)" placeholder="14 March   ·   for a birthday treat" autoComplete="off" {...bind('birthday')} />}
      <div className="flex flex-col gap-[14px] lg:flex-row-reverse lg:justify-start lg:gap-2.5">
        <button type="submit" className={primaryButton}>
          Save changes
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondaryButton}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default SettingsProfileForm
