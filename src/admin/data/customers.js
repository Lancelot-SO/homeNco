import { formatGhs, orderStatuses, orderTotal, seedOrders } from './orders'

// Mock customers for the Customers screens. The admin's "today" is Sat 28 Nov 2026.

// A customer's id is their name as a slug, so other screens can link to /admin/customers/:id from a name alone.
export const customerId = (name) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const initialsOf = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')

export const customerStats = [
  { label: 'Total customers', value: '3,912', note: 'Across all stores', tone: 'success' },
  { label: 'New this month', value: '284', note: '↑ 22% vs October', tone: 'success' },
  { label: 'Returning customers', value: '41%', note: 'Ordered more than once', tone: 'success' },
  { label: 'Average order', value: 'GHS 612', note: '↑ GHS 38 vs October', tone: 'success' },
]

// The tags the system gives out. Anything else on a customer is a tag staff typed in, shown as a plain pill.
const knownTags = {
  vip: { label: 'VIP', tone: 'highlight' },
  whatsapp: { label: 'WhatsApp', tone: 'success' },
  international: { label: 'International', tone: 'info' },
  new: { label: 'New', tone: 'neutral' },
}
export const tagPill = (tag) => knownTags[tag] ?? { label: tag, tone: 'neutral' }

export const hasWhatsApp = (customer) => customer.tags.includes('whatsapp')
export const formatSpent = (customer) => (customer.currency ? `${customer.currency} ${customer.spent.toLocaleString('en-GB')}` : formatGhs(customer.spent))
export const firstNameOf = (customer) => customer.name.split(' ')[0]
// "Kumasi, Ashanti" → "Kumasi"; "East Legon, Accra" → "Accra".
export const cityOf = (customer) => (customer.location.endsWith('Accra') ? 'Accra' : customer.location.split(',')[0])

const paid = { label: 'Paid', tone: 'success' }
const delivered = { label: 'Delivered', tone: 'success' }
const returned = { label: 'Returned', tone: 'info' }
const failed = { label: 'Payment failed', tone: 'danger' }
const refunded = { label: 'Refunded', tone: 'neutral' }

const customer = (name, email, phone, location, region, orders, spent, lastOrder, lastOrderDaysAgo, tags, extra = {}) => ({
  id: customerId(name),
  name,
  initials: initialsOf(name),
  email,
  phone,
  location,
  region,
  orders,
  spent,
  lastOrder,
  lastOrderDaysAgo,
  tags,
  stores: ['home-co'],
  since: tags.includes('new') ? 'November 2026' : 'June 2026',
  account: true,
  address: '',
  gps: '',
  notes: [],
  ...extra,
})

