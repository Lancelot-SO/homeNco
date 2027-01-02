// Account section helpers.
import { formatMoney } from './basket'
import { deliverySettings } from './deliverySettings'

// The account section's tabs, shared by the account and order pages.
export const accountTabs = [
  { id: 'overview', label: 'Overview', to: '/account' },
  { id: 'orders', label: 'Orders', to: '/orders' },
  { id: 'wishlist', label: 'Wishlist', to: '/wishlist' },
  { id: 'addresses', label: 'Addresses', to: '/account/addresses' },
  { id: 'payments', label: 'Payments', to: '/account/payments' },
  { id: 'settings', label: 'Settings', to: '/account/settings' },
]

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export const firstName = (user) => (user?.name ?? '').trim().split(/\s+/)[0] ?? ''

// "AM" for Ama Mensah; one letter for a single name, the email's first letter when there is no name.
export const initials = (user) => {
  const words = (user?.name ?? '').trim().split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words
  const text = letters.map((word) => [...word][0]).join('') || (user?.email ?? '').trim()[0] || ''
  return text.toUpperCase()
}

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

// Refer a friend, worded from the programme staff keep in the admin (Discounts → Refer a friend).
const cedis = (amount) => `GHS ${new Intl.NumberFormat('en-US').format(amount)}`
export const referralProgram = () => {
  const { on, friendGets, customerGets, minimum, expiresDays, afterDelivery } = deliverySettings().referrals
  const over = minimum > 0 ? ` over ${cedis(minimum)}` : ''
  const when = afterDelivery ? 'once their order is delivered' : 'as soon as they order'
  return {
    on,
    title: `Give ${cedis(friendGets)}, get ${cedis(customerGets)}`,
    text: `When a friend places their first order${over} with your link, they get ${cedis(friendGets)} off and you get ${cedis(customerGets)} credit.`,
    mobileText: `Friends get ${cedis(friendGets)} off their first order${over}. You get ${cedis(customerGets)} credit ${when}.`,
    steps: [
      { title: 'Share your link', text: 'Send it on WhatsApp, Instagram or by text.' },
      { title: 'They shop', text: `Your friend gets ${cedis(friendGets)} off their first order${over}.` },
      { title: 'You both save', text: `${cedis(customerGets)} credit lands in your account ${when}.` },
    ],
    terms: `Credit can’t be exchanged for cash${expiresDays ? ` and expires ${expiresDays} days after you earn it` : ''}. It comes off your next order automatically.`,
    message: `I shop at HOME & CO. Use my link for ${cedis(friendGets)} off your first order:`,
    shareText: `Share your link on WhatsApp. When a friend places their first order, they get ${cedis(friendGets)} off and you get ${cedis(customerGets)} credit.`,
  }
}

const shortDate = (value) => (value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '')

// A friend's row: { when: "Ordered 14 Nov", note: "credit earned", amount: "+ GHS 50" | "Pending" }
export const friendSummary = (friend) => {
  const pending = friend.earned === null
  return {
    when: pending ? `Joined ${shortDate(friend.joinedAt)}` : `Ordered ${shortDate(friend.earnedAt)}`,
    note: pending ? 'waiting for first order' : 'credit earned',
    pending,
    amount: pending ? 'Pending' : `+ ${cedis(friend.earned)}`,
  }
}

// The address a friend opens: "homeandco.com.gh/?ref=AMA-7K2Q" (no scheme; the share buttons add it).
export const referralLink = (code) => (code ? `${window.location.host}/?ref=${code}` : '')

// Credit, friends joined and friends still to order. `referrals` is what useReferrals() gives.
export const referralStats = ({ credit, friends }) => {
  const earned = friends.filter((friend) => friend.earned !== null)
  return {
    credit,
    creditLabel: formatMoney(credit),
    joined: friends.length,
    pending: friends.length - earned.length,
    // "From Kofi’s referral"
    source: credit <= 0 ? 'Invite a friend to earn credit' : earned.length === 1 ? `From ${earned[0].name}’s referral` : 'From your referrals',
  }
}
