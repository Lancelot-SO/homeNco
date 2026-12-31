import { useState } from 'react'
import mapPinIcon from '../../assets/customers/map-pin-16.svg'
import phoneIcon from '../../assets/customers/phone-16.svg'
import { customerId, initialsOf } from '../../data/customers'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Drawer from '../Drawer'
import Field from '../Field'
import { ModalActions } from '../Modal'
import IconField from './IconField'

const digits = (value) => value.replace(/\D/g, '')

// Form for a customer who orders by phone or WhatsApp. `existing` is the current list (to catch a repeated
// number and keep ids unique); `onSave(customer)` gets the finished record.
function AddCustomerDrawer({ existing, onClose, onSave }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', email: '', address: '', gps: '', tags: '' })
  const [offers, setOffers] = useState(true)
  const [errors, setErrors] = useState({})

  const field = (name) => ({
    value: form[name],
    error: errors[name],
    onChange: (event) => {
      setForm((current) => ({ ...current, [name]: event.target.value }))
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
  })

  const submit = (event) => {
    event.preventDefault()
    const phone = digits(form.phone)
    const email = form.email.trim()
    const found = {
      firstName: form.firstName.trim() ? undefined : 'Enter a first name.',
      lastName: form.lastName.trim() ? undefined : 'Enter a last name.',
      phone:
        phone.length < 10 || phone.length > 15
          ? 'Enter a WhatsApp number, such as 024 900 3321.'
          : existing.some((customer) => digits(customer.phone).replace(/^233/, '0') === phone.replace(/^233/, '0'))
            ? 'A customer with this number is already on the list.'
            : undefined,
      email: !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : 'Enter an email address, such as name@example.com.',
    }
    if (Object.values(found).some(Boolean)) return setErrors(found)

    const name = `${form.firstName.trim()} ${form.lastName.trim()}`
    const base = customerId(name)
    const taken = existing.filter((customer) => customer.id === base || customer.id.startsWith(`${base}-`)).length
    const typedTags = form.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
    onSave({
      id: taken ? `${base}-${taken + 1}` : base,
      name,
      initials: initialsOf(name),
      email,
      phone: form.phone.trim(),
      location: form.address.trim() || 'No address yet',
      region: '',
      orders: 0,
      spent: 0,
      lastOrder: 'No orders yet',
      lastOrderDaysAgo: Number.MAX_SAFE_INTEGER,
      tags: ['new', ...(offers ? ['whatsapp'] : []), ...typedTags],
      stores: [],
      since: new Date().toLocaleString('en-GB', { month: 'long', year: 'numeric' }),
      createdAt: new Date().toISOString(),
      account: false,
      address: form.address.trim(),
      gps: form.gps.trim(),
      notes: [],
      history: [],
    })
  }

  return (
    <Drawer width="w-[460px]" title="Add customer" subtitle="For phone and WhatsApp customers who don’t have an account yet." onClose={onClose}>
      <form noValidate onSubmit={submit} className="flex flex-1 flex-col gap-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="First name" autoComplete="off" placeholder="Nana" {...field('firstName')} />
          <Field label="Last name" autoComplete="off" placeholder="Ama" {...field('lastName')} />
        </div>
        <IconField label="WhatsApp number" icon={phoneIcon} type="tel" inputMode="tel" autoComplete="off" placeholder="024 900 3321" {...field('phone')} />
        <Field label="Email (optional)" type="email" autoComplete="off" {...field('email')} />
        <IconField label="Delivery address" icon={mapPinIcon} autoComplete="off" placeholder="Behind Shell, Spintex Road" {...field('address')} />
        <Field label="GhanaPost GPS" autoComplete="off" placeholder="GA-110-2287" {...field('gps')} />
        <Field label="Tags" autoComplete="off" placeholder="WhatsApp buyer, Spintex" {...field('tags')} />
        <Checkbox size="sm" checked={offers} onChange={setOffers} className="self-start">
          Agrees to receive WhatsApp offers
        </Checkbox>
        <div className="mt-auto pt-2">
          <ModalActions>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save customer</Button>
          </ModalActions>
        </div>
      </form>
    </Drawer>
  )
}

export default AddCustomerDrawer
