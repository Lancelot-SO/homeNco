// Checkout options and validation. The database works out the final prices when the order is placed.
import { basketTotals, formatMoney } from './basket'
import { deliverySettings } from './deliverySettings'
import { creditBalance } from '../account/referrals'
import { formatPrice } from './home'

export { formatMoney }

// "32cm · Qty 1" under a basket line.
export const itemMeta = (item) => [item.option, `Qty ${item.quantity}`].filter(Boolean).join(' · ')

// "Thu 26 Nov", a number of days from today.
const arrivalDate = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
}

// "12:00pm" → "12pm", "12:30pm" stays.
const shortTime = (time) => time.replace(':00', '')

// How the shop words the options it was designed with. Their fees, and whether they are offered, come from the
// admin's delivery settings; an option added there shows with the name and note it was given.
const copy = (cutoff) => ({
  'same-day': { shortName: 'Same-day', label: 'Same-day delivery', note: `Accra · order before ${cutoff}`, arrival: `Arrives today when you order before ${cutoff}.` },
  standard: { shortName: 'Standard', label: 'Standard delivery', note: `Arrives ${arrivalDate(3)}`, arrival: `Arrives ${arrivalDate(3)}.` },
  express: { shortName: 'Express', label: 'Nationwide express', note: '1–2 days · all regions', arrival: 'Arrives in 1–2 days.' },
})

// `regions` limits where an option is offered; without it the option is nationwide.
// An option without a fee of its own follows the basket's rule: free from the free-delivery threshold, otherwise the standard fee.
const allDeliveryOptions = (subtotal) => {
  const { freeFrom, standardFee, cutoff, options } = deliverySettings()
  const worded = copy(shortTime(cutoff))
  return options.map((option) => ({
    id: option.code,
    name: option.name,
    shortName: option.name,
    label: option.name,
    note: option.note,
    arrival: option.note,
    ...worded[option.code],
    fee: option.fee ?? (subtotal >= freeFrom ? 0 : standardFee),
    ...(option.regions?.length ? { regions: option.regions } : {}),
    active: option.active,
  }))
}

// What checkout offers: the options that are switched on.
export const getDeliveryOptions = (subtotal) => allDeliveryOptions(subtotal).filter((option) => option.active)
// Any option, so an order placed with one that has since been switched off still reads properly.
export const getDeliveryOption = (id, subtotal) => allDeliveryOptions(subtotal).find((option) => option.id === id)
export const deliversTo = (option, region) => !option.regions || !region || option.regions.includes(region)
export const feeLabel = (fee) => (fee ? formatPrice(fee) : 'Free')

// `method` + `network` are what gets stored in details.payment; `payWith` completes "Pay GHS 949.50 …".
export const paymentOptions = [
  { id: 'mtn', method: 'momo', network: 'mtn', name: 'MTN Mobile Money', shortName: 'MTN MoMo', badge: { label: 'MoMo', tone: 'dark' }, note: 'Approve the prompt on your phone', shortNote: 'Approve the PIN prompt', payWith: 'with MoMo' },
  { id: 'telecel', method: 'momo', network: 'telecel', name: 'Telecel Cash', shortName: 'Telecel Cash', badge: { label: 'Telecel', tone: 'red' }, note: 'Pay from your Telecel Cash wallet', shortNote: 'Pay from your wallet', payWith: 'with Telecel Cash' },
  { id: 'at', method: 'momo', network: 'at', name: 'AT Money', shortName: 'AT Money', badge: { label: 'AT', tone: 'blue' }, note: 'Pay from your AT Money wallet', shortNote: 'Pay from your wallet', payWith: 'with AT Money' },
  { id: 'card', method: 'card', network: '', name: 'Debit or credit card', shortName: 'Card', note: 'Visa, Mastercard · 3-D Secure', shortNote: 'Visa, Mastercard', payWith: 'by card' },
  { id: 'bank', method: 'bank', network: '', name: 'Bank transfer', shortName: 'Bank transfer', badge: { label: 'Bank', tone: 'grey' }, note: 'Pay to a one-time account number. Confirmed instantly.', payWith: 'by bank transfer' },
  { id: 'ussd', method: 'ussd', network: '', name: 'Pay with USSD', shortName: 'USSD', badge: { label: 'USSD', tone: 'grey' }, note: 'Dial a short code from any phone. No internet needed.', payWith: 'with USSD' },
  { id: 'cod', method: 'cod', network: '', name: 'Pay on delivery', shortName: 'Pay on delivery', badge: { label: 'Cash', tone: 'grey' }, note: 'Pay the rider in cash or by MoMo. Accra only, orders under GHS 1,000.', shortNote: 'Cash or MoMo to the rider', payWith: 'on delivery' },
]

