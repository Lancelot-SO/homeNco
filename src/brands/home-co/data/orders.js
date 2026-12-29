// Mock order data for the payment and order-confirmation screens. Replace with Supabase queries in the backend phase.
import wokPhoto from '../assets/images/cream-dutch-oven.png'
import tumblersPhoto from '../assets/images/order-item-tumblers.png'
import utensilsPhoto from '../assets/images/utensil-set-collection.png'
import { lineDetail, oftenBoughtTogether } from './basket'
import { getDeliveryOption, getPaymentOption, needsApproval } from './checkout'

const pad = (value) => String(value).padStart(2, '0')
const lastFour = (value = '') => value.replace(/\D/g, '').slice(-4)

// Mobile-money wallets. `details.payment.network` may hold an id or a display name, so match loosely.
const networks = [
  { match: /mtn/i, label: 'MTN MoMo', article: 'an', approvalHint: 'Dial *170# → My Wallet → My Approvals' },
  { match: /telecel|vodafone/i, label: 'Telecel Cash', article: 'a' },
  { match: /\bat\b|airtel|tigo/i, label: 'AT Money', article: 'a' },
]
export const momoNetwork = (network = '') => networks.find((item) => item.match.test(network)) ?? { label: network || 'MoMo', article: 'a' }

// "+233 •• ••• 4567": only the last four digits of a phone number are shown.
export const maskedPhone = (phone = '') => (lastFour(phone).length === 4 ? `+233 •• ••• ${lastFour(phone)}` : '')

// "MTN MoMo ···· 4567". Card details are never kept on an order, so a card payment is just "Card".
export const paymentLabel = (payment = {}) => {
  if (payment.method === 'momo') return [momoNetwork(payment.network).label, lastFour(payment.momoNumber) && `···· ${lastFour(payment.momoNumber)}`].filter(Boolean).join(' ')
  return getPaymentOption(payment)?.shortName ?? '—'
}

// Short name of the method for the "Try … again" button.
export const paymentShortName = (payment = {}) => ({ momo: 'MoMo', card: 'card' })[payment.method] ?? ''

// Why a payment failed: `reason` comes from the payment dialog through router state.
export const failureReasons = {
  timeout: 'The MoMo prompt expired before it was approved.',
  declined: 'Your bank declined the payment.',
  generic: 'We couldn’t complete the payment.',
}
export const failureMessage = (reason) => failureReasons[reason] ?? failureReasons.generic

export const commonFailureReasons = {
  momo: ['The prompt timed out (it lasts about 2 minutes)', 'Not enough balance in the wallet', 'Wrong PIN entered three times', 'Network delay on the mobile network'],
  card: ['The verification code was wrong or had expired', 'Not enough funds on the card', 'The card isn’t enabled for online payments', 'Your bank blocked the payment'],
}

// "22 Nov · 4:12pm" and "Thu 26 Nov"
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const stamp = (date) => `${date.getDate()} ${months[date.getMonth()]} · ${date.getHours() % 12 || 12}:${pad(date.getMinutes())}${date.getHours() < 12 ? 'am' : 'pm'}`
const dayLabel = (date) => `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`

// Days from ordering to arrival for each delivery option id.
const deliveryDays = { 'same-day': 0, standard: 3, express: 2 }
export const deliveryDate = (order) => {
  if (order.arrives) return order.arrives
  const date = new Date(order.placedAt)
  date.setDate(date.getDate() + (deliveryDays[order.details?.delivery?.method] ?? deliveryDays.standard))
  return dayLabel(date)
}

// "Standard (free)"
export const deliveryLabel = (order, fee) => {
  const option = getDeliveryOption(order.details?.delivery?.method, order.subtotal)
  return `${option?.name ?? 'Standard'} (${fee > 0 ? `GHS ${fee}` : 'free'})`
}

// Bank transfers and USSD payments are made after the order is placed.
export const isPaid = (order) => needsApproval(order.details?.payment)

// Delivery timeline for a freshly placed order: [{ id, label, note, state: 'done' | 'current' | 'pending' }]
export const orderTimeline = (order) => {
  const placed = new Date(order.placedAt)
  const paidAt = new Date(placed.getTime() + 60_000)
  const paid = isPaid(order)
  return [
    { id: 'placed', label: 'Order placed', note: stamp(placed), state: 'done' },
    paid
      ? { id: 'payment', label: 'Payment confirmed', note: stamp(paidAt), state: 'done' }
      : { id: 'payment', label: 'Awaiting payment', note: 'We’ll confirm when it arrives', state: 'current' },
    paid ? { id: 'packed', label: 'Packed', note: 'Packing now', state: 'current' } : { id: 'packed', label: 'Packed', note: '—', state: 'pending' },
    { id: 'out', label: 'Out for delivery', note: '—', state: 'pending' },
    { id: 'delivered', label: 'Delivered', note: '—', state: 'pending' },
  ]
}

// "Stainless · 32cm · Qty 1"
export const orderLineSpec = (line) => [...lineDetail(line).attributes.slice(0, 2), `Qty ${line.quantity}`].join(' · ')

// The numbers of a completed order. The review page passes total, discount and delivery; older or
// partial orders fall back to what can be worked out from the lines.
export const orderTotals = (order) => {
  const subtotal = order.subtotal ?? order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = typeof order.discount === 'number' ? order.discount : order.promo?.percent ? (subtotal * order.promo.percent) / 100 : 0
  const delivery = typeof order.delivery === 'number' ? order.delivery : (order.details?.delivery?.fee ?? 0)
  return { subtotal, discount, delivery, total: order.total ?? subtotal - discount + delivery }
}

// Shown on /checkout/confirmation when it is opened without a completed order.
export const mockOrder = {
  id: 'HC-10482',
  placedAt: '2026-11-22T16:12:00',
  arrives: 'Thu 26 Nov',
  items: [
    { key: 'honeycomb-stainless-wok|32cm', slug: 'honeycomb-stainless-wok', name: 'Honeycomb Stainless Wok', price: 680, image: wokPhoto, option: '32cm', quantity: 1, to: '/products/honeycomb-stainless-wok' },
    { key: 'silicone-utensil-set', slug: 'silicone-utensil-set', name: 'Silicone Utensil Set', price: 230, image: utensilsPhoto, quantity: 1, to: '/products/silicone-utensil-set' },
    { key: 'ribbed-tumblers-set-of-4', slug: 'ribbed-tumblers-set-of-4', name: 'Ribbed Tumblers, Set of 4', price: 145, image: tumblersPhoto, quantity: 1, to: '/products/ribbed-tumblers-set-of-4' },
  ],
  subtotal: 1055,
  promo: { code: 'HOMECO10', percent: 10 },
  discount: 105.5,
  delivery: 0,
  total: 949.5,
  details: {
    mode: 'guest',
    contact: { name: 'Ama Mensah', phone: '+233 24 123 4567', email: 'ama.mensah@gmail.com' },
    delivery: { method: 'standard', region: '', city: 'Accra', gps: 'GA-492-7413', address: 'No. 14 Lagos Avenue, near A&C Mall, East Legon', notes: '', fee: 0 },
    payment: { method: 'momo', network: 'mtn', momoNumber: '024 123 4567' },
  },
}

export const referral = {
  title: 'Give GHS 50, get GHS 50',
  text: 'Share your link on WhatsApp. When a friend places their first order, you both get GHS 50 off.',
  message: 'I just ordered from HOME & CO. Use my link for GHS 50 off your first order:',
}

export const youMightAlsoLike = oftenBoughtTogether
