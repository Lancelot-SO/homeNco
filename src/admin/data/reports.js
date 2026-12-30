import airFryer from '../assets/images/products/air-fryer.png'
import laundryBasket from '../assets/images/products/laundry-basket.png'
import riceCooker from '../assets/images/products/rice-cooker.png'
import wok from '../assets/images/products/wok.png'
import { stores } from './stores'

// Figures behind the Reports screens. They describe 30 Oct – 28 Nov 2026 (the admin's "today" is 28 Nov).

export const formatGhs = (amount) => `GHS ${amount.toLocaleString('en-GB')}`
export const formatGhsExact = (amount) => `GHS ${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const count = (value) => value.toLocaleString('en-GB')
const sum = (values) => values.reduce((total, value) => total + value, 0)

// The brand colour each store is drawn in on the reports, and its line of business as the reports name it.
export const reportStores = [
  { ...stores[0], color: '#3d1505', line: 'Kitchen & home' },
  { ...stores[1], color: '#e71981', line: 'Women’s fashion' },
  { ...stores[2], color: '#c7456b', line: 'Beauty' },
]
export const reportStore = (id) => reportStores.find((store) => store.id === id)

// ── Reports overview ─────────────────────────────────────────────────────────

// Revenue per day in GHS, oldest first, ending on 28 Nov. `previous` is the 30 days before that.
const dailyRevenue = [3410, 3990, 3660, 4320, 5070, 4660, 5990, 5330, 4910, 5650, 6320, 5740, 5910, 6820, 6150, 5490, 6570, 7320, 6740, 6070, 7160, 7820, 7240, 6570, 7570, 8490, 7740, 6990, 8150, 8570]
const previousDailyRevenue = [2990, 3780, 3510, 3830, 4190, 3750, 5140, 4880, 4630, 5090, 5350, 4680, 4990, 6110, 5720, 5020, 5650, 6080, 5640, 5360, 6570, 7130, 6330, 5460, 6320, 7380, 7030, 6440, 7220, 7260]

// 0 → "30 Oct", 29 → "28 Nov"
const dayLabel = (index) => (index < 2 ? `${30 + index} Oct` : `${index - 1} Nov`)
const days = dailyRevenue.map((_, index) => dayLabel(index))

const lastWeek = sum(dailyRevenue.slice(-7))
const weekBefore = sum(dailyRevenue.slice(-14, -7))

// What the overview shows per period. The 30-day figures are the designed ones; the 7-day revenue comes from
// the same daily series, and its other figures are placeholders until real reporting exists.
export const reportPeriods = {
  '7d': {
    label: 'Last 7 days',
    chartNote: 'Daily revenue, last 7 days',
    share: lastWeek / sum(dailyRevenue),
    stats: [
      { label: 'Revenue', value: formatGhs(lastWeek), note: `↑ ${Math.round((lastWeek / weekBefore - 1) * 100)}% vs previous 7 days` },
      { label: 'Orders', value: '86', note: '↑ 7% vs previous 7 days' },
      { label: 'Average order', value: 'GHS 629', note: '↑ GHS 17' },
      { label: 'Store visitors', value: '2,940', note: '2.9% bought something', to: '/admin/reports/traffic' },
    ],
    series: { labels: days.slice(-7), current: dailyRevenue.slice(-7), previous: dailyRevenue.slice(-14, -7), ticks: days.slice(-7) },
  },
  '30d': {
    label: 'Last 30 days',
    chartNote: 'Daily revenue, last 30 days',
    share: 1,
    stats: [
      { label: 'Revenue', value: formatGhs(sum(dailyRevenue)), note: '↑ 14% vs previous 30 days' },
      { label: 'Orders', value: '304', note: '↑ 9% vs previous 30 days' },
      { label: 'Average order', value: 'GHS 612', note: '↑ GHS 38' },
      { label: 'Store visitors', value: '10,860', note: '2.8% bought something', to: '/admin/reports/traffic' },
    ],
    series: { labels: days, current: dailyRevenue, previous: previousDailyRevenue, ticks: ['30 Oct', '6 Nov', '13 Nov', '20 Nov', '28 Nov'] },
  },
}
export const periodOptions = Object.entries(reportPeriods).map(([value, period]) => ({ value, label: period.label }))

export const salesByCategory = [
  { label: 'Cookware', share: 34 },
  { label: 'Kitchen Appliances', share: 29 },
  { label: 'Dining & Tableware', share: 16 },
  { label: 'Storage & Organisation', share: 12 },
  { label: 'Kitchen Utensils', share: 9 },
]

export const ordersByRegion = [
  { label: 'Greater Accra', share: 62 },
  { label: 'Ashanti', share: 16 },
  { label: 'Western', share: 7 },
  { label: 'Central', share: 5 },
  { label: 'Other regions', share: 7 },
  { label: 'International', share: 3 },
]

// `sold` is the 30-day count; shorter periods scale it by their share of the revenue.
const topProductList = [
  { name: 'Honeycomb Stainless Wok', category: 'Cookware', image: wok, sold: 96, price: 680 },
  { name: 'Digital Air Fryer, 5.5L', category: 'Kitchen Appliances', image: airFryer, sold: 41, price: 1090 },
  { name: 'Electric Rice Cooker', category: 'Kitchen Appliances', image: riceCooker, sold: 38, price: 455 },
  { name: 'Laundry Basket, Leather Handles', category: 'Storage', image: laundryBasket, sold: 72, price: 210 },
]
export const topProducts = (periodId) =>
  topProductList.map((product) => {
    const sold = Math.max(1, Math.round(product.sold * reportPeriods[periodId].share))
    return { ...product, sold, revenue: sold * product.price }
  })

// ── Product performance ──────────────────────────────────────────────────────

export const productStats = {
  '7d': [
    { label: 'Revenue', value: formatGhs(lastWeek), note: '↑ 11% vs previous 7 days' },
    { label: 'Units sold', value: '381', note: '↑ 9%' },
    { label: 'Avg. order value', value: 'GHS 731', note: '↑ GHS 13' },
    { label: 'Return rate', value: '1.9%', note: '↓ 0.2 pts' },
  ],
  '30d': [
    { label: 'Revenue', value: 'GHS 186,420', note: '↑ 22% vs October' },
    { label: 'Units sold', value: '1,312', note: '↑ 18%' },
    { label: 'Avg. order value', value: 'GHS 718', note: '↑ GHS 42' },
    { label: 'Return rate', value: '2.1%', note: '↓ 0.4 pts' },
  ],
}

// `share` is the bar the design draws for each product (its revenue against the best seller's target).
const productList = [
  { name: 'Digital Air Fryer, 5.5L', sku: 'HC-APP-1001', storeId: 'home-co', units: 88, revenue: 79120, share: 92, stock: 12 },
  { name: 'Honeycomb Stainless Wok', sku: 'HC-CW-0132', storeId: 'home-co', units: 64, revenue: 43520, share: 55, stock: 4 },
  { name: 'Relaxed Linen Shirt', sku: 'NG-LS', storeId: 'nev-gray', units: 41, revenue: 17220, share: 24, stock: 96 },
  { name: 'Vitamin C Serum', sku: 'KK-SK-0301', storeId: 'miss-keela', units: 58, revenue: 15080, share: 20, stock: 31 },
  { name: '12-Piece Dinner Set', sku: 'HC-DN-0420', storeId: 'home-co', units: 29, revenue: 14355, share: 18, stock: 44 },
  { name: 'Electric Rice Cooker', sku: 'HC-APP-1042', storeId: 'home-co', units: 3, revenue: 1365, share: 3, stock: 38 },
]

// Few left → restock (urgent under 5); hardly selling → slow mover. Judged on the 30-day sales.
const stockHealth = ({ units, stock }) => {
  if (stock < 5) return { label: 'Restock', tone: 'danger' }
  if (stock <= 15) return { label: 'Restock', tone: 'warning' }
  if (units < 10) return { label: 'Slow mover', tone: 'neutral' }
  return { label: 'Healthy', tone: 'success' }
}

export const productPerformance = (periodId) =>
  productList.map((product) => {
    const share = reportPeriods[periodId].share
    const units = Math.max(1, Math.round(product.units * share))
    return { ...product, units, revenue: Math.round((product.revenue / product.units) * units), store: reportStore(product.storeId).name, health: stockHealth(product) }
  })

export const productsCsvRows = (rows) => [['Product', 'SKU', 'Store', 'Units', 'Revenue (GHS)', 'Stock left', 'Status'], ...rows.map((row) => [row.name, row.sku, row.store, row.units, row.revenue, row.stock, row.health.label])]

// ── Customer report ──────────────────────────────────────────────────────────

export const customerStats = [
  { label: 'New customers', value: '312', note: '↑ 24%' },
  { label: 'Returning', value: '41%', note: 'of orders', muted: true },
  { label: 'Lifetime value', value: 'GHS 1,840', note: 'average', muted: true },
  { label: 'WhatsApp opt-in', value: '78%' },
]

// `share` is the bar the design draws (orders against the busiest area's target).
export const ordersByArea = [
  { area: 'Greater Accra', orders: 812, share: 86 },
  { area: 'Kumasi', orders: 208, share: 22 },
  { area: 'Tema', orders: 176, share: 18 },
  { area: 'Takoradi', orders: 64, share: 7 },
  { area: 'Rest of Ghana', orders: 52, share: 5 },
  { area: 'International', orders: 14, share: 2.5 },
]

// New customers per month; the last one is the current month.
export const newCustomersByMonth = [
  { month: 'Aug', customers: 180 },
  { month: 'Sep', customers: 220 },
  { month: 'Oct', customers: 260 },
  { month: 'Nov', customers: 312 },
]

export const customerFacts = [
  { label: 'Came back within 60 days', value: '38%' },
  { label: 'Average orders per customer', value: '2.4' },
]

export const customersCsvRows = () => [
  ['Customers, 1 – 28 Nov 2026'],
  ...customerStats.map((stat) => [stat.label, stat.value]),
  ...customerFacts.map((fact) => [fact.label, fact.value]),
  [],
  ['Area', 'Orders'],
  ...ordersByArea.map((row) => [row.area, row.orders]),
  [],
  ['Month', 'New customers'],
  ...newCustomersByMonth.map((row) => [row.month, row.customers]),
]

// ── Website traffic ──────────────────────────────────────────────────────────

export const trafficStats = [
  { label: 'Visits', value: '48,210', note: '↑ 31%' },
  { label: 'Conversion rate', value: '2.7%', note: '↑ 0.3 pts' },
  { label: 'Mobile visits', value: '84%' },
  { label: 'Basket abandonment', value: '68%', note: '↓ 4 pts' },
]

export const trafficSources = [
  { source: 'Instagram', visits: 17820, orders: 402, share: 37 },
  { source: 'WhatsApp links', visits: 11340, orders: 388, share: 24 },
  { source: 'Google search', visits: 9610, orders: 251, share: 20 },
  { source: 'TikTok', visits: 6020, orders: 98, share: 12 },
  { source: 'Direct', visits: 3420, orders: 161, share: 7 },
]

// `share` is the bar the design draws for each step.
export const checkoutFunnel = [
  { step: 'Viewed a product', visitors: 21400, share: 100 },
  { step: 'Added to basket', visitors: 4880, share: 23 },
  { step: 'Started checkout', visitors: 2140, share: 10 },
  { step: 'Paid', visitors: 1300, share: 6 },
]

// ── Transactions by store ────────────────────────────────────────────────────

// November per store. `methods` is the share of payments by method, in the order of `paymentMethods`.
export const storeSales = [
  { storeId: 'home-co', change: '↑ 12% vs Oct', gross: 121180, orders: 168, average: 721, share: 65, refunds: 1520, fees: 2302, net: 117358, methods: [55, 28, 10, 7] },
  { storeId: 'nev-gray', change: '↑ 21% vs Oct', gross: 41010, orders: 89, average: 461, share: 22, refunds: 480, fees: 779, net: 39751, methods: [63, 18, 12, 7] },
  { storeId: 'miss-keela', change: '↑ 9% vs Oct', gross: 24230, orders: 47, average: 516, share: 13, refunds: 310, fees: 461, net: 23459, methods: [66, 14, 13, 7] },
]
export const allStoresSales = { orders: 304, gross: 186420, refunds: 2310, fees: 3542, net: 180568, methods: [58, 24, 11, 7] }

export const paymentMethods = [
  { id: 'momo', label: 'MoMo', color: '#3d1505' },
  { id: 'card', label: 'Card', color: '#8c5c40' },
  { id: 'telecel', label: 'Telecel', color: '#c79e85' },
  { id: 'at', label: 'AT', color: '#e0d1c7' },
]

export const transactionStatuses = {
  successful: { label: 'Successful', classes: 'bg-[#ebf4f0] text-[#027a48]' },
  pending: { label: 'Pending', classes: 'bg-[#f9f0eb] text-[#b54708]' },
  failed: { label: 'Failed', classes: 'bg-[#f9eded] text-[#b42318]' },
  refunded: { label: 'Refunded', classes: 'bg-[#eef2fa] text-[#2659bf]' },
}
export const statusLabel = (transaction) => `${transactionStatuses[transaction.status].label}${transaction.reason ? ` · ${transaction.reason}` : ''}`

const storeByPrefix = { HC: 'home-co', NG: 'nev-gray', MK: 'miss-keela' }
const methodNames = { momo: 'MTN MoMo', telecel: 'Telecel Cash', at: 'AT Money' }

// [reference, order, customer, phone, method (or the card as shown), amount, when, days ago, status, reason]
// The first seven are the designed rows; the rest are sample payments in the same style.
const transactionRows = [
  ['PSK_9f1c22a', 'HC-10512', 'Kofi Asante', '024 555 0192', 'momo', 1290, 'Today, 3:05pm', 0, 'successful'],
  ['PSK_9e77b10', 'NG-2041', 'Ama Kumi', '020 118 4471', 'Visa ···· 4421', 650, 'Today, 2:48pm', 0, 'successful'],
  ['PSK_9d02f6e', 'MK-0877', 'Esi Tetteh', '055 302 7712', 'telecel', 190, 'Today, 1:12pm', 0, 'pending'],
  ['PSK_9c5a3d1', 'HC-10511', 'Yaw Mensah', '027 118 9034', 'at', 705, 'Today, 11:40am', 0, 'successful'],
  ['PSK_9b81e4c', 'NG-2040', 'Dzifa Agbo', '059 210 6647', 'momo', 320, '27 Nov, 6:22pm', 1, 'failed', 'PIN timeout'],
  ['PSK_9a3f7b2', 'MK-0876', 'Adwoa Fosu', '050 682 7810', 'momo', 120, '27 Nov, 4:05pm', 1, 'successful'],
  ['PSK_99d60a8', 'HC-10498', 'Kwame Boakye', '024 771 2203', 'Mastercard ···· 0937', 310, '26 Nov, 9:20am', 2, 'refunded'],
  ['PSK_98c41f7', 'HC-10497', 'Abena Boateng', '020 441 7720', 'Visa ···· 1188', 910, '26 Nov, 8:02am', 2, 'successful'],
  ['PSK_97b02d3', 'NG-2039', 'Akosua Sarpong', '024 630 1175', 'momo', 480, '25 Nov, 7:45pm', 3, 'successful'],
  ['PSK_96a7e90', 'HC-10494', 'Efua Owusu', '027 118 9035', 'momo', 640, '25 Nov, 2:16pm', 3, 'successful'],
  ['PSK_9593c1b', 'MK-0875', 'Naa Lamptey', '054 220 9861', 'telecel', 265, '25 Nov, 10:31am', 3, 'successful'],
  ['PSK_948f2a6', 'HC-10491', 'Nana Ama', '024 900 3321', 'momo', 455, '24 Nov, 5:54pm', 4, 'successful'],
  ['PSK_9372d5e', 'NG-2038', 'Maame Yeboah', '020 775 4402', 'at', 540, '24 Nov, 1:08pm', 4, 'pending'],
  ['PSK_92610b4', 'HC-10489', 'Selorm Ofori', '059 210 6648', 'telecel', 2180, '23 Nov, 3:12pm', 5, 'failed', 'Insufficient funds'],
  ['PSK_915c8f3', 'MK-0874', 'Araba Quaye', '026 418 3390', 'momo', 340, '23 Nov, 11:47am', 5, 'successful'],
  ['PSK_904be72', 'HC-10487', 'Ama Darko', '026 778 4409', 'momo', 680, '22 Nov, 6:30pm', 6, 'successful'],
  ['PSK_8f3a6c1', 'NG-2037', 'Serwaa Bonsu', '055 904 2218', 'Visa ···· 7302', 870, '22 Nov, 9:15am', 6, 'successful'],
  ['PSK_8e29b50', 'HC-10484', 'Kojo Antwi', '024 316 7754', 'momo', 1090, '20 Nov, 4:42pm', 8, 'successful'],
  ['PSK_8d18a4f', 'MK-0873', 'Afia Nyarko', '050 127 6630', 'momo', 150, '19 Nov, 12:20pm', 9, 'refunded'],
  ['PSK_8c07f3e', 'HC-10480', 'Kwesi Appiah', '027 553 0916', 'at', 420, '18 Nov, 8:55am', 10, 'successful'],
  ['PSK_8bf6e2d', 'NG-2036', 'Adjoa Mensima', '020 689 3347', 'momo', 395, '16 Nov, 7:03pm', 12, 'successful'],
  ['PSK_8ae5d1c', 'HC-10475', 'Fiifi Coleman', '054 871 2065', 'Mastercard ···· 5514', 1360, '14 Nov, 2:38pm', 14, 'successful'],
  ['PSK_89d4c0b', 'MK-0872', 'Dede Ayew', '059 342 8817', 'telecel', 225, '12 Nov, 10:09am', 16, 'successful'],
  ['PSK_88c3bfa', 'HC-10470', 'Baaba Eshun', '024 208 5593', 'momo', 310, '9 Nov, 5:27pm', 19, 'successful'],
  ['PSK_87b2ae9', 'NG-2035', 'Enyonam Dzisi', '026 950 4471', 'momo', 720, '6 Nov, 1:50pm', 22, 'successful'],
  ['PSK_86a19d8', 'HC-10462', 'Yaa Asantewaa', '055 613 9902', 'Visa ···· 2096', 1845, '3 Nov, 11:14am', 25, 'successful'],
  ['PSK_85908c7', 'MK-0871', 'Akua Donkor', '020 334 7186', 'momo', 180, '2 Nov, 4:36pm', 26, 'failed', 'Cancelled'],
  ['PSK_847f7b6', 'HC-10458', 'Papa Kwesi Nkansah', '027 446 1239', 'momo', 955, '1 Nov, 9:41am', 27, 'successful'],
]

// Paystack's local-channel rate; shown in exports only.
const feeRate = 0.0195

export const transactions = transactionRows.map(([reference, order, customer, phone, method, amount, when, daysAgo, status, reason]) => ({
  reference,
  order,
  storeId: storeByPrefix[order.slice(0, 2)],
  customer,
  phone,
  method: methodNames[method] ?? method,
  channel: methodNames[method] ? method : 'card',
  amount,
  fee: Math.round(amount * feeRate * 100) / 100,
  when,
  daysAgo,
  status,
  reason,
}))

export const transactionRanges = [
  { value: 'month', label: '1 – 28 Nov 2026', days: 28 },
  { value: 'week', label: '22 – 28 Nov 2026', days: 7 },
  { value: 'today', label: 'Today, 28 Nov', days: 1 },
]
export const rangeDays = (value) => transactionRanges.find((range) => range.value === value).days

export const transactionsCsvRows = (rows) => [
  ['Reference', 'Order', 'Store', 'Customer', 'Phone', 'Method', 'Amount (GHS)', 'Paystack fee (GHS)', 'Date', 'Status'],
  ...rows.map((row) => [row.reference, row.order, reportStore(row.storeId).name, row.customer, row.phone, row.method, row.amount.toFixed(2), row.fee.toFixed(2), row.when, statusLabel(row)]),
]

const summaryHead = ['Store', 'Orders', 'Gross sales (GHS)', 'Refunds (GHS)', 'Paystack fees (GHS)', 'Net payout (GHS)', ...paymentMethods.map((method) => `${method.label} %`)]
const summaryLine = (name, sales) => [name, sales.orders, sales.gross, -sales.refunds, -sales.fees, sales.net, ...sales.methods]

// Summary for one store followed by its payments, or for every store when `storeId` is 'all'.
export const storeReportCsvRows = (storeId) => {
  const chosen = storeSales.filter((sales) => storeId === 'all' || sales.storeId === storeId)
  return [
    ['Transactions by store, 1 – 28 Nov 2026'],
    summaryHead,
    ...chosen.map((sales) => summaryLine(reportStore(sales.storeId).name, sales)),
    ...(storeId === 'all' ? [summaryLine('All stores', allStoresSales)] : []),
    [],
    ...transactionsCsvRows(transactions.filter((row) => storeId === 'all' || row.storeId === storeId)),
  ]
}

// ── Exports ──────────────────────────────────────────────────────────────────

// Sample Paystack payouts for the Payouts export.
const payouts = [
  { storeId: 'home-co', date: '27 Nov 2026', amount: 31240, reference: 'PO_7c41a9', bank: 'GCB ···· 2210 · GCB2711HC031' },
  { storeId: 'home-co', date: '20 Nov 2026', amount: 28915, reference: 'PO_7b30f8', bank: 'GCB ···· 2210 · GCB2011HC027' },
  { storeId: 'nev-gray', date: '27 Nov 2026', amount: 10480, reference: 'PO_7c41b2', bank: 'GCB ···· 2210 · GCB2711NG014' },
  { storeId: 'nev-gray', date: '20 Nov 2026', amount: 9870, reference: 'PO_7b3101', bank: 'GCB ···· 2210 · GCB2011NG012' },
  { storeId: 'miss-keela', date: '27 Nov 2026', amount: 6120, reference: 'PO_7c41c5', bank: 'GCB ···· 2210 · GCB2711MK009' },
  { storeId: 'miss-keela', date: '20 Nov 2026', amount: 5745, reference: 'PO_7b3114', bank: 'GCB ···· 2210 · GCB2011MK008' },
]

const inStores = (storeIds) => (row) => storeIds.includes(row.storeId)

// Each store's part of a day's revenue follows its share of all sales.
const salesByDayRows = (storeIds, dayCount) => {
  const chosen = storeSales.filter(inStores(storeIds))
  const share = sum(chosen.map((sales) => sales.share)) / 100
  const average = sum(chosen.map((sales) => sales.gross)) / sum(chosen.map((sales) => sales.orders))
  return [
    ['Date', 'Revenue (GHS)', 'Orders', 'Paystack fees (GHS)', 'Refunds (GHS)'],
    ...dailyRevenue.slice(-dayCount).map((revenue, index) => {
      const part = Math.round(revenue * share)
      return [`${days.slice(-dayCount)[index]} 2026`, part, Math.max(1, Math.round(part / average)), Math.round(part * feeRate), Math.round(part * 0.012)]
    }),
  ]
}

// The reports the Export dialog offers. `rows(storeIds, days)` builds the file for those stores and that many days back.
export const exportReports = [
  {
    id: 'transactions',
    title: 'Transactions by store',
    detail: 'Every payment with its store, method, Paystack fee and status',
    rows: (storeIds, dayCount) => transactionsCsvRows(transactions.filter((row) => storeIds.includes(row.storeId) && row.daysAgo < dayCount)),
  },
  {
    id: 'products',
    title: 'Sales by product',
    detail: 'Units, revenue, stock left',
    rows: (storeIds, dayCount) => productsCsvRows(productPerformance(dayCount < 28 ? '7d' : '30d').filter(inStores(storeIds))),
  },
  {
    id: 'payouts',
    title: 'Payouts',
    detail: 'Paystack payouts and bank references',
    rows: (storeIds) => [['Payout', 'Store', 'Date', 'Amount (GHS)', 'Bank reference'], ...payouts.filter(inStores(storeIds)).map((payout) => [payout.reference, reportStore(payout.storeId).name, payout.date, payout.amount, payout.bank])],
  },
  { id: 'sales-by-day', title: 'Sales by day', detail: 'Revenue, orders, fees and refunds per day', rows: salesByDayRows },
]

export const exportFormats = ['Excel (.xlsx)', 'CSV (.csv)', 'PDF (.pdf)']
export const accountsEmail = 'accounts@homeandco.com.gh'

const allStoreIds = reportStores.map((store) => store.id)

// One-click downloads on the overview. The first opens its own screen instead.
export const quickReports = [
  { label: 'Transactions by store', to: '/admin/reports/transactions' },
  { label: 'Sales report', file: 'sales-report', rows: () => salesByDayRows(allStoreIds, 30) },
  { label: 'Stock report', file: 'stock-report', rows: () => [['Product', 'SKU', 'Store', 'Stock left', 'Status'], ...productPerformance('30d').map((row) => [row.name, row.sku, row.store, row.stock, row.health.label])] },
  { label: 'Payments report', file: 'payments-report', rows: () => transactionsCsvRows(transactions) },
  {
    label: 'Customer list',
    file: 'customer-list',
    rows: () => [['Customer', 'Phone', 'Store', 'Last order'], ...transactions.map((row) => [row.customer, row.phone, reportStore(row.storeId).name, row.order])],
  },
  { label: 'Delivery report', file: 'delivery-report', rows: () => [['Region', 'Share of orders %'], ...ordersByRegion.map((row) => [row.label, row.share])] },
]

// Everything the overview shows for a period, as one file.
export const overviewCsvRows = (periodId) => {
  const period = reportPeriods[periodId]
  return [
    [`Reports, ${period.label.toLowerCase()} to 28 Nov 2026`],
    ...period.stats.map((stat) => [stat.label, stat.value, stat.note]),
    [],
    ['Date', 'Revenue (GHS)', 'Previous period (GHS)'],
    ...period.series.labels.map((label, index) => [label, period.series.current[index], period.series.previous[index]]),
    [],
    ['Category', 'Share of revenue %'],
    ...salesByCategory.map((row) => [row.label, row.share]),
    [],
    ['Product', 'Category', 'Sold', 'Revenue (GHS)'],
    ...topProducts(periodId).map((row) => [row.name, row.category, row.sold, row.revenue]),
    [],
    ['Region', 'Share of orders %'],
    ...ordersByRegion.map((row) => [row.label, row.share]),
  ]
}
