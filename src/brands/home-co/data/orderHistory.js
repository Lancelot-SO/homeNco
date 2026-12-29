// Mock past orders. Replace with Supabase queries in the backend phase.
import airFryerPhoto from '../assets/images/air-fryer.png'
import dinnerSetPhoto from '../assets/images/dinnerware.png'
import wokPhoto from '../assets/images/dutch-oven.png'
import kettlePhoto from '../assets/images/electric-kettle.png'
import fryingPanPhoto from '../assets/images/frying-pan.png'
import tumblersPhoto from '../assets/images/ribbed-tumblers.png'
import riceCookerPhoto from '../assets/images/rice-cooker.png'
import stockpotPhoto from '../assets/images/stockpot.jpg'
import utensilsPhoto from '../assets/images/utensil-set.png'
import { mockOrder } from './orders'

const line = (slug, name, price, image, { option, quantity = 1 } = {}) => ({
  key: option ? `${slug}|${option}` : slug,
  slug,
  name,
  price,
  image,
  option,
  quantity,
  to: `/products/${slug}`,
})

// The mock account's saved details; every past order went to the same address.
const { contact } = mockOrder.details
const delivery = mockOrder.details.delivery
const momo = mockOrder.details.payment

// Newest first. Each order has the shape of a checkout order (see checkout/checkout.js):
//   id, placedAt, items [{ key, slug, name, price, image, option, quantity, to }], subtotal, discount, delivery, total,
//   details { contact, delivery, payment }
// plus:
//   status        'processing' | 'packed' | 'out-for-delivery' | 'delivered' | 'cancelled' | 'returned'
//   arrives       "Thu 26 Nov", the promised day; arrivalWindow "1:30 – 2:30pm" once a rider has it
//   events        ISO times of the steps reached so far: { payment, packed, out, delivered }
//   rider         { name, vehicle } once the order is out for delivery
//   paymentRef    the payment processor's reference
//   reviewed      true once the customer has reviewed the order (the list then offers "View details" instead of "Write a review")
//   returnId      id of a return opened for the order (see data/returns.js); the order stays 'delivered' while it runs
// A cancelled order also carries cancellation { reason, note, at } (added by useOrders().cancelOrder).
export const orderHistory = [
  {
    ...mockOrder,
    // Same three lines as the confirmation page's order, with the photos the order screens draw.
    items: mockOrder.items.map((item, index) => ({ ...item, image: [wokPhoto, utensilsPhoto, tumblersPhoto][index] })),
    status: 'out-for-delivery',
    arrivalWindow: '1:30 – 2:30pm',
    events: { payment: '2026-11-22T16:13:00', packed: '2026-11-23T11:05:00', out: '2026-11-24T09:40:00' },
    rider: { name: 'Yaw Asante', vehicle: 'Motorbike GR 2241-24' },
    paymentRef: 'PSK_8c1d02e',
  },
  {
    id: 'HC-10311',
    placedAt: '2026-10-02T10:24:00',
    arrives: 'Mon 5 Oct',
    items: [line('electric-rice-cooker', 'Electric Rice Cooker', 455, riceCookerPhoto)],
    subtotal: 455,
    discount: 0,
    delivery: 0,
    total: 455,
    details: { mode: 'account', contact, delivery, payment: momo },
    status: 'delivered',
    events: { payment: '2026-10-02T10:25:00', packed: '2026-10-03T09:15:00', out: '2026-10-05T08:50:00', delivered: '2026-10-05T12:32:00' },
    rider: { name: 'Kojo Antwi', vehicle: 'Motorbike GT 7712-23' },
    paymentRef: 'PSK_51b7e9a',
  },
  {
    id: 'HC-10276',
    placedAt: '2026-09-18T18:41:00',
    arrives: 'Mon 21 Sep',
    items: [
      line('stainless-electric-kettle', 'Stainless Electric Kettle', 310, kettlePhoto),
      line('ribbed-tumblers-set-of-4', 'Ribbed Tumblers, Set of 4', 145, tumblersPhoto),
    ],
    subtotal: 455,
    discount: 0,
    delivery: 0,
    total: 455,
    details: { mode: 'account', contact, delivery, payment: { method: 'card', network: '' } },
    status: 'delivered',
    returnId: 'R-2291',
    events: { payment: '2026-09-18T18:42:00', packed: '2026-09-19T10:02:00', out: '2026-09-21T09:12:00', delivered: '2026-09-21T13:47:00' },
    rider: { name: 'Yaw Asante', vehicle: 'Motorbike GR 2241-24' },
    paymentRef: 'PSK_2f90c44',
  },
  {
    id: 'HC-10107',
    placedAt: '2026-07-14T13:05:00',
    arrives: 'Fri 17 Jul',
    items: [
      line('digital-air-fryer', 'Digital Air Fryer, 5.5L', 1090, airFryerPhoto),
      line('stainless-electric-kettle', 'Stainless Electric Kettle', 349, kettlePhoto),
    ],
    subtotal: 1439,
    discount: 0,
    delivery: 0,
    total: 1439,
    details: { mode: 'account', contact, delivery, payment: momo },
    status: 'delivered',
    events: { payment: '2026-07-14T13:06:00', packed: '2026-07-15T09:30:00', out: '2026-07-17T08:20:00', delivered: '2026-07-17T11:58:00' },
    rider: { name: 'Kojo Antwi', vehicle: 'Motorbike GT 7712-23' },
    paymentRef: 'PSK_a04d7c1',
  },
  {
    id: 'HC-10044',
    placedAt: '2026-06-03T09:48:00',
    arrives: 'Sat 6 Jun',
    items: [
      line('12-piece-dinner-set', '12-Piece Dinner Set', 495, dinnerSetPhoto),
      line('ribbed-tumblers-set-of-4', 'Ribbed Tumblers, Set of 4', 145, tumblersPhoto),
      line('silicone-utensil-set', 'Silicone Utensil Set', 230, utensilsPhoto),
      line('non-stick-frying-pan-28cm', 'Non-Stick Frying Pan, 28cm', 235, fryingPanPhoto),
    ],
    subtotal: 1105,
    discount: 0,
    delivery: 0,
    total: 1105,
    details: { mode: 'account', contact, delivery, payment: { ...momo, network: 'telecel', momoNumber: '020 555 0182' } },
    status: 'delivered',
    reviewed: true,
    events: { payment: '2026-06-03T09:49:00', packed: '2026-06-04T10:10:00', out: '2026-06-06T09:05:00', delivered: '2026-06-06T14:21:00' },
    rider: { name: 'Yaw Asante', vehicle: 'Motorbike GR 2241-24' },
    paymentRef: 'PSK_77e1b3d',
  },
  {
    id: 'HC-10012',
    placedAt: '2026-04-21T15:30:00',
    arrives: 'Fri 24 Apr',
    items: [line('stainless-steel-stockpot', 'Stainless Steel Stockpot', 680, stockpotPhoto)],
    subtotal: 680,
    discount: 0,
    delivery: 0,
    total: 680,
    details: { mode: 'account', contact, delivery, payment: momo },
    status: 'delivered',
    reviewed: true,
    events: { payment: '2026-04-21T15:31:00', packed: '2026-04-22T09:44:00', out: '2026-04-24T08:35:00', delivered: '2026-04-24T12:10:00' },
    rider: { name: 'Kojo Antwi', vehicle: 'Motorbike GT 7712-23' },
    paymentRef: 'PSK_c93a5f0',
  },
]

