// Reads and writes the admin's returns in Supabase, and turns the rows into the shape the Returns screens use
// (see data/ordersReturns.js). Shoppers open a return with request_return() (migration 0008); staff move it on
// with admin_set_return_status() (migration 0012), which also notes the refund against the order.
import { supabase } from '../../shared/lib/supabase'
import { initialsOf } from '../data/staff'
import { dateLabel, daysAgoOf, imageUrl, methodLabel, whenLabel } from './ordersApi'

const fromDbStatus = { requested: 'requested', approved: 'approved', pickup_booked: 'pickup-booked', received: 'received', refunded: 'refunded', rejected: 'rejected' }
const toDbStatus = { approved: 'approved', 'pickup-booked': 'pickup_booked', received: 'received', refunded: 'refunded', rejected: 'rejected' }
const fromDbResolution = { refund: 'refund', exchange: 'exchange', store_credit: 'credit' }
const toDbResolution = { refund: 'refund', exchange: 'exchange', credit: 'store_credit' }
const reasons = { damaged: 'Arrived damaged', 'wrong-item': 'Wrong item', 'not-as-described': 'Not as described', 'changed-mind': 'Changed mind' }

const day = (value) => dateLabel(new Date(value))

const toReturn = (row) => {
  const order = row.order ?? {}
  const address = order.delivery_address ?? {}
  const lines = (row.items ?? []).filter((line) => line.item)
  const names = lines.map((line) => (line.quantity > 1 ? `${line.item.name} ×${line.quantity}` : line.item.name))
  const requested = new Date(row.requested_at)
  const momo = order.payment_method === 'momo'
  // The steps staff took are kept in the order's story, each with this return's number in it.
  const steps = (order.events ?? [])
    .filter((event) => event.kind.startsWith('return_') && event.kind !== 'return_requested' && event.message.includes(row.number))
    .sort((a, b) => (a.created_at < b.created_at ? -1 : 1))
    .map((event) => ({ date: day(event.created_at), text: event.message.replace(` (${row.number})`, '') }))

  return {
    id: row.number,
    uuid: row.id,
    orderId: order.number,
    customer: { name: order.customer_name ?? 'Customer', initials: initialsOf(order.customer_name ?? 'Customer') },
    item: names.length > 1 ? `${names[0]} +${names.length - 1} more` : (names[0] ?? 'Item'),
    product: names.join(', ') || 'Item',
    image: imageUrl(lines[0]?.item.image_path),
    replacement: 'item',
    qty: lines.reduce((sum, line) => sum + line.quantity, 0),
    amount: Number(row.refund_amount) || 0,
    reason: reasons[row.reason] ?? row.reason,
    method: methodLabel(order.payment_method, order.payment_details?.network),
    refundTime: momo ? 'Within 24 hours' : '5–10 working days',
    status: fromDbStatus[row.status] ?? 'requested',
    resolution: fromDbResolution[row.resolution] ?? 'refund',
    requested: whenLabel(row.requested_at),
    delivered: order.delivered_at ? day(order.delivered_at) : '—',
    daysSinceDelivery: order.delivered_at ? daysAgoOf(new Date(order.delivered_at), requested) : 0,
    quote: row.details ?? '',
    // The customer's photos of the items, as web addresses.
    photos: (row.photos ?? []).map((path) => supabase.storage.from('review-photos').getPublicUrl(path).data.publicUrl),
    pickup: {
      address: [address.address_line, address.city].filter(Boolean).join(', ') || '—',
      partner: row.method === 'drop_off' ? 'Customer brings it to the store' : 'To be arranged',
      earliest: row.pickup?.window ?? (row.method === 'drop_off' ? '—' : 'To be arranged'),
    },
    timeline: [...(order.delivered_at ? [{ date: day(order.delivered_at), text: 'Delivered' }] : []), { date: day(row.requested_at), text: 'Return requested on website' }, ...steps],
  }
}

const returnSelect =
  '*, order:orders(number, customer_name, delivery_address, delivered_at, payment_method, payment_details, events:order_events(kind, message, created_at)), items:return_items(quantity, item:order_items(name, image_path))'

// The most recent returns, newest first. Resolves to { returns } or { error }.
export async function loadReturns() {
  const { data, error } = await supabase.from('returns').select(returnSelect).order('requested_at', { ascending: false }).limit(500)
  if (error) return { error }
  return { returns: data.map(toReturn) }
}

// Saves what a screen changed on a return. `before` is the return as it was; `patch` is what updateReturn was
// given: { resolution }, { status } and, with a rejection, { rejectReason }. Resolves to { error? }.
export async function saveReturnPatch(before, patch) {
  if (patch.resolution && patch.resolution !== before.resolution && toDbResolution[patch.resolution]) {
    const { error } = await supabase.from('returns').update({ resolution: toDbResolution[patch.resolution] }).eq('id', before.uuid)
    if (error) return { error }
  }
  if (patch.status && patch.status !== before.status && toDbStatus[patch.status]) {
    const { error } = await supabase.rpc('admin_set_return_status', { p_number: before.id, p_status: toDbStatus[patch.status], p_reason: patch.rejectReason ?? null })
    if (error) return { error }
  }
  return {}
}