// Pay on delivery is for Greater Accra and orders under this total; checkout in the database applies the same rule.
export const payOnDeliveryLimit = 1000
// The ways of paying this order can use: the ones staff have switched on (Settings → Payments).
export const availablePaymentOptions = ({ region, total }) => {
  const { payments } = deliverySettings()
  return paymentOptions.filter((option) => {
    if (option.id === 'cod') return payments.cod === true && region === 'Greater Accra' && total < payOnDeliveryLimit
    return payments[option.id] !== false
  })
}

export const getPaymentOption = (payment) =>
  paymentOptions.find((option) => option.method === payment?.method && (option.method !== 'momo' || option.network === payment.network))

// Mobile money and cards are approved in the payment dialog; bank transfer and USSD are paid after the order is
// placed, and pay on delivery when it arrives.
export const needsApproval = (payment) => payment?.method === 'momo' || payment?.method === 'card'

export const regions = [
  { name: 'Greater Accra', cities: ['Accra', 'East Legon', 'Osu', 'Madina', 'Spintex', 'Tema', 'Kasoa'] },
  { name: 'Ashanti', cities: ['Kumasi', 'Obuasi', 'Ejisu', 'Mampong'] },
  { name: 'Western', cities: ['Takoradi', 'Sekondi', 'Tarkwa'] },
  { name: 'Western North', cities: ['Sefwi Wiawso', 'Bibiani'] },
  { name: 'Central', cities: ['Cape Coast', 'Winneba', 'Mankessim'] },
  { name: 'Eastern', cities: ['Koforidua', 'Nkawkaw', 'Akosombo'] },
  { name: 'Volta', cities: ['Ho', 'Keta', 'Hohoe'] },
  { name: 'Oti', cities: ['Dambai', 'Nkwanta'] },
  { name: 'Northern', cities: ['Tamale', 'Yendi'] },
  { name: 'Savannah', cities: ['Damongo', 'Salaga'] },
  { name: 'North East', cities: ['Nalerigu', 'Walewale'] },
  { name: 'Upper East', cities: ['Bolgatanga', 'Bawku', 'Navrongo'] },
  { name: 'Upper West', cities: ['Wa', 'Tumu'] },
  { name: 'Bono', cities: ['Sunyani', 'Berekum'] },
  { name: 'Bono East', cities: ['Techiman', 'Kintampo'] },
  { name: 'Ahafo', cities: ['Goaso', 'Bechem'] },
]

export const citiesIn = (region) => regions.find((entry) => entry.name === region)?.cities ?? []

const digits = (value) => String(value ?? '').replace(/\D/g, '')
const filled = (value) => String(value ?? '').trim() !== ''

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value ?? '').trim())
// 024 123 4567 or +233 24 123 4567.
export const isGhanaPhone = (value) => /^(?:233|0)[25]\d{8}$/.test(digits(value))
export const isGpsAddress = (value) => /^[A-Za-z]{2}-?\d{3,4}-?\d{4}$/.test(String(value ?? '').trim())

export const formatMomoNumber = (value) => {
  const number = digits(value).slice(0, 10)
  return [number.slice(0, 3), number.slice(3, 6), number.slice(6)].filter(Boolean).join(' ')
}

