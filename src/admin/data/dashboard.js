import arrowLeftIcon from '../assets/icons/arrow-left-16.svg'
import cartIcon from '../assets/icons/cart-16.svg'
import packageIcon from '../assets/icons/package-16.svg'
import truckIcon from '../assets/icons/truck-16.svg'
import { formatGhs, orderStatuses, orderSummary, paymentMethodLabel } from './orders'

const now = new Date()
const part = (options) => now.toLocaleDateString('en-GB', options)
// Today, as the header and the dashboard write it: 'Sat, 28 Nov 2026', 'Saturday, 28 November', 'Sat 28 Nov'.
export const today = {
  short: `${part({ weekday: 'short' })}, ${part({ day: 'numeric', month: 'short', year: 'numeric' })}`,
  long: `${part({ weekday: 'long' })}, ${part({ day: 'numeric', month: 'long' })}`,
  brief: `${part({ weekday: 'short' })} ${part({ day: 'numeric', month: 'short' })}`,
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dayStart = (date, back = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - back)
const sales = (orders) => orders.reduce((sum, order) => sum + orderSummary(order).paid, 0)
const between = (orders, from, to) => orders.filter((order) => new Date(order.placedAt) >= from && new Date(order.placedAt) < to)
// '↑ 18% vs last Sat', and the tone to write it in. With nothing to compare against it says so.
const versus = (value, before, what) => {
  if (!before) return { note: `Nothing ${what} to compare`, tone: 'neutral' }
  const change = Math.round(((value - before) / before) * 100)
  return { note: `${change < 0 ? '↓' : '↑'} ${Math.abs(change)}% vs ${what}`, tone: change < 0 ? 'danger' : 'success' }
}

export const formatShort = (value) => {
  if (value >= 1_000_000) return `GHS ${(value / 1_000_000).toFixed(2)}m`
  if (value >= 100_000) return `GHS ${Math.round(value / 1000)}k`
  if (value >= 1000) return `GHS ${(value / 1000).toFixed(1)}k`
  return `GHS ${Math.round(value)}`
}

const itemsLine = ({ items }) => `${items[0].name}${items.length > 1 ? ` + ${items.length - 1} more` : items[0].qty > 1 ? ` ×${items[0].qty}` : ''}`

// Everything the dashboard shows, worked out from one store's orders, the open returns and its stock.
//   orders     the admin's orders for the store, newest first (see session/orders.js)
//   returns    the returns of those orders
//   lowStock   how many stock items are low or sold out
// Sales are what each order comes to (goods, less discount, plus delivery); cancelled orders are left out.
export const dashboardFigures = ({ orders, returns, lowStock }) => {
  const now = new Date()
  const kept = orders.filter((order) => order.status !== 'cancelled')
  const todays = between(kept, dayStart(now), dayStart(now, -1))
  const lastWeek = between(kept, dayStart(now, 7), dayStart(now, 6))
  const lastDay = `last ${now.toLocaleDateString('en-GB', { weekday: 'short' })}`
  const awaiting = kept.filter((order) => order.payment.status === 'awaiting')
  const count = (status) => orders.filter((order) => order.status === status).length
  const openReturns = returns.filter((entry) => entry.status !== 'refunded' && entry.status !== 'rejected').length

  const stats = [
    { label: 'Sales today', value: formatGhs(sales(todays)), ...versus(sales(todays), sales(lastWeek), lastDay) },
    { label: 'Orders today', value: String(todays.length), ...versus(todays.length, lastWeek.length, lastDay) },
    { label: 'Awaiting payment', value: String(awaiting.length), note: `${formatGhs(sales(awaiting))} pending`, tone: awaiting.length ? 'danger' : 'neutral' },
    { label: 'Low stock', value: `${lowStock} item${lowStock === 1 ? '' : 's'}`, note: lowStock ? 'Restock this week' : 'Nothing running low', tone: lowStock ? 'danger' : 'neutral', to: '/admin/inventory' },
  ]

  // Revenue per period. The last bar is the current one.
  const period = (label, bars, before, what) => {
    const total = bars.reduce((sum, bar) => sum + bar.value, 0)
    return { label, total: formatGhs(total), change: versus(total, before, what).note, bars }
  }
  const days = [6, 5, 4, 3, 2, 1, 0].map((back) => ({ label: dayStart(now, back).toLocaleDateString('en-GB', { weekday: 'short' }), value: sales(between(kept, dayStart(now, back), dayStart(now, back - 1))) }))
  // Thirty days as five runs of six.
  const runs = [4, 3, 2, 1, 0].map((back) => {
    const from = dayStart(now, back * 6 + 5)
    const to = dayStart(now, back * 6 - 1)
    const last = dayStart(now, back * 6)
    return { label: `${from.getDate()} ${months[from.getMonth()]} – ${last.getDate()} ${months[last.getMonth()]}`, value: sales(between(kept, from, to)) }
  })
  const year = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((back) => {
    const from = new Date(now.getFullYear(), now.getMonth() - back, 1)
    return { label: months[from.getMonth()], value: sales(between(kept, from, new Date(from.getFullYear(), from.getMonth() + 1, 1))) }
  })
  const revenue = {
    '7d': period('7 days', days, sales(between(kept, dayStart(now, 13), dayStart(now, 6))), 'last week'),
    '30d': period('30 days', runs, sales(between(kept, dayStart(now, 59), dayStart(now, 29))), 'previous 30 days'),
    '12m': period('12 months', year, sales(between(kept, new Date(now.getFullYear() - 2, now.getMonth() + 1, 1), new Date(now.getFullYear() - 1, now.getMonth() + 1, 1))), 'last year'),
  }

  const todos = [
    { label: 'New orders to accept', count: count('new'), icon: cartIcon, to: '/admin/orders?status=new' },
    { label: 'Orders to pack', count: count('paid'), icon: packageIcon, to: '/admin/orders?status=to-pack' },
    { label: 'Out for delivery', count: count('out-for-delivery'), icon: truckIcon, to: '/admin/orders?status=out-for-delivery' },
    { label: 'Return requests', count: openReturns, icon: arrowLeftIcon, to: '/admin/orders/returns' },
  ]

  const recentOrders = orders.slice(0, 5).map((order) => {
    const waiting = order.status !== 'cancelled' && order.payment.status === 'awaiting' && order.status === 'new'
    return {
      id: order.id,
      customer: order.customer.name,
      initials: order.customer.initials,
      place: order.customer.area || order.customer.region || '—',
      items: itemsLine(order),
      total: formatGhs(orderSummary(order).paid),
      payment: paymentMethodLabel(order),
      status: waiting ? 'Awaiting payment' : orderStatuses[order.status].label,
      tone: waiting ? 'warning' : orderStatuses[order.status].tone,
    }
  })

  return { stats, revenue, todos, recentOrders, today: { sales: sales(todays), orders: todays.length, note: versus(sales(todays), sales(lastWeek), lastDay) }, failedPayments: orders.filter((order) => order.payment.status === 'failed').length, openReturns, lowStock }
}

// Rows of what the dashboard shows, for the "Download report" button (see data/csv.js).
export const dashboardReportRows = ({ stats, revenue, recentOrders }, storeName) => [
  [`${storeName} daily report`, today.short],
  [],
  ['Summary'],
  ...stats.map((stat) => [stat.label, stat.value, stat.note]),
  [],
  ['Revenue, last 7 days (GHS)'],
  ...revenue['7d'].bars.map((bar) => [bar.label, bar.value]),
  [],
  ['Recent orders'],
  ['Order', 'Customer', 'Area', 'Items', 'Total', 'Payment', 'Status'],
  ...recentOrders.map((order) => [order.id, order.customer, order.place, order.items, order.total, order.payment, order.status]),
]
