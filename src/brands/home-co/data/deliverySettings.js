// The delivery fees the shop charges, as set in the admin (Delivery screen) and read through the
// delivery_settings() database function. The figures below are used until the first answer arrives; the last
// answer is kept in the browser, so a returning shopper sees the right fees straight away.
import { supabase } from '../../../shared/lib/supabase'

const storageKey = 'home-co:delivery-settings'
const defaults = {
  freeFrom: 500,
  standardFee: 30,
  cutoff: '12:00pm',
  // The currency totals are also estimated in, { code, rate: GHS for one unit }, or null to show none.
  estimate: { code: 'USD', rate: 15.4 },
  vatIncluded: true,
  // Which ways of paying are switched on (Settings → Payments), by the ids in data/checkout.js.
  payments: { mtn: true, telecel: true, at: true, card: true, cod: false },
  // The taxes already inside the shop's prices, as a percentage (Settings → Currency & tax), for the checkout's tax line.
  taxRate: 21,
  // Refer a friend (Discounts → Refer a friend): what the friend and the customer each get, in GHS.
  referrals: { on: true, friendGets: 50, customerGets: 50, minimum: 300, expiresDays: 90, afterDelivery: true },
  // Whether the chat button shows on the shop (Settings → WhatsApp).
  chatButton: true,
  // By option code. `fee: null` means the standard rule: free from `freeFrom`, otherwise `standardFee`.
  options: [
    { code: 'same-day', name: 'Same-day', note: 'Accra · order before 12pm', fee: 25, regions: ['Greater Accra'], active: true },
    { code: 'standard', name: 'Standard', note: '2–3 days', fee: null, regions: null, active: true },
    { code: 'express', name: 'Nationwide express', note: '1–2 days · all regions', fee: 45, regions: null, active: true },
  ],
}

const stored = () => {
  try {
    const value = JSON.parse(window.localStorage.getItem(storageKey))
    return value && Array.isArray(value.options) ? { ...defaults, ...value } : null
  } catch {
    return null
  }
}

let settings = stored() ?? defaults
let version = 0
let asked = false
const listeners = new Set()

export const deliverySettings = () => settings
// Goes up each time fresh settings replace the ones on screen.
export const deliverySettingsVersion = () => version
export const subscribeDeliverySettings = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Reads the settings once per visit. Listeners hear about it only when something actually changed.
export async function refreshDeliverySettings() {
  if (asked) return
  asked = true
  const { data, error } = await supabase.rpc('delivery_settings', { p_store: 'home-co' })
  if (error || !data) return
  // Staff choose the estimate currency by name, "US dollar (USD)", or "Don’t show estimates".
  const currency = data.currency ?? {}
  const code = currency.estimates ? (currency.estimates.match(/\(([A-Z]{3})\)/)?.[1] ?? null) : defaults.estimate.code
  const rate = Number(currency.rates?.[code]) || (code === defaults.estimate.code ? defaults.estimate.rate : 0)
  const next = {
    estimate: code && rate > 0 ? { code, rate } : null,
    vatIncluded: currency.vatIncluded ?? true,
    payments: { ...defaults.payments, ...data.payments },
    chatButton: data.chat_button ?? true,
    taxRate: Number(currency.taxRate ?? defaults.taxRate) || 0,
    referrals: data.referrals
      ? { on: data.referrals.on, friendGets: Number(data.referrals.friend_gets), customerGets: Number(data.referrals.customer_gets), minimum: Number(data.referrals.minimum), expiresDays: data.referrals.expires_days, afterDelivery: data.referrals.after_delivery }
      : defaults.referrals,
    freeFrom: Number(data.free_from),
    standardFee: Number(data.standard_fee),
    cutoff: data.cutoff,
    options: (data.options ?? []).map((option) => ({ code: option.code, name: option.name, note: option.note, fee: option.fee === null ? null : Number(option.fee), regions: option.regions, active: option.is_active })),
  }
  if (JSON.stringify(next) === JSON.stringify(settings)) return
  settings = next
  version += 1
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next))
  } catch {
    // Private browsing: the settings are simply read again next time.
  }
  listeners.forEach((listener) => listener())
}
