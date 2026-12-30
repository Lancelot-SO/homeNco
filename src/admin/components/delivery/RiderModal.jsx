import { useState } from 'react'
import { riderStatuses, vehicles } from '../../data/delivery'
import { phoneError } from '../../data/staff'
import Button from '../Button'
import Field from '../Field'
import Modal, { ModalActions } from '../Modal'
import SelectField from '../SelectField'

// A rider can be marked off or back at the hub here; "on route" and "in transit" come from their runs.
const editableStatuses = ['at-hub', 'off'].map((value) => ({ value, label: riderStatuses[value].label }))

// Adds a rider, or edits one (pass it as `rider`).
function RiderModal({ rider, onSave, onClose }) {
  const [form, setForm] = useState({ name: rider?.name ?? '', phone: rider?.phone ?? '', vehicle: rider?.vehicle ?? vehicles[0], zone: rider?.zone ?? '', status: rider?.status ?? 'at-hub' })
  const [errors, setErrors] = useState({})

  const set = (field) => (value) => {
    setForm({ ...form, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }
  const type = (field) => (event) => set(field)(event.target.value)

  const save = (event) => {
    event.preventDefault()
    const next = { name: form.name.trim() ? '' : 'Enter the rider’s name', phone: phoneError(form.phone), zone: form.zone.trim() ? '' : 'Enter the areas this rider covers' }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    onSave({ ...form, name: form.name.trim(), phone: form.phone.trim(), zone: form.zone.trim() })
  }

  return (
    <Modal title={rider ? `Edit ${rider.name}` : 'Add rider'} subtitle="Riders get their runs on WhatsApp." onClose={onClose}>
      <form onSubmit={save} noValidate className="flex flex-col gap-4">
        <Field label="Full name" name="rider-name" autoComplete="off" value={form.name} onChange={type('name')} error={errors.name} />
        <div className="flex flex-col gap-4 sm:flex-row">
          <Field label="WhatsApp" className="flex-1" name="rider-phone" type="tel" autoComplete="off" value={form.phone} onChange={type('phone')} error={errors.phone} placeholder="024 000 0000" />
          <SelectField label="Vehicle" className="flex-1" value={form.vehicle} onChange={set('vehicle')} options={vehicles} />
        </div>
        <Field label="Zone" name="rider-zone" autoComplete="off" value={form.zone} onChange={type('zone')} error={errors.zone} placeholder="Madina · Adenta" />
        {rider && editableStatuses.some((option) => option.value === rider.status) && <SelectField label="Today" value={form.status} onChange={set('status')} options={editableStatuses} />}
        <div className="pt-1">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{rider ? 'Save rider' : 'Add rider'}</Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  )
}

export default RiderModal