// The first seven are the rows the design shows; the rest are the other people who appear in orders and payments.
const people = [
  customer('Abena Boateng', 'abena.b@example.com', '020 441 7720', 'Kumasi, Ashanti', 'Ashanti', 14, 9840, 'Today', 0, ['vip', 'whatsapp'], {
    since: 'March 2026',
    stores: ['home-co', 'nev-gray'],
    address: 'No. 7 Ahodwo Roundabout Road, near Golden Tulip, Kumasi',
    gps: 'AK-039-5521',
    notes: ['Prefers gift wrapping. Always pays by Visa. Bought for her sister in Accra twice.'],
    history: [
      { id: 'HC-10495', date: 'Today', items: 'Honeycomb Wok + 1 more', total: 864, status: paid },
      { id: 'HC-10402', date: '12 Nov', items: 'Digital Air Fryer, 5.5L', total: 1090, status: delivered },
      { id: 'HC-10377', date: '30 Oct', items: 'Laundry Basket ×2', total: 460, status: delivered },
      { id: 'HC-10290', date: '19 Sep', items: '6-Piece Knife Block', total: 640, status: returned },
    ],
  }),
  customer('Kofi Asante', 'kofi.asante@example.com', '024 555 0192', 'East Legon, Accra', 'Greater Accra', 6, 4310, 'Today', 0, ['whatsapp'], { since: 'May 2026', address: '14 Lagos Avenue, East Legon, Accra', gps: 'GA-414-9087' }),
  customer('Nana Ama', 'nana.ama@example.com', '024 900 3321', 'Spintex, Accra', 'Greater Accra', 9, 3985, 'Yesterday', 1, ['vip'], { since: 'April 2026', address: 'Behind Shell, Spintex Road', gps: 'GA-110-2287' }),
  customer('Efua Owusu', 'efua.o@example.com', '027 118 9034', 'Takoradi, Western', 'Western', 3, 1620, 'Today', 0, ['whatsapp'], { since: 'August 2026', address: '22 Beach Road, Takoradi', gps: 'WS-205-7714' }),
  customer('James Lartey', 'j.lartey@example.co.uk', '+44 7700 900412', 'London, UK', 'International', 2, 118, '12 Nov', 16, ['international'], {
    currency: 'US$',
    since: 'October 2026',
    address: 'Flat 3, 18 Mare Street, London E8',
    history: [
      { id: 'HC-10401', date: '12 Nov', items: 'Stainless Kettle, 1.7L', total: 'US$ 64.00', status: delivered },
      { id: 'HC-10344', date: '21 Oct', items: 'Laundry Basket, Leather Handles', total: 'US$ 54.00', status: delivered },
    ],
  }),
  customer('Yaw Mensah', 'yaw.mensah@example.com', '055 302 1184', 'Tema, Greater Accra', 'Greater Accra', 1, 420, 'Today', 0, ['new'], { account: false, address: 'Community 8, Tema', gps: 'GT-021-6630' }),
  customer('Ama Darko', 'ama.darko@example.com', '026 778 4409', 'Cape Coast, Central', 'Central', 5, 2240, 'Yesterday', 1, ['whatsapp'], { address: '5 Commercial Street, Cape Coast', gps: 'CC-008-1942' }),
  customer('Grace Asante', 'grace.asante@example.com', '027 440 9165', 'Labone, Accra', 'Greater Accra', 7, 5120, '26 Nov', 2, ['vip', 'whatsapp'], {
    since: 'February 2026',
    stores: ['nev-gray'],
    address: '9 Orphan Crescent, Labone, Accra',
    gps: 'GA-032-4471',
    history: [
      { id: 'HC-10485', date: '26 Nov', items: 'Stainless Steel Stockpot + 1 more', total: 1240, status: paid },
      { id: 'HC-10398', date: '10 Nov', items: 'Digital Air Fryer, 5.5L + 1 more', total: 1290, status: refunded },
    ],
  }),
  customer('Kwame Boakye', 'kwame.boakye@example.com', '050 662 7810', 'Madina, Accra', 'Greater Accra', 4, 1480, 'Yesterday', 1, ['whatsapp'], { address: 'Zongo Junction, Madina, Accra', gps: 'GM-017-3305' }),
  customer('Joseph Tetteh', 'joseph.tetteh@example.com', '050 990 1123', 'Teshie, Accra', 'Greater Accra', 3, 1310, '14 Nov', 14, ['whatsapp'], {
    basket: true,
    address: 'Tsui Bleoo Road, Teshie, Accra',
    gps: 'GZ-144-0921',
    history: [
      { id: 'HC-10479', date: '25 Nov', items: 'Digital Air Fryer, 5.5L', total: 1090, status: failed },
      { id: 'HC-10410', date: '14 Nov', items: '6-Piece Knife Block', total: 640, status: delivered },
    ],
  }),
  customer('Selorm Ofori', 'selorm.ofori@example.com', '059 210 6647', 'Ho, Volta', 'Volta', 2, 890, '18 Nov', 10, [], { account: false, basket: true, address: 'Civic Centre Road, Ho', gps: 'VH-002-5178' }),
  customer('Linda Mensah', 'linda.mensah@example.com', '055 223 4410', 'Sunyani, Bono', 'Bono', 2, 620, '25 Nov', 3, ['whatsapp'], {
    address: 'Penkwase, Sunyani',
    gps: 'BS-011-7260',
    history: [
      { id: 'HC-10478', date: '25 Nov', items: 'Laundry Basket, Leather Handles', total: 210, status: paid },
      { id: 'HC-10471', date: '24 Nov', items: 'Stainless Kettle, 1.7L', total: 310, status: delivered },
    ],
  }),
  customer('Daniel Kpodo', 'daniel.kpodo@example.com', '020 615 4478', 'Ho, Volta', 'Volta', 2, 550, '25 Nov', 3, ['whatsapp'], {
    account: false,
    address: 'Bankoe, Ho',
    gps: 'VH-019-4402',
    history: [
      { id: 'HC-10476', date: '25 Nov', items: 'Electric Rice Cooker', total: 455, status: { label: 'Awaiting payment', tone: 'warning' } },
      { id: 'HC-10431', date: '19 Nov', items: 'Laundry Basket, Leather Handles', total: 95, status: refunded },
    ],
  }),
  customer('Akua Sarpong', 'akua.sarpong@example.com', '024 118 2290', 'Kumasi, Ashanti', 'Ashanti', 1, 310, '20 Nov', 8, ['new', 'whatsapp'], {
    account: false,
    address: 'Adum, near Prempeh Assembly Hall, Kumasi',
    gps: 'AK-014-8836',
    history: [
      { id: 'HC-10486', date: '26 Nov', items: '6-Piece Knife Block', total: 640, status: failed },
      { id: 'HC-10452', date: '20 Nov', items: 'Stainless Kettle, 1.7L', total: 310, status: delivered },
    ],
  }),
  customer('Esi Owusu', 'esi.owusu@example.com', '024 331 0872', 'Tamale, Northern', 'Northern', 1, 185, '23 Nov', 5, ['new'], {
    stores: ['miss-keela'],
    address: 'Lamashegu, Tamale',
    gps: 'NT-006-2159',
    history: [{ id: 'HC-10466', date: '23 Nov', items: 'Shea Body Butter ×2', total: 185, status: refunded }],
  }),
  customer('Adwoa Frimpong', 'adwoa.frimpong@example.com', '020 884 3017', 'Koforidua, Eastern', 'Eastern', 2, 760, '14 Aug', 106, [], {
    since: 'July 2026',
    address: 'Adweso Estates, Koforidua',
    gps: 'EN-023-6694',
    history: [
      { id: 'HC-10118', date: '14 Aug', items: 'Electric Rice Cooker', total: 455, status: delivered },
      { id: 'HC-10077', date: '29 Jul', items: 'Stainless Kettle, 1.7L', total: 310, status: delivered },
    ],
  }),
]

