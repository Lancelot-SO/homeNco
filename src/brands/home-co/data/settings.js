// Mock data, copy and local validation for the account settings and saved payments screens.
// Nothing here is sent anywhere. Replace with Supabase queries in the backend phase.
import { cardBrand, isEmail, isGhanaPhone } from './checkout'

export const previewNote = 'Not available in this preview'

// Notification switches. `mobile*` is the shorter copy the mobile frame uses;
// `desktopOnly` rows are not drawn on mobile.
export const notificationOptions = [
  { id: 'orderWhatsapp', label: 'Order & delivery updates on WhatsApp', mobileLabel: 'Order updates on WhatsApp', note: 'Payment, packing, rider on the way', mobileNote: 'Payment, packing, rider', defaultOn: true },
  { id: 'orderSms', label: 'Order updates by SMS', note: 'Backup if WhatsApp isn’t available', mobileNote: 'Backup channel', defaultOn: false },
  { id: 'offersEmail', label: 'Offers by email', note: 'New arrivals and sales, every fortnight', mobileNote: 'Every fortnight', defaultOn: true },
  { id: 'offersWhatsapp', label: 'Offers on WhatsApp', note: 'Flash deals only, no more than once a week', defaultOn: false, desktopOnly: true },
  { id: 'priceDrops', label: 'Price-drop alerts', note: 'When something in your wishlist gets cheaper', mobileNote: 'For your wishlist', defaultOn: true },
]

export const usdEstimates = { label: 'Show USD estimates', note: 'Handy if you’re ordering for family from abroad', mobileNote: 'For orders from abroad' }

// Stored under settings.notifications; anything unset falls back to the default drawn in the design.
export const notificationValues = (settings) =>
  Object.fromEntries(notificationOptions.map((option) => [option.id, settings?.notifications?.[option.id] ?? option.defaultOn]))

