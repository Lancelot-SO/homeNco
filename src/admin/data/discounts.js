import { formatGhs, orderSummary } from './orders'
import { stores } from './stores'

const pad = (number) => String(number).padStart(2, '0')
// A date as the day-and-time string the form's inputs use, in the browser's own time: '2026-11-28T09:30'.
export const localStamp = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
// Today, as the day string dates are compared against.
export const todayIso = localStamp(new Date()).slice(0, 10)

export const discountTypes = [
  { id: 'percent', label: 'Percentage', hint: 'e.g. 10% off' },
  { id: 'fixed', label: 'Fixed amount', hint: 'e.g. GHS 50 off' },
  { id: 'delivery', label: 'Free delivery', hint: 'Any delivery method' },
]

export const discountCategories = [
  { value: 'all', label: 'All products' },
  { value: 'cookware', label: 'Cookware' },
  { value: 'appliances', label: 'Kitchen Appliances' },
  { value: 'cookware-appliances', label: 'Cookware and appliances' },
  { value: 'storage', label: 'Storage and laundry' },
  { value: 'tableware', label: 'Tableware' },
]

const categoryLabel = (value) => discountCategories.find((category) => category.value === value)?.label ?? 'All products'

// A discount: { uuid, code, type, value, summary, category, minOrder, firstOrder, combine, perCustomer, limit, start, end, used, on, stores }.
// They are read from and saved to Supabase (see components/discounts/DiscountsProvider.jsx).
// `start`/`end` are 'YYYY-MM-DDTHH:mm', or null for a discount that is always on.
// `limit` is the total number of uses allowed, or null for no limit.

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dayMonth = (iso) => ({ day: Number(iso.slice(8, 10)), month: months[Number(iso.slice(5, 7)) - 1] })
const shortDate = (iso) => `${dayMonth(iso).day} ${dayMonth(iso).month}`

// "1 Nov – 31 Dec", "23 – 30 Nov" within one month, "Always on" without dates.
// `repeatMonth` keeps the month on both sides ("1 Dec – 31 Dec"), as the summary card writes it.
export const datesLabel = ({ start, end }, { repeatMonth = false } = {}) => {
  if (!start && !end) return 'Always on'
  if (!end) return `From ${shortDate(start)}`
  if (!start) return `Until ${shortDate(end)}`
  const from = dayMonth(start)
  const to = dayMonth(end)
  return from.month === to.month && start.slice(0, 7) === end.slice(0, 7) && !repeatMonth ? `${from.day} – ${to.day} ${to.month}` : `${from.day} ${from.month} – ${to.day} ${to.month}`
}

const daysBetween = (from, to) => Math.round((Date.parse(`${to.slice(0, 10)}T00:00:00Z`) - Date.parse(`${from.slice(0, 10)}T00:00:00Z`)) / 86400000)

// Which tab a discount belongs to and what its status pill says. `tone` is a StatusPill tone.
export const discountStatus = (entry) => {
  if (entry.limit && entry.used >= entry.limit) return { state: 'expired', label: 'Used up', tone: 'neutral' }
  if (entry.end && entry.end.slice(0, 10) < todayIso) return { state: 'expired', label: 'Expired', tone: 'neutral' }
  const state = entry.start && entry.start.slice(0, 10) > todayIso ? 'scheduled' : 'active'
  if (!entry.on) return { state, label: 'Paused', tone: 'neutral' }
  if (state === 'scheduled') return { state, label: 'Scheduled', tone: 'info' }
  const daysLeft = entry.end ? daysBetween(todayIso, entry.end) : null
  if (daysLeft === 0) return { state, label: 'Ends today', tone: 'warning', daysLeft }
  if (daysLeft != null && daysLeft <= 7) return { state, label: `Ends in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`, tone: 'warning', daysLeft }
  return { state, label: 'Active', tone: 'success' }
}

export const discountTabs = [
  { id: 'all', label: 'All', matches: () => true },
  { id: 'active', label: 'Active', matches: (entry) => discountStatus(entry).state === 'active' },
  { id: 'scheduled', label: 'Scheduled', matches: (entry) => discountStatus(entry).state === 'scheduled' },
  { id: 'expired', label: 'Expired', matches: (entry) => discountStatus(entry).state === 'expired' },
]

// What the "Applies to" column says: the category, or the condition when the whole catalogue is covered.
export const appliesLabel = (entry) => {
  if (entry.category !== 'all') return categoryLabel(entry.category)
  if (entry.firstOrder) return 'First order only'
  if (entry.minOrder) return `Orders over ${formatGhs(entry.minOrder)}`
  return 'All products'
}