export const formatCardNumber = (value) => digits(value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')

// "08 / 28"; a first digit above 1 can only be a single-digit month.
export const formatExpiry = (value) => {
  let number = digits(value).slice(0, 4)
  if (/^[2-9]/.test(number)) number = `0${number}`.slice(0, 4)
  return number.length > 2 ? `${number.slice(0, 2)} / ${number.slice(2)}` : number
}

export const formatCvc = (value) => digits(value).slice(0, 4)

export const cardBrand = (number) => {
  const value = digits(number)
  if (/^4/.test(value)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(value)) return 'Mastercard'
  return null
}

export const cardLast4 = (number) => digits(number).slice(-4)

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

const cardNumberError = (value) => {
  const number = digits(value)
  if (!number) return 'Enter your card number'
  if (!cardBrand(number)) return 'We accept Visa and Mastercard'
  if (number.length < 13 || !passesLuhn(number)) return 'Check the card number'
  return null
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

// Fields grouped by the checkout section they belong to.
export const sectionFields = {
  contact: ['email', 'phone'],
  address: ['name', 'region', 'city', 'gps', 'address'],
  delivery: ['deliveryMethod'],
  payment: ['momoNumber', 'cardNumber', 'cardExpiry', 'cardCvc', 'cardName'],
}

// Returns { field: message } for everything that still needs fixing; an empty object means the order can be placed.
export function validateCheckout(details) {
  const { contact, delivery, payment } = details
  const errors = {}
  const check = (field, message) => {
    if (message) errors[field] = message
  }

  check('email', filled(contact.email) && !isEmail(contact.email) && 'Enter a valid email address')
  check('phone', !filled(contact.phone) ? 'Enter a phone number we can reach you on' : !isGhanaPhone(contact.phone) && 'Enter a Ghana number, e.g. 024 123 4567')

  check('name', String(contact.name ?? '').trim().length < 2 && 'Enter the name of the person receiving the order')
  check('region', !citiesIn(delivery.region).length && 'Choose your region')
  check('city', !filled(delivery.city) && 'Enter your city or area')
  check('gps', filled(delivery.gps) && !isGpsAddress(delivery.gps) && 'Use the format GA-492-7413')
  check('address', String(delivery.address ?? '').trim().length < 5 && 'Enter your street, house number and a landmark')

  const option = getDeliveryOptions().find((method) => method.id === delivery.method)
  check('deliveryMethod', !option ? 'Choose a delivery method' : !deliversTo(option, delivery.region) && `${option.name} delivery isn’t available in ${delivery.region}`)

  if (!getPaymentOption(payment)) check('paymentMethod', 'Choose how you’d like to pay')
  if (payment.method === 'momo') {
    check('momoNumber', !filled(payment.momoNumber) ? 'Enter your mobile money number' : !isGhanaPhone(payment.momoNumber) && 'Enter a 10-digit number, e.g. 024 123 4567')
  }
  if (payment.method === 'card') {
    const card = payment.card ?? {}
    check('cardNumber', cardNumberError(card.number))
    check('cardExpiry', expiryError(card.expiry))
    check('cardCvc', !/^\d{3,4}$/.test(String(card.cvc ?? '')) && 'Enter the 3 digits on the back')
    check('cardName', String(card.name ?? '').trim().length < 2 && 'Enter the name on the card')
  }
  return errors
}

export const isCheckoutValid = (details) => Object.keys(validateCheckout(details)).length === 0

// Order totals at checkout: the basket's subtotal and discount, with the delivery fee chosen here.
//   credit  the signed-in shopper's store credit, which comes off the total (the database does the same)
//   tax     the VAT and levies already inside the prices, shown for information; nothing is added for it
//   total   what is left to pay
export function checkoutTotals({ items, promo, fee = 0 }) {
  const { subtotal, discount, delivery, total } = basketTotals({ items, promo, deliveryFee: fee })
  const cents = (amount) => Math.round(amount * 100) / 100
  const credit = cents(Math.min(creditBalance(), total))
  const { vatIncluded, taxRate } = deliverySettings()
  const tax = vatIncluded && taxRate > 0 ? cents((total * taxRate) / (100 + taxRate)) : 0
  return { subtotal, discount, delivery, credit, tax, total: cents(total - credit) }
}

// "Free delivery · −10%", the line under the total in the mobile pay bar.
export function totalsNote({ subtotal, discount, delivery, credit = 0, tax = 0 }) {
  const parts = [delivery ? `Delivery ${formatPrice(delivery)}` : 'Free delivery']
  if (discount > 0 && subtotal > 0) parts.push(`−${Math.round((discount / subtotal) * 100)}%`)
  if (credit > 0) parts.push(`Credit −${formatPrice(credit)}`)
  if (tax > 0) parts.push(`incl. VAT ${formatPrice(tax)}`)
  return parts.join(' · ')
}
