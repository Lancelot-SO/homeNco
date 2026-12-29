// Mock account data. Replace with Supabase queries in the backend phase.
import { formatMoney } from './basket'

// The account section's tabs, shared by the account and order pages.
export const accountTabs = [
  { id: 'overview', label: 'Overview', to: '/account' },
  { id: 'orders', label: 'Orders', to: '/orders' },
  { id: 'wishlist', label: 'Wishlist', to: '/wishlist' },
  { id: 'addresses', label: 'Addresses', to: '/account/addresses' },
  { id: 'payments', label: 'Payments', to: '/account/payments' },
  { id: 'settings', label: 'Settings', to: '/account/settings' },
]

// The signed-in shopper the designs show, and what a first visit starts with.
export const seedAccount = {
  user: { name: 'Ama Mensah', email: 'ama.mensah@gmail.com', phone: '+233 24 123 4567', memberSince: '2025-03-01' },
  addresses: [
    { id: 'home', label: 'Home', name: 'Ama Mensah', phone: '+233 24 123 4567', region: 'Greater Accra', city: 'East Legon', gps: 'GA-492-7413', address: 'No. 14 Lagos Avenue, near A&C Mall', isDefault: true },
    { id: 'work', label: 'Work', name: 'Ama Mensah', phone: '+233 24 123 4567', region: 'Greater Accra', city: 'Ridge', gps: 'GA-110-2287', address: '3rd Floor, Heritage Tower', isDefault: false },
    { id: 'mums-house', label: 'Mum’s house', name: 'Akua Mensah', phone: '+233 20 555 0192', region: 'Ashanti', city: 'Kumasi', gps: 'AK-039-5521', address: 'No. 7 Ahodwo Roundabout Road, near Golden Tulip', isDefault: false },
  ],
  payments: [
    { id: 'mtn-4567', type: 'momo', network: 'mtn', label: 'MTN MoMo', last4: '4567', isDefault: true },
    { id: 'telecel-0915', type: 'momo', network: 'telecel', label: 'Telecel Cash', last4: '0915', isDefault: false },
    { id: 'visa-4421', type: 'card', brand: 'visa', label: 'Visa', last4: '4421', expiry: '08/28', isDefault: false },
  ],
  settings: {},
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export const firstName = (user) => (user?.name ?? '').trim().split(/\s+/)[0] ?? ''

// "March 2025"
export const memberSinceLabel = (user) => {
  const date = new Date(user?.memberSince ?? '')
  return Number.isNaN(date.getTime()) ? '' : `${monthNames[date.getMonth()]} ${date.getFullYear()}`
}

// "No. 14 Lagos Avenue, near A&C Mall, East Legon, Accra"
export const addressLine = (address) => {
  const inAccra = address.region === 'Greater Accra' && !/accra/i.test(address.city ?? '')
  return [address.address, address.city, inAccra ? 'Accra' : null].filter(Boolean).join(', ')
}

// "MTN MoMo ···· 4567"
export const paymentLine = (payment) => [payment.label, payment.last4 && `···· ${payment.last4}`].filter(Boolean).join(' ')

// Copy of the account overview.
export const overviewCopy = {
  greeting: 'Akwaaba',
  noActiveOrder: { status: 'No orders on the way', title: 'Nothing to track right now', text: 'When you place an order, you can follow it here.', action: 'Start shopping' },
  whatsappUpdates: { on: 'On for orders and delivery', off: 'Off' },
}

// How far along the active order card's bar is, by order status.
export const orderProgress = { processing: 0.3, packed: 0.55, 'out-for-delivery': 230 / 300 }

// Refer a friend. The link and the list of friends are mock until referrals exist.
export const referralProgram = {
  reward: 50,
  minimumOrder: 300,
  linkBase: 'homeandco.com.gh/r/',
  title: 'Give GHS 50, get GHS 50',
  text: 'When a friend places their first order over GHS 300 with your link, they get GHS 50 off and you get GHS 50 credit.',
  mobileText: 'Friends get GHS 50 off their first order over GHS 300. You get GHS 50 credit when it’s delivered.',
  steps: [
    { title: 'Share your link', text: 'Send it on WhatsApp, Instagram or by text.' },
    { title: 'They shop', text: 'Your friend gets GHS 50 off their first order over GHS 300.' },
    { title: 'You both save', text: 'GHS 50 credit lands in your account once their order is delivered.' },
  ],
  terms: 'Credit can’t be exchanged for cash and expires after 12 months.',
}

// status: 'earned' (credit waiting to be spent) | 'used' (credit already spent) | 'pending' (signed up, no order yet)
export const referredFriends = [
  { id: 'kofi', name: 'Kofi Asante', status: 'earned', date: '14 Nov' },
  { id: 'esi', name: 'Esi Ofori', status: 'pending', date: '20 Nov' },
  { id: 'yaw', name: 'Yaw Boateng', status: 'used', date: '2 Oct' },
]

const friendNotes = { earned: 'credit earned', used: 'credit used', pending: 'waiting for first order' }

// A friend's row: { when: "Ordered 14 Nov", note: "credit earned", amount: "+ GHS 50" | "Pending" }
export const friendSummary = (friend) => {
  const pending = friend.status === 'pending'
  return {
    when: `${pending ? 'Signed up' : 'Ordered'} ${friend.date}`,
    note: friendNotes[friend.status],
    pending,
    amount: pending ? 'Pending' : `+ GHS ${referralProgram.reward}`,
  }
}

// "AMA50" → homeandco.com.gh/r/AMA50
export const referralCode = (user) => `${(firstName(user) || 'friend').replace(/[^a-z]/gi, '').toUpperCase()}${referralProgram.reward}`
export const referralLink = (user) => `${referralProgram.linkBase}${referralCode(user)}`

// Credit, friends joined and friends still to order, worked out from the list of friends.
export const referralStats = (friends = referredFriends) => {
  const earned = friends.filter((friend) => friend.status === 'earned')
  return {
    credit: earned.length * referralProgram.reward,
    creditLabel: formatMoney(earned.length * referralProgram.reward),
    joined: friends.length,
    pending: friends.filter((friend) => friend.status === 'pending').length,
    // "From Kofi’s referral"
    source: earned.length === 1 ? `From ${firstName(earned[0])}’s referral` : earned.length ? `From ${earned.length} referrals` : 'Invite a friend to earn credit',
  }
}
