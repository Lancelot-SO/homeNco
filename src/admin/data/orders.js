import { supabase } from '../../shared/lib/supabase'
import airFryer from '../assets/images/products/air-fryer.png'
import kettle from '../assets/images/products/kettle.png'
import knifeBlock from '../assets/images/products/knife-block.png'
import laundryBasket from '../assets/images/products/laundry-basket.png'
import riceCooker from '../assets/images/products/rice-cooker.png'
import stockpot from '../assets/images/products/stockpot.png'
import wok from '../assets/images/products/wok.png'

// Products that appear in orders. Prices are in GHS. `title` is the name without the size, for screens that show `options` beside it;
// `noun` is what a sentence calls it ("a new kettle").
export const orderProducts = {
  airFryer: { name: 'Digital Air Fryer, 5.5L', image: airFryer, price: 1090, sku: 'HC-APP-1017', options: 'Black · 5.5L', title: 'Digital Air Fryer', noun: 'air fryer' },
  wok: { name: 'Honeycomb Stainless Wok, 32cm', image: wok, price: 620, sku: 'HC-CK-0241', options: 'Stainless · 32cm', title: 'Honeycomb Stainless Wok', noun: 'wok' },
  laundryBasket: { name: 'Laundry Basket, Leather Handles', image: laundryBasket, price: 210, sku: 'HC-ST-0112', options: 'Single', noun: 'basket' },
  knifeBlock: { name: '6-Piece Knife Block', image: knifeBlock, price: 640, sku: 'HC-CK-0318', options: 'Acacia block', noun: 'knife block' },
  riceCooker: { name: 'Electric Rice Cooker', image: riceCooker, price: 455, sku: 'HC-APP-1042', options: '1.8L', noun: 'rice cooker' },
  kettle: { name: 'Stainless Kettle, 1.7L', image: kettle, price: 310, sku: 'HC-APP-1008', options: 'Stainless · 1.7L', title: 'Stainless Kettle', noun: 'kettle' },
  stockpot: { name: 'Stainless Steel Stockpot', image: stockpot, price: 680, sku: 'HC-CW-0311', options: '32cm', noun: 'stockpot' },
}

// `price` overrides the catalogue price when the customer paid something else.
const line = (product, qty = 1, price) => ({ ...orderProducts[product], qty, ...(price ? { price } : {}) })