const itemsSummary = ({ items }) => `${items[0].name}${items.length > 1 ? ` + ${items.length - 1} more` : items[0].qty > 1 ? ` ×${items[0].qty}` : ''}`

// Customers without a hand-written history get their latest orders from the orders data.
const historyFromOrders = (name) =>
  seedOrders
    .filter((order) => order.customer.name === name)
    .slice(0, 4)
    .map((order) => ({ id: order.id, date: order.placed.split(',')[0], items: itemsSummary(order), total: orderTotal(order), status: orderStatuses[order.status] }))

export const seedCustomers = people.map((entry) => ({ ...entry, history: entry.history ?? historyFromOrders(entry.name) }))

export const customerTabs = [
  { id: 'all', label: 'All', matches: () => true },
  { id: 'returning', label: 'Returning', matches: (entry) => entry.orders > 1 },
  { id: 'new', label: 'New', matches: (entry) => entry.tags.includes('new') },
  { id: 'whatsapp', label: 'WhatsApp updates on', matches: hasWhatsApp },
  { id: 'account', label: 'Has an account', matches: (entry) => entry.account },
]

export const customerSorts = [
  { value: 'spent', label: 'Total spent', compare: (a, b) => b.spent - a.spent },
  { value: 'orders', label: 'Orders', compare: (a, b) => b.orders - a.orders },
  { value: 'recent', label: 'Last order', compare: (a, b) => a.lastOrderDaysAgo - b.lastOrderDaysAgo },
  { value: 'name', label: 'Name', compare: (a, b) => a.name.localeCompare(b.name) },
]

