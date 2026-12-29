// Address book copy and validation. Regions and validators come from the checkout data.
import { citiesIn, isGhanaPhone, isGpsAddress, regions } from './checkout'

export { citiesIn }

// The "Save as" chips. "Other" lets the shopper type their own label.
export const addressLabels = ['Home', 'Work', 'Other']
const presetLabels = addressLabels.filter((label) => label !== 'Other')

export const regionOptions = [{ value: '', label: 'Select a region', disabled: true }, ...regions.map((region) => ({ value: region.name, label: region.name }))]

export const addressCopy = {
  addTitle: 'Add a new address',
  editTitle: 'Edit address',
  mobileAddTitle: 'New address',
  addHint: 'Use GhanaPost GPS so riders find you faster',
  gpsHint: 'Riders use this to find you faster.',
  locationUnavailable: 'Location lookup isn’t available in this preview. Type your GhanaPost GPS address instead.',
  empty: 'You haven’t saved an address yet. Add one to check out faster.',
  notFound: 'We couldn’t find that address. It may have been removed.',
}

// Form values for a new address, or for editing a stored one.
export const addressFormValues = (address, { name = '', phone = '', isDefault = false } = {}) => {
  if (!address) return { name, phone, region: '', city: '', gps: '', address: '', labelType: 'Home', customLabel: '', isDefault }
  const preset = presetLabels.includes(address.label)
  return {
    name: address.name ?? '',
    phone: address.phone ?? '',
    region: address.region ?? '',
    city: address.city ?? '',
    gps: address.gps ?? '',
    address: address.address ?? '',
    labelType: preset ? address.label : 'Other',
    customLabel: preset || address.label === 'Other' ? '' : (address.label ?? ''),
    isDefault: Boolean(address.isDefault),
  }
}

const trimmed = (value) => String(value ?? '').trim()

// Returns { field: message } for every field that needs fixing.
export function validateAddress(values) {
  const errors = {}
  if (!trimmed(values.name)) errors.name = 'Enter the name of the person receiving the order'
  if (!trimmed(values.phone)) errors.phone = 'Enter a phone number'
  else if (!isGhanaPhone(values.phone)) errors.phone = 'Enter a Ghana number, e.g. 024 123 4567'
  if (!trimmed(values.region)) errors.region = 'Choose a region'
  if (!trimmed(values.city)) errors.city = 'Enter a city or area'
  if (trimmed(values.gps) && !isGpsAddress(values.gps)) errors.gps = 'Use the format GA-492-7413'
  if (!trimmed(values.address)) errors.address = 'Enter a street, house number or landmark'
  return errors
}

// What gets stored from the form values.
export const toAddress = (values) => ({
  label: values.labelType === 'Other' ? trimmed(values.customLabel) || 'Other' : values.labelType,
  name: trimmed(values.name),
  phone: trimmed(values.phone),
  region: values.region,
  city: trimmed(values.city),
  gps: trimmed(values.gps).toUpperCase(),
  address: trimmed(values.address),
  isDefault: values.isDefault,
})

// "No. 14 Lagos Avenue, near A&C Mall, East Legon, Accra"
export const addressLine = (address) =>
  [address.address, address.city, address.region === 'Greater Accra' && address.city !== 'Accra' ? 'Accra' : null].filter(Boolean).join(', ')
