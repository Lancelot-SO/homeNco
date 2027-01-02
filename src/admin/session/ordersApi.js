// Reads and writes the admin's orders in Supabase, and turns the rows into the order shape the screens use
// (see data/orders.js). Staff read and edit orders directly; status changes and refunds go through the
// database functions in supabase/migrations/0010_admin_orders.sql so stock and totals stay in step.
import { supabase } from '../../shared/lib/supabase'
import { deliveryMethods } from '../data/orders'
import { imagePathOf } from '../data/productsStore'
import { initialsOf } from '../data/staff'

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
export const daysAgoOf = (date, now = new Date()) => Math.max(0, Math.round((startOfDay(now) - startOfDay(date)) / 86400000))
const timeLabel = (date) => `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}${date.getHours() < 12 ? 'am' : 'pm'}`
export const dateLabel = (date, now = new Date()) => `${date.getDate()} ${months[date.getMonth()]}${date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`}`

// "Today, 2:41pm", "Yesterday, 6:20pm", "26 Nov, 3:12pm"
export const whenLabel = (value) => {
  if (!value) return undefined
  const date = new Date(value)
  const ago = daysAgoOf(date)
  return `${ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : dateLabel(date)}, ${timeLabel(date)}`
}
// "28 Nov 2026, 1:15pm"
const fullLabel = (value) => {
  if (!value) return undefined
  const date = new Date(value)
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}, ${timeLabel(date)}`
}
// "2026-11-30" → "Mon 30 Nov"
const dayLabel = (value) => {
  const date = new Date(`${value}T12:00:00`)
  return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`
}

const fromDbStatus = { new: 'new', accepted: 'paid', packed: 'packed', on_hold: 'on-hold', out_for_delivery: 'out-for-delivery', delivered: 'delivered', cancelled: 'cancelled' }
const toDbStatus = { new: 'new', paid: 'accepted', packed: 'packed', 'on-hold': 'on_hold', 'out-for-delivery': 'out_for_delivery', delivered: 'delivered', cancelled: 'cancelled' }

const networks = { mtn: 'MoMo', telecel: 'Telecel', vodafone: 'Telecel', at: 'AT', airteltigo: 'AT' }
// How the lists name a payment method: MoMo, Telecel, AT, Card…
export const methodLabel = (method, network) => {
  if (method === 'momo') return networks[(network ?? '').toLowerCase()] ?? 'MoMo'
  if (method === 'card') return 'Card'
  if (method === 'bank') return 'Bank transfer'
  if (method === 'ussd') return 'USSD'
  if (method === 'cod') return 'Pay on delivery'
  return method || 'Not chosen'
}

export const imageUrl = (path) => (path ? supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl : undefined)
const money = (value) => Number(value) || 0

const toOrder = (row, staffNames) => {
  const address = row.delivery_address ?? {}
  const details = row.payment_details ?? {}
  const payments = [...(row.payments ?? [])].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
  const paidPayment = payments.find((payment) => payment.status === 'paid')
  const refunded = money(row.refunded_amount)
  const placed = new Date(row.placed_at)
  const events = [...(row.events ?? [])].sort((a, b) => (a.created_at < b.created_at ? -1 : 1))
  const by = (event) => staffNames[event.actor_id] ?? 'Staff'
  const ofKind = (kind) => events.filter((event) => event.kind === kind)
  const delivery = deliveryMethods[row.delivery_code] ? row.delivery_code : 'standard'
  const expected = row.expected_from && row.expected_to ? (row.expected_from === row.expected_to ? dayLabel(row.expected_to) : `${dayLabel(row.expected_from)} – ${dayLabel(row.expected_to)}`) : undefined

  return {
    id: row.number,
    uuid: row.id,
    store: row.store_id,
    placedAt: row.placed_at,
    placed: whenLabel(row.placed_at),
    placedOn: fullLabel(row.placed_at),
    daysAgo: daysAgoOf(placed),
    source: row.channel === 'whatsapp' ? 'WhatsApp' : undefined,
    customerKey: row.customer_id ?? row.customer_phone,
    customer: {
      name: row.customer_name,
      initials: initialsOf(row.customer_name),
      phone: row.customer_phone,
      email: row.customer_email ?? '',
      area: address.city ?? '',
      region: address.region ?? '',
      address: address.address_line ?? '',
      gps: address.gps ?? '',
      history: '',
    },
    deliveryAddress: address,
    items: [...(row.items ?? [])]
      .sort((a, b) => a.position - b.position || a.name.localeCompare(b.name))
      .map((item) => ({ name: item.name, image: imageUrl(item.image_path), price: money(item.unit_price), qty: item.quantity, sku: item.sku ?? '', options: item.options ?? '' })),
    discount: money(row.discount_amount) > 0 ? { code: row.discount_code ?? 'Discount', amount: money(row.discount_amount) } : undefined,
    delivery,
    // What this order was actually charged and promised, over the method's usual figures.
    deliveryInfo: { label: row.delivery_name, fee: money(row.delivery_fee), ...(expected ? { expected, slipExpected: dayLabel(row.expected_from) } : {}) },
    payment: {
      status: row.payment_status === 'partially_refunded' ? 'paid' : row.payment_status,
      method: methodLabel(row.payment_method, details.network),
      card: details.last4 ?? '····',
      reference: payments[0]?.reference ?? details.reference ?? '—',
      paidOn: fullLabel(paidPayment?.paid_at),
      ...(refunded > 0 ? { refundedAmount: refunded } : {}),
    },
    status: fromDbStatus[row.status] ?? 'new',
    note: row.customer_note ?? undefined,
    notes: ofKind('note').map((event) => ({ text: event.message, by: by(event), at: whenLabel(event.created_at) })),
    activity: ofKind('activity').map((event) => ({ text: event.message, by: by(event), at: whenLabel(event.created_at) })),
    messages: ofKind('message').map((event) => ({ text: event.message, at: whenLabel(event.created_at) })),
    rider: row.rider ? { name: row.rider.name, initials: initialsOf(row.rider.name) } : undefined,
    packedAt: whenLabel(row.packed_at),
    dispatchedAt: whenLabel(row.dispatched_at),
    deliveredAt: whenLabel(row.delivered_at),
    cancelledAt: whenLabel(row.cancelled_at),
    cancelReason: row.cancel_reason ?? undefined,
  }
}

// "3 orders · since Jan 2026" for each customer, and which order was their first.
const withHistory = (orders) => {
  const byCustomer = new Map()
  orders.forEach((order) => byCustomer.set(order.customerKey, [...(byCustomer.get(order.customerKey) ?? []), order]))
  return orders.map((order) => {
    const theirs = byCustomer.get(order.customerKey)
    const first = theirs.reduce((earliest, entry) => (entry.placedAt < earliest.placedAt ? entry : earliest))
    const since = new Date(first.placedAt)
    return {
      ...order,
      firstTime: first.id === order.id,
      customer: { ...order.customer, history: `${theirs.length} order${theirs.length === 1 ? '' : 's'} · since ${months[since.getMonth()]} ${since.getFullYear()}` },
    }
  })
}

const orderSelect = '*, items:order_items(*), events:order_events(*), rider:riders(name), payments(reference, status, paid_at, created_at)'

// The most recent orders of every store, newest first. Resolves to { orders } or { error }.
export async function loadOrders() {
  const [orders, staff] = await Promise.all([
    supabase.from('orders').select(orderSelect).order('placed_at', { ascending: false }).limit(500),
    supabase.from('staff').select('user_id, full_name'),
  ])
  if (orders.error) return { error: orders.error }
  const staffNames = Object.fromEntries((staff.data ?? []).map((member) => [member.user_id, member.full_name]))
  return { orders: withHistory(orders.data.map((row) => toOrder(row, staffNames))) }
}

const added = (before, after) => (after ?? []).slice((before ?? []).length)

// Saves what a screen changed on an order. `before` is the order as it was; `patch` is what updateOrder was given.
// Resolves to { error? }.
export async function saveOrderPatch(before, patch, userId) {
  if (patch.customer && (patch.customer.address !== before.customer.address || patch.customer.gps !== before.customer.gps)) {
    const delivery_address = { ...before.deliveryAddress, address_line: patch.customer.address, gps: patch.customer.gps || undefined }
    const { error } = await supabase.from('orders').update({ delivery_address }).eq('id', before.uuid)
    if (error) return { error }
  }

  if (patch.status && patch.status !== before.status && toDbStatus[patch.status]) {
    const { error } = await supabase.rpc('admin_set_order_status', {
      p_number: before.id,
      p_status: toDbStatus[patch.status],
      p_rider: patch.rider?.name ?? null,
      p_reason: patch.cancelReason ?? null,
    })
    if (error) return { error }
  }

  const refund = Math.round(((patch.payment?.refundedAmount ?? 0) - (before.payment.refundedAmount ?? 0)) * 100) / 100
  if (patch.payment && refund > 0) {
    const { error } = await supabase.rpc('admin_record_refund', { p_number: before.id, p_amount: refund, p_reason: patch.cancelReason ?? '' })
    if (error) return { error }
  }

  const events = [
    ...added(before.notes, patch.notes).map((entry) => ({ kind: 'note', message: entry.text })),
    ...added(before.activity, patch.activity).map((entry) => ({ kind: 'activity', message: entry.text })),
    ...added(before.messages, patch.messages).map((entry) => ({ kind: 'message', message: entry.text })),
  ]
  if (events.length) {
    const { error } = await supabase.from('order_events').insert(events.map((event) => ({ ...event, order_id: before.uuid, is_public: false, actor_id: userId })))
    if (error) return { error }
  }
  return {}
}

// Saves an order staff entered by hand (New WhatsApp order). Resolves to { number } or { error }.
export async function createOrder(order, { storeId, userId }) {
  // What staff chose on the New order screen: the option's name and the fee the settings give it.
  const method = { label: order.deliveryInfo?.label ?? deliveryMethods[order.delivery]?.label ?? 'Standard', fee: order.deliveryInfo?.fee ?? 0 }
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const saved = await supabase
    .from('orders')
    .insert({
      store_id: storeId,
      channel: 'whatsapp',
      status: toDbStatus[order.status] ?? 'new',
      payment_status: order.payment.status,
      payment_method: order.payment.method,
      payment_details: order.payment.reference ? { reference: order.payment.reference } : {},
      customer_name: order.customer.name,
      customer_phone: order.customer.phone,
      delivery_code: order.delivery,
      delivery_name: method.label,
      delivery_address: { recipient_name: order.customer.name, phone: order.customer.phone, region: order.customer.region, city: order.customer.area, address_line: order.customer.address },
      subtotal,
      delivery_fee: method.fee,
      total: subtotal + method.fee,
      created_by: userId,
    })
    .select('id, number')
    .single()
  if (saved.error) return { error: saved.error }

  const items = await supabase.from('order_items').insert(
    order.items.map((item, index) => ({ order_id: saved.data.id, product_id: item.productId ?? null, variant_id: item.variantId ?? null, image_path: imagePathOf(item.image) ?? null, name: item.name, sku: item.sku ?? null, options: item.options ?? null, unit_price: item.price, quantity: item.qty, position: index + 1 })),
  )
  if (items.error) {
    // An order with no lines is of no use: take it back out.
    await supabase.from('orders').delete().eq('id', saved.data.id)
    return { error: items.error }
  }
  // Hold the items, as an order placed on the site does.
  const held = await supabase.rpc('admin_hold_stock', { p_order: saved.data.id })
  if (held.error) console.error('Could not hold the stock for the order', held.error)
  const events = [{ kind: 'placed', message: 'Order entered from a WhatsApp chat', is_public: true }, ...(order.messages ?? []).map((entry) => ({ kind: 'message', message: entry.text, is_public: false }))]
  await supabase.from('order_events').insert(events.map((event) => ({ ...event, order_id: saved.data.id, actor_id: userId })))
  return { number: saved.data.number }
}

// What to tell staff when a change could not be saved. The database functions raise plain sentences (code P0001).
export const saveMessage = (error) => (error?.code === 'P0001' && error.message ? error.message : 'That change couldn’t be saved. Check your connection and try again.')
