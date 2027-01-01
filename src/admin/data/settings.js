import dropIcon from '../assets/icons/drop-18.svg'
import hangerIcon from '../assets/icons/hanger-18.svg'
import packageIcon from '../assets/icons/package-18.svg'
import bellIcon from '../assets/settings/bell-16.svg'
import chatIcon from '../assets/settings/chat-16.svg'
import giftIcon from '../assets/settings/gift-18.svg'
import globeIcon from '../assets/settings/globe-16.svg'
import lockIcon from '../assets/settings/lock-16.svg'
import potIcon from '../assets/settings/pot-18.svg'
import storeIcon from '../assets/settings/store-16.svg'
import truckIcon from '../assets/settings/truck-16.svg'
import userIcon from '../assets/settings/user-16.svg'
import walletIcon from '../assets/settings/wallet-16.svg'

// The settings areas, in the order of the side list. `to` is relative to /admin/settings.
export const settingsNav = [
  { to: '', label: 'Store details', icon: storeIcon },
  { to: 'payments', label: 'Payments', icon: walletIcon },
  { to: 'delivery', label: 'Delivery', icon: truckIcon },
  { to: 'currency', label: 'Currency & tax', icon: globeIcon },
  { to: 'staff', label: 'Staff & roles', icon: userIcon },
  { to: 'notifications', label: 'Notifications', icon: bellIcon },
  { to: 'whatsapp', label: 'WhatsApp', icon: chatIcon },
  { to: 'security', label: 'Security', icon: lockIcon },
]

export const siteDomain = 'homeandco.com.gh'

// "What will it sell?" in the add-store dialog.
export const storeTypes = [
  { id: 'home', label: 'Home & kitchen', icon: potIcon },
  { id: 'clothing', label: 'Clothing', icon: hangerIcon },
  { id: 'beauty', label: 'Beauty', icon: dropIcon },
  { id: 'gifts', label: 'Gifts', icon: giftIcon },
  { id: 'other', label: 'Something else', icon: packageIcon },
]

export const storeShares = [
  { id: 'customers', label: 'Customers and their accounts' },
  { id: 'payments', label: 'Payments (Paystack) and payouts' },
  { id: 'delivery', label: 'Delivery zones and riders' },
]

export const slugOf = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '')

// Payments. The key is only ever the masked placeholder the design shows.
export const paystack = { status: 'Not connected yet', publicKey: 'Added when Paystack is connected', lastTest: 'Paystack is connected as the last step before the shop takes payments. Until then orders are placed without paying online.' }

export const settlementAccounts = ['Chosen when Paystack is connected']

export const paymentMethods = [
  { id: 'mtn', name: 'MTN Mobile Money', detail: 'Fee 1.95%', on: true },
  { id: 'telecel', name: 'Telecel Cash', detail: 'Fee 1.95%', on: true },
  { id: 'at', name: 'AT Money', detail: 'Fee 1.95%', on: true },
  { id: 'card', name: 'Visa and Mastercard', detail: 'Fee 1.95% · 3-D Secure on', on: true },
  { id: 'cod', name: 'Pay on delivery', detail: 'Accra only · rider collects cash or MoMo · orders under GHS 1,000', on: false },
]

export const usdRate = '15.40'
export const rateUpdates = ['Daily from Bank of Ghana rate', 'Weekly from Bank of Ghana rate', 'Manually']

// Delivery defaults.
export const deliveryChoices = {
  cutOff: ['10:00am', '11:00am', '12:00pm', '1:00pm', '2:00pm'],
  packing: ['Same day', 'Next working day', '2 working days'],
  days: ['Mon – Fri', 'Mon – Sat', 'Every day'],
  pickup: ['Spintex showroom', 'Osu pickup point'],
}

export const deliveryDefaults = { cutOff: '12:00pm', packing: 'Same day', days: 'Mon – Sat', pickup: 'Spintex showroom' }

export const deliveryOptions = [
  { id: 'free', name: 'Free delivery threshold', detail: 'Free standard delivery over GHS 500', on: true },
  { id: 'pickup', name: 'Pickup from showroom', detail: 'Customers collect for free, Mon–Sat 9am–5pm', on: true },
  { id: 'international', name: 'International shipping', detail: 'DHL to UK, US and Nigeria · priced at checkout', on: false },
  { id: 'gps', name: 'Ask for GhanaPost GPS', detail: 'Required for addresses outside Accra', on: true },
]