// Status pills. 'return' is not an order status: it is shown while a return for a delivered order is open.
export const orderStatuses = {
  processing: { label: 'Packing your order', pill: 'bg-[#fff5db] text-[#996600]' },
  packed: { label: 'Packed', pill: 'bg-[#fff5db] text-[#996600]' },
  'out-for-delivery': { label: 'Out for delivery', pill: 'bg-[#fff5db] text-[#996600]' },
  delivered: { label: 'Delivered', pill: 'bg-[#edf7f0] text-[#027a48]' },
  cancelled: { label: 'Cancelled', pill: 'bg-[#fef3f2] text-[#b42318]' },
  returned: { label: 'Returned', pill: 'bg-[#f5f5f5] text-[#6b6b6b]' },
  return: { label: 'Return in progress', pill: 'bg-[#edf2ff] text-[#2659cc]' },
}

const closedReturn = ['refunded', 'completed', 'closed', 'cancelled', 'rejected']

// The status key to show for an order: its own status, or 'return' while a return is open.
// `orderReturn` is what useOrders().getOrderReturn(order.id) gives (may be undefined).
export const displayStatus = (order, orderReturn) => {
  if (order.status !== 'delivered') return order.status
  if (orderReturn) return closedReturn.includes(orderReturn.status) ? 'returned' : 'return'
  return order.returnId ? 'return' : 'delivered'
}

export const orderReturnId = (order, orderReturn) => orderReturn?.id ?? order.returnId

export const isInProgress = (order) => ['processing', 'packed', 'out-for-delivery'].includes(order.status)
// The designs offer "Cancel order" until the order has been delivered.
export const canCancel = isInProgress
export const hasLeftWarehouse = (order) => order.status === 'out-for-delivery'

// Tabs above the order list; `match` gets the display status key.
export const orderFilters = [
  { id: 'all', label: 'All', match: () => true },
  { id: 'in-progress', label: 'In progress', match: (status) => ['processing', 'packed', 'out-for-delivery'].includes(status) },
  { id: 'delivered', label: 'Delivered', match: (status) => status === 'delivered' },
  { id: 'returns', label: 'Returns', match: (status) => status === 'return' || status === 'returned' },
]

