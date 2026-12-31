import arrowLeftIcon from '../assets/icons/arrow-left-16.svg'
import cartIcon from '../assets/icons/cart-16.svg'
import packageIcon from '../assets/icons/package-16.svg'
import starIcon from '../assets/icons/star-16.svg'
import truckIcon from '../assets/icons/truck-16.svg'

// The mock figures all describe one trading day, so the admin's "today" is fixed to it.
const now = new Date()
const part = (options) => now.toLocaleDateString('en-GB', options)
// Today, as the header and the dashboard write it: 'Sat, 28 Nov 2026', 'Saturday, 28 November', 'Sat 28 Nov'.
export const today = {
  short: `${part({ weekday: 'short' })}, ${part({ day: 'numeric', month: 'short', year: 'numeric' })}`,
  long: `${part({ weekday: 'long' })}, ${part({ day: 'numeric', month: 'long' })}`,
  brief: `${part({ weekday: 'short' })} ${part({ day: 'numeric', month: 'short' })}`,
}

export const stats = [
  { label: 'Sales today', value: 'GHS 8,450', note: '↑ 18% vs last Sat', tone: 'success' },
  { label: 'Orders today', value: '24', note: '↑ 12% vs last Sat', tone: 'success' },
  { label: 'Awaiting payment', value: '3', note: 'GHS 1,240 pending', tone: 'danger' },
  { label: 'Low stock', value: '5 items', note: 'Restock this week', tone: 'danger', to: '/admin/inventory' },
]

// Revenue per period, in GHS. The last bar is the current one. Only the 7-day view is drawn in the design;
// the 30-day and 12-month figures are placeholders until real reporting exists.
export const revenue = {
  '7d': {
    label: '7 days',
    total: 'GHS 52,380',
    change: '↑ 9% vs last week',
    bars: [
      { label: 'Sun', value: 5200 },
      { label: 'Mon', value: 6800 },
      { label: 'Tue', value: 4900 },
      { label: 'Wed', value: 8100 },
      { label: 'Thu', value: 7400 },
      { label: 'Fri', value: 9600 },
      { label: 'Sat', value: 10300 },
    ],
  },
  '30d': {
    label: '30 days',
    total: 'GHS 198,640',
    change: '↑ 6% vs previous 30 days',
    bars: [
      { label: '30 Oct – 5 Nov', value: 44100 },
      { label: '6 – 12 Nov', value: 47900 },
      { label: '13 – 19 Nov', value: 48200 },
      { label: '20 – 26 Nov', value: 52380 },
      { label: '27 – 28 Nov', value: 19900 },
    ],
  },
  '12m': {
    label: '12 months',
    total: 'GHS 1.94m',
    change: '↑ 22% vs last year',
    bars: [
      { label: 'Dec', value: 214000 },
      { label: 'Jan', value: 118000 },
      { label: 'Feb', value: 126000 },
      { label: 'Mar', value: 141000 },
      { label: 'Apr', value: 139000 },
      { label: 'May', value: 152000 },
      { label: 'Jun', value: 148000 },
      { label: 'Jul', value: 161000 },
      { label: 'Aug', value: 169000 },
      { label: 'Sep', value: 174000 },
      { label: 'Oct', value: 186000 },
      { label: 'Nov', value: 198640 },
    ],
  },
}

export const formatShort = (value) => {
  if (value >= 1_000_000) return `GHS ${(value / 1_000_000).toFixed(2)}m`
  if (value >= 100_000) return `GHS ${Math.round(value / 1000)}k`
  return `GHS ${(value / 1000).toFixed(1)}k`
}

export const todos = [
  { label: 'New orders to accept', count: 12, icon: cartIcon, to: '/admin/orders?status=new' },
  { label: 'Orders to pack', count: 7, icon: packageIcon, to: '/admin/orders?status=to-pack' },
  { label: 'Out for delivery', count: 9, icon: truckIcon, to: '/admin/orders?status=out-for-delivery' },
  { label: 'Return requests', count: 2, icon: arrowLeftIcon, to: '/admin/orders/returns' },
  { label: 'Reviews to approve', count: 4, icon: starIcon, to: '/admin/products/reviews' },
]

export const recentOrders = [
  { id: 'HC-10496', customer: 'Kofi Asante', initials: 'KA', place: 'East Legon, Accra', items: 'Digital Air Fryer, 5.5L', total: 'GHS 1,090', payment: 'MTN MoMo', status: 'New', tone: 'highlight' },
  { id: 'HC-10495', customer: 'Abena Boateng', initials: 'AB', place: 'Kumasi', items: 'Honeycomb Wok + 1 more', total: 'GHS 910', payment: 'Visa ···· 4421', status: 'Paid', tone: 'success' },
  { id: 'HC-10494', customer: 'Yaw Mensah', initials: 'YM', place: 'Tema', items: 'Laundry Basket, Leather Handles ×2', total: 'GHS 420', payment: 'Telecel Cash', status: 'Awaiting payment', tone: 'warning' },
  { id: 'HC-10493', customer: 'Efua Owusu', initials: 'EO', place: 'Takoradi', items: '6-Piece Knife Block', total: 'GHS 640', payment: 'AT Money', status: 'Out for delivery', tone: 'info' },
  { id: 'HC-10492', customer: 'Nana Ama', initials: 'NA', place: 'Spintex, Accra', items: 'Electric Rice Cooker', total: 'GHS 455', payment: 'MTN MoMo', status: 'Delivered', tone: 'success' },
]

// Rows of what the dashboard shows, for the "Download report" button (see data/csv.js).
export const dashboardReportRows = () => [
  ['HOME & CO. daily report', today.short],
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
