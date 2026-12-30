import { orderProducts } from './orders'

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

// The change that moves a return to its next step, for updateReturn. The mock's "today" is 28 Nov.
export const today = '28 Nov'
export const advanceReturn = (entry, events = [returnNext[entry.status].event]) => ({
  status: returnNext[entry.status].status,
  timeline: [...entry.timeline, ...events.map((text) => ({ date: today, text }))],
})

export const rejectReasons = ['Outside the 7-day window', 'Item used or not in its box', 'Damage not covered', 'Customer withdrew the request']

// Days from delivery in which a return is accepted.
export const returnWindow = 7

const pickups = {
  accra: { partner: 'Store rider', earliest: 'Mon 30 Nov, 9am – 12pm', cost: 15 },
  courier: { partner: 'VIP Courier', earliest: 'Tue 1 Dec, 10am – 1pm', cost: 25 },
}

// Returns as the designs show them. `item` is how the list names the product; `product` is its full name on the return page.
// `daysSinceDelivery` is counted on the day the return was requested.
const designed = [
  {
    id: 'R-2292',
    orderId: 'HC-10491',
    customer: { name: 'Kwame Boakye', initials: 'KB' },
    item: 'Stainless Electric Kettle',
    product: orderProducts.kettle.name,
    image: orderProducts.kettle.image,
    replacement: orderProducts.kettle.noun,
    qty: 1,
    amount: 310,
    reason: 'Faulty',
    method: 'Visa ···· 4421',
    refundTime: '5–10 working days',
    status: 'requested',
    requested: '26 Nov, 4:05pm',
    delivered: '24 Nov',
    daysSinceDelivery: 2,
    quote: 'The lid doesn’t close properly, steam comes out the side. Only used twice.',
    photos: 3,
    pickup: { address: 'Asokwa, Kumasi', ...pickups.courier },
    timeline: [
      { date: '24 Nov', text: 'Delivered' },
      { date: '26 Nov', text: 'Return requested on website' },
      { date: '26 Nov', text: 'Photos uploaded (3)' },
    ],
  },
  {
    id: 'R-2291',
    orderId: 'HC-10474',
    customer: { name: 'Ama Mensah', initials: 'AM' },
    item: 'Ribbed Tumblers ×4',
    product: 'Ribbed Tumblers, Set of 4',
    replacement: 'set',
    qty: 1,
    amount: 145,
    reason: 'Arrived damaged',
    method: 'MTN MoMo',
    refundTime: 'Within 24 hours',
    status: 'pickup-booked',
    requested: '25 Nov, 10:12am',
    delivered: '23 Nov',
    daysSinceDelivery: 2,
    quote: 'Two of the four glasses were cracked when I opened the box.',
    photos: 2,
    pickup: { address: 'Adenta, Accra', ...pickups.accra },
    timeline: [
      { date: '23 Nov', text: 'Delivered' },
      { date: '25 Nov', text: 'Return requested on WhatsApp' },
      { date: '25 Nov', text: 'Photos uploaded (2)' },
      { date: '26 Nov', text: 'Return approved' },
      { date: '26 Nov', text: 'Pickup booked with the courier' },
    ],
  },
  {
    id: 'R-2290',
    orderId: 'HC-10469',
    customer: { name: 'Efua Owusu', initials: 'EO' },
    item: 'Silicone Utensil Set',
    product: 'Silicone Utensil Set',
    replacement: 'set',
    qty: 1,
    amount: 230,
    reason: 'Changed mind',
    method: 'Visa ···· 0937',
    refundTime: '5–10 working days',
    status: 'requested',
    requested: '25 Nov, 8:40am',
    delivered: '21 Nov',
    daysSinceDelivery: 4,
    quote: 'I ordered the wrong colour and would like to send it back unopened.',
    photos: 0,
    pickup: { address: 'Takoradi', ...pickups.courier },
    timeline: [
      { date: '21 Nov', text: 'Delivered' },
      { date: '25 Nov', text: 'Return requested on website' },
    ],
  },
  {
    id: 'R-2287',
    orderId: 'HC-10458',
    customer: { name: 'Kofi Asante', initials: 'KA' },
    item: 'Digital Air Fryer',
    product: orderProducts.airFryer.name,
    image: orderProducts.airFryer.image,
    replacement: orderProducts.airFryer.noun,
    qty: 1,
    amount: 1090,
    reason: 'Wrong item',
    method: 'MTN MoMo',
    refundTime: 'Within 24 hours',
    status: 'approved',
    requested: '24 Nov, 2:18pm',
    delivered: '22 Nov',
    daysSinceDelivery: 2,
    quote: 'I ordered the 5.5L but the box says 3.5L.',
    photos: 1,
    pickup: { address: 'East Legon, Accra', ...pickups.accra },
    timeline: [
      { date: '22 Nov', text: 'Delivered' },
      { date: '24 Nov', text: 'Return requested on website' },
      { date: '24 Nov', text: 'Photos uploaded (1)' },
      { date: '25 Nov', text: 'Return approved' },
    ],
  },
  {
    id: 'R-2280',
    orderId: 'HC-10431',
    customer: { name: 'Nana Ama', initials: 'NA' },
    item: '12-Piece Dinner Set',
    product: '12-Piece Dinner Set',
    replacement: 'set',
    qty: 1,
    amount: 495,
    reason: 'Arrived damaged',
    method: 'Telecel Cash',
    refundTime: 'Within 24 hours',
    status: 'refunded',
    requested: '18 Nov, 1:30pm',
    delivered: '17 Nov',
    daysSinceDelivery: 1,
    quote: 'Three plates were chipped on arrival.',
    photos: 3,
    pickup: { address: 'Spintex, Accra', ...pickups.accra },
    timeline: [
      { date: '17 Nov', text: 'Delivered' },
      { date: '18 Nov', text: 'Return requested on website' },
      { date: '18 Nov', text: 'Photos uploaded (3)' },
      { date: '19 Nov', text: 'Return approved' },
      { date: '20 Nov', text: 'Item received at the store' },
      { date: '20 Nov', text: 'Refund sent' },
    ],
  },
]