// "Last 12 months" menu; `months: null` shows everything.
export const orderPeriods = [
  { id: '3m', label: 'Last 3 months', months: 3 },
  { id: '12m', label: 'Last 12 months', months: 12 },
  { id: 'all', label: 'All time', months: null },
]

export const ordersPerPage = 5

export const accountTabs = [
  { label: 'Overview', to: '/account' },
  { label: 'Orders', to: '/orders' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Addresses', to: '/account/addresses' },
  { label: 'Payments', to: '/account/payments' },
  { label: 'Settings', to: '/account/settings' },
]

export const cancellationReasons = [
  { id: 'mistake', label: 'Ordered by mistake' },
  { id: 'better-price', label: 'Found a better price' },
  { id: 'too-slow', label: 'Delivery is too slow' },
  { id: 'change-order', label: 'Want to change items or address' },
  { id: 'other', label: 'Other' },
]
export const cancellationReasonLabel = (id) => cancellationReasons.find((reason) => reason.id === id)?.label ?? id

export const returnWindowDays = 7

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad = (value) => String(value).padStart(2, '0')
const clock = (date) => `${date.getHours() % 12 || 12}:${pad(date.getMinutes())}${date.getHours() < 12 ? 'am' : 'pm'}`
const sameDay = (a, b) => a.toDateString() === b.toDateString()

// "22 Nov", "22 Nov 2026" (padded: "02 Oct 2026"), "4:12pm", "22 Nov · 4:12pm" ("Today · 9:40am" for today)
export const shortDate = (value) => {
  const date = new Date(value)
  return `${date.getDate()} ${months[date.getMonth()]}`
}
export const longDate = (value) => `${pad(new Date(value).getDate())} ${months[new Date(value).getMonth()]} ${new Date(value).getFullYear()}`
export const timeOfDay = (value) => clock(new Date(value))
export const eventStamp = (value) => {
  const date = new Date(value)
  return `${sameDay(date, new Date()) ? 'Today' : shortDate(date)} · ${clock(date)}`
}

export const itemCount = (order) => order.items.reduce((sum, item) => sum + item.quantity, 0)
export const itemCountLabel = (order) => `${itemCount(order)} ${itemCount(order) === 1 ? 'item' : 'items'}`

// Last day an item of a delivered (or soon to be delivered) order can be sent back: "3 Dec".
export const returnDeadline = (order) => {
  const from = order.events?.delivered ?? order.events?.out
  if (!from) return null
  const date = new Date(from)
  date.setDate(date.getDate() + returnWindowDays + (order.events?.delivered ? 0 : 2))
  return shortDate(date)
}

const stepOrder = ['placed', 'payment', 'packed', 'out', 'delivered']
const stepLabels = { placed: 'Order placed', payment: 'Payment confirmed', packed: 'Packed', out: 'Out for delivery', delivered: 'Delivered' }
// The step each status is working on; everything before it is done.
const currentStep = { processing: 'packed', packed: 'out', 'out-for-delivery': 'out', delivered: null, returned: null }

// Delivery progress of a past order: [{ id, label, note, state: 'done' | 'current' | 'pending' }].
// Orders placed at checkout have no `events`; their first steps are timed from `placedAt`.
export const orderHistoryTimeline = (order) => {
  const placed = new Date(order.placedAt)
  const events = { placed: order.placedAt, payment: new Date(placed.getTime() + 60_000).toISOString(), ...order.events }
  const current = order.status in currentStep ? currentStep[order.status] : 'packed'
  const currentIndex = current ? stepOrder.indexOf(current) : stepOrder.length
  return stepOrder.map((id, index) => {
    const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'pending'
    const label = id === 'packed' && state === 'current' ? 'Packing your order' : stepLabels[id]
    const note = state !== 'pending' && events[id] ? eventStamp(events[id]) : state === 'current' ? 'In progress' : '—'
    return { id, label, note, state }
  })
}

// "Arriving today, 1:30 – 2:30pm" / "Arriving Thu 26 Nov" / "Delivered 5 Oct" / "Cancelled 24 Nov"
export const arrivalLabel = (order) => {
  if (order.status === 'cancelled') return order.cancellation?.at ? `Cancelled ${shortDate(order.cancellation.at)}` : 'Cancelled'
  if (order.status === 'delivered' || order.status === 'returned') return order.events?.delivered ? `Delivered ${shortDate(order.events.delivered)}` : 'Delivered'
  if (order.status === 'out-for-delivery') return ['Arriving today', order.arrivalWindow].filter(Boolean).join(', ')
  return order.arrives ? `Arriving ${order.arrives}` : 'Arriving soon'
}
