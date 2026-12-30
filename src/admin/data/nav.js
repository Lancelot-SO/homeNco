import cardIcon from '../assets/icons/nav-card-18.svg'
import cartIcon from '../assets/icons/nav-cart-18.svg'
import chartIcon from '../assets/icons/nav-chart-18.svg'
import contentIcon from '../assets/icons/nav-content-18.svg'
import dashboardIcon from '../assets/icons/nav-dashboard-18.svg'
import infoIcon from '../assets/icons/nav-info-18.svg'
import packageIcon from '../assets/icons/nav-package-18.svg'
import settingsIcon from '../assets/icons/nav-settings-18.svg'
import tagIcon from '../assets/icons/nav-tag-18.svg'
import truckIcon from '../assets/icons/nav-truck-18.svg'
import userIcon from '../assets/icons/nav-user-18.svg'

// Sidebar groups. `badge.tone` is 'brand' (work waiting) or 'danger' (needs attention).
export const navGroups = [
  { label: 'Overview', items: [{ label: 'Dashboard', to: '/admin', end: true, icon: dashboardIcon }] },
  {
    label: 'Sales',
    items: [
      { label: 'Orders', to: '/admin/orders', icon: cartIcon, badge: { count: 12, tone: 'brand' } },
      { label: 'Payments', to: '/admin/payments', icon: cardIcon },
      { label: 'Customers', to: '/admin/customers', icon: userIcon },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { label: 'Products', to: '/admin/products', icon: tagIcon },
      { label: 'Inventory', to: '/admin/inventory', icon: packageIcon, badge: { count: 5, tone: 'danger' } },
      { label: 'Discounts', to: '/admin/discounts', icon: tagIcon },
    ],
  },
  {
    label: 'Store',
    items: [
      { label: 'Delivery', to: '/admin/delivery', icon: truckIcon },
      { label: 'Content', to: '/admin/content', icon: contentIcon },
      { label: 'Reports', to: '/admin/reports', icon: chartIcon },
    ],
  },
]

export const navFooter = [
  { label: 'Settings', to: '/admin/settings', icon: settingsIcon },
  { label: 'Help & support', to: '/admin/help', icon: infoIcon },
]
