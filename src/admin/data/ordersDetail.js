import { formatGhsExact, orderDelivery, orderSummary } from './orders'

// The label staff actions stamp on an order (the mock has no clock: "today" is 28 Nov 2026).
export const nowLabel = 'Today, just now'

// "Today, 1:15pm" → "Today, 1:16pm": Paystack confirms a minute after the order is placed.
const minuteLater = (placed) => {
  const match = /^(.*, )(\d{1,2}):(\d{2})(am|pm)$/.exec(placed)
  if (!match || match[3] === '59') return placed
  return `${match[1]}${match[2]}:${String(Number(match[3]) + 1).padStart(2, '0')}${match[4]}`
}

const paid = (order) => order.payment.status === 'paid' || order.payment.status === 'refunded'

// How many of the five delivery steps are behind the order.
const reached = (order) => {
  switch (order.status) {
    case 'paid':
      return 2
    case 'packed':
      return 3
    case 'out-for-delivery':
      return 4
    case 'delivered':
    case 'return-requested':
      return 5
    default:
      // New, on hold and cancelled orders have got as far as their payment.
      return paid(order) ? 2 : 1
  }
}

const waiting = (order) => ({
  1: order.payment.status === 'failed' ? 'Payment failed' : 'Waiting for the customer to pay',
  2: order.status === 'new' ? 'Accept and pack to continue' : 'Pack the order to continue',
  3: 'Assign a rider to continue',
  4: order.rider ? `With ${order.rider.name}` : 'On the way',
})

// The Delivery progress card: each step is 'done', 'current' or 'todo', with the line under its name.
export const progressSteps = (order) => {
  const done = reached(order)
  const cancelled = order.status === 'cancelled'
  const times = [order.placed, minuteLater(order.placed), order.packedAt ?? 'Done', order.dispatchedAt ?? 'Done', order.deliveredAt ?? 'Done']
  return ['Order placed', 'Payment confirmed', 'Packed', 'Out for delivery', 'Delivered'].map((label, index) => {
    // An order can be accepted and packed before it is paid for (pay on delivery, or a payment still awaited).
    if (index === 1 && !paid(order) && !cancelled && done > 1) return { label, state: 'todo', note: waiting(order)[1] }
    if (index < done) return { label, state: 'done', note: times[index] }
    if (index === done) return cancelled ? { label, state: 'todo', note: 'Order cancelled' } : { label, state: 'current', note: waiting(order)[done] }
    return { label, state: 'todo', note: '—' }
  })
}

const firstName = (order) => order.customer.name.split(' ')[0]

// WhatsApp messages the store has sent about the order: one per step it has passed, then any sent by hand.
export const orderMessages = (order) => {
  const total = formatGhsExact(orderSummary(order).paid)
  const steps = progressSteps(order)
  const sent = [
    { text: `Hi ${firstName(order)}, thanks for your order ${order.id} from HOME & CO. We’ll message you as it moves.` },
    { text: `We’ve received your payment of ${total}. Your order is being prepared.` },
    { text: `Good news: ${order.id} is packed and waiting for its rider.` },
    { text: `${order.id} is on its way${order.rider ? ` with ${order.rider.name}` : ''}. Please keep your phone close.` },
    { text: `${order.id} has been delivered. Enjoy, and thank you for shopping with HOME & CO.` },
  ]
  const automatic = steps.flatMap((step, index) => (step.state === 'done' ? [{ ...sent[index], at: step.note === 'Done' ? order.placed : step.note }] : []))
  return [...automatic, ...(order.messages ?? [])]
}

// Everything that has happened to the order, oldest first, for the Timeline tab.
export const orderTimeline = (order) => {
  const steps = progressSteps(order)
  const delivery = orderDelivery(order)
  return [
    ...steps.flatMap((step) => (step.state === 'done' ? [{ at: step.note === 'Done' ? '' : step.note, text: step.label }] : [])),
    ...(order.rider && order.status === 'out-for-delivery' ? [{ at: order.dispatchedAt ?? '', text: `Handed to ${order.rider.name} · ${delivery.label}` }] : []),
    ...(order.status === 'return-requested' ? [{ at: '', text: 'Customer asked to return an item' }] : []),
    ...(order.payment.refundedAmount ? [{ at: order.payment.refundedAt ?? '', text: `${formatGhsExact(order.payment.refundedAmount)} refunded` }] : []),
    ...(order.status === 'cancelled' ? [{ at: order.cancelledAt ?? '', text: order.cancelReason ? `Order cancelled · ${order.cancelReason}` : 'Order cancelled' }] : []),
  ]
}

// What staff and the system did, newest first, for the Activity tab. Screens add to `order.activity` as staff act.
export const orderActivity = (order) => {
  const done = reached(order)
  const system = [
    order.source === 'WhatsApp' ? { by: 'Store owner', text: 'Entered the order from a WhatsApp chat', at: order.placed } : { by: 'Website', text: 'Order placed at checkout', at: order.placed },
    ...(paid(order) ? [{ by: 'Paystack', text: 'Payment confirmed', at: minuteLater(order.placed) }] : []),
    ...(order.notes ?? []).map((note) => ({ by: note.by, text: 'Added an internal note', at: note.at })),
    ...(done >= 3 && !order.activity?.some((entry) => entry.text.includes('packed')) ? [{ by: 'Store owner', text: 'Marked the order as packed', at: order.packedAt ?? '' }] : []),
  ]
  return [...system, ...(order.activity ?? [])].reverse()
}

export const refundReasons = ['Item faulty', 'Arrived damaged', 'Wrong item sent', 'Customer changed mind', 'Goodwill refund']
export const cancelReasons = ['Customer asked to cancel', 'Out of stock', 'Payment not received', 'Could not reach the customer', 'Duplicate order']
