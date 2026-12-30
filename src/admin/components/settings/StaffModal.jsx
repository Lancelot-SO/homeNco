import { useState } from 'react'
import { staffRoles, storeChoices } from '../../data/settingsStaff'
import { emailOrPhoneError } from '../../data/staff'
import Button from '../Button'
import Field from '../Field'
import Modal, { ModalActions } from '../Modal'
import SelectField from '../SelectField'
import { focusRing } from '../styles'

// Invites a member of staff, or edits one when given `member`. `onSave` gets { name, contact, role, stores };
// `onRemove` (edit only) is asked for by the red link and confirmed by the page.
function StaffModal({ member, onSave, onRemove, onClose }) {
  const [form, setForm] = useState({ name: member?.name ?? '', contact: member?.contact ?? '', role: member?.role ?? staffRoles[0], stores: member?.stores ?? storeChoices[0].value })
  const [errors, setErrors] = useState({})

  const set = (field) => (value) => {
    setForm({ ...form, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }

  const submit = (event) => {
    event.preventDefault()
    // A rider added before invites existed may have no contact on file; anyone new needs one to receive the invite.
    const contactNeeded = !member || form.contact.trim()
    const found = { name: form.name.trim() ? '' : 'Enter their name', contact: contactNeeded ? emailOrPhoneError(form.contact).replace('your', 'their') : '' }
    setErrors(found)
    if (Object.values(found).some(Boolean)) return
    onSave({ ...form, name: form.name.trim(), contact: form.contact.trim() })
  }

  return (
    <Modal title={member ? `Edit ${member.name}` : 'Invite staff'} subtitle={member ? 'Change what they can do and which stores they see.' : 'They get a link to set their own password. The invite lasts 7 days.'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          <Field label="Full name" name="name" autoComplete="off" value={form.name} onChange={(event) => set('name')(event.target.value)} error={errors.name} />
          <Field label="Email or WhatsApp number" name="contact" autoComplete="off" autoCapitalize="none" spellCheck={false} value={form.contact} onChange={(event) => set('contact')(event.target.value)} error={errors.contact} />
          <div className="flex flex-col gap-4 sm:flex-row">
            <SelectField label="Role" className="flex-1" value={form.role} onChange={set('role')} options={staffRoles} />
            <SelectField label="Stores" className="flex-1" value={form.stores} onChange={set('stores')} options={storeChoices} />
          </div>
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} className={`self-start rounded-[4px] text-[13px] font-semibold text-[#b42318] hover:underline ${focusRing}`}>
            Remove from team
          </button>
        )}
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{member ? 'Save changes' : 'Send invite'}</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default StaffModal
