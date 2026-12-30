// Mock payments data for the Payments screens. Amounts are in GHS; the admin's "today" is Sat 28 Nov 2026.

export const formatMoney = (amount) => `GHS ${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const bankAccount = 'GCB ···· 2201'

export const paymentStats = [
  { label: 'Received this month', value: 'GHS 186,420', note: '↑ 14% vs October', tone: 'success' },
  { label: 'Pending', value: 'GHS 1,240', note: '3 payments waiting', tone: 'muted' },
  { label: 'Failed', value: '7 payments', note: 'Customers were notified', tone: 'danger', to: '/admin/payments/failed' },
  { label: 'Refunded', value: 'GHS 2,310', note: '4 refunds this month', tone: 'success', to: '/admin/payments/refunds' },
]

// How customers paid in November. `swatch` matches the method's slice of the split bar.
export const paymentMethods = [
  { id: 'momo', name: 'MTN Mobile Money', short: 'MTN MoMo', badge: 'MOMO', badgeClass: 'bg-[#fecc00] text-[#111]', swatch: 'bg-[#3d1505]', payments: 762, amount: 108120, share: 58, failed: 2.1 },
  { id: 'card', name: 'Visa and Mastercard', short: 'Card', badge: 'Card', badgeClass: 'bg-[#f5f5f5] text-[#111]', swatch: 'bg-[#7a4d33]', payments: 298, amount: 44740, share: 24, failed: 3.4 },
  { id: 'telecel', name: 'Telecel Cash', short: 'Telecel Cash', badge: 'TELECEL', badgeClass: 'bg-[#c21a21] text-white', swatch: 'bg-[#b89480]', payments: 161, amount: 20510, share: 11, failed: 4.0 },
  { id: 'at', name: 'AT Money', short: 'AT Money', badge: 'AT', badgeClass: 'bg-[#1a54b8] text-white', swatch: 'bg-[#e0d1c7]', payments: 91, amount: 13050, share: 7, failed: 1.1 },
]

export const methodsSummary = 'November · 1,312 payments'
// A method's failure rate is shown in red from here up.
export const highFailureRate = 4

// The payouts card beside the methods table.
export const payoutsSummary = {
  schedule: 'Paystack · T+1',
  next: { when: 'Next payout · Mon 30 Nov', amount: 18640, detail: 'To GCB Bank ···· 2210 · 41 payments' },
  recent: [
    { amount: 7840.2, date: 'Fri 27 Nov', status: 'Paid' },
    { amount: 4402, date: 'Thu 26 Nov', status: 'Paid' },
    { amount: 5388.6, date: 'Wed 25 Nov', status: 'Paid' },
  ],
  fees: 3541.98,
}

const person = (name, phone) => ({ name, phone, initials: name.split(' ').map((part) => part[0]).join('') })
const people = {
  kofi: person('Kofi Asante', '024 555 0192'),
  abena: person('Abena Boateng', '020 441 7720'),
  yaw: person('Yaw Mensah', '055 302 1184'),
  efua: person('Efua Owusu', '027 118 9034'),
  nana: person('Nana Ama', '024 900 3321'),
  kwame: person('Kwame Boakye', '050 662 7810'),
  ama: person('Ama Darko', '026 778 4409'),
  selorm: person('Selorm Ofori', '059 210 6647'),
  akua: person('Akua Sarpong', '024 118 2290'),
  joseph: person('Joseph Tetteh', '050 990 1123'),
  linda: person('Linda Mensah', '055 223 4410'),
  esi: person('Esi Owusu', '024 331 0872'),
  daniel: person('Daniel Kpodo', '020 615 4478'),
  grace: person('Grace Asante', '027 440 9165'),
}

// "1:16pm" as minutes since midnight.
const minutesOf = (time) => {
  const [, hours, minutes, half] = time.match(/^(\d+):(\d+)(am|pm)$/)
  return ((Number(hours) % 12) + (half === 'pm' ? 12 : 0)) * 60 + Number(minutes)
}

const tx = (ref, order, customer, method, label, amount, day, time, status, extra = {}) => ({ ref, order, customer: people[customer], method, label, amount, day, time, status, store: 'home-co', ...extra })

// Sorted newest first. The first six entries are the ones the design shows; the rest fill the month in the same style.
// `day` is the day of November 2026; `method` is a paymentMethods id and `label` is what the customer used.
export const seedTransactions = [
  tx('PSK_8c1d02e', 'HC-10496', 'kofi', 'momo', 'MTN MoMo', 1090, 28, '2:42pm', 'successful'),
  tx('PSK_7f2a91c', 'HC-10495', 'abena', 'card', 'Visa ···· 4421', 864, 28, '1:16pm', 'successful'),
  tx('PSK_77b03aa', 'HC-10494', 'yaw', 'telecel', 'Telecel Cash', 420, 28, '12:03pm', 'pending'),
  tx('PSK_70e5c18', 'HC-10493', 'efua', 'at', 'AT Money', 640, 28, '10:48am', 'successful'),
  tx('PSK_6d4f210', 'HC-10489', 'selorm', 'momo', 'MTN MoMo', 2180, 26, '3:13pm', 'failed', { reason: 'PIN timeout' }),
  tx('PSK_6a9e7b3', 'HC-10471', 'kwame', 'card', 'Mastercard ···· 0937', 310, 24, '9:20am', 'refunded', { refunded: '25 Nov' }),
  tx('PSK_8b77e4d', 'HC-10492', 'nana', 'momo', 'MTN MoMo', 455, 27, '6:21pm', 'successful'),
  tx('PSK_8a40c19', 'HC-10491', 'kwame', 'card', 'Visa ···· 4421', 310, 27, '4:06pm', 'successful'),
  tx('PSK_89f21b6', 'HC-10490', 'ama', 'momo', 'MTN MoMo', 680, 27, '11:31am', 'successful'),
  tx('PSK_6c08a57', 'HC-10486', 'akua', 'momo', 'MTN MoMo', 640, 26, '11:41am', 'failed', { reason: 'PIN timeout' }),
  tx('PSK_6b93d02', 'HC-10485', 'grace', 'card', 'Mastercard ···· 1180', 1240, 26, '9:05am', 'successful', { store: 'nev-gray' }),
  tx('PSK_6b11f7e', 'HC-10479', 'joseph', 'card', 'Visa ···· 9902', 1090, 25, '8:03pm', 'failed', { reason: 'Declined by bank' }),
  tx('PSK_6ae4c30', 'HC-10478', 'linda', 'at', 'AT Money', 210, 25, '2:30pm', 'successful'),
  tx('PSK_6ad0b91', 'HC-10476', 'daniel', 'telecel', 'Telecel Cash', 455, 25, '10:12am', 'pending'),
  tx('PSK_6ab7e25', 'HC-10474', 'abena', 'card', 'Visa ···· 4421', 620, 24, '5:44pm', 'successful'),
  tx('PSK_6aa3d18', 'HC-10472', 'esi', 'momo', 'MTN MoMo', 365, 24, '1:09pm', 'pending', { store: 'miss-keela' }),
  tx('PSK_69f8c04', 'HC-10469', 'kofi', 'momo', 'MTN MoMo', 680, 23, '7:15pm', 'successful'),
  tx('PSK_69e2a7b', 'HC-10466', 'esi', 'momo', 'MTN MoMo', 185, 23, '11:02am', 'refunded', { refunded: '25 Nov' }),
  tx('PSK_69c51e9', 'HC-10463', 'nana', 'telecel', 'Telecel Cash', 910, 22, '4:20pm', 'successful'),
  tx('PSK_69b0f33', 'HC-10460', 'yaw', 'at', 'AT Money', 310, 21, '12:47pm', 'successful', { store: 'nev-gray' }),
  tx('PSK_699d6a2', 'HC-10457', 'efua', 'card', 'Visa ···· 7310', 1300, 20, '9:38am', 'successful'),
  tx('PSK_6987b40', 'HC-10431', 'daniel', 'momo', 'MTN MoMo', 95, 19, '3:51pm', 'refunded', { refunded: '22 Nov' }),
].sort((a, b) => b.day - a.day || minutesOf(b.time) - minutesOf(a.time))

export const transactionStatuses = {
  successful: { label: 'Successful', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  refunded: { label: 'Refunded', tone: 'info' },
}

export const statusLabel = (transaction) => (transaction.status === 'failed' && transaction.reason ? `Failed · ${transaction.reason}` : transactionStatuses[transaction.status].label)

export const transactionDate = (transaction) => `${transaction.day === 28 ? 'Today' : `${transaction.day} Nov`}, ${transaction.time}`

export const methodFilters = [{ value: 'all', label: 'All' }, ...paymentMethods.map((method) => ({ value: method.id, label: method.short }))]
export const statusFilters = [{ value: 'all', label: 'All' }, ...Object.entries(transactionStatuses).map(([value, status]) => ({ value, label: status.label }))]

// Paystack's fee, as the design's sample works out (GHS 16.85 on GHS 864.00).
const feeRate = 0.0195
const feeFor = (amount) => Math.round(amount * feeRate * 100) / 100

const mobile = (transaction) => transaction.method !== 'card'

// Paystack pays out the next working day (T+1).
const payoutDay = (day) => {
  const date = new Date(2026, 10, day + 1)
  while (date.getDay() === 0 || date.getDay() === 6) date.setDate(date.getDate() + 1)
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
}

// The "Payment" card of the detail drawer: [{ label, value, tone? }]. Order and customer are added by the drawer as links.
export const paymentBreakdown = (transaction) => {
  const earned = transaction.status === 'successful'
  const fee = earned ? feeFor(transaction.amount) : 0
  const settles = {
    successful: `${transaction.day >= 27 ? '' : 'Paid out '}${payoutDay(transaction.day)} to ${bankAccount}`,
    pending: 'After the customer pays',
    failed: 'Nothing to settle',
    refunded: 'Returned to the customer',
  }[transaction.status]
  return {
    method: transaction.label,
    channel: mobile(transaction) ? 'Mobile money · PIN prompt' : 'Card · 3-D Secure',
    fee: fee ? `– ${formatMoney(fee)}` : formatMoney(0),
    receive: formatMoney(earned ? transaction.amount - fee : 0),
    earned,
    settles,
  }
}

// "1:16pm" → "1:15pm", for the step before the payment itself.
const minuteBefore = (time) => {
  const total = minutesOf(time) - 1
  const hour = Math.floor(total / 60)
  return `${hour % 12 || 12}:${String(total % 60).padStart(2, '0')}${hour >= 12 ? 'pm' : 'am'}`
}

// What happened to a payment, oldest first: [{ time, text }].
export const paymentTimeline = (transaction) => {
  const { time, status } = transaction
  const steps = [
    { time: minuteBefore(time), text: 'Checkout started' },
    mobile(transaction) ? { time: minuteBefore(time), text: `PIN prompt sent to ${transaction.customer.phone}` } : { time, text: '3-D Secure code entered' },
  ]
  if (status === 'pending') return [...steps, { time, text: 'Waiting for the customer to approve' }]
  if (status === 'failed') return [...steps, { time, text: `Payment failed: ${transaction.reason}` }, { time, text: 'Customer notified on WhatsApp' }]
  steps.push({ time, text: mobile(transaction) ? 'Payment approved by the network' : 'Payment approved by bank' }, { time, text: 'Receipt sent on WhatsApp and email' })
  if (status === 'refunded') steps.push({ time: transaction.refunded, text: `Refund sent to ${transaction.label}` })
  return steps
}

export const transactionsCsvRows = (transactions) => [
  ['Reference', 'Order', 'Customer', 'Phone', 'Method', 'Amount (GHS)', 'Date', 'Status'],
  ...transactions.map((transaction) => [transaction.ref, transaction.order, transaction.customer.name, transaction.customer.phone, transaction.label, transaction.amount.toFixed(2), `${transaction.day} Nov 2026, ${transaction.time}`, statusLabel(transaction)]),
]

export const receiptCsvRows = (transaction) => {
  const breakdown = paymentBreakdown(transaction)
  return [
    ['Reference', transaction.ref],
    ['Date', `${transaction.day} Nov 2026, ${transaction.time}`],
    ['Order', transaction.order],
    ['Customer', transaction.customer.name],
    ['Method', breakdown.method],
    ['Channel', breakdown.channel],
    ['Amount', formatMoney(transaction.amount)],
    ['Paystack fee', breakdown.fee],
    ['You receive', breakdown.receive],
    ['Status', statusLabel(transaction)],
  ]
}

// Failed payments screen. `reminded` is when a reminder last went out; `recovered` means the customer paid after all.
export const failedStats = [
  { label: 'Failed this week', value: '23', note: 'GHS 18,940 at stake', tone: 'muted' },
  { label: 'Recovered', value: '14', note: '61% · GHS 11,220', tone: 'success' },
  { label: 'Top reason', value: 'Insufficient MoMo balance', note: '9 of 23', tone: 'muted' },
]

export const seedFailedPayments = [
  { order: 'HC-10489', date: '26 Nov, 3:12pm', customer: people.selorm, method: 'Telecel Cash', reason: 'Insufficient balance', amount: 2180 },
  { order: 'HC-10486', date: '26 Nov, 11:40am', customer: people.akua, method: 'MTN MoMo', reason: 'PIN prompt timed out', amount: 640 },
  { order: 'HC-10479', date: '25 Nov, 8:02pm', customer: people.joseph, method: 'Visa ···· 9902', reason: 'Declined by bank', amount: 1090, reminded: '2h ago' },
  { order: 'HC-10471', date: '24 Nov, 6:30pm', customer: people.linda, method: 'AT Money', reason: 'Customer cancelled', amount: 310, recovered: true },
]

export const refunds = [
  { id: 'RF-118', date: '27 Nov', order: 'HC-10491', customer: 'Kwame Boakye', method: 'Visa ···· 4421', approvedBy: 'Store owner', amount: 310, status: 'processing' },
  { id: 'RF-117', date: '25 Nov', order: 'HC-10466', customer: 'Esi Owusu', method: 'MTN MoMo', approvedBy: 'Esi Quaye', amount: 185, status: 'refunded' },
  { id: 'RF-116', date: '22 Nov', order: 'HC-10431', customer: 'Daniel Kpodo', method: 'MTN MoMo', approvedBy: 'Esi Quaye', amount: 95, status: 'refunded' },
  { id: 'RF-115', date: '19 Nov', order: 'HC-10398', customer: 'Grace Asante', method: 'Mastercard ···· 1180', approvedBy: 'Store owner', amount: 1290, status: 'refunded' },
]

export const refundStatuses = {
  processing: { label: 'Processing', tone: 'warning' },
  refunded: { label: 'Refunded', tone: 'success' },
}

export const refundsCsvRows = [
  ['Refund', 'Date', 'Order', 'Customer', 'Method', 'Approved by', 'Amount (GHS)', 'Status'],
  ...refunds.map((refund) => [refund.id, `${refund.date} 2026`, refund.order, refund.customer, refund.method, refund.approvedBy, -refund.amount, refundStatuses[refund.status].label]),
]

export const payoutStats = [
  { label: 'Next payout', value: 'GHS 6,912.40', note: `Mon 30 Nov · ${bankAccount}`, tone: 'muted' },
  { label: 'Paid out in November', value: 'GHS 48,210.75', note: '↑ 14% vs October', tone: 'success' },
  { label: 'Fees in November', value: 'GHS 912.30', note: '1.9% average', tone: 'muted' },
]

export const payouts = [
  { id: 'PO-3381', account: bankAccount, date: 'Mon 30 Nov', orders: 24, fees: 120.1, amount: 6912.4, status: 'scheduled' },
  { id: 'PO-3374', account: bankAccount, date: 'Fri 27 Nov', orders: 31, fees: 151.8, amount: 7840.2, status: 'paid' },
  { id: 'PO-3369', account: bankAccount, date: 'Thu 26 Nov', orders: 18, fees: 88.4, amount: 4402, status: 'paid' },
  { id: 'PO-3362', account: bankAccount, date: 'Wed 25 Nov', orders: 22, fees: 104.95, amount: 5388.6, status: 'paid' },
  { id: 'PO-3355', account: 'MTN MoMo ···· 4567', date: 'Tue 24 Nov', orders: 9, fees: 41.2, amount: 2016, status: 'paid' },
  { id: 'PO-3349', account: bankAccount, date: 'Mon 23 Nov', orders: 27, fees: 133.7, amount: 6690.3, status: 'on-hold' },
]

export const payoutStatuses = {
  scheduled: { label: 'Scheduled', tone: 'info' },
  paid: { label: 'Paid', tone: 'success' },
  'on-hold': { label: 'On hold', tone: 'warning' },
}

// The two figures under the next payout on the phone's Money screen, as its design shows them.
export const mobileMoneyTiles = [
  { label: 'Paid out (Nov)', value: 'GHS 48,210', to: '/admin/payments/payouts' },
  { label: 'Failed payments', value: '3', to: '/admin/payments/failed' },
]