// Earlier refunded returns, so the tabs carry the counts the design shows (38 in all, 34 refunded).
const people = [
  { name: 'Abena Boateng', initials: 'AB', address: 'Asokwa, Kumasi', pickup: pickups.courier },
  { name: 'Yaw Mensah', initials: 'YM', address: 'Tema', pickup: pickups.accra },
  { name: 'Ama Darko', initials: 'AD', address: 'Osu, Accra', pickup: pickups.accra },
  { name: 'Selorm Ofori', initials: 'SO', address: 'Ho', pickup: pickups.courier },
  { name: 'Kwame Boakye', initials: 'KB', address: 'Madina, Accra', pickup: pickups.accra },
]
const goods = [
  { item: 'Electric Rice Cooker', product: orderProducts.riceCooker },
  { item: '6-Piece Knife Block', product: orderProducts.knifeBlock },
  { item: 'Laundry Basket', product: orderProducts.laundryBasket },
  { item: 'Stainless Steel Stockpot', product: orderProducts.stockpot },
  { item: 'Honeycomb Stainless Wok', product: orderProducts.wok },
]
const reasons = [
  { reason: 'Arrived damaged', quote: 'The box was dented and the item is scratched.' },
  { reason: 'Changed mind', quote: 'It is bigger than I expected. I would like to return it.' },
  { reason: 'Faulty', quote: 'It stopped working after the first use.' },
  { reason: 'Wrong item', quote: 'This is not the one I ordered.' },
]
const refundMethods = [
  { method: 'MTN MoMo', refundTime: 'Within 24 hours' },
  { method: 'Visa ···· 4421', refundTime: '5–10 working days' },
  { method: 'Telecel Cash', refundTime: 'Within 24 hours' },
  { method: 'AT Money', refundTime: 'Within 24 hours' },
]
// 33 returns from mid-October to 16 Nov, newest first.
const dayLabel = (daysBack) => (daysBack < 16 ? `${16 - daysBack} Nov` : `${47 - daysBack} Oct`)
const earlier = Array.from({ length: 33 }, (_, index) => {
  const person = people[index % people.length]
  const good = goods[(index * 2) % goods.length]
  const why = reasons[index % reasons.length]
  return {
    id: `R-${2279 - index * 3 - (index % 2)}`,
    orderId: `HC-${10420 - index * 9}`,
    customer: { name: person.name, initials: person.initials },
    item: good.item,
    product: good.product.name,
    image: good.product.image,
    replacement: good.product.noun,
    qty: 1,
    amount: good.product.price,
    ...why,
    ...refundMethods[index % refundMethods.length],
    status: 'refunded',
    requested: `${dayLabel(index)}, ${['9:20am', '12:45pm', '3:10pm', '5:55pm'][index % 4]}`,
    delivered: dayLabel(index + 1 + (index % 3)),
    daysSinceDelivery: 1 + (index % 3),
    photos: why.reason === 'Changed mind' ? 0 : 2,
    pickup: { address: person.address, ...person.pickup },
    timeline: [
      { date: dayLabel(index + 1 + (index % 3)), text: 'Delivered' },
      { date: dayLabel(index), text: 'Return requested on website' },
      { date: dayLabel(Math.max(index - 1, 0)), text: 'Return approved' },
      { date: dayLabel(Math.max(index - 3, 0)), text: 'Item received at the store' },
      { date: dayLabel(Math.max(index - 3, 0)), text: 'Refund sent' },
    ],
  }
})

export const seedReturns = [...designed, ...earlier]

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