// Order status, in the order an order moves through them. `tone` is a StatusPill tone.
export const orderStatuses = {
  new: { label: 'New', tone: 'highlight' },
  // The key is 'paid' from the designs; the order has been accepted, whether or not it is paid (see paymentPill).
  paid: { label: 'Accepted', tone: 'success' },
  packed: { label: 'Packed', tone: 'neutral' },
  'on-hold': { label: 'On hold', tone: 'neutral' },
  'out-for-delivery': { label: 'Out for delivery', tone: 'info' },
  delivered: { label: 'Delivered', tone: 'success' },
  'return-requested': { label: 'Return requested', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

// Payment state plus how the customer paid (MoMo, Card, Telecel, AT).
export const paymentPill = ({ payment }) => {
  if (payment.status === 'failed') return { label: 'Payment failed', tone: 'danger' }
  if (payment.status === 'refunded') return { label: `Refunded · ${payment.method}`, tone: 'neutral' }
  if (payment.status === 'awaiting') return { label: `Awaiting · ${payment.method}`, tone: 'warning' }
  return { label: `Paid · ${payment.method}`, tone: 'success' }
}

export const orderTotal = (order) => order.total ?? order.items.reduce((sum, item) => sum + item.price * item.qty, 0)
export const formatGhs = (amount) => `GHS ${amount.toLocaleString('en-GB', { maximumFractionDigits: 2 })}`
// "Qty 2" for a single line, "+1 more item" when there are several.
export const itemsNote = ({ items }) => (items.length > 1 ? `+${items.length - 1} more item${items.length > 2 ? 's' : ''}` : `Qty ${items[0].qty}`)

// The customers in the designs. `region` and the address lines are what the filters, order page and packing slip read.
const customers = {
  kofi: { name: 'Kofi Asante', initials: 'KA', phone: '024 555 0192', area: 'East Legon, Accra', region: 'Greater Accra', email: 'kofi.asante@example.com', address: '14 Lagos Avenue, near A&C Mall, East Legon, Accra', gps: 'GA-492-7413', history: '6 orders · since Jan 2026' },
  abena: { name: 'Abena Boateng', initials: 'AB', phone: '020 441 7720', area: 'Kumasi', district: 'Asokwa, Kumasi', region: 'Ashanti', email: 'abena.b@example.com', address: 'No. 7 Ahodwo Roundabout Road, near Golden Tulip, Kumasi', gps: 'AK-039-5521', history: '4 orders · since Mar 2026' },
  yaw: { name: 'Yaw Mensah', initials: 'YM', phone: '055 302 1184', area: 'Tema', region: 'Greater Accra', email: 'yaw.mensah@example.com', address: 'Hse 22, Community 25, off Dawhenya Road, Tema', gps: 'GT-301-8842', history: '2 orders · since Sep 2026' },
  efua: { name: 'Efua Owusu', initials: 'EO', phone: '027 118 9034', area: 'Takoradi', region: 'Western', email: 'efua.owusu@example.com', address: '5 Beach Road, opposite Market Circle, Takoradi', gps: 'WS-112-3381', history: '3 orders · since Jun 2026' },
  nana: { name: 'Nana Ama', initials: 'NA', phone: '024 900 3321', area: 'Spintex, Accra', region: 'Greater Accra', email: 'nana.ama@example.com', address: 'Behind Shell, Spintex Road', gps: 'GA-110-2287', history: '4 orders · since Feb 2026' },
  kwame: { name: 'Kwame Boakye', initials: 'KB', phone: '050 662 7810', area: 'Madina, Accra', region: 'Greater Accra', email: 'kwame.boakye@example.com', address: '31 Zongo Junction Road, Madina, Accra', gps: 'GM-027-6190', history: '2 orders · since Aug 2026' },
  ama: { name: 'Ama Darko', initials: 'AD', phone: '026 778 4409', area: 'Osu, Accra', region: 'Greater Accra', email: 'ama.darko@example.com', address: '9 Oxford Street, above Koala, Osu, Accra', gps: 'GA-081-5507', history: '5 orders · since Nov 2025' },
  selorm: { name: 'Selorm Ofori', initials: 'SO', phone: '059 210 6647', area: 'Ho', region: 'Volta', email: 'selorm.ofori@example.com', address: '2 Civic Centre Road, near Ho Polytechnic, Ho', gps: 'VH-004-1128', history: '1 order · since Nov 2026' },
}

// Orders as the designs show them. `daysAgo` counts back from the admin's "today" (28 Nov 2026).
// Optional extras the order page reads: `discount`, `delivery` (a key of deliveryMethods), `note` (from the customer),
// `notes` (internal), `rider`, `firstTime`, `packedAt`.
const designed = [
  { id: 'HC-10496', placed: 'Today, 2:41pm', daysAgo: 0, customer: customers.kofi, items: [line('airFryer')], payment: { status: 'paid', method: 'MoMo' }, status: 'new', firstTime: true },
  {
    id: 'HC-10495',
    placed: 'Today, 1:15pm',
    daysAgo: 0,
    customer: customers.abena,
    items: [line('wok', 1, 680), line('laundryBasket', 1, 230)],
    total: 910,
    discount: { code: 'HOMECO10', amount: 91 },
    payment: { status: 'paid', method: 'Card', reference: 'PSK_7f2a91c', paidOn: '28 Nov 2026, 1:16pm' },
    status: 'packed',
    packedAt: 'Today, 2:05pm',
    note: 'Please gift wrap the wok.',
    notes: [{ text: 'Customer asked for gift wrapping on the wok. Called to confirm Kumasi address.', by: 'Store owner', at: 'Today, 1:40pm' }],
  },
  { id: 'HC-10494', placed: 'Today, 12:02pm', daysAgo: 0, customer: customers.yaw, items: [line('laundryBasket', 2)], payment: { status: 'awaiting', method: 'Telecel' }, status: 'on-hold' },
  { id: 'HC-10493', placed: 'Today, 10:47am', daysAgo: 0, customer: customers.efua, items: [line('knifeBlock')], payment: { status: 'paid', method: 'AT' }, status: 'out-for-delivery', rider: { name: 'VDS Courier', initials: 'VC' } },
  { id: 'HC-10492', placed: 'Yesterday, 6:20pm', daysAgo: 1, customer: customers.nana, items: [line('riceCooker')], payment: { status: 'paid', method: 'MoMo' }, status: 'delivered' },
  { id: 'HC-10491', placed: 'Yesterday, 4:05pm', daysAgo: 1, customer: customers.kwame, items: [line('kettle')], delivery: 'pickup', payment: { status: 'paid', method: 'Card' }, status: 'return-requested', note: 'I will collect it after work.' },
  { id: 'HC-10490', placed: 'Yesterday, 11:30am', daysAgo: 1, customer: customers.ama, items: [line('stockpot')], payment: { status: 'paid', method: 'MoMo' }, status: 'delivered' },
  { id: 'HC-10489', placed: '26 Nov, 3:12pm', daysAgo: 2, customer: customers.selorm, items: [line('airFryer', 2)], payment: { status: 'failed', method: 'Telecel' }, status: 'cancelled' },
]

// Older orders so the list has more than one page. They reuse the customers and products above.
const times = ['9:14am', '11:52am', '2:30pm', '4:48pm', '7:05pm']
const methods = ['MoMo', 'Card', 'MoMo', 'AT', 'Telecel']
const productKeys = Object.keys(orderProducts)
const older = Array.from({ length: 24 }, (_, index) => {
  const daysAgo = 3 + Math.floor(index / 3)
  const cancelled = index % 11 === 7
  return {
    id: `HC-${10488 - index}`,
    placed: `${28 - daysAgo} Nov, ${times[index % times.length]}`,
    daysAgo,
    customer: designed[(index * 3 + 1) % designed.length].customer,
    items: [line(productKeys[index % productKeys.length], index % 5 === 4 ? 2 : 1)],
    payment: { status: cancelled ? 'refunded' : 'paid', method: methods[index % methods.length] },
    status: cancelled ? 'cancelled' : 'delivered',
    ...(index % 6 === 2 ? { note: 'Please call before you come.' } : {}),
    ...(index % 9 === 4 ? { firstTime: true } : {}),
  }
})

export const seedOrders = [...designed, ...older]

export const orderTabs = [
  { id: 'all', label: 'All', matches: () => true },
  { id: 'new', label: 'New', matches: (order) => order.status === 'new' },
  { id: 'paid', label: 'Accepted', matches: (order) => order.status === 'paid' },
  { id: 'packed', label: 'Packed', matches: (order) => order.status === 'packed' },
  { id: 'out-for-delivery', label: 'Out for delivery', matches: (order) => order.status === 'out-for-delivery' },
  { id: 'delivered', label: 'Delivered', matches: (order) => order.status === 'delivered' },
  { id: 'returns', label: 'Returns', matches: (order) => order.status === 'return-requested', to: '/admin/orders/returns' },
  { id: 'cancelled', label: 'Cancelled', matches: (order) => order.status === 'cancelled' },
]

// The dashboard's to-do links use ?status=…; "to-pack" is what the Paid tab holds.
export const tabFromQuery = (status, fallback = 'all') => (status === 'to-pack' ? 'paid' : orderTabs.some((tab) => tab.id === status && !tab.to) ? status : fallback)

export const dateRanges = [
  { value: 'month', label: 'Last 30 days', days: 30 },
  { value: 'week', label: 'Last 7 days', days: 7 },
  { value: 'today', label: 'Today', days: 1 },
  { value: 'all', label: 'All time', days: Infinity },
]

export const paymentFilters = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'awaiting', label: 'Awaiting' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
]

export const deliveryFilters = [{ value: 'all', label: 'All' }, ...Object.entries(orderStatuses).map(([value, status]) => ({ value, label: status.label }))]

// What the row's button does next. `kind` is 'status' (moves the order on), 'notice' (a message only),
// 'assign' (opens the rider dialog) or 'link'.
export const orderAction = (order) => {
  switch (order.status) {
    case 'new':
      return { label: 'Accept', kind: 'status', status: 'paid', primary: true, notice: `${order.id} accepted. It is ready to pack.` }
    case 'paid':
      return { label: 'Mark packed', kind: 'status', status: 'packed', notice: `${order.id} marked as packed.` }
    case 'packed':
      return { label: 'Assign rider', kind: 'assign' }
    case 'on-hold':
      return { label: 'View order', kind: 'link', to: `/admin/orders/${order.id}` }
    case 'out-for-delivery':
      return { label: 'Track', kind: 'link', to: '/admin/delivery/tracking' }
    case 'return-requested':
      return { label: 'Review return', kind: 'link', to: `/admin/orders/returns/${order.id}` }
    default:
      return { label: 'View', kind: 'link', to: `/admin/orders/${order.id}` }
  }
}

export const ordersCsvRows = (orders) => [
  ['Order', 'Placed', 'Customer', 'Phone', 'Items', 'Total (GHS)', 'Payment', 'Status'],
  ...orders.map((order) => [
    order.id,
    order.placed,
    order.customer.name,
    order.customer.phone,
    order.items.map((item) => `${item.name} ×${item.qty}`).join('; '),
    orderTotal(order),
    paymentPill(order).label,
    orderStatuses[order.status].label,
  ]),
]

export const formatGhsExact = (amount) => `GHS ${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const itemCount = ({ items }) => items.reduce((sum, item) => sum + item.qty, 0)
export const itemsLabel = (order) => `${itemCount(order)} item${itemCount(order) === 1 ? '' : 's'}`

// How an order travels, by its code. `short` is the filter chip. What an order was charged and promised is on the
// order itself (`deliveryInfo`); the fees staff pick from for a new order come from the delivery settings.
export const deliveryMethods = {
  'same-day': { short: 'Same-day', label: 'Same-day' },
  standard: { short: 'Standard', label: 'Standard' },
  express: { short: 'Express', label: 'Nationwide express' },
  pickup: { short: 'Pickup', label: 'Pickup' },
}

// The delivery options a store offers, for an order staff enter by hand: [{ value, label, fee }] where `fee`
// is for a basket of `subtotal`. Read from the same settings the shop's checkout uses.
export async function loadDeliveryChoices(storeId) {
  const { data, error } = await supabase.rpc('delivery_settings', { p_store: storeId })
  if (error || !data) return []
  return (data.options ?? [])
    .filter((option) => option.is_active)
    .map((option) => ({ value: option.code, label: option.name, fee: (subtotal) => (option.fee === null ? (subtotal >= Number(data.free_from) ? 0 : Number(data.standard_fee)) : Number(option.fee)) }))
}

// An order names its method in `delivery`; otherwise it follows where the customer lives.
export const deliveryKey = (order) => order.delivery ?? (order.customer.region !== 'Greater Accra' ? 'express' : order.customer.area.includes('Accra') ? 'same-day' : 'standard')
// `deliveryInfo` is what this order was actually charged and promised (see session/ordersApi.js).
export const orderDelivery = (order) => ({ key: deliveryKey(order), ...deliveryMethods[deliveryKey(order)], ...order.deliveryInfo })

// The money lines of an order. The list's Total (`orderTotal`) is the goods; `paid` adds delivery and takes off any discount.
export const orderSummary = (order) => {
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const discount = order.discount?.amount ?? 0
  const delivery = orderDelivery(order).fee
  return { subtotal, discount, delivery, paid: subtotal - discount + delivery }
}

const methodNames = { MoMo: 'MTN MoMo', Telecel: 'Telecel Cash', AT: 'AT Money' }
export const paymentMethodLabel = ({ payment }) => (payment.method === 'Card' ? `Visa ···· ${payment.card ?? '4421'}` : (methodNames[payment.method] ?? payment.method))
// "Today, 1:15pm" → "28 Nov 2026, 1:15pm"
export const placedOn = (order) => order.placedOn ?? [`${28 - order.daysAgo} Nov 2026`, order.placed.split(', ')[1]].filter(Boolean).join(', ')
// A stable made-up Paystack reference for orders the designs give none.
export const paymentReference = (order) => order.payment.reference ?? `PSK_${((Number(order.id.replace(/\D/g, '')) * 40503) % 0xfffffff).toString(16).padStart(7, '0')}`
// Paystack keeps its 1.95% when an order is refunded.
export const paystackFee = (amount) => Math.round(amount * 1.95) / 100

// The More filters drawer. Chip values match `payment.method`, `deliveryKey` and `customer.region`.
export const filterStores = [
  { value: 'all', label: 'All stores' },
  { value: 'home-co', label: 'HOME & CO.' },
  { value: 'nev-gray', label: 'Nev Gray' },
  { value: 'miss-keela', label: 'Miss Keela' },
]
export const filterPayments = [
  { value: 'MoMo', label: 'MTN MoMo' },
  { value: 'Telecel', label: 'Telecel Cash' },
  { value: 'AT', label: 'AT Money' },
  { value: 'Card', label: 'Card' },
  { value: 'Pay on delivery', label: 'Pay on delivery' },
]
export const filterDeliveries = Object.entries(deliveryMethods).map(([value, method]) => ({ value, label: method.short }))
export const filterAreas = ['All areas', 'Greater Accra', 'Ashanti', 'Western', 'Volta']
export const noMoreFilters = { store: 'all', payments: [], deliveries: [], area: 'All areas', min: '', max: '', hasNote: false, firstTime: false }

// '' → no limit; "2,000" → 2000. Anything that is not a number is ignored.
const amountOf = (text) => {
  const amount = Number(text.replaceAll(',', ''))
  return text.trim() === '' || Number.isNaN(amount) ? null : amount
}
export const matchesMoreFilters = (filters) => (order) => {
  const total = orderTotal(order)
  const min = amountOf(filters.min)
  const max = amountOf(filters.max)
  return (
    (filters.store === 'all' || (order.store ?? 'home-co') === filters.store) &&
    (filters.payments.length === 0 || filters.payments.includes(order.payment.method)) &&
    (filters.deliveries.length === 0 || filters.deliveries.includes(deliveryKey(order))) &&
    (filters.area === 'All areas' || order.customer.region === filters.area) &&
    (min === null || total >= min) &&
    (max === null || total <= max) &&
    (!filters.hasNote || Boolean(order.note)) &&
    (!filters.firstTime || Boolean(order.firstTime))
  )
}
export const moreFilterCount = (filters) =>
  (filters.store !== 'all') + filters.payments.length + filters.deliveries.length + (filters.area !== 'All areas') + (filters.min.trim() !== '') + (filters.max.trim() !== '') + filters.hasNote + filters.firstTime

// The customer's page in the Customers section.
export const customerPath = (customer) => `/admin/customers/${customer.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
