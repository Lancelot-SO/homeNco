import { useRef, useState } from 'react'
import closeIcon from '../assets/icons/close-21.svg'
import { addressCopy, addressFormValues, addressLabels, citiesIn, regionOptions, toAddress, validateAddress } from '../data/addresses'
import Icon from '../../../shared/components/Icon'
import AddressField from './AddressField'
import { secondaryButton, widePrimaryButton } from './orderHistoryStyles'

const focusRing = 'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand'

// The add / edit address form: the body of the desktop modal and of the mobile page.
//   address   the stored address when editing
//   defaults  { name, phone, isDefault } to start a new address with
//   lockDefault  keeps "make default" ticked (editing the current default address)
//   onSave(address), onCancel()
function AddressFormPanel({ address, defaults, lockDefault = false, title, titleId, onSave, onCancel }) {
  const [values, setValues] = useState(() => addressFormValues(address, defaults))
  const [errors, setErrors] = useState({})
  const [locationNote, setLocationNote] = useState(false)
  const formRef = useRef(null)

  const set = (field) => (event) => {
    const value = event.target.value
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current))
  }

  const submit = (event) => {
    event.preventDefault()
    const found = validateAddress(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    onSave(toAddress(values))
  }

  const locationButton = (
    <button
      type="button"
      onClick={() => setLocationNote(true)}
      className="shrink-0 rounded-[10px] bg-[#f5f5f5] px-[14px] py-2.5 text-[13px] leading-[1.5] font-semibold whitespace-nowrap text-[#111] transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:border lg:border-line lg:bg-white lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:hover:border-[#111] lg:hover:bg-white"
    >
      Use my <span className="lg:hidden">current </span>location
    </button>
  )

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-[18px] lg:gap-4 lg:p-8">
      <div className="hidden items-start justify-between lg:flex">
        <h2 id={titleId} className="text-[24px] leading-[1.5] font-semibold text-[#111]">
          {title}
        </h2>
        <button type="button" aria-label="Close" onClick={onCancel} className="rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          <Icon src={closeIcon} />
        </button>
      </div>

      <div className="flex flex-col gap-[18px] lg:flex-row lg:gap-3">
        <AddressField label="Full name" value={values.name} onChange={set('name')} error={errors.name} autoComplete="name" className="lg:flex-1" />
        <AddressField label="Phone / WhatsApp" type="tel" inputMode="tel" value={values.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" placeholder="024 123 4567" className="lg:flex-1" />
      </div>
      <div className="flex flex-col gap-[18px] lg:flex-row lg:gap-3">
        <AddressField label="Region" options={regionOptions} value={values.region} onChange={set('region')} error={errors.region} autoComplete="address-level1" className="lg:flex-1" />
        <AddressField label="City / area" value={values.city} onChange={set('city')} error={errors.city} suggestions={citiesIn(values.region)} autoComplete="address-level2" className="lg:flex-1" />
      </div>
      <AddressField label="GhanaPost GPS address" value={values.gps} onChange={set('gps')} error={errors.gps} placeholder="GA-492-7413" autoCapitalize="characters" autoComplete="off" aside={locationButton}>
        {locationNote && (
          <p role="status" className="text-[12px] leading-[1.5] text-[#111]">
            {addressCopy.locationUnavailable}
          </p>
        )}
        <p className="hidden text-[12px] leading-[1.5] text-[#6b6b6b] lg:block">{addressCopy.gpsHint}</p>
      </AddressField>
      <AddressField label="Street, house number & landmark" value={values.address} onChange={set('address')} error={errors.address} placeholder="e.g. near A&C Mall" autoComplete="street-address" />

      <div role="radiogroup" aria-labelledby="address-label-title" className="flex flex-col gap-[18px] lg:flex-row lg:items-center lg:gap-2">
        <span id="address-label-title" className="text-[13px] leading-[1.5] font-medium text-[#6b6b6b]">
          Save as
        </span>
        <div className="flex flex-wrap gap-2">
          {addressLabels.map((label) => (
            <label key={label} className="cursor-pointer">
              <input type="radio" name="address-label" value={label} checked={values.labelType === label} onChange={set('labelType')} className="peer sr-only" />
              <span
                className={`block rounded-[10px] border px-[14px] py-2 text-[13px] leading-[1.5] font-medium transition-colors lg:px-4 lg:py-[9px] ${focusRing} ${values.labelType === label ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111] hover:border-[#111]'}`}
              >
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>
      {values.labelType === 'Other' && <AddressField label="Name this address (optional)" value={values.customLabel} onChange={set('customLabel')} placeholder="e.g. Mum’s house" maxLength={30} autoComplete="off" />}

      <label className={`flex items-center gap-2.5 self-start ${lockDefault ? '' : 'cursor-pointer'}`}>
        <input
          type="checkbox"
          checked={values.isDefault}
          disabled={lockDefault}
          onChange={(event) => setValues((current) => ({ ...current, isDefault: event.target.checked }))}
          className="peer sr-only"
        />
        <span aria-hidden="true" className={`size-5 shrink-0 rounded-[6px] border-[1.5px] ${focusRing} ${values.isDefault ? 'border-[#111] bg-[#111]' : 'border-[#ccc] bg-white'}`} />
        <span className="text-[14px] leading-[1.5] text-[#111]">
          {lockDefault ? (
            'This is your default delivery address'
          ) : (
            <>
              Make this my default <span className="hidden lg:inline">delivery </span>address
            </>
          )}
        </span>
      </label>

      <div className="flex gap-2.5 lg:justify-end">
        <button type="button" onClick={onCancel} className={`${secondaryButton} max-lg:hidden`}>
          Cancel
        </button>
        <button type="submit" className={widePrimaryButton}>
          Save address
        </button>
      </div>
    </form>
  )
}

export default AddressFormPanel
