// Copy and progress steps for /track-order. Everything about the order itself comes from the order.
// The rider card and map are still placeholders until riders are assigned from the admin.
import mapMobile from '../assets/images/track-m-map.webp'
import mapDesktop from '../assets/images/track-map.webp'
import riderPhotoMobile from '../assets/images/track-m-rider.webp'
import riderPhoto from '../assets/images/track-rider-52.png'
import { formatMoney, whatsappNumber } from './basket'
import { getPaymentOption } from './checkout'
import { deliveryDate, isPaid, momoNetwork, orderTotals } from './orders'

export const lookupCopy = {
  title: 'Track order',
  // Mobile adds " number" / " order" to these.
  orderLabelShort: 'Order',
  phoneLabelShort: 'Phone',
  submitShort: 'Track',
  empty: 'Enter your order number and the phone number used at checkout to see where your order is.',
}

export const notFoundCopy = {
  title: 'We couldn’t find that order',
  text: 'Check the order number in your confirmation email or WhatsApp message. It starts with HC- and has 5 digits, e.g. HC-10482. The phone number must match the one used at checkout.',
  textMobile: 'Order numbers start with HC- and have 5 digits, e.g. HC-10482. The phone number must match the one used at checkout.',
  retry: 'Try again',
  chat: 'Chat on WhatsApp',
}

export const support = {
  title: 'Problem with this order?',
  text: 'Our team is on WhatsApp Mon–Sat. We usually reply within 5 minutes.',
  label: 'Chat +233 20 738 6135',
}

// Opens a WhatsApp chat with the shop, mentioning the order when there is one.
export const supportLink = (orderId) =>
  `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderId ? `Hello HOME & CO., I need help with order ${orderId}.` : 'Hello HOME & CO., I need help finding my order.')}`

// The rider's numbers are placeholders.
export const rider = {
  name: 'Yaw Asante',
  firstName: 'Yaw',
  vehicle: 'Motorbike GR 2241-24',
  rating: '4.9',
  eta: '12 min',
  phone: '+233245550142',
  whatsapp: '233245550142',
  photo: riderPhoto,
  photoMobile: riderPhotoMobile,
}

export const liveMap = { desktop: mapDesktop, mobile: mapMobile }

// Used when the order doesn't carry its own delivery window.
const defaultWindow = '1:30 – 2:30pm'
const warehouse = 'our Spintex warehouse'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const clock = (date) => `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}${date.getHours() < 12 ? 'am' : 'pm'}`
const stamp = (date) => `${date.getDate()} ${months[date.getMonth()]} · ${clock(date)}`

const digits = (value = '') => String(value).replace(/\D/g, '')

// "+233 24 123 4567" → "024 123 4567"
export const localPhone = (phone = '') => {
  const local = digits(phone).replace(/^233/, '').replace(/^0/, '')
  return local.length === 9 ? `0${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}` : phone
}

// The lookup phone must be one used at checkout (contact or mobile-money number), in any format.
export const phoneMatches = (order, phone) => {
  const wanted = digits(phone).slice(-9)
  if (wanted.length < 9) return false
  const { contact, payment } = order.details ?? {}
  return [contact?.phone, payment?.momoNumber].some((known) => digits(known).slice(-9) === wanted)
}

const paymentName = (payment = {}) => (payment.method === 'momo' ? momoNetwork(payment.network).label : (getPaymentOption(payment)?.shortName ?? 'Your'))

const statusLabels = {
  processing: 'Preparing your order',
  packed: 'Packed',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
}

// How many of the five steps are finished for each status.
const stepsDone = { processing: 2, packed: 3, 'out-for-delivery': 3, delivered: 5, returned: 5 }

