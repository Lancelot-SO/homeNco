// Statuses, dates and progress steps for the order history pages. The orders come from the database (orders/orderApi.js).
//
// An order has the shape of a checkout order (see checkout/checkout.js):
//   id, placedAt, items [{ key, itemId, slug, name, price, image, option, quantity, to }], subtotal, discount, delivery, total,
//   details { contact, delivery, payment }
// plus:
//   status         'processing' | 'packed' | 'out-for-delivery' | 'delivered' | 'cancelled'
//   paymentStatus  'awaiting' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
//   arrives        "Thu 26 Nov", the promised day; arrivalWindow "1:30 – 2:30pm" once a rider has it
//   events         ISO times of the steps reached so far: { payment, packed, out, delivered }
//   rider          { name, vehicle, phone } once the order is out for delivery
//   paymentRef     the payment processor's reference
//   returns        returns opened for the order; returnId is the latest one's id
//   cancellation   { reason, note, at } on a cancelled order

// Status pills. 'return' is not an order status: it is shown while a return for a delivered order is open.
export const orderStatuses = {
  'awaiting-payment': { label: 'Awaiting payment', pill: 'bg-[#fff5db] text-[#996600]' },
  processing: { label: 'Packing your order', pill: 'bg-[#fff5db] text-[#996600]' },
  packed: { label: 'Packed', pill: 'bg-[#fff5db] text-[#996600]' },
  'out-for-delivery': { label: 'Out for delivery', pill: 'bg-[#fff5db] text-[#996600]' },
  delivered: { label: 'Delivered', pill: 'bg-[#edf7f0] text-[#027a48]' },
  cancelled: { label: 'Cancelled', pill: 'bg-[#fef3f2] text-[#b42318]' },
  returned: { label: 'Returned', pill: 'bg-[#f5f5f5] text-[#6b6b6b]' },
  return: { label: 'Return in progress', pill: 'bg-[#edf2ff] text-[#2659cc]' },
}

const closedReturn = ['refunded', 'completed', 'closed', 'cancelled', 'rejected']

const awaitingPayment = (order) => order.status === 'processing' && Boolean(order.paymentStatus) && !['paid', 'refunded', 'partially_refunded'].includes(order.paymentStatus)

// The status key to show for an order: its own status, 'awaiting-payment' until the money arrives, or 'return' while a return is open.
// `orderReturn` is what useOrders().getOrderReturn(order.id) gives (may be undefined).
export const displayStatus = (order, orderReturn) => {
  if (awaitingPayment(order)) return 'awaiting-payment'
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
  { id: 'in-progress', label: 'In progress', match: (status) => ['awaiting-payment', 'processing', 'packed', 'out-for-delivery'].includes(status) },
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

// Kept here for the order pages; the list lives in data/account.js.
export { accountTabs } from './account'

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
// An order that has not been paid for waits at the payment step.
export const orderHistoryTimeline = (order) => {
  const unpaid = awaitingPayment(order)
  const events = { placed: order.placedAt, ...order.events }
  const current = unpaid ? 'payment' : order.status in currentStep ? currentStep[order.status] : 'packed'
  const currentIndex = current ? stepOrder.indexOf(current) : stepOrder.length
  return stepOrder.map((id, index) => {
    const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'pending'
    const label = id === 'packed' && state === 'current' ? 'Packing your order' : id === 'payment' && state === 'current' ? 'Awaiting payment' : stepLabels[id]
    const note = state !== 'pending' && events[id] ? eventStamp(events[id]) : state === 'current' ? (id === 'payment' ? 'We’ll confirm when it arrives' : 'In progress') : state === 'done' ? 'Done' : '—'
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
