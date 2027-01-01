// How to reach the shop: what staff entered in the admin (Settings → Store details), read with the catalogue.
// The values after `??` are used for anything left empty there.
import { catalogueStore } from './catalogue'

const store = catalogueStore()
const text = (value) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)

// "020 738 6135" or "+233 20 738 6135" → "233207386135", the form WhatsApp and tel: links take.
const international = (phone) => {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('0') ? `233${digits.slice(1)}` : digits
}

export const whatsappDisplay = text(store.phone) ?? '+233 20 738 6135'
export const whatsappNumber = international(whatsappDisplay)
export const storeEmail = text(store.email) ?? 'hello@homeandco.com.gh'
export const storeAddress = text(store.address) ?? 'Accra, Ghana'
// One line, as typed: "Mon–Fri 8am–6pm · Sat 9am–2pm".
export const storeHours = (text(store.hours) ?? 'Mon–Fri 8am–6pm · Sat 9am–2pm').replace(/\s*\n\s*/g, ' · ')

// The hours as rows for the contact page: "Mon–Fri 8am–6pm · Sat 9am–2pm" → [{ days, hours, open }].
// A part that does not start with day names is shown whole.
export const storeHoursRows = storeHours
  .split(/\s*[·;|]\s*/)
  .filter(Boolean)
  .map((part) => {
    const at = part.search(/\d|closed/i)
    const days = at > 0 ? part.slice(0, at).replace(/[:,\s]+$/, '') : ''
    const hours = at > 0 ? part.slice(at) : part
    return { days: days || 'Open', hours, open: !/closed/i.test(hours) }
  })