// Everything the tracking page shows for an order:
//   live      true while a rider is on the way (map and rider card are shown)
//   label     short status, e.g. "Out for delivery"
//   headline  [first line, second line], e.g. ["Arriving today", "1:30 – 2:30pm"]
//   meta      "HC-10482 · 3 items · GHS 949.50"
//   message   one sentence for orders that aren't on the road
//   place     short delivery address for the map pin
//   steps     the five progress steps: [{ id, label, note, state: 'done' | 'current' | 'pending' }]
//   updates   what has happened so far, newest first: [{ id, time, title, text, state: 'current' | 'done' }]
export const trackingFor = (order) => {
  const status = statusLabels[order.status] ? order.status : 'processing'
  const cancelled = status === 'cancelled'
  // Bank and USSD payments arrive after the order is placed; anything past "processing" has been paid.
  const paid = isPaid(order) || !['processing', 'cancelled'].includes(status)
  const { total } = orderTotals(order)
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const address = order.details?.delivery?.address ?? ''
  const place = address.split(',')[0].trim() || order.details?.delivery?.city || 'your address'
  const arrives = deliveryDate(order)

  const placedAt = new Date(order.placedAt)
  const paidAt = order.events?.payment ? new Date(order.events.payment) : new Date(placedAt.getTime() + 60_000)
  let packedAt = new Date(placedAt)
  if (order.events?.packed) packedAt = new Date(order.events.packed)
  else {
    packedAt.setDate(packedAt.getDate() + 1)
    packedAt.setHours(11, 5, 0, 0)
  }
  const deliveredAt = order.deliveredAt ? stamp(new Date(order.deliveredAt)) : arrives
  const cancelledAt = order.cancellation?.at ? stamp(new Date(order.cancellation.at)) : ''

  // A cancelled order stops wherever it had got to, which the mock doesn't record: keep what is certain.
  const done = cancelled ? (paid ? 2 : 1) : paid ? stepsDone[status] : 1
  const current = cancelled ? -1 : !paid ? 1 : status === 'processing' ? 2 : status === 'out-for-delivery' ? 3 : -1

  const events = [
    { id: 'placed', label: 'Order placed', time: stamp(placedAt), text: 'We’ve received your order' },
    { id: 'payment', label: 'Payment confirmed', pendingLabel: 'Awaiting payment', time: stamp(paidAt), text: `${paymentName(order.details?.payment)} payment of ${formatMoney(total)} received` },
    { id: 'packed', label: 'Packed', time: stamp(packedAt), text: 'Items checked and packed with care' },
    { id: 'out', label: 'Out for delivery', time: order.events?.out ? stamp(new Date(order.events.out)) : arrives, text: `${order.rider?.name?.split(' ')[0] ?? 'Our rider'} picked up your order from ${warehouse}` },
    { id: 'delivered', label: 'Delivered', time: deliveredAt, text: `Handed over at ${place}` },
  ]

  const steps = events.map((event, index) => {
    const reached = index < done || (index === current && event.id === 'out')
    const state = index < done ? 'done' : index === current ? 'current' : 'pending'
    const waiting = event.id === 'payment' && !paid
    const note = reached ? event.time : index === current ? (waiting ? 'We’ll confirm when it arrives' : 'Packing now') : '—'
    return { id: event.id, label: waiting ? event.pendingLabel : event.label, note, state }
  })

  const happened = events.filter((event, index) => index < done || (index === current && event.id === 'out'))
  if (cancelled) happened.push({ id: 'cancelled', label: 'Order cancelled', time: cancelledAt, text: 'This order was cancelled and won’t be delivered' })
  if (status === 'returned') happened.push({ id: 'returned', label: 'Returned', time: '', text: 'The items were sent back to us' })
  const finished = status === 'delivered' || status === 'returned'
  const updates = happened
    .reverse()
    .map((event, index) => ({ id: event.id, time: event.time, title: event.label, text: event.text, state: index === 0 && !finished ? 'current' : 'done' }))

  const headlines = {
    processing: ['Arriving', arrives],
    packed: ['Arriving', arrives],
    'out-for-delivery': ['Arriving today', order.arrivalWindow ?? order.details?.delivery?.window ?? defaultWindow],
    delivered: ['Delivered', deliveredAt],
    cancelled: ['Order cancelled', ''],
    returned: ['Order returned', ''],
  }
  const messages = {
    processing: paid ? 'We’re getting your items ready. Live tracking starts as soon as a rider picks up your order.' : 'We’ll start packing as soon as your payment arrives.',
    packed: 'Your order is packed and waiting for a rider. Live tracking starts as soon as it leaves our warehouse.',
    delivered: `Your order was delivered to ${place}. We hope you love it.`,
    cancelled: 'This order was cancelled, so there is nothing to track. Any payment goes back to the method you paid with.',
    returned: 'This order was returned to us, so there is nothing left to track.',
  }

  return {
    live: status === 'out-for-delivery',
    status,
    label: statusLabels[status],
    headline: headlines[status],
    meta: `${itemCount} ${itemCount === 1 ? 'item' : 'items'} · ${formatMoney(total)}`,
    message: messages[status],
    place,
    steps,
    updates,
  }
}
