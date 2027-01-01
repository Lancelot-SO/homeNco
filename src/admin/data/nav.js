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

// Sidebar groups. `badge` is the tone of the item's count: 'brand' (work waiting) or 'danger' (needs attention).
// The counts themselves are worked out from live data in components/useNavCounts.js.
// `min` limits a section to 'manager' (owners and managers) or 'owner'; without it every member of staff sees it.
export const navGroups = [
  { label: 'Overview', items: [{ label: 'Dashboard', to: '/admin', end: true, icon: dashboardIcon }] },
  {
    label: 'Sales',
    items: [
      { label: 'Orders', to: '/admin/orders', icon: cartIcon, badge: 'brand' },
      { label: 'Payments', to: '/admin/payments', icon: cardIcon, min: 'manager' },
      { label: 'Customers', to: '/admin/customers', icon: userIcon, min: 'manager' },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { label: 'Products', to: '/admin/products', icon: tagIcon, min: 'manager' },
      { label: 'Inventory', to: '/admin/inventory', icon: packageIcon, badge: 'danger', min: 'manager' },
      { label: 'Discounts', to: '/admin/discounts', icon: tagIcon, min: 'manager' },
    ],
  },
  {
    label: 'Store',
    items: [
      { label: 'Delivery', to: '/admin/delivery', icon: truckIcon },
      { label: 'Content', to: '/admin/content', icon: contentIcon, min: 'manager' },
      { label: 'Reports', to: '/admin/reports', icon: chartIcon, min: 'manager' },
    ],
  },
]

export const navFooter = [
  { label: 'Settings', to: '/admin/settings', icon: settingsIcon, min: 'owner' },
  { label: 'Help & support', to: '/admin/help', icon: infoIcon },
]
