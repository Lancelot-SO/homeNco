import { formatGhs } from './orders'
import { stores } from './stores'

// The admin's "today" (Saturday 28 Nov 2026), as the day string dates are compared against.
export const todayIso = '2026-11-28'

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

// Discounts as the designs show them, then more in the same style so every tab has what its count says.
// `start`/`end` are 'YYYY-MM-DD' (optionally with 'THH:mm'), or null for a discount that is always on.
// `limit` is the total number of uses allowed, or null for no limit.
const discount = (code, type, value, summary, rest) => ({ code, type, value, summary, category: 'all', minOrder: 0, firstOrder: false, combine: false, perCustomer: null, limit: null, start: null, end: null, used: 0, on: true, stores: ['home-co'], ...rest })

export const seedDiscounts = [
  discount('HOMECO10', 'percent', 10, '10% off whole order', { used: 212, limit: 500, start: '2026-11-01', end: '2026-12-31' }),
  discount('Freedel', 'delivery', 0, 'Free standard delivery', { minOrder: 300, used: 88 }),
  discount('APPLIANCE30', 'percent', 30, 'Up to 30% off', { category: 'appliances', used: 31, limit: 200, start: '2026-11-23', end: '2026-11-30' }),
  discount('NEWHOME50', 'fixed', 50, 'GHS 50 off first order', { firstOrder: true, perCustomer: 1, used: 11 }),
  discount('XMAS15', 'percent', 15, '15% off cookware', { category: 'cookware', limit: 300, start: '2026-12-15', end: '2026-12-25' }),
  discount('Blackfri', 'percent', 20, '20% off everything', { used: 400, limit: 400, start: '2026-11-27', end: '2026-11-28', on: false }),
  discount('WEEKEND5', 'percent', 5, '5% off storage and laundry', { category: 'storage', used: 46, limit: 150, start: '2026-11-20', end: '2026-12-02' }),
  discount('BULK100', 'fixed', 100, 'GHS 100 off big orders', { minOrder: 2000, used: 19 }),
  discount('NEWYEAR20', 'percent', 20, '20% off tableware', { category: 'tableware', limit: 250, start: '2027-01-01', end: '2027-01-07' }),
  discount('OCTFEST', 'percent', 10, '10% off cookware', { category: 'cookware', used: 164, limit: 300, start: '2026-10-01', end: '2026-10-31' }),
  discount('SCHOOL25', 'fixed', 25, 'GHS 25 off whole order', { minOrder: 250, used: 97, start: '2026-08-24', end: '2026-09-13' }),
  discount('MUM15', 'percent', 15, '15% off kitchen appliances', { category: 'appliances', used: 120, limit: 120, start: '2026-05-04', end: '2026-05-10' }),
  discount('EASTER10', 'percent', 10, '10% off whole order', { used: 203, limit: 400, start: '2026-04-02', end: '2026-04-06' }),
  discount('FREESHIP6', 'delivery', 0, 'Free standard delivery', { used: 58, start: '2026-03-06', end: '2026-03-08' }),
]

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

// Top stats on the list. The count of active discounts is worked out from the list; the rest are November's figures.
export const discountStats = [
  { label: 'Used this month', value: '342', note: '↑ 31% vs October', tone: 'success' },
  { label: 'Discount given', value: 'GHS 14,980', note: 'This month', tone: 'success' },
  { label: 'Sales with a discount', value: 'GHS 96,300', note: '52% of revenue', tone: 'success' },
]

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
    stores: form.stores.length ? '' : 'Choose at least one store',
    end: form.start && form.end && form.end < form.start ? 'The end must be after the start' : '',
    limit: form.limit.trim() && !wholeNumber(form.limit) ? 'Enter a whole number' : '',
    perCustomer: form.perCustomer.trim() && !wholeNumber(form.perCustomer) ? 'Enter a whole number' : '',
  }
}

// The detail screen as designed for HOMECO10 (its figures cover the code's whole life, not this month's list row).
const designedDetail = {
  HOMECO10: {
    note: '10% off everything · first order only · active since 1 Nov',
    stats: [
      { label: 'Times used', value: '312', note: 'of unlimited' },
      { label: 'Sales with code', value: 'GHS 214,880', note: '↑ 18% vs no code', tone: 'success' },
      { label: 'Discount given', value: 'GHS 21,488' },
      { label: 'New customers', value: '286', note: '92% of uses' },
    ],
    weeks: [41, 58, 63, 72, 78],
  },
}

export const weekLabels = ['2 Nov', '9 Nov', '16 Nov', '23 Nov', '30 Nov']
// How the designed code's uses spread over the five weeks; other codes follow the same shape.
const weekShare = [41, 58, 63, 72, 78].map((uses) => uses / 312)
const averageOrder = 640
const deliveryFee = 30

const discountOn = (entry, total) => (entry.type === 'percent' ? (total * entry.value) / 100 : entry.type === 'fixed' ? Math.min(entry.value, total) : deliveryFee)

// Orders that used a code. The design shows these three; every code with uses lists them with its own discount.
const recentUses = [
  { order: 'HC-10496', customer: 'Kofi Asante', date: 'Today', total: 1090 },
  { order: 'HC-10490', customer: 'Ama Darko', date: 'Yesterday', total: 680 },
  { order: 'HC-10488', customer: 'Nii Lartey', date: '26 Nov', total: 455 },
]

export const discountDetail = (entry) => {
  const status = discountStatus(entry)
  const designed = designedDetail[entry.code]
  const sales = entry.used * averageOrder
  const newCustomers = entry.firstOrder ? entry.used : Math.round(entry.used * 0.6)
  const since = status.state === 'scheduled' ? `starts ${shortDate(entry.start)}` : status.state === 'expired' ? status.label.toLowerCase() : `${entry.on ? 'active' : 'paused'}${entry.start ? ` since ${shortDate(entry.start)}` : ''}`
  return {
    note: designed && entry.on ? designed.note : [entry.summary, appliesLabel(entry).toLowerCase(), since].join(' · '),
    stats: designed?.stats ?? [
      { label: 'Times used', value: entry.used.toLocaleString('en-GB'), note: `of ${entry.limit ? entry.limit.toLocaleString('en-GB') : 'unlimited'}` },
      { label: 'Sales with code', value: formatGhs(sales) },
      { label: 'Discount given', value: formatGhs(Math.round(discountOn(entry, averageOrder) * entry.used)) },
      { label: 'New customers', value: newCustomers.toLocaleString('en-GB'), note: entry.used ? `${Math.round((newCustomers / entry.used) * 100)}% of uses` : 'No uses yet' },
    ],
    weeks: (designed?.weeks ?? weekShare.map((share) => Math.round(share * entry.used))).map((uses, index) => ({ label: weekLabels[index], uses })),
    uses: entry.used ? recentUses.map((use) => ({ ...use, discount: discountOn(entry, use.total) })) : [],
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
