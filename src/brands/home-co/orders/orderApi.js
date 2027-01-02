// Talks to the database's order functions (supabase/migrations/0008_checkout_and_orders.sql) and turns
// what they return into the order and return shapes the pages use (see orders.js).
import { supabase } from '../../../shared/lib/supabase'
import { imageUrl, variantFor } from '../data/catalogue'
import { paymentLabel } from '../data/orders'

const store = 'home-co'

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
// "2026-11-26" → "Thu 26 Nov"
const dayLabel = (value) => {
  if (!value) return undefined
  const date = new Date(`${value}T12:00:00`)
  return Number.isNaN(date.getTime()) ? undefined : `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`
}

const orderStatus = { new: 'processing', accepted: 'processing', on_hold: 'processing', packed: 'packed', out_for_delivery: 'out-for-delivery', delivered: 'delivered', cancelled: 'cancelled' }
const returnStatus = { pickup_booked: 'scheduled' }
const present = (entries) => Object.fromEntries(Object.entries(entries).filter(([, value]) => value))

const toReturn = (row, order) => {
  const total = Number(row.refund_amount)
  const delivery = ['damaged', 'wrong-item'].includes(row.reason) ? Math.min(order.delivery, total) : 0
  return {
    id: row.number,
    orderId: row.order_number,
    createdAt: row.requested_at,
    status: returnStatus[row.status] ?? row.status,
    items: row.items.map((item) => ({ key: order.items.find((line) => line.itemId === item.order_item_id)?.key ?? item.order_item_id, quantity: item.quantity })),
    reason: row.reason,
    note: row.details ?? '',
    method: row.method === 'drop_off' ? 'dropoff' : 'pickup',
    refund: { items: Math.round((total - delivery) * 100) / 100, delivery, total, to: paymentLabel(order.details.payment) },
    events: present({ refunded: row.status === 'refunded' && row.resolved_at }),
    pickup: row.pickup ?? {},
    // The shopper's photos of the items, as the return pages draw them.
    photos: (row.photos ?? []).map((path, index) => ({ id: path, name: `Photo ${index + 1}`, url: supabase.storage.from(photoBucket).getPublicUrl(path).data.publicUrl })),
  }
}

export const toOrder = (row) => {
  const address = row.delivery_address ?? {}
  const payment = row.payment_details ?? {}
  const order = {
    id: row.number,
    placedAt: row.placed_at,
    arrives: dayLabel(row.expected_to),
    items: row.items.map((item) => ({
      key: item.slug ? (item.options ? `${item.slug}|${item.options}` : item.slug) : item.id,
      itemId: item.id,
      slug: item.slug ?? undefined,
      name: item.name,
      price: Number(item.unit_price),
      image: item.image_path ? imageUrl(item.image_path) : undefined,
      option: item.options ?? undefined,
      quantity: item.quantity,
      to: item.slug ? `/products/${item.slug}` : '/shop',
    })),
    subtotal: Number(row.subtotal),
    promo: row.discount_code ? { code: row.discount_code } : null,
    discount: Number(row.discount_amount),
    delivery: Number(row.delivery_fee),
    total: Number(row.total),
    credit: Number(row.credit_amount ?? 0),
    details: {
      mode: 'account',
      contact: { name: row.customer_name, phone: row.customer_phone, email: row.customer_email ?? '' },
      delivery: { method: row.delivery_code, region: address.region ?? '', city: address.city ?? '', gps: address.gps ?? '', address: address.address_line ?? '', notes: row.customer_note ?? '', fee: Number(row.delivery_fee) },
      payment: { method: row.payment_method, network: payment.network ?? '', momoNumber: payment.last4 ?? '' },
    },
    status: orderStatus[row.status] ?? 'processing',
    paymentStatus: row.payment_status,
    events: present({ payment: row.paid_at, packed: row.packed_at, out: row.dispatched_at, delivered: row.delivered_at }),
    deliveredAt: row.delivered_at ?? undefined,
    rider: row.rider ?? undefined,
    paymentRef: row.payment_reference ?? undefined,
    cancellation: row.status === 'cancelled' ? { reason: row.cancel_reason ?? '', note: row.cancel_note ?? '', at: row.cancelled_at } : undefined,
  }
  order.returns = (row.returns ?? []).map((item) => toReturn(item, order))
  order.returnId = order.returns[0]?.id
  return order
}

// The database's own messages (code P0001) are written for shoppers; anything else gets a plain one.
const call = async (name, args) => {
  let result
  try {
    result = await supabase.rpc(name, args)
  } catch {
    throw new Error('We couldn’t reach the shop. Check your connection and try again.')
  }
  if (!result.error) return result.data
  if (result.error.code === 'P0001') throw new Error(result.error.message)
  console.error(`${name} failed`, result.error)
  throw new Error(result.error.code ? 'Something went wrong on our side. Please try again.' : 'We couldn’t reach the shop. Check your connection and try again.')
}

