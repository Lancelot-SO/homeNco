import cardIcon from '../assets/mobile/card-18.svg'
import chartIcon from '../assets/mobile/chart-18.svg'
import infoIcon from '../assets/mobile/info-18.svg'
import packageIcon from '../assets/icons/package-18.svg'
import settingsIcon from '../assets/mobile/settings-18.svg'
import homeActive from '../assets/mobile/tab-home-active-22.svg'
import homeIcon from '../assets/mobile/tab-home-22.svg'
import moneyActive from '../assets/mobile/tab-money-active-22.svg'
import moneyIcon from '../assets/mobile/tab-money-22.svg'
import moreActive from '../assets/mobile/tab-more-active-22.svg'
import moreIcon from '../assets/mobile/tab-more-22.svg'
import ordersActive from '../assets/mobile/tab-orders-active-22.svg'
import ordersIcon from '../assets/mobile/tab-orders-22.svg'
import productsActive from '../assets/mobile/tab-products-active-22.svg'
import productsIcon from '../assets/mobile/tab-products-22.svg'
import tagIcon from '../assets/mobile/tag-18.svg'
import truckIcon from '../assets/mobile/truck-18.svg'
import userIcon from '../assets/mobile/user-18.svg'

// The phone layout's bottom tabs. Everything else is reached from "More".
export const mobileTabs = [
  { label: 'Home', to: '/admin', end: true, icon: homeIcon, activeIcon: homeActive },
  { label: 'Orders', to: '/admin/orders', icon: ordersIcon, activeIcon: ordersActive, badge: true },
  { label: 'Products', to: '/admin/products', icon: productsIcon, activeIcon: productsActive },
  { label: 'Money', to: '/admin/payments', icon: moneyIcon, activeIcon: moneyActive },
  { label: 'More', to: '/admin/more', icon: moreIcon, activeIcon: moreActive },
]

// The "More" screen's lists.
export const moreGroups = [
  {
    label: 'Sell',
    items: [
      { label: 'Customers', to: '/admin/customers', icon: userIcon },
      { label: 'Inventory', to: '/admin/inventory', icon: packageIcon, note: '5 low' },
      { label: 'Discounts', to: '/admin/discounts', icon: tagIcon, note: '3 active' },
      { label: 'Delivery & riders', to: '/admin/delivery', icon: truckIcon },
    ],
  },
  {
    label: 'Store',
    items: [
      { label: 'Content', to: '/admin/content', icon: cardIcon },
      { label: 'Reports', to: '/admin/reports', icon: chartIcon },
      { label: 'Settings', to: '/admin/settings', icon: settingsIcon },
      { label: 'Help & support', to: '/admin/help', icon: infoIcon },
    ],
  },
]

// Sections that sit under "More", so that tab stays lit while one of them is open.
export const morePaths = ['/admin/more', '/admin/profile', '/admin/setup', ...moreGroups.flatMap((group) => group.items.map((item) => item.to))]