// "2 months ago" for the seeded shopper, otherwise worked out from the date the password was last changed.
export const passwordAge = (settings) => {
  const changed = Date.parse(settings?.passwordChangedAt)
  if (Number.isNaN(changed)) return '2 months ago'
  const days = Math.floor((Date.now() - changed) / 86400000)
  if (days < 1) return 'today'
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`
  const months = Math.floor(days / 30)
  return `${months} month${months === 1 ? '' : 's'} ago`
}

// --- Profile ---

export const profileFields = ['name', 'email', 'phone', 'birthday']

export const profileValues = (user) => {
  const [firstName = '', ...rest] = String(user?.name ?? '').trim().split(/\s+/)
  return { firstName, lastName: rest.join(' '), email: user?.email ?? '', phone: user?.phone ?? '', birthday: user?.birthday ?? '' }
}

const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

// "14 March" (or "14 Mar").
const isBirthday = (value) => {
  const match = /^(\d{1,2})\s+([A-Za-z]{3,9})$/.exec(value.trim())
  if (!match) return false
  const day = Number(match[1])
  return day >= 1 && day <= 31 && months.some((month) => month.startsWith(match[2].toLowerCase()))
}

// Errors for the given fields only, keyed by input.
export function validateProfile(values, fields = profileFields) {
  const errors = {}
  if (fields.includes('name')) {
    if (!values.firstName.trim()) errors.firstName = 'Enter your first name'
    if (!values.lastName.trim()) errors.lastName = 'Enter your last name'
  }
  if (fields.includes('email') && !isEmail(values.email)) errors.email = 'Enter a valid email address'
  if (fields.includes('phone') && !isGhanaPhone(values.phone)) errors.phone = 'Enter a Ghana number, e.g. 024 123 4567'
  if (fields.includes('birthday') && values.birthday.trim() && !isBirthday(values.birthday)) errors.birthday = 'Use day and month, e.g. 14 March'
  return errors
}

export function profilePatch(values, fields = profileFields) {
  const patch = {}
  if (fields.includes('name')) patch.name = `${values.firstName.trim()} ${values.lastName.trim()}`
  if (fields.includes('email')) patch.email = values.email.trim()
  if (fields.includes('phone')) patch.phone = values.phone.trim()
  if (fields.includes('birthday')) patch.birthday = values.birthday.trim()
  return patch
}

// --- Password (checked locally; never stored or sent) ---

export function validatePassword({ current, next, confirm }) {
  const errors = {}
  if (!current) errors.current = 'Enter your current password'
  if (next.length < 8 || !/[A-Za-z]/.test(next) || !/\d/.test(next)) errors.next = 'Use at least 8 characters with a letter and a number'
  else if (next === current) errors.next = 'Choose a password you haven’t used here'
  if (confirm !== next) errors.confirm = 'The passwords don’t match'
  return errors
}

// --- Delete account ---

export const deleteAccountCopy = {
  title: 'Delete your account?',
  body: 'This removes your saved addresses, payment methods, wishlist and GHS 50 credit. Order records are kept for 6 years for tax purposes, as required by law. This can’t be undone.',
  mobileBody: 'This removes your addresses, payment methods, wishlist and GHS 50 credit. Order records are kept for tax purposes. This can’t be undone.',
  confirmLabel: 'Type DELETE to confirm',
  confirmWord: 'DELETE',
}

export const isDeleteConfirmed = (value) => value.trim().toUpperCase() === deleteAccountCopy.confirmWord

// --- Saved payment methods ---

export const momoNetworks = [
  { id: 'mtn', name: 'MTN Mobile Money', shortName: 'MTN MoMo', badge: 'MOMO', badgeClass: 'bg-[#e3a400] text-[#111]' },
  { id: 'telecel', name: 'Telecel Cash', shortName: 'Telecel Cash', badge: 'TELECEL', badgeClass: 'bg-sale text-white' },
  { id: 'at', name: 'AT Money', shortName: 'AT Money', badge: 'AT', badgeClass: 'bg-[#0f4c9c] text-white' },
]

const cardBrands = {
  visa: { name: 'Visa', badge: 'VISA', badgeClass: 'bg-[#1a4dbf] text-white lg:bg-[#1a3399]' },
  mastercard: { name: 'Mastercard', badge: 'MASTERCARD', badgeClass: 'bg-[#111] text-white' },
}
const unknownMethod = { badge: 'SAVED', badgeClass: 'bg-[#f5f5f5] text-[#111]' }

// What a saved method shows: badge, the long and short titles, and the line underneath.
export function describePayment(payment, holder) {
  if (payment.type === 'card') {
    const brand = cardBrands[String(payment.brand ?? '').toLowerCase()] ?? { ...unknownMethod, name: payment.label ?? 'Card', badge: 'CARD' }
    return { ...brand, shortName: brand.name, detail: payment.expiry ? `Expires ${payment.expiry}` : (payment.name ?? holder) }
  }
  const network = momoNetworks.find((entry) => entry.id === payment.network) ?? { ...unknownMethod, name: payment.label ?? 'Mobile money', shortName: payment.label ?? 'Mobile money' }
  return { ...network, detail: payment.name ?? holder }
}

export const paymentCopy = {
  intro: 'Saved for faster checkout. We never store your MoMo PIN or full card number.',
  secure: 'Payments are processed by Paystack, a licensed payment provider.',
  secureMore: 'You can remove a saved method at any time.',
  empty: { title: 'No saved payment methods yet', body: 'Add a mobile money wallet or a card to check out faster next time.' },
  addMomo: { title: 'Add a mobile money wallet', mobileTitle: 'Add MoMo wallet', note: 'MTN MoMo, Telecel Cash or AT Money' },
  addCard: { title: 'Add a debit or credit card', mobileTitle: 'Add card', note: 'Visa or Mastercard, verified with 3-D Secure' },
}

const digits = (value) => String(value ?? '').replace(/\D/g, '')

export const isSavedPayment = (payments, candidate) =>
  payments.some(
    (payment) =>
      payment.type === candidate.type &&
      payment.last4 === candidate.last4 &&
      (candidate.type === 'card' ? String(payment.brand).toLowerCase() === String(candidate.brand).toLowerCase() : payment.network === candidate.network),
  )

export function validateMomo({ network, number, name }) {
  const errors = {}
  if (!momoNetworks.some((entry) => entry.id === network)) errors.network = 'Choose a network'
  if (!isGhanaPhone(number)) errors.number = 'Enter the wallet number, e.g. 024 123 4567'
  if (!name.trim()) errors.name = 'Enter the name on the wallet'
  return errors
}

const passesLuhn = (number) => {
  let sum = 0
  for (let index = 0; index < number.length; index += 1) {
    let digit = Number(number[number.length - 1 - index])
    if (index % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return sum % 10 === 0
}

const expiryError = (value) => {
  const number = digits(value)
  if (!number) return 'Enter the expiry date'
  const month = Number(number.slice(0, 2))
  if (number.length !== 4 || month < 1 || month > 12) return 'Use MM / YY'
  const now = new Date()
  const year = 2000 + Number(number.slice(2))
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return 'This card has expired'
  return null
}

export function validateCard({ number, expiry, cvv, name }) {
  const errors = {}
  const cardNumber = digits(number)
  if (!cardNumber) errors.number = 'Enter your card number'
  else if (!cardBrand(cardNumber)) errors.number = 'We accept Visa and Mastercard'
  else if (cardNumber.length < 13 || !passesLuhn(cardNumber)) errors.number = 'Check the card number'
  const expiryIssue = expiryError(expiry)
  if (expiryIssue) errors.expiry = expiryIssue
  if (!/^\d{3,4}$/.test(cvv)) errors.cvv = 'Enter the 3 or 4 digits'
  if (!name.trim()) errors.name = 'Enter the name on the card'
  return errors
}

// Checks the parts of a saved method that can be edited: the name, and a card's expiry.
export function validateSavedPayment({ type, name, expiry }) {
  const errors = {}
  if (!String(name ?? '').trim()) errors.name = type === 'card' ? 'Enter the name on the card' : 'Enter the name on the wallet'
  const expiryIssue = type === 'card' ? expiryError(expiry) : null
  if (expiryIssue) errors.expiry = expiryIssue
  return errors
}

// "08 / 28" → "08/28", the only form of the expiry that is saved.
export const savedExpiry = (expiry) => {
  const number = digits(expiry)
  return `${number.slice(0, 2)}/${number.slice(2, 4)}`
}
