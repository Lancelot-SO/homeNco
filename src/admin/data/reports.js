import { orderSummary, paystackFee } from './orders'
import { stores } from './stores'

// Figures behind the Reports screens, worked out from the admin's real orders, products and customers.
//   orders     as the screens hold them (see session/orders.js), newest first
//   products   the catalogue (see data/productsStore.js)
//   customers  the customer list (see data/customersStore.js)
// Sales are what each order comes to (goods, less discount, plus delivery); cancelled orders are left out.
// Paystack's fee is estimated at its local rate on paid orders until real payments are recorded.

export const formatGhs = (amount) => `GHS ${amount.toLocaleString('en-GB', { maximumFractionDigits: 0 })}`
export const formatGhsExact = (amount) => `GHS ${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const count = (value) => value.toLocaleString('en-GB')
const sum = (values) => values.reduce((total, value) => total + value, 0)
const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0)

// The brand colour each store is drawn in on the reports, and its line of business as the reports name it.
export const reportStores = [
  { ...stores[0], color: '#3d1505', line: 'Kitchen & home' },
  { ...stores[1], color: '#e71981', line: 'Women’s fashion' },
  { ...stores[2], color: '#c7456b', line: 'Beauty' },
]
export const reportStore = (id) => reportStores.find((store) => store.id === id) ?? reportStores[0]

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dayStart = (back = 0) => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - back)
}
const dayLabel = (date) => `${date.getDate()} ${months[date.getMonth()]}`
// Today as the downloaded files are named: 2026-11-28.
export const fileDate = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
// "29 Nov – 28 Dec 2026" for the last `days` days.
export const datesLabel = (days) => (days === 1 ? `Today, ${dayLabel(dayStart())}` : `${dayLabel(dayStart(days - 1))} – ${dayLabel(dayStart())} ${dayStart().getFullYear()}`)

const kept = (orders) => orders.filter((order) => order.status !== 'cancelled')
const paid = (order) => orderSummary(order).paid
const sales = (orders) => sum(orders.map(paid))
// Orders placed from `from` days back up to (not including) `to` days back.
const within = (orders, from, to = -1) => orders.filter((order) => order.daysAgo <= from && order.daysAgo > to)
// '↑ 18% vs previous 7 days'. With nothing to compare against it says nothing.
const versus = (value, before, what) => {
  if (!before) return undefined
  const change = Math.round(((value - before) / before) * 100)
  return `${change < 0 ? '↓' : '↑'} ${Math.abs(change)}% vs ${what}`
}
const stat = (label, value, note, more = {}) => ({ label, value, ...(note ? { note } : {}), ...more })

const periods = { '7d': { days: 7, label: 'Last 7 days' }, '30d': { days: 30, label: 'Last 30 days' } }
export const periodOptions = Object.entries(periods).map(([value, period]) => ({ value, label: period.label }))
export const periodDates = (periodId) => datesLabel(periods[periodId].days)

// Which product an order line is, found by its SKU and failing that its name.
const productFinder = (products) => {
  const bySku = new Map()
  const byName = new Map()
  products.forEach((product) => {
    byName.set(product.name, product)
    product.variants.forEach((variant) => bySku.set(variant.sku, product))
  })
  return (item) => bySku.get(item.sku) ?? byName.get(item.name)
}

// [{ label, value }] → the biggest first, each with its share of the whole.
const shares = (totals, limit) => {
  const whole = sum([...totals.values()])
  const rows = [...totals].map(([label, value]) => ({ label, value, share: percent(value, whole) })).sort((a, b) => b.value - a.value)
  if (!limit || rows.length <= limit) return rows
  const rest = rows.slice(limit - 1)
  return [...rows.slice(0, limit - 1), { label: 'Other', value: sum(rest.map((row) => row.value)), share: sum(rest.map((row) => row.share)) }]
}
const tally = (totals, key, value) => totals.set(key, (totals.get(key) ?? 0) + value)

// What sold in these orders, per product, best seller first.
const soldProducts = (orders, products) => {
  const find = productFinder(products)
  const rows = new Map()
  orders.forEach((order) =>
    order.items.forEach((item) => {
      const product = find(item)
      const key = product?.id ?? item.name
      const row = rows.get(key) ?? { key, name: product?.name ?? item.name, category: product?.category || 'Uncategorised', image: product?.photos[0] ?? item.image, sku: product?.sku || item.sku, storeId: product?.storeId ?? order.store, product, sold: 0, revenue: 0 }
      row.sold += item.qty
      row.revenue += item.price * item.qty
      rows.set(key, row)
    }),
  )
  return [...rows.values()].sort((a, b) => b.revenue - a.revenue)
}

// ── Reports overview ─────────────────────────────────────────────────────────

// A round figure at or above the chart's highest point, so the axis reads in even steps.
const axisTop = (value) => {
  const size = 10 ** Math.floor(Math.log10(Math.max(value, 100)))
  return [1, 2, 4, 5, 8, 10].map((step) => step * size).find((top) => top >= value)
}
const axisLabel = (value) => (value === 0 ? '0' : value >= 1000 ? `GHS ${value / 1000}k` : `GHS ${value}`)

// Everything the overview shows for one store and period.
export const overview = (orders, products, periodId) => {
  const { days, label } = periods[periodId]
  const all = kept(orders)
  const current = within(all, days - 1)
  const previous = within(all, days * 2 - 1, days - 1)
  const before = `previous ${days} days`
  const average = (list) => (list.length ? sales(list) / list.length : 0)
  const buyers = (list) => new Set(list.map((order) => order.customerKey)).size

  const back = Array.from({ length: days }, (_, index) => days - 1 - index)
  const labels = back.map((ago) => dayLabel(dayStart(ago)))
  const series = {
    labels,
    current: back.map((ago) => sales(within(all, ago, ago - 1))),
    previous: back.map((ago) => sales(within(all, ago + days, ago + days - 1))),
    ticks: days === 7 ? labels : [0, 7, 14, 21, 29].map((index) => labels[index]),
  }
  const top = axisTop(Math.max(...series.current, ...series.previous))

  const categories = new Map()
  const sold = soldProducts(current, products)
  sold.forEach((row) => tally(categories, row.category, row.revenue))
  const regions = new Map()
  current.forEach((order) => tally(regions, order.customer.region || 'Not given', 1))

  return {
    label,
    chartNote: `Daily revenue, ${label.toLowerCase()}`,
    stats: [
      stat('Revenue', formatGhs(sales(current)), versus(sales(current), sales(previous), before)),
      stat('Orders', count(current.length), versus(current.length, previous.length, before)),
      stat('Average order', formatGhs(average(current)), versus(average(current), average(previous), before)),
      stat('Customers', count(buyers(current)), versus(buyers(current), buyers(previous), before), { to: '/admin/reports/customers' }),
    ],
    series: { ...series, max: top, axis: [1, 0.75, 0.5, 0.25, 0].map((part) => axisLabel(top * part)) },
    categories: shares(categories, 5),
    regions: shares(regions, 6),
    topProducts: sold.slice(0, 4),
  }
}

// Everything the overview shows for a period, as one file.
export const overviewCsvRows = (report) => [
  [`Reports, ${report.label.toLowerCase()} to ${dayLabel(dayStart())} ${dayStart().getFullYear()}`],
  ...report.stats.map((entry) => [entry.label, entry.value, entry.note ?? '']),
  [],
  ['Date', 'Revenue (GHS)', 'Previous period (GHS)'],
  ...report.series.labels.map((label, index) => [label, report.series.current[index], report.series.previous[index]]),
  [],
  ['Category', 'Share of revenue %'],
  ...report.categories.map((row) => [row.label, row.share]),
  [],
  ['Product', 'Category', 'Sold', 'Revenue (GHS)'],
  ...report.topProducts.map((row) => [row.name, row.category, row.sold, row.revenue]),
  [],
  ['Region', 'Share of orders %'],
  ...report.regions.map((row) => [row.label, row.share]),
]

// ── Product performance ──────────────────────────────────────────────────────

// Sold out or under its low-stock mark → restock; in stock but nothing sold → slow mover.
const stockHealth = ({ units, stock, lowAt }) => {
  if (stock <= 0) return { label: 'Sold out', tone: 'danger' }
  if (stock <= lowAt) return { label: 'Restock', tone: 'warning' }
  if (units === 0) return { label: 'Slow mover', tone: 'neutral' }
  return { label: 'Healthy', tone: 'success' }
}

// What each product of a store sold in the period and what is left of it, best seller first.
// Products on sale that sold nothing are listed too, so the ones that sit can be seen.
const productRows = (orders, products, days) => {
  const sold = soldProducts(within(kept(orders), days - 1), products)
  const seen = new Set(sold.map((row) => row.product?.id))
  const idle = products.filter((product) => product.status === 'active' && !seen.has(product.id)).map((product) => ({ key: product.id, name: product.name, sku: product.sku, storeId: product.storeId, product, sold: 0, revenue: 0 }))
  const best = sold[0]?.revenue ?? 0
  return [...sold, ...idle].map((row) => {
    const stock = row.product ? sum(row.product.variants.map((variant) => variant.onHand)) : 0
    const health = row.product ? stockHealth({ units: row.sold, stock, lowAt: row.product.lowAt ?? 0 }) : { label: 'Not in catalogue', tone: 'neutral' }
    return { key: row.key, name: row.name, sku: row.sku || '—', storeId: row.storeId, store: reportStore(row.storeId).name, units: row.sold, revenue: row.revenue, share: percent(row.revenue, best), stock, health }
  })
}

export const productReport = (orders, products, returns, periodId) => {
  const { days } = periods[periodId]
  const all = kept(orders)
  const current = within(all, days - 1)
  const previous = within(all, days * 2 - 1, days - 1)
  const before = `previous ${days} days`
  const goods = (list) => sum(list.map((order) => orderSummary(order).subtotal))
  const units = (list) => sum(list.flatMap((order) => order.items.map((item) => item.qty)))
  const average = (list) => (list.length ? sales(list) / list.length : 0)
  const ids = new Set(current.map((order) => order.id))
  const returned = new Set(returns.filter((entry) => ids.has(entry.orderId)).map((entry) => entry.orderId)).size
  return {
    stats: [
      stat('Revenue', formatGhs(goods(current)), versus(goods(current), goods(previous), before)),
      stat('Units sold', count(units(current)), versus(units(current), units(previous), before)),
      stat('Avg. order value', formatGhs(average(current)), versus(average(current), average(previous), before)),
      stat('Return rate', `${current.length ? ((returned / current.length) * 100).toFixed(1) : '0.0'}%`, `${returned} of ${current.length} order${current.length === 1 ? '' : 's'}`, { muted: true }),
    ],
    rows: productRows(orders, products, days),
  }
}

export const productsCsvRows = (rows) => [['Product', 'SKU', 'Store', 'Units', 'Revenue (GHS)', 'Stock left', 'Status'], ...rows.map((row) => [row.name, row.sku, row.store, row.units, row.revenue, row.stock, row.health.label])]

// ── Customer report ──────────────────────────────────────────────────────────

// Who bought from a store: the last 30 days against everything before.
export const customerReport = (orders, customers) => {
  const all = kept(orders)
  const current = within(all, 29)
  const previous = within(all, 59, 29)
  const buyers = new Map()
  all.forEach((order) => buyers.set(order.customerKey, [...(buyers.get(order.customerKey) ?? []), order]))
  // Each customer's first order that was not cancelled.
  const firsts = [...buyers.values()].map((list) => list.reduce((earliest, order) => (order.placedAt < earliest.placedAt ? order : earliest)))
  const firstIds = new Set(firsts.map((order) => order.id))
  const firstIn = (list) => list.filter((order) => firstIds.has(order.id)).length
  const optedIn = customers.filter((customer) => customer.tags.includes('whatsapp')).length

  const areas = new Map()
  current.forEach((order) => tally(areas, order.customer.area || order.customer.region || 'Not given', 1))

  const now = new Date()
  const newByMonth = [3, 2, 1, 0].map((back) => {
    const from = new Date(now.getFullYear(), now.getMonth() - back, 1)
    const to = new Date(from.getFullYear(), from.getMonth() + 1, 1)
    return { month: months[from.getMonth()], customers: firsts.filter((order) => new Date(order.placedAt) >= from && new Date(order.placedAt) < to).length }
  })

  // Of the customers who have been around for 60 days, those who ordered again inside them.
  const settled = [...buyers.values()].map((list) => [...list].sort((a, b) => (a.placedAt < b.placedAt ? -1 : 1))).filter((list) => list[0].daysAgo >= 60)
  const cameBack = settled.filter((list) => list[1] && new Date(list[1].placedAt) - new Date(list[0].placedAt) <= 60 * 86400000).length

  return {
    dates: datesLabel(30),
    stats: [
      stat('New customers', count(firstIn(current)), versus(firstIn(current), firstIn(previous), 'previous 30 days')),
      stat('Returning', `${percent(current.length - firstIn(current), current.length)}%`, 'of orders', { muted: true }),
      stat('Lifetime value', formatGhs(buyers.size ? sales(all) / buyers.size : 0), 'average', { muted: true }),
      stat('WhatsApp opt-in', `${percent(optedIn, customers.length)}%`, `${optedIn} of ${customers.length} customer${customers.length === 1 ? '' : 's'}`, { muted: true }),
    ],
    areas: shares(areas, 6).map((row) => ({ area: row.label, orders: row.value, share: row.share })),
    newByMonth,
    facts: [
      { label: 'Came back within 60 days', value: settled.length ? `${percent(cameBack, settled.length)}%` : 'Too early to say' },
      { label: 'Average orders per customer', value: buyers.size ? (all.length / buyers.size).toFixed(1) : '0' },
    ],
  }
}

export const customersCsvRows = (report) => [
  [`Customers, ${report.dates}`],
  ...report.stats.map((entry) => [entry.label, entry.value]),
  ...report.facts.map((fact) => [fact.label, fact.value]),
  [],
  ['Area', 'Orders'],
  ...report.areas.map((row) => [row.area, row.orders]),
  [],
  ['Month', 'New customers'],
  ...report.newByMonth.map((row) => [row.month, row.customers]),
]

// ── Transactions by store ────────────────────────────────────────────────────

export const paymentMethods = [
  { id: 'momo', label: 'MoMo', color: '#3d1505' },
  { id: 'card', label: 'Card', color: '#8c5c40' },
  { id: 'telecel', label: 'Telecel', color: '#c79e85' },
  { id: 'at', label: 'AT', color: '#e0d1c7' },
]
const channels = { MoMo: 'momo', Card: 'card', Telecel: 'telecel', AT: 'at' }
const methodNames = { MoMo: 'MTN MoMo', Telecel: 'Telecel Cash', AT: 'AT Money' }

export const transactionStatuses = {
  successful: { label: 'Successful', classes: 'bg-[#ebf4f0] text-[#027a48]' },
  pending: { label: 'Pending', classes: 'bg-[#f9f0eb] text-[#b54708]' },
  failed: { label: 'Failed', classes: 'bg-[#f9eded] text-[#b42318]' },
  refunded: { label: 'Refunded', classes: 'bg-[#eef2fa] text-[#2659bf]' },
}
export const statusLabel = (transaction) => `${transactionStatuses[transaction.status].label}${transaction.reason ? ` · ${transaction.reason}` : ''}`

const paymentState = (order) => {
  if (order.payment.status === 'paid') return { status: 'successful' }
  if (order.payment.status === 'refunded') return { status: 'refunded' }
  if (order.payment.status === 'failed') return { status: 'failed' }
  // Never paid for and since cancelled: nothing is still coming.
  if (order.status === 'cancelled') return { status: 'failed', reason: 'Order cancelled' }
  return { status: 'pending' }
}

// One row per order: what it came to and where its payment stands.
export const transactionsOf = (orders) =>
  orders.map((order) => {
    const amount = paid(order)
    const state = paymentState(order)
    return {
      reference: order.payment.reference ?? '—',
      order: order.id,
      storeId: order.store,
      customer: order.customer.name,
      phone: order.customer.phone,
      method: order.payment.method === 'Card' && order.payment.card !== '····' ? `Card ···· ${order.payment.card}` : (methodNames[order.payment.method] ?? order.payment.method),
      channel: channels[order.payment.method] ?? 'other',
      amount,
      fee: state.status === 'successful' ? paystackFee(amount) : 0,
      refunded: order.payment.refundedAmount ?? 0,
      when: order.placed,
      daysAgo: order.daysAgo,
      ...state,
    }
  })

export const transactionRanges = [
  { value: 'month', label: 'Last 30 days', days: 30 },
  { value: 'week', label: 'Last 7 days', days: 7 },
  { value: 'today', label: datesLabel(1), days: 1 },
]
export const rangeDays = (value) => transactionRanges.find((range) => range.value === value).days

const salesOf = (orders) => {
  const gross = sales(orders)
  const refunds = sum(orders.map((order) => order.payment.refundedAmount ?? 0))
  const fees = Math.round(sum(orders.filter((order) => order.payment.status === 'paid').map((order) => paystackFee(paid(order)))))
  return {
    orders: orders.length,
    gross,
    average: orders.length ? gross / orders.length : 0,
    refunds,
    fees,
    net: gross - refunds - fees,
    methods: paymentMethods.map((method) => percent(orders.filter((order) => channels[order.payment.method] === method.id).length, orders.length)),
  }
}

// Each store's sales over the last `days` days, and all of them together: { stores, all }.
export const storeSales = (orders, days) => {
  const all = kept(orders)
  const current = within(all, days - 1)
  const previous = within(all, days * 2 - 1, days - 1)
  const whole = sales(current)
  const of = (list, storeId) => list.filter((order) => order.store === storeId)
  return {
    stores: reportStores.map((store) => {
      const mine = of(current, store.id)
      const figures = salesOf(mine)
      return { storeId: store.id, ...figures, share: percent(figures.gross, whole), change: versus(figures.gross, sales(of(previous, store.id)), `previous ${days === 1 ? 'day' : `${days} days`}`) ?? '' }
    }),
    all: salesOf(current),
  }
}

export const transactionsCsvRows = (rows) => [
  ['Reference', 'Order', 'Store', 'Customer', 'Phone', 'Method', 'Amount (GHS)', 'Estimated Paystack fee (GHS)', 'Date', 'Status'],
  ...rows.map((row) => [row.reference, row.order, reportStore(row.storeId).name, row.customer, row.phone, row.method, row.amount.toFixed(2), row.fee.toFixed(2), row.when, statusLabel(row)]),
]

const summaryHead = ['Store', 'Orders', 'Gross sales (GHS)', 'Refunds (GHS)', 'Estimated Paystack fees (GHS)', 'Net payout (GHS)', ...paymentMethods.map((method) => `${method.label} %`)]
const summaryLine = (name, figures) => [name, figures.orders, figures.gross, -figures.refunds, -figures.fees, figures.net, ...figures.methods]

// Summary for one store followed by its payments, or for every store when `storeId` is 'all'.
export const storeReportCsvRows = (storeId, orders, days) => {
  const figures = storeSales(orders, days)
  const chosen = figures.stores.filter((entry) => storeId === 'all' || entry.storeId === storeId)
  return [
    [`Transactions by store, ${datesLabel(days)}`],
    summaryHead,
    ...chosen.map((entry) => summaryLine(reportStore(entry.storeId).name, entry)),
    ...(storeId === 'all' ? [summaryLine('All stores', figures.all)] : []),
    [],
    ...transactionsCsvRows(transactionsOf(orders).filter((row) => row.daysAgo < days && (storeId === 'all' || row.storeId === storeId))),
  ]
}

// ── Exports ──────────────────────────────────────────────────────────────────

const inStores = (storeIds) => (row) => storeIds.includes(row.storeId ?? row.store)

const salesByDayRows = (orders, days) => {
  const all = kept(orders)
  return [
    ['Date', 'Revenue (GHS)', 'Orders', 'Estimated Paystack fees (GHS)', 'Refunds (GHS)'],
    ...Array.from({ length: days }, (_, index) => days - 1 - index).map((ago) => {
      const day = dayStart(ago)
      const figures = salesOf(within(all, ago, ago - 1))
      return [`${dayLabel(day)} ${day.getFullYear()}`, figures.gross, figures.orders, figures.fees, figures.refunds]
    }),
  ]
}

// The reports the Export dialog offers. `rows(storeIds, days, { orders, products })` builds the file for those
// stores and that many days back. Payouts join the list once Paystack pays out.
export const exportReports = [
  {
    id: 'transactions',
    title: 'Transactions by store',
    detail: 'Every payment with its store, method, Paystack fee and status',
    rows: (storeIds, days, { orders }) => transactionsCsvRows(transactionsOf(orders).filter((row) => storeIds.includes(row.storeId) && row.daysAgo < days)),
  },
  {
    id: 'products',
    title: 'Sales by product',
    detail: 'Units, revenue, stock left',
    rows: (storeIds, days, { orders, products }) => productsCsvRows(productRows(orders.filter(inStores(storeIds)), products.filter(inStores(storeIds)), days)),
  },
  {
    id: 'sales-by-day',
    title: 'Sales by day',
    detail: 'Revenue, orders, fees and refunds per day',
    rows: (storeIds, days, { orders }) => salesByDayRows(orders.filter(inStores(storeIds)), days),
  },
]

export const exportFormats = ['Excel (.xlsx)', 'CSV (.csv)', 'PDF (.pdf)']
export const accountsEmail = 'accounts@homeandco.com.gh'

// One-click downloads on the overview, for one store's orders and products. The first opens its own screen instead.
export const quickReports = ({ orders, products }) => [
  { label: 'Transactions by store', to: '/admin/reports/transactions' },
  { label: 'Sales report', file: 'sales-report', rows: () => salesByDayRows(orders, 30) },
  { label: 'Stock report', file: 'stock-report', rows: () => [['Product', 'SKU', 'Store', 'Stock left', 'Status'], ...productRows(orders, products, 30).map((row) => [row.name, row.sku, row.store, row.stock, row.health.label])] },
  { label: 'Payments report', file: 'payments-report', rows: () => transactionsCsvRows(transactionsOf(orders)) },
  {
    label: 'Customer list',
    file: 'customer-list',
    rows: () => {
      const latest = new Map()
      orders.forEach((order) => latest.has(order.customerKey) || latest.set(order.customerKey, order))
      return [['Customer', 'Phone', 'Store', 'Last order'], ...[...latest.values()].map((order) => [order.customer.name, order.customer.phone, reportStore(order.store).name, order.id])]
    },
  },
  {
    label: 'Delivery report',
    file: 'delivery-report',
    rows: () => {
      const regions = new Map()
      kept(orders).forEach((order) => tally(regions, order.customer.region || 'Not given', 1))
      return [['Region', 'Orders', 'Share of orders %'], ...shares(regions).map((row) => [row.label, row.value, row.share])]
    },
  },
]
