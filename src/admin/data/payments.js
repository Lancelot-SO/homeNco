// What the Payments screens show, worked out from the orders: one payment per order.
// Payouts and Paystack's own records (fees, settlement dates) arrive with the Paystack connection.
import { transactionsOf } from './reports'

export const formatMoney = (amount) => `GHS ${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

// The figures at the top cover this many days, counting today.
export const periodDays = 30
const periodLabel = `last ${periodDays} days`

const sum = (values) => values.reduce((total, value) => total + value, 0)
const plural = (count, word) => `${count.toLocaleString('en-GB')} ${word}${count === 1 ? '' : 's'}`

// How a method is drawn. `swatch` matches its slice of the split bar. "Other" is anything outside Paystack's
// channels, such as an order staff entered by hand.
const methodInfo = [
  { id: 'momo', name: 'MTN Mobile Money', short: 'MTN MoMo', badge: 'MOMO', badgeClass: 'bg-[#fecc00] text-[#111]', swatch: 'bg-[#3d1505]' },
  { id: 'card', name: 'Visa and Mastercard', short: 'Card', badge: 'Card', badgeClass: 'bg-[#f5f5f5] text-[#111]', swatch: 'bg-[#7a4d33]' },
  { id: 'telecel', name: 'Telecel Cash', short: 'Telecel Cash', badge: 'TELECEL', badgeClass: 'bg-[#c21a21] text-white', swatch: 'bg-[#b89480]' },
  { id: 'at', name: 'AT Money', short: 'AT Money', badge: 'AT', badgeClass: 'bg-[#1a54b8] text-white', swatch: 'bg-[#e0d1c7]' },
  { id: 'other', name: 'Other', short: 'Other', badge: 'Other', badgeClass: 'bg-[#f5f5f5] text-[#111]', swatch: 'bg-[#d9d6d0]' },
]

// A method's failure rate is shown in red from here up.
export const highFailureRate = 4

export const transactionStatuses = {
  successful: { label: 'Successful', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  refunded: { label: 'Refunded', tone: 'info' },
  // Never paid for and the order was cancelled: nothing failed and nothing is owed.
  cancelled: { label: 'Order cancelled', tone: 'neutral' },
}

export const statusLabel = (transaction) => transactionStatuses[transaction.status].label

export const methodFilters = [{ value: 'all', label: 'All' }, ...methodInfo.map((method) => ({ value: method.id, label: method.short }))]
export const statusFilters = [{ value: 'all', label: 'All' }, ...Object.entries(transactionStatuses).map(([value, status]) => ({ value, label: status.label }))]

// Every order's payment, newest first: { reference, order, storeId, customer, phone, method, channel, amount,
// refunded, when, daysAgo, status }.
export const paymentsOf = (orders) =>
  transactionsOf(orders)
    .map(({ reason, ...payment }) => (reason ? { ...payment, status: 'cancelled' } : payment))
    .sort((a, b) => a.daysAgo - b.daysAgo)

// The Payments screen's figures for the last `periodDays` days: { stats, methods, summary }.
export const paymentsOverview = (payments) => {
  const recent = payments.filter((payment) => payment.daysAgo < periodDays && payment.status !== 'cancelled')
  const of = (status) => recent.filter((payment) => payment.status === status)
  const total = (rows) => sum(rows.map((row) => row.amount))
  const received = of('successful')
  const pending = of('pending')
  const failed = of('failed')
  const refunded = recent.filter((payment) => payment.refunded > 0)
  const methods = methodInfo
    .map((method) => {
      const rows = recent.filter((payment) => payment.channel === method.id)
      const done = rows.filter((payment) => payment.status === 'successful')
      return {
        ...method,
        attempts: rows.length,
        payments: done.length,
        amount: total(done),
        share: total(received) ? Math.round((total(done) / total(received)) * 100) : 0,
        failed: rows.length ? (rows.filter((payment) => payment.status === 'failed').length / rows.length) * 100 : 0,
      }
    })
    .filter((method) => method.id !== 'other' || method.attempts > 0)
  return {
    stats: [
      { label: `Received · ${periodLabel}`, value: formatMoney(total(received)), note: plural(received.length, 'payment'), tone: 'success' },
      { label: 'Pending', value: formatMoney(total(pending)), note: pending.length ? `${plural(pending.length, 'payment')} waiting` : 'Nothing waiting', tone: 'muted' },
      { label: 'Failed', value: plural(failed.length, 'payment'), note: failed.length ? formatMoney(total(failed)) : `None in the ${periodLabel}`, tone: failed.length ? 'danger' : 'muted', to: '/admin/payments/failed' },
      { label: 'Refunded', value: formatMoney(sum(refunded.map((payment) => payment.refunded))), note: plural(refunded.length, 'refund'), tone: 'muted', to: '/admin/payments/refunds' },
    ],
    methods,
    summary: `${periodLabel.charAt(0).toUpperCase()}${periodLabel.slice(1)} · ${plural(recent.length, 'payment')}`,
  }
}

export const transactionsCsvRows = (payments) => [
  ['Reference', 'Order', 'Customer', 'Phone', 'Method', 'Amount (GHS)', 'Order placed', 'Status'],
  ...payments.map((payment) => [payment.reference, payment.order, payment.customer, payment.phone, payment.method, payment.amount.toFixed(2), payment.when, statusLabel(payment)]),
]

export const receiptCsvRows = (payment) => [
  ['Reference', payment.reference],
  ['Order', payment.order],
  ['Order placed', payment.when],
  ['Customer', payment.customer],
  ['Method', payment.method],
  ['Amount', formatMoney(payment.amount)],
  ...(payment.refunded ? [['Refunded', formatMoney(payment.refunded)]] : []),
  ['Status', statusLabel(payment)],
]

// Orders still owed: the payment failed, or has not been made. An order that was cancelled is no longer owed.
export const unpaidOf = (payments) => payments.filter((payment) => payment.status === 'pending' || payment.status === 'failed')

export const unpaidStats = (payments) => {
  const unpaid = unpaidOf(payments)
  const failed = unpaid.filter((payment) => payment.status === 'failed')
  const oldest = Math.max(0, ...unpaid.map((payment) => payment.daysAgo))
  return [
    { label: 'Waiting for payment', value: plural(unpaid.length, 'order'), note: `${formatMoney(sum(unpaid.map((payment) => payment.amount)))} owed`, tone: 'muted' },
    { label: 'Payment failed', value: plural(failed.length, 'order'), note: failed.length ? 'The customer tried and it did not go through' : 'None', tone: failed.length ? 'danger' : 'muted' },
    { label: 'Longest wait', value: unpaid.length ? (oldest === 0 ? 'Today' : plural(oldest, 'day')) : 'None', note: 'Since the order was placed', tone: 'muted' },
  ]
}

export const reminderText = (payment) => `Hi ${payment.customer.split(' ')[0]}, your order ${payment.order} is waiting for payment. Reply here if you need help finishing it.`

// Orders that had money sent back, in full or in part.
export const refundsOf = (payments) => payments.filter((payment) => payment.refunded > 0)
export const refundState = (payment) => (payment.status === 'refunded' ? { label: 'Refunded in full', tone: 'success' } : { label: 'Part refunded', tone: 'info' })

export const refundsCsvRows = (payments) => [
  ['Order', 'Order placed', 'Customer', 'Method', 'Order total (GHS)', 'Refunded (GHS)', 'Status'],
  ...refundsOf(payments).map((payment) => [payment.order, payment.when, payment.customer, payment.method, payment.amount.toFixed(2), (-payment.refunded).toFixed(2), refundState(payment).label]),
]