export const customersCsvRows = (customers) => [
  ['Name', 'Email', 'Phone', 'Location', 'Orders', 'Spent', 'Last order', 'Tags'],
  ...customers.map((entry) => [entry.name, entry.email, entry.phone, entry.location, entry.orders, formatSpent(entry), entry.lastOrder, entry.tags.map((tag) => tagPill(tag).label).join('; ')]),
]

// Rules a new segment can be built from. Counts for these come from the customers in the list.
export const segmentRules = [
  { value: 'spent-1000', label: 'Spent over GHS 1,000', matches: (entry) => !entry.currency && entry.spent > 1000 },
  { value: 'whatsapp', label: 'WhatsApp updates on', matches: hasWhatsApp },
  { value: 'account', label: 'Has an account', matches: (entry) => entry.account },
  { value: 'accra', label: 'Delivery area is Accra', matches: (entry) => entry.region === 'Greater Accra' },
  { value: 'once', label: 'Ordered only once', matches: (entry) => entry.orders === 1 },
]

// The designed segments. `count` is the size across the whole customer base; `matches` picks the same people out of the mock list.
export const seedSegments = [
  { id: 'big-spenders', name: 'Big spenders', count: 184, rule: 'Spent over GHS 3,000 in 12 months', action: 'Send offer', matches: (entry) => !entry.currency && entry.spent > 3000 },
  { id: 'new-this-month', name: 'New this month', count: 312, rule: 'First order in November', action: 'Send welcome', matches: (entry) => entry.tags.includes('new') },
  { id: 'lapsed-90-days', name: 'Haven’t ordered in 90 days', count: 641, rule: 'Last order before 30 Aug', action: 'Win them back', matches: (entry) => entry.lastOrderDaysAgo >= 90 },
  { id: 'kumasi', name: 'Kumasi customers', count: 208, rule: 'Delivery area is Kumasi', action: 'Send offer', matches: (entry) => entry.location.includes('Kumasi') },
  { id: 'nev-gray', name: 'Nev Gray shoppers', count: 96, rule: 'Bought from Nev Gray', action: 'Send offer', matches: (entry) => entry.stores.includes('nev-gray') },
  { id: 'left-a-basket', name: 'Left a basket', count: 47, rule: 'Basket over GHS 200, no order in 3 days', action: 'Send reminder', matches: (entry) => Boolean(entry.basket) },
]

// WhatsApp message starters. `text({ firstName, city })` fills in what is known about who it goes to.
export const messageTemplates = [
  { id: 'order-update', label: 'Order update', text: ({ firstName }) => `Hi ${firstName}, a quick update on your HOME & CO. order: it is packed and will be on its way soon. We will message you again when the rider sets off.` },
  {
    id: 'back-in-stock',
    label: 'Back in stock',
    text: ({ firstName, city }) => `Hi ${firstName}, good news: the Honeycomb Stainless Wok (32cm) you asked about is back in stock. Order here before Friday and delivery${city ? ` to ${city}` : ''} is free: homeandco.com.gh/p/honeycomb-wok`,
  },
  { id: 'review-request', label: 'Review request', text: ({ firstName }) => `Hi ${firstName}, thank you for shopping with HOME & CO. How are you finding your order? A short review helps other shoppers: homeandco.com.gh/reviews` },
  { id: 'custom', label: 'Custom', text: () => '' },
]

export const messageLimit = 1000
export const whatsAppSender = '+233 20 738 6135'
