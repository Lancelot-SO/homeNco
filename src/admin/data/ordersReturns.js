// Return status, in the order a return moves through them. `pill` is the colour pair the Returns list uses;
// `tone` is the StatusPill tone beside the title of a return's own page.
export const returnStatuses = {
  requested: { label: 'Requested', pill: 'bg-[#fff5db] text-[#996600]', tone: 'warning' },
  approved: { label: 'Approved', pill: 'bg-[#edf2ff] text-[#2659cc]', tone: 'info' },
  'pickup-booked': { label: 'Pickup booked', pill: 'bg-[#edf2ff] text-[#2659cc]', tone: 'info' },
  received: { label: 'Received', pill: 'bg-[#edf2ff] text-[#2659cc]', tone: 'info' },
  refunded: { label: 'Refunded', pill: 'bg-[#edf7f0] text-[#218c54]', tone: 'success' },
  rejected: { label: 'Rejected', pill: 'bg-[#efeeeb] text-[#5b5853]', tone: 'neutral' },
}

export const returnTabs = [{ id: 'all', label: 'All' }, ...['requested', 'approved', 'pickup-booked', 'received', 'refunded'].map((id) => ({ id, label: returnStatuses[id].label }))]

// The step a return's button takes it to. Refunded and rejected returns are finished.
export const returnNext = {
  requested: { label: 'Approve', status: 'approved', event: 'Return approved' },
  approved: { label: 'Book pickup', status: 'pickup-booked', event: 'Pickup booked with the courier' },
  'pickup-booked': { label: 'Mark received', status: 'received', event: 'Item received at the store' },
  received: { label: 'Send refund', status: 'refunded', event: 'Refund sent' },
}

// The change that moves a return to its next step, for updateReturn.
const now = new Date()
export const today = `${now.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][now.getMonth()]}`
export const advanceReturn = (entry, events = [returnNext[entry.status].event]) => ({
  status: returnNext[entry.status].status,
  timeline: [...entry.timeline, ...events.map((text) => ({ date: today, text }))],
})

export const rejectReasons = ['Outside the 7-day window', 'Item used or not in its box', 'Damage not covered', 'Customer withdrew the request']

// Days from delivery in which a return is accepted.
export const returnWindow = 7

// What the customer can get back. Store credit is worth GHS 10 more than the refund.
export const storeCreditBonus = 10
// `finish` is the button that closes the return once the item is back; `event` is what the timeline then says.
export const resolutions = (entry) => [
  { id: 'refund', title: `Refund GHS ${entry.amount.toLocaleString('en-GB')} to ${entry.method}`, detail: entry.refundTime, finish: 'Send refund', event: 'Refund sent' },
  { id: 'exchange', title: `Exchange for a new ${entry.replacement}`, detail: 'We deliver the replacement on pickup', finish: 'Send replacement', event: 'Replacement sent' },
  { id: 'credit', title: `Store credit GHS ${(entry.amount + storeCreditBonus).toLocaleString('en-GB')}`, detail: `Customer gets GHS ${storeCreditBonus} extra`, finish: 'Give store credit', event: 'Store credit added' },
]

export const returnsCsvRows = (returns) => [
  ['Return', 'Order', 'Customer', 'Item', 'Reason', 'Refund (GHS)', 'Method', 'Status', 'Requested'],
  ...returns.map((entry) => [entry.id, entry.orderId, entry.customer.name, entry.item, entry.reason, entry.amount, entry.method, returnStatuses[entry.status].label, entry.requested]),
]
