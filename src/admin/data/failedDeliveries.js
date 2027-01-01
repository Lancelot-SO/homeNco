// Deliveries that did not happen, kept as entries in an order's history (public.order_events):
// 'delivery_failed' for each attempt, with { reason, detail } as its message, and 'delivery_fix' for what staff
// did about it. Every function resolves to its data or to { error }.
import { supabase } from '../../shared/lib/supabase'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const shortDate = (date) => `${date.getDate()} ${months[date.getMonth()]}`

// What can go wrong, and the next step each leads to (see FailedFixModal).
export const failureReasons = [
  { reason: 'Customer not answering', fix: 'reschedule', action: 'Reschedule' },
  { reason: 'Wrong address', fix: 'address', action: 'Update address' },
  { reason: 'Courier delay', fix: 'courier', action: 'Contact courier' },
  { reason: 'Refused by customer', fix: 'return', action: 'Take back' },
]

// The next six delivery days (no Sunday deliveries): ['Mon 4 Jan', …].
export const rescheduleDays = (from = new Date()) => {
  const list = []
  for (let offset = 1; list.length < 6; offset += 1) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset)
    if (date.getDay() !== 0) list.push(`${days[date.getDay()]} ${shortDate(date)}`)
  }
  return list
}

const parse = (message) => {
  try {
    const value = JSON.parse(message)
    return value && typeof value === 'object' ? value : { reason: message }
  } catch {
    return { reason: message }
  }
}

// One row per order of the store with a failed attempt, latest first:
// [{ id, orderId, date, customer, area, rider, reason, detail, attempts, fix, action, outcome? }]
export async function loadFailedDeliveries(storeId) {
  const { data, error } = await supabase
    .from('order_events')
    .select('kind, message, created_at, order:orders!inner(id, number, store_id, customer_name, delivery_address, rider:riders(name, phone))')
    .in('kind', ['delivery_failed', 'delivery_fix'])
    .eq('order.store_id', storeId)
    .order('created_at')
  if (error) return { error }
  const rows = new Map()
  data.forEach((event) => {
    const { order } = event
    if (event.kind === 'delivery_fix') {
      const row = rows.get(order.id)
      if (row) row.outcome = event.message
      return
    }
    const { reason = 'Delivery failed', detail = '' } = parse(event.message)
    const step = failureReasons.find((entry) => entry.reason === reason) ?? failureReasons[0]
    const address = order.delivery_address ?? {}
    rows.set(order.id, {
      id: order.number,
      orderId: order.id,
      date: shortDate(new Date(event.created_at)),
      at: event.created_at,
      customer: order.customer_name,
      area: address.city || address.region || '—',
      rider: order.rider?.name ?? 'No rider',
      riderPhone: order.rider?.phone ?? '',
      reason,
      detail,
      attempts: (rows.get(order.id)?.attempts ?? 0) + 1,
      fix: step.fix,
      action: step.action,
      // A new failed attempt needs a new next step.
      outcome: undefined,
    })
  })
  return { deliveries: [...rows.values()].sort((a, b) => (a.at < b.at ? 1 : -1)) }
}

const addEvent = async (orderId, kind, message) => ({ error: (await supabase.from('order_events').insert({ order_id: orderId, kind, message })).error })

export const reportFailedDelivery = (orderId, reason, detail) => addEvent(orderId, 'delivery_failed', JSON.stringify({ reason, detail }))

// Records what staff did about it. `address` ({ area, gps }), when given, is written onto the order as well.
export async function fixFailedDelivery(orderId, outcome, address) {
  if (address) {
    const current = await supabase.from('orders').select('delivery_address').eq('id', orderId).single()
    if (current.error) return { error: current.error }
    const { error } = await supabase.from('orders').update({ delivery_address: { ...current.data.delivery_address, city: address.area, gps: address.gps } }).eq('id', orderId)
    if (error) return { error }
  }
  return addEvent(orderId, 'delivery_fix', outcome)
}
