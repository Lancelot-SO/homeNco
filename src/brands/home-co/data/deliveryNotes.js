// Delivery wording for product pages and the basket, worked out from the admin's delivery settings
// (see deliverySettings.js) so fees, cut-off and dates are never typed in by hand.
import { deliverySettings } from './deliverySettings'

const money = (amount) => `GHS ${amount.toLocaleString('en-GH', { maximumFractionDigits: 2 })}`
const shortTime = (time = '') => time.replace(':00', '')
// "Thu 26 Nov", a number of days from today.
const arrivalDate = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
}

const when = (option, cutoff) =>
  ({ 'same-day': `Today when you order before ${shortTime(cutoff)}`, standard: `Arrives ${arrivalDate(3)}`, express: '1–2 days, all regions' })[option.code] ?? option.note ?? ''

// The delivery options that are switched on, for something costing `price`:
// [{ code, icon, title, fee: 'Free' | 'GHS 25', when, text: 'Free · Arrives Thu 26 Nov' }]
export function deliveryNotes(price = 0) {
  const { freeFrom, standardFee, cutoff, options } = deliverySettings()
  return options
    .filter((option) => option.active)
    .map((option) => {
      const amount = option.fee ?? (price >= freeFrom ? 0 : standardFee)
      const fee = amount ? money(amount) : 'Free'
      const timing = when(option, cutoff)
      return { code: option.code, icon: option.code === 'same-day' ? 'clock' : 'truck', title: option.name, fee, when: timing, text: [fee, timing].filter(Boolean).join(' · ') }
    })
}

// One line under the basket's free-delivery bar: "Standard free, arrives Thu 26 Nov · Same-day GHS 25".
export function basketDeliveryEstimate(subtotal = 0) {
  const notes = deliveryNotes(subtotal)
  const first = notes.find((note) => note.code === 'standard') ?? notes[0]
  if (!first) return ''
  const lower = (text) => `${text.charAt(0).toLowerCase()}${text.slice(1)}`
  const other = notes.find((note) => note !== first)
  return [`${first.title} ${lower(first.fee)}${first.when ? `, ${lower(first.when)}` : ''}`, other && `${other.title} ${lower(other.fee)}`].filter(Boolean).join(' · ')
}