// Sends the basket and checkout details. The database prices the order; `total` is what the shopper was shown,
// so an order is refused rather than charged differently when prices have moved.
export const placeOrder = async ({ items, promo, details, total }) => {
  const lines = items.flatMap((line) => {
    // A bundle is ordered as its items, each tagged with the bundle so checkout gives the bundle's price.
    if (line.bundle) return line.bundle.parts.map((variantId) => ({ variant_id: variantId, quantity: line.quantity, bundle: line.bundle.slug }))
    const variant = variantFor(line)
    if (!variant) throw new Error(`${line.name} can’t be ordered online yet. Remove it from your basket to continue.`)
    return { variant_id: variant.id, quantity: line.quantity }
  })
  const { contact, delivery, payment } = details
  const row = await call('place_order', {
    p_order: {
      store,
      items: lines,
      discount_code: promo?.code ?? null,
      expected_total: total,
      contact: { name: contact.name, phone: contact.phone, email: contact.email, whatsapp_updates: Boolean(contact.whatsappUpdates) },
      delivery: { method: delivery.method, region: delivery.region, city: delivery.city, gps: delivery.gps, address: delivery.address, notes: delivery.notes },
      // Only the wallet's network and last four digits are kept. Card details never leave the browser.
      payment: { method: payment.method, network: payment.network, last4: payment.method === 'momo' ? String(payment.momoNumber ?? '').replace(/\D/g, '').slice(-4) : '' },
    },
  })
  return toOrder(row)
}

export const fetchMyOrders = async () => (await call('my_orders')).map(toOrder)

// For visitors who are not signed in: the order number with the phone number used at checkout. Null when they do not match.
export const trackOrder = async (number, phone) => {
  const row = await call('track_order', { p_number: number, p_phone: phone })
  return row ? toOrder(row) : null
}

export const cancelOrder = async (number, { reason = '', note = '' } = {}) => toOrder(await call('cancel_my_order', { p_number: number, p_reason: reason, p_note: note }))

// request = { orderId, items: [{ key, quantity }], reason, note, method, pickup }; `order` is the order it belongs to.
// Uploads the photos chosen on the return form and attaches them to the return. A photo that fails to upload
// is left out: the return itself has already been made. Gives the return row, with the photos when any were kept.
const photoBucket = 'review-photos'
const attachPhotos = async (row, files) => {
  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  if (!userId || !files.length) return row
  const uploads = await Promise.all(
    files.map(async (file) => {
      const extension = (file.name.match(/\.([a-z0-9]{1,5})$/i)?.[1] ?? 'jpg').toLowerCase()
      const path = `${userId}/returns/${row.number}-${crypto.randomUUID()}.${extension}`
      const { error } = await supabase.storage.from(photoBucket).upload(path, file, { contentType: file.type })
      if (error) console.error('Could not upload a return photo', error)
      return error ? null : path
    }),
  )
  const paths = uploads.filter(Boolean)
  if (!paths.length) return row
  try {
    return await call('attach_return_photos', { p_number: row.number, p_paths: paths })
  } catch (failure) {
    console.error('Could not attach the return photos', failure)
    return row
  }
}

export const requestReturn = async (order, request) => {
  const created = await call('request_return', {
    p_request: {
      order_number: order.id,
      items: request.items.map((item) => ({ order_item_id: order.items.find((line) => line.key === item.key)?.itemId, quantity: item.quantity })),
      reason: request.reason,
      note: request.note ?? '',
      method: request.method,
      pickup: request.pickup ?? {},
    },
  })
  const row = await attachPhotos(created, (request.photos ?? []).map((photo) => photo.file).filter(Boolean))
  return toReturn(row, order)
}

// An applied code as the basket stores it: { code, percent | amount | freeDelivery, label }, with
// { category, categoryName } when the code is for one category's products only.
export const checkDiscount = async (code, subtotal) => {
  const row = await call('check_discount', { p_store: store, p_code: code, p_subtotal: subtotal })
  const value = Number(row.value)
  const scope = row.category ? { category: row.category, categoryName: row.category_name ?? row.category } : {}
  const on = row.category ? ` ${scope.categoryName}` : ''
  if (row.kind === 'percent') return { code: row.code, percent: value, ...scope, label: `${row.code} applied. ${value}% off${on}` }
  if (row.kind === 'amount') return { code: row.code, amount: value, ...scope, label: `${row.code} applied. GHS ${value} off${on}` }
  return { code: row.code, freeDelivery: true, ...scope, label: `${row.code} applied. Free delivery` }
}