export const usedLabel = (entry) => (entry.limit ? `${entry.used.toLocaleString('en-GB')} of ${entry.limit.toLocaleString('en-GB')}` : `${entry.used.toLocaleString('en-GB')} used`)

// One-line description of what a discount gives, for discounts made in the admin.
export const offerLabel = ({ type, value, category, firstOrder }) => {
  const target = category !== 'all' ? categoryLabel(category).toLowerCase() : firstOrder ? 'first order' : 'whole order'
  if (type === 'delivery') return category === 'all' ? 'Free standard delivery' : `Free delivery on ${target}`
  return `${type === 'percent' ? `${value}%` : formatGhs(value)} off ${target}`
}

export const storesLabel = (ids) => {
  const names = stores.filter((store) => ids.includes(store.id)).map((store) => store.name)
  if (names.length === stores.length) return 'All stores'
  return names.length === 1 ? `${names[0]} store only` : `${names.join(' and ')} stores`
}

const counted = (orders) => orders.filter((order) => order.status !== 'cancelled')
const usedCode = (order, code) => order.discount?.code?.toLowerCase() === code.toLowerCase()

// Top stats on the list, after the count of active discounts: this month's orders that used a code.
export const discountStats = (orders) => {
  const now = new Date()
  const month = counted(orders).filter((order) => order.placedAt && new Date(order.placedAt).getMonth() === now.getMonth() && new Date(order.placedAt).getFullYear() === now.getFullYear())
  const withCode = month.filter((order) => order.discount)
  const sales = withCode.reduce((sum, order) => sum + orderSummary(order).paid, 0)
  const revenue = month.reduce((sum, order) => sum + orderSummary(order).paid, 0)
  return [
    { label: 'Used this month', value: withCode.length.toLocaleString('en-GB'), note: 'Orders with a code', tone: 'neutral' },
    { label: 'Discount given', value: formatGhs(withCode.reduce((sum, order) => sum + order.discount.amount, 0)), note: 'This month', tone: 'neutral' },
    { label: 'Sales with a discount', value: formatGhs(sales), note: revenue ? `${Math.round((sales / revenue) * 100)}% of this month’s orders` : 'No orders this month', tone: 'neutral' },
  ]
}

// The form's text values → a discount. `existing` keeps the uses of a discount being edited.
export const discountFromForm = (form, existing) => {
  const type = form.type
  const base = {
    code: form.code.trim(),
    type,
    value: type === 'delivery' ? 0 : Number(form.value),
    category: form.category,
    minOrder: Number(form.minOrder) || 0,
    firstOrder: form.firstOrder,
    combine: form.combine,
    perCustomer: Number(form.perCustomer) || null,
    limit: Number(form.limit) || null,
    start: form.start || null,
    end: form.end || null,
    stores: form.stores,
    used: existing?.used ?? 0,
    on: existing?.on ?? true,
  }
  return { ...base, summary: offerLabel(base) }
}

export const emptyDiscountForm = { code: '', type: 'percent', value: '', minOrder: '', category: 'all', stores: ['home-co'], start: '', end: '', limit: '', perCustomer: '', firstOrder: false, combine: false }

export const formFromDiscount = (entry) => ({
  code: entry.code,
  type: entry.type,
  value: entry.value ? String(entry.value) : '',
  minOrder: entry.minOrder ? String(entry.minOrder) : '',
  category: entry.category,
  stores: entry.stores,
  // Seeded discounts carry days only; the form's date-and-time inputs need a time.
  start: entry.start ? (entry.start.length === 10 ? entry.start + 'T00:00' : entry.start) : '',
  end: entry.end ? (entry.end.length === 10 ? entry.end + 'T23:59' : entry.end) : '',
  limit: entry.limit ? String(entry.limit) : '',
  perCustomer: entry.perCustomer ? String(entry.perCustomer) : '',
  firstOrder: entry.firstOrder,
  combine: entry.combine,
})

const wholeNumber = (text) => /^\d+$/.test(text.trim()) && Number(text) > 0
const amount = (text) => /^\d+(\.\d{1,2})?$/.test(text.trim())

