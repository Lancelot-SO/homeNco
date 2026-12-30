import cartIcon from '../assets/icons/cart-18.svg'
import packageIcon from '../assets/icons/package-18.svg'
import returnsIcon from '../assets/icons/returns-18.svg'
import starIcon from '../assets/icons/star-18.svg'
import truckIcon from '../assets/icons/truck-18.svg'
import walletIcon from '../assets/icons/wallet-18.svg'

export const notificationFilters = [
  { id: 'all', label: 'All' },
  { id: 'orders', label: 'Orders' },
  { id: 'stock', label: 'Stock' },
  { id: 'payments', label: 'Payments' },
]

export const notificationsSummary = '12 new since this morning'

export const notifications = [
  { id: 'n1', kind: 'orders', icon: cartIcon, title: 'New order HC-10496', body: 'Kofi Asante · GHS 1,090 · paid with MoMo', time: '2 min', unread: true, to: '/admin/orders/HC-10496' },
  { id: 'n2', kind: 'payments', icon: walletIcon, title: 'Payment failed on HC-10489', body: 'Telecel Cash declined. Customer notified on WhatsApp.', time: '18 min', unread: true, to: '/admin/payments/failed' },
  { id: 'n3', kind: 'stock', icon: packageIcon, title: 'Low stock: Honeycomb Wok 32cm', body: '4 left. Usually sells 6 a week.', time: '1 h', unread: true, to: '/admin/inventory' },
  { id: 'n4', kind: 'orders', icon: returnsIcon, title: 'Return requested on HC-10491', body: 'Stainless Kettle · lid doesn’t close', time: '3 h', unread: false, to: '/admin/orders/returns' },
  { id: 'n5', kind: 'reviews', icon: starIcon, title: 'New 5-star review', body: '“Nothing sticks to the bottom anymore.” · Honeycomb Wok', time: '5 h', unread: false, to: '/admin/products/reviews' },
  { id: 'n6', kind: 'orders', icon: truckIcon, title: 'Rider Yaw picked up 6 orders', body: 'East Legon, Spintex, Tema', time: 'Yesterday', unread: false, to: '/admin/delivery' },
]
