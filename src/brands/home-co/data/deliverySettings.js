// The delivery fees the shop charges, as set in the admin (Delivery screen) and read through the
// delivery_settings() database function. The figures below are used until the first answer arrives; the last
// answer is kept in the browser, so a returning shopper sees the right fees straight away.
import { supabase } from '../../../shared/lib/supabase'

const storageKey = 'home-co:delivery-settings'
const defaults = {
  freeFrom: 500,
  standardFee: 30,
  cutoff: '12:00pm',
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
    return value && Array.isArray(value.options) ? value : null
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
  const next = {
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
