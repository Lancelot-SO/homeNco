// Mock returns. Replace with Supabase queries in the backend phase.
import damagePhoto from '../assets/images/order-item-tumblers.png'
import { paymentLabel } from './orders'

// Why something is coming back. `fault` reasons are our mistake: the delivery fee is refunded too.
// `photo` is the label of the optional photo upload shown for that reason.
export const returnReasons = [
  { id: 'damaged', label: 'Arrived damaged or faulty', short: 'Arrived damaged', note: 'Free pickup and full refund, including delivery', mobileNote: 'Free pickup, full refund', fault: true, photo: 'Add a photo of the damage' },
  { id: 'wrong-item', label: 'Wrong item sent', short: 'Wrong item sent', fault: true, photo: 'Add a photo of what arrived' },
  { id: 'not-as-described', label: 'Not as described', short: 'Not as described', photo: 'Add a photo of the item' },
  { id: 'changed-mind', label: 'Changed my mind', short: 'Changed my mind', note: 'Item must be unused, in its original packaging', mobileNote: 'Unused, in original packaging' },
]
export const getReturnReason = (id) => returnReasons.find((reason) => reason.id === id)

export const returnWarehouse = { name: 'Spintex warehouse', address: 'HOME & CO. warehouse, Spintex Road, Accra', hours: 'Mon–Sat, 9am–5pm' }

// How the item gets back to us.
export const returnMethods = [
  { id: 'pickup', label: 'Rider pickup from your address', note: 'Free · we’ll call before arriving · next working day' },
  { id: 'dropoff', label: `Drop off at our ${returnWarehouse.name}`, note: returnWarehouse.hours },
]
export const getReturnMethod = (id) => returnMethods.find((method) => method.id === id)

// Windows offered by "Change time".
export const pickupWindows = ['Tomorrow, 10am – 1pm', 'Tomorrow, 2pm – 5pm', 'In 2 days, 10am – 1pm', 'In 2 days, 2pm – 5pm']

export const returnPolicy = {
  intro: 'Most items can be returned within 7 days of delivery. Damaged or wrong items are collected free.',
  refundTiming: 'usually within 2 working days of approval.',
  refundAfterReceipt: 'usually within 2 working days after we receive the item.',
  refundAfterReceiptShort: 'Within 2 working days of receiving the item',
  updates: 'You’ll get updates on WhatsApp.',
  packing: { pickup: 'Pack it in any box. The rider will check it before taking it.', dropoff: 'Pack it in any box and bring your return number with you.' },
  maxPhotos: 4,
}

// What comes back for the chosen lines: [{ key, quantity }] against the order's items.
// Refunds go back to the way the order was paid.
export const refundSummary = (order, selection = [], reasonId) => {
  const lines = selection
    .map(({ key, quantity }) => {
      const item = order.items?.find((line) => line.key === key)
      return item && { key, item, quantity, amount: item.price * quantity }
    })
    .filter(Boolean)
  const items = lines.reduce((sum, line) => sum + line.amount, 0)
  const fee = typeof order.delivery === 'number' ? order.delivery : (order.details?.delivery?.fee ?? 0)
  const delivery = lines.length > 0 && getReturnReason(reasonId)?.fault ? fee : 0
  return { lines, items, delivery, total: items + delivery, to: refundDestination(order) }
}

// "MTN MoMo ···· 4567"
export const refundDestination = (order) => {
  const label = order?.details?.payment ? paymentLabel(order.details.payment) : ''
  return label && label !== '—' ? label : 'your original payment method'
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const time = (date) => `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}${date.getHours() < 12 ? 'am' : 'pm'}`
// "27 Nov · 10:12am" and "27 Nov 2026"
const stamp = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : `${date.getDate()} ${months[date.getMonth()]} · ${time(date)}`
}
export const returnDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
}

// Return statuses in the order they happen. 'scheduled' reads differently for a drop-off.
const statusOrder = ['requested', 'approved', 'scheduled', 'received', 'refunded']
const stepLabels = {
  requested: 'Requested',
  approved: 'Approved',
  scheduled: { pickup: 'Pickup scheduled', dropoff: 'Ready for drop-off' },
  received: 'Received & checked',
  refunded: 'Refunded',
}
const stepLabel = (id, method) => (typeof stepLabels[id] === 'string' ? stepLabels[id] : stepLabels[id][method] ?? stepLabels[id].pickup)

export const returnStatusLabel = (item, method = item.method) => stepLabel(statusOrder.includes(item.status) ? item.status : 'requested', method)

// Progress of a return: [{ id, label, note, state: 'done' | 'current' | 'pending' }]
// `events` holds when each step happened; the pickup window stands in for the 'scheduled' step.
export const returnTimeline = (item, { method = item.method, window = item.pickup?.window } = {}) => {
  const current = Math.max(statusOrder.indexOf(item.status), 0)
  const events = { requested: item.createdAt, ...item.events }
  return statusOrder.map((id, index) => {
    const reached = index <= current
    let note = reached && events[id] ? stamp(events[id]) : '—'
    if (id === 'scheduled' && reached) note = method === 'dropoff' ? returnWarehouse.hours : (window ?? '—').replace(', ', ' · ').replace(' – ', '–')
    return { id, label: stepLabel(id, method), note, state: index < current || item.status === 'refunded' ? 'done' : index === current ? 'current' : 'pending' }
  })
}

// Returns that already exist for the mock order history:
// [{ id, orderId, createdAt, status, items: [{ key, quantity }], reason, note, method, ... }]
//   status   'requested' | 'approved' | 'scheduled' | 'received' | 'refunded'
//   reason   a returnReasons id; method: a returnMethods id
//   refund   { items, delivery, total, to } as worked out by refundSummary when the return was made
//   events   { [status]: ISO time it happened }; pickup: { window }; photos: [{ name, url }]
export const seedReturns = [
  {
    id: 'R-2291',
    orderId: 'HC-10276',
    createdAt: '2026-09-23T10:12:00',
    status: 'scheduled',
    items: [{ key: 'ribbed-tumblers-set-of-4', quantity: 1 }],
    reason: 'damaged',
    note: '',
    method: 'pickup',
    refund: { items: 145, delivery: 0, total: 145, to: 'Card' },
    events: { approved: '2026-09-23T11:40:00' },
    pickup: { window: 'Tomorrow, 10am – 1pm' },
    photos: [{ name: 'Damaged tumblers', url: damagePhoto }],
  },
]
