import { formatGhs } from './orders'

// What the Customers screens share. Customers themselves are read from Supabase (see customersStore.js).
// A customer: { id, uuid, name, initials, email, phone, location, region, orders, spent, lastOrder, lastOrderDaysAgo,
//   tags, stores, since, createdAt, account, address, gps, notes: [text], history: [{ id, date, items, total, status }] }

// A customer's id is their name as a slug, so other screens can link to /admin/customers/:id from a name alone.
export const customerId = (name) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const initialsOf = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')

// The four figures above the list, worked out from the customers that were read.
export const customerStats = (customers) => {
  const now = new Date()
  const buyers = customers.filter((entry) => entry.orders > 0)
  const orders = buyers.reduce((sum, entry) => sum + entry.orders, 0)
  const spent = buyers.reduce((sum, entry) => sum + entry.spent, 0)
  const fresh = customers.filter((entry) => entry.createdAt && new Date(entry.createdAt).getMonth() === now.getMonth() && new Date(entry.createdAt).getFullYear() === now.getFullYear()).length
  return [
    { label: 'Total customers', value: customers.length.toLocaleString('en-GB'), note: 'Across all stores', tone: 'success' },
    { label: 'New this month', value: fresh.toLocaleString('en-GB'), note: 'Joined or first added', tone: 'success' },
    { label: 'Returning customers', value: buyers.length ? `${Math.round((buyers.filter((entry) => entry.orders > 1).length / buyers.length) * 100)}%` : '—', note: 'Ordered more than once', tone: 'success' },
    { label: 'Average order', value: orders ? formatGhs(Math.round(spent / orders)) : '—', note: 'Cancelled orders left out', tone: 'success' },
  ]
}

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

// The segments every store starts with. Segments staff add are kept in Supabase (see customersStore.js).
// `matches` picks the people out of the customers list; the store adds each segment's `count`.
export const builtInSegments = [
  { id: 'big-spenders', name: 'Big spenders', rule: 'Spent over GHS 3,000', action: 'Send offer', matches: (entry) => !entry.currency && entry.spent > 3000 },
  { id: 'new-customers', name: 'New customers', rule: 'Joined in the last 30 days', action: 'Send welcome', matches: (entry) => entry.tags.includes('new') },
  { id: 'lapsed-90-days', name: 'Haven’t ordered in 90 days', rule: 'Last order more than 90 days ago', action: 'Win them back', matches: (entry) => entry.orders > 0 && entry.lastOrderDaysAgo >= 90 },
  { id: 'kumasi', name: 'Kumasi customers', rule: 'Delivery area is Kumasi', action: 'Send offer', matches: (entry) => entry.location.includes('Kumasi') },
  { id: 'nev-gray', name: 'Nev Gray shoppers', rule: 'Bought from Nev Gray', action: 'Send offer', matches: (entry) => entry.stores.includes('nev-gray') },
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
