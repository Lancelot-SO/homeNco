import { useState } from 'react'
import Button from '../Button'
import Field from '../Field'
import Modal, { ModalActions } from '../Modal'

// Adds a delivery option, or edits one that is not part of a zone (pass it as `option`).
function OptionModal({ option, onSave, onClose }) {
  const [form, setForm] = useState({ name: option?.name ?? '', detail: option?.detail ?? '', price: option?.price == null ? '' : String(option.price) })
  const [errors, setErrors] = useState({})

  const edit = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value })
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }

  const save = (event) => {
    event.preventDefault()
    const next = {
      name: form.name.trim() ? '' : 'Enter a name shoppers will recognise',
      detail: form.detail.trim() ? '' : 'Say when it arrives or where it goes',
      price: /^\d+(\.\d{1,2})?$/.test(form.price.trim()) ? '' : 'Enter the fee in GHS, for example 30',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    onSave({ name: form.name.trim(), detail: form.detail.trim(), price: Number(form.price) })
  }

  return (
    <Modal title={option ? `Edit ${option.name}` : 'Add delivery option'} subtitle="Shown to shoppers at checkout." onClose={onClose}>
      <form onSubmit={save} noValidate className="flex flex-col gap-4">
        <Field label="Name" name="option-name" autoComplete="off" value={form.name} onChange={edit('name')} error={errors.name} placeholder="Weekend delivery" />
        <Field label="Details" name="option-detail" autoComplete="off" value={form.detail} onChange={edit('detail')} error={errors.detail} placeholder="Sat–Sun · Greater Accra" />
        <Field label="Fee (GHS)" name="option-price" autoComplete="off" inputMode="decimal" value={form.price} onChange={edit('price')} error={errors.price} placeholder="30" />
        <div className="pt-1">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{option ? 'Save option' : 'Add option'}</Button>
          </ModalActions>
        </div>
      </form>
    </Modal>
  )
}

export default OptionModal