// Currency & tax.
export const currencyChoices = {
  store: ['Ghana cedi (GHS)'],
  estimates: ['US dollar (USD)', 'British pound (GBP)', 'Euro (EUR)', 'Nigerian naira (NGN)', 'Don’t show estimates'],
  rounding: ['Nearest GHS 1', 'Nearest GHS 0.50', 'No rounding'],
}

// Units of GHS for one unit of each estimate currency; USD is the design's rate.
export const estimateRates = { USD: '15.40', GBP: '19.60', EUR: '16.70', NGN: '0.01' }

export const taxes = [
  { name: 'VAT', rate: 15, appliesTo: 'All products' },
  { name: 'Nhil', rate: 2.5, appliesTo: 'All products' },
  { name: 'GETFund levy', rate: 2.5, appliesTo: 'All products' },
  { name: 'COVID-19 levy', rate: 1, appliesTo: 'All products' },
]

// Notifications, by who receives them.
export const notificationGroups = [
  {
    title: 'For you and your team',
    items: [
      { id: 'new-order', name: 'New order', detail: 'WhatsApp and dashboard · Esi, Store owner', on: true },
      { id: 'payment-failed', name: 'Payment failed', detail: 'WhatsApp · Store owner', on: true },
      { id: 'low-stock', name: 'Low stock', detail: 'When 5 or fewer left · daily summary at 8am', on: true },
      { id: 'new-review', name: 'New review', detail: 'Dashboard only', on: false },
      { id: 'daily-summary', name: 'Daily sales summary', detail: 'WhatsApp at 9pm', on: true },
    ],
  },
  {
    title: 'For customers',
    items: [
      { id: 'order-confirmation', name: 'Order confirmation', detail: 'WhatsApp and email with receipt', on: true },
      { id: 'out-for-delivery', name: 'Out for delivery', detail: 'WhatsApp with rider name and phone', on: true },
      { id: 'delivered', name: 'Delivered · ask for a review', detail: 'WhatsApp 2 days after delivery', on: true },
      { id: 'back-in-stock', name: 'Back in stock', detail: 'WhatsApp to customers who tapped “Notify me”', on: true },
      { id: 'abandoned-basket', name: 'Abandoned basket', detail: 'WhatsApp reminder after 3 hours · once', on: false },
    ],
  },
]

// WhatsApp.
export const whatsapp = { status: 'Not connected yet · messages are not being sent', number: '+233 20 738 6135', displayName: 'HOME & CO.', sent: 0, allowance: 10000 }

export const seedTemplates = [
  { name: 'order_confirmed', usedFor: 'After payment', status: 'review' },
  { name: 'out_for_delivery', usedFor: 'Rider leaves hub', status: 'review' },
  { name: 'payment_reminder', usedFor: 'Failed payments', status: 'review' },
  { name: 'back_in_stock', usedFor: 'Notify me list', status: 'review' },
]

export const templateUses = ['Marketing', 'Order updates', 'Delivery updates', 'Payment reminders', 'Customer care']

export const chatOptions = [
  { id: 'button', name: 'Chat button on website', detail: 'Bottom-right on every page', on: true },
  { id: 'auto-reply', name: 'Auto-reply outside hours', detail: '“We’re closed now, we’ll reply at 8am.”', on: true },
]

// Security. `confirmOff` is asked before a protection is switched off.
export const signInOptions = [
  { id: 'two-step', name: 'Two-step verification for everyone', detail: 'WhatsApp code or authenticator app', on: true, confirmOff: 'Anyone with a member of staff’s password could then sign in to the admin without a second check.' },
  { id: 'timeout', name: 'Sign out after 12 hours of inactivity', on: true, confirmOff: 'Staff would stay signed in on every device until they sign out themselves.' },
  { id: 'ghana-only', name: 'Only allow sign-in from Ghana', detail: 'Blocks admin access from other countries', on: false },
]

// Sign-ins and sensitive changes; nothing records them yet.
export const recentActivity = []

export const backupChoices = { every: ['daily', 'weekly'], keep: ['30 days', '90 days', '1 year'] }
