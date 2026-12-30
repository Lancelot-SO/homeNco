import { useState } from 'react'
import arrowRight from '../../assets/settings/arrow-right-white-16.svg'
import { siteDomain, slugOf, storeShares, storeTypes } from '../../data/settings'
import { emailError, phoneError } from '../../data/staff'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Field from '../Field'
import Modal, { ModalActions, ModalRow } from '../Modal'
import IconField from './IconField'

const steps = ['Name and type', 'Contact details', 'Review']

// Three-step dialog that adds a store. `takenSlugs` are the web addresses already in use; `onCreate` gets the finished store.
function AddStoreModal({ takenSlugs, defaults, onCreate, onClose }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ name: '', slug: '', type: 'gifts', email: defaults.email, phone: defaults.phone })
  // The address follows the name until the admin types one of their own.
  const [slugEdited, setSlugEdited] = useState(false)
  const [shares, setShares] = useState(storeShares.map((share) => share.id))
  const [errors, setErrors] = useState({})

  const set = (field, value) => {
    setForm((current) => ({ ...current, [field]: value, ...(field === 'name' && !slugEdited ? { slug: slugOf(value) } : {}) }))
    setErrors((current) => ({ ...current, [field]: '', ...(field === 'name' ? { slug: '' } : {}) }))
  }

  const slugError = () => {
    if (!form.slug) return 'Enter a web address'
    if (!/^[a-z0-9-]+$/.test(form.slug)) return 'Use lowercase letters, numbers and hyphens'
    return takenSlugs.includes(form.slug) ? 'Another store uses this address' : ''
  }

  const next = (event) => {
    event.preventDefault()
    const found = step === 0 ? { name: form.name.trim() ? '' : 'Enter a store name', slug: slugError() } : step === 1 ? { email: emailError(form.email), phone: phoneError(form.phone) } : {}
    setErrors(found)
    if (Object.values(found).some(Boolean)) return
    if (step < 2) setStep(step + 1)
    else onCreate({ ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), shares })
  }

  const type = storeTypes.find((entry) => entry.id === form.type)

  return (
    <Modal title="Add a store" subtitle={`Step ${step + 1} of 3 · ${steps[step]}`} onClose={onClose} width="max-w-[640px]">
      <div aria-hidden="true" className="flex gap-1.5">
        {steps.map((label, index) => (
          <span key={label} className={`h-1 flex-1 rounded-[2px] ${index <= step ? 'bg-brand' : 'bg-line'}`} />
        ))}
      </div>
      <form onSubmit={next} noValidate className="flex flex-col gap-5">
        {step === 0 && (
          <>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Field label="Store name" className="flex-1" name="store-name" autoFocus autoComplete="off" value={form.name} onChange={(event) => set('name', event.target.value)} error={errors.name} />
              <IconField
                label="Web address"
                className="flex-1"
                name="store-address"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                prefix={`${siteDomain}/`}
                placeholder="…"
                value={form.slug}
                onChange={(event) => {
                  setSlugEdited(true)
                  set('slug', event.target.value.trim().toLowerCase())
                }}
                error={errors.slug}
              />
            </div>
            <fieldset className="flex flex-col gap-5">
              <legend className="float-left text-[13px] font-semibold text-[#111]">What will it sell?</legend>
              <div className="flex flex-wrap gap-2.5">
                {storeTypes.map((entry) => (
                  <label key={entry.id} className={`flex cursor-pointer items-center gap-2 rounded-[10px] px-[14px] py-3 text-[13px] font-semibold text-[#111] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${form.type === entry.id ? 'shadow-[inset_0_0_0_1.5px_#3d1505]' : 'shadow-[inset_0_0_0_1px_#eaeaea] hover:bg-[#f6f5f3]'}`}>
                    <input type="radio" name="store-type" value={entry.id} checked={form.type === entry.id} onChange={() => set('type', entry.id)} className="sr-only" />
                    <img src={entry.icon} alt="" className="shrink-0" />
                    {entry.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="flex flex-col gap-5">
              <legend className="float-left text-[13px] font-semibold text-[#111]">Shares with your other stores</legend>
              {storeShares.map((share) => (
                <Checkbox key={share.id} size="sm" className="self-start" checked={shares.includes(share.id)} onChange={(on) => setShares((current) => (on ? [...current, share.id] : current.filter((id) => id !== share.id)))}>
                  {share.label}
                </Checkbox>
              ))}
            </fieldset>
          </>
        )}
        {step === 1 && (
          <>
            <p className="text-[13px] text-[#4a4a4a]">Shown on this store’s receipts and website footer. You can change them later.</p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Field label="Support email" className="flex-1" name="email" autoFocus type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={form.email} onChange={(event) => set('email', event.target.value)} error={errors.email} />
              <Field label="Phone / WhatsApp" className="flex-1" name="tel" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => set('phone', event.target.value)} error={errors.phone} />
            </div>
          </>
        )}
        {step === 2 && (
          <div className="flex flex-col gap-2 rounded-[12px] bg-[#f5f5f5] p-4">
            <ModalRow label="Store name">{form.name.trim()}</ModalRow>
            <ModalRow label="Web address">{`${siteDomain}/${form.slug}`}</ModalRow>
            <ModalRow label="Sells">{type.label}</ModalRow>
            <ModalRow label="Support email">{form.email.trim()}</ModalRow>
            <ModalRow label="Phone / WhatsApp">{form.phone.trim()}</ModalRow>
            <ModalRow label="Shares">
              {storeShares
                .filter((share) => shares.includes(share.id))
                .map((share) => share.label)
                .join(', ') || 'Nothing'}
            </ModalRow>
          </div>
        )}
        <ModalActions>
          {step === 0 ? (
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          {/* Keyed by step so the last step's button takes focus: there is no field left to press Enter in. */}
          <Button key={step} type="submit" autoFocus={step === 2} icon={step < 2 ? arrowRight : undefined}>
            {step < 2 ? 'Continue' : 'Create store'}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default AddStoreModal