// Error message per field ('' when fine). `taken` are the codes other discounts already use.
export const discountErrors = (form, taken) => {
  const code = form.code.trim()
  const value = Number(form.value)
  return {
    code: !code ? 'Enter a code' : !/^[A-Za-z0-9]{3,20}$/.test(code) ? 'Use 3–20 letters and numbers, no spaces' : taken.some((entry) => entry.toLowerCase() === code.toLowerCase()) ? 'This code is already in use' : '',
    value: form.type === 'delivery' ? '' : !amount(form.value) || value <= 0 ? 'Enter a value above 0' : form.type === 'percent' && value > 100 ? 'A percentage cannot be over 100' : '',
    minOrder: form.minOrder.trim() && !amount(form.minOrder) ? 'Enter an amount in GHS' : '',
    // A code belongs to one store or to all of them.
    stores: !form.stores.length ? 'Choose at least one store' : form.stores.length > 1 && form.stores.length < stores.length ? 'Choose one store, or all of them' : '',
    end: form.start && form.end && form.end < form.start ? 'The end must be after the start' : '',
    limit: form.limit.trim() && !wholeNumber(form.limit) ? 'Enter a whole number' : '',
    perCustomer: form.perCustomer.trim() && !wholeNumber(form.perCustomer) ? 'Enter a whole number' : '',
  }
}

const monday = (date) => {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7))
  return day
}

// What a discount's own page shows, worked out from the orders that used the code. `orders` is the admin's order list.
export const discountDetail = (entry, orders) => {
  const status = discountStatus(entry)
  const used = counted(orders).filter((order) => usedCode(order, entry.code))
  const sales = used.reduce((sum, order) => sum + orderSummary(order).paid, 0)
  const newCustomers = used.filter((order) => order.firstTime).length
  const since = status.state === 'scheduled' ? `starts ${shortDate(entry.start)}` : status.state === 'expired' ? status.label.toLowerCase() : `${entry.on ? 'active' : 'paused'}${entry.start ? ` since ${shortDate(entry.start)}` : ''}`
  // The last five weeks, each starting on its Monday.
  const thisWeek = monday(new Date())
  const weeks = [4, 3, 2, 1, 0].map((back) => {
    const from = new Date(thisWeek)
    from.setDate(from.getDate() - back * 7)
    const to = new Date(from)
    to.setDate(to.getDate() + 7)
    return { label: `${from.getDate()} ${months[from.getMonth()]}`, uses: used.filter((order) => new Date(order.placedAt) >= from && new Date(order.placedAt) < to).length }
  })
  return {
    note: [entry.summary, appliesLabel(entry).toLowerCase(), since].join(' · '),
    stats: [
      { label: 'Times used', value: entry.used.toLocaleString('en-GB'), note: `of ${entry.limit ? entry.limit.toLocaleString('en-GB') : 'unlimited'}` },
      { label: 'Sales with code', value: formatGhs(sales) },
      { label: 'Discount given', value: formatGhs(used.reduce((sum, order) => sum + order.discount.amount, 0)) },
      { label: 'New customers', value: newCustomers.toLocaleString('en-GB'), note: used.length ? `${Math.round((newCustomers / used.length) * 100)}% of uses` : 'No uses yet' },
    ],
    weeks,
    uses: used.slice(0, 10).map((order) => ({ order: order.id, customer: order.customer.name, date: order.placed.split(',')[0], total: orderSummary(order).paid, discount: order.discount.amount })),
  }
}

// Refer a friend.
export const referralStats = [
  { label: 'Referred orders', value: '148', note: 'November' },
  { label: 'Revenue from referrals', value: 'GHS 96,200' },
  { label: 'Credit given', value: 'GHS 14,800' },
  { label: 'Top referrer', value: 'Akosua M.', note: '11 friends' },
]

export const referralRules = { friendGets: '50.00', customerGets: '50.00', minimumOrder: '300.00', expires: '90', programmeOn: true, payAfterDelivery: true }

export const creditExpiry = [
  { value: '30', label: '30 days' },
  { value: '60', label: '60 days' },
  { value: '90', label: '90 days' },
  { value: '180', label: '180 days' },
  { value: 'never', label: 'Never' },
]

export const topReferrers = [
  { name: 'Akosua Mensah', friends: 11, credit: 550 },
  { name: 'Kwame Owusu', friends: 7, credit: 350 },
  { name: 'Efua Boateng', friends: 5, credit: 250 },
  { name: 'Nana Ama', friends: 4, credit: 200 },
]

export const referralErrors = (rules) => {
  const money = (text, zeroOk) => (!amount(text) || (!zeroOk && Number(text) <= 0) ? 'Enter an amount in GHS' : '')
  return { friendGets: money(rules.friendGets), customerGets: money(rules.customerGets), minimumOrder: money(rules.minimumOrder, true) }
}
