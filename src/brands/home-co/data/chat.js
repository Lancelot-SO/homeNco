// Copy and scripted answers for the support chat. It is a local mock: nothing is sent anywhere,
// replies are picked by keyword, and the real conversation continues on WhatsApp.
import { whatsappNumber } from './basket'
import { formatPrice } from './home'

export const chatCopy = {
  launcherOpen: 'Chat with HOME & CO. support',
  launcherClose: 'Close chat',
  title: 'HOME & CO. support',
  avatar: 'H&C',
  status: 'Online · replies in about 5 minutes',
  statusShort: 'Online',
  close: 'Close chat',
  placeholder: 'Type a message',
  placeholderShort: 'Message',
  inputLabel: 'Message',
  send: 'Send',
  typing: 'Support is typing…',
  quickRepliesLabel: 'Quick replies',
  continueOnWhatsApp: 'Continue on WhatsApp',
  whatsAppNote: 'opens on your phone',
  viewProduct: 'View on HOME & CO.',
}

export const chatStorageKey = 'homeco.chat.v1'
export const replyDelay = 1100

export const quickReplies = ['Pay with MoMo', 'Pay on delivery?', 'Track my order']

// The conversations drawn in the design, used as the history a visitor first sees.
// `{name}` becomes the shopper's first name. The desktop panel and the mobile screen draw different ones.
export const seededConversation = {
  desktop: [
    { from: 'support', text: 'Hi {name} 👋 Thanks for choosing HOME & CO. How can we help?', time: '10:41' },
    { from: 'user', text: 'Hi, I’d like to order the Honeycomb Stainless Wok, 32cm (GHS 680). Delivery to Tema, please.', time: '10:42' },
    { from: 'support', text: 'Great choice! That’s GHS 680 + GHS 25 delivery = GHS 705. We’ll send a MoMo payment request to this number now, and your wok arrives tomorrow.', time: '10:41' },
  ],
  mobile: [
    { from: 'user', text: 'Hi! Is the 32cm wok still in stock for same-day to East Legon?', time: '10:40' },
    { from: 'support', text: 'Hi {name}, yes. Order before 12pm and it arrives today for GHS 25.', time: '10:41' },
    { from: 'support', text: 'Here’s the link: homeandco.com.gh/wok-32', time: '10:41' },
    { from: 'user', text: 'Thank you!', time: '10:42' },
  ],
}

// Product the mobile frame attaches to its conversation; on a product page the page's own product is shown instead.
export const seededProductSlug = 'honeycomb-stainless-wok'

export const chatWhatsAppLink = (product) =>
  `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(product ? `Hello HOME & CO., I have a question about the ${product.name} (${formatPrice(product.price)}).` : 'Hello HOME & CO., I have a question.')}`

// Canned answers, checked in order; the first one with a keyword in the message wins.
// `text` may be a function of { product } (the product page the chat was opened on, if any).
// `link` adds a button under the answer: { label, to } for a page, { label, whatsapp: true } for WhatsApp.
export const cannedReplies = [
  {
    id: 'tracking',
    keywords: ['track', 'where is my order', 'where’s my order', "where's my order", 'order status', 'my order'],
    text: 'You can follow your order with its number (it starts with HC-) and the phone number you used at checkout.',
    link: { label: 'Track your order', to: '/track-order' },
  },
  {
    id: 'pay-on-delivery',
    keywords: ['pay on delivery', 'payment on delivery', 'cash on delivery', 'pay cash'],
    text: 'Orders on the site are paid at checkout with MoMo, Telecel Cash, AT Money, card, bank transfer or USSD. For pay on delivery, please ask our team on WhatsApp.',
    link: { label: 'Continue on WhatsApp', whatsapp: true },
  },
  {
    id: 'returns',
    keywords: ['return', 'refund', 'exchange', 'damaged', 'faulty', 'wrong item'],
    text: 'Most items can be returned within 7 days of delivery, and damaged or wrong items are collected free. Refunds usually arrive within 2 working days after we receive the item.',
    link: { label: 'Returns & refunds', to: '/returns' },
  },
  {
    id: 'payment',
    keywords: ['pay', 'momo', 'mobile money', 'telecel', 'at money', 'card', 'visa', 'mastercard', 'bank', 'ussd'],
    text: 'You can pay with MTN MoMo, Telecel Cash, AT Money, Visa or Mastercard, bank transfer or USSD. With MoMo you approve a prompt on your phone and the order is confirmed straight away.',
  },
  {
    id: 'delivery',
    keywords: ['deliver', 'shipping', 'same-day', 'same day', 'arrive', 'how long', 'tema', 'kumasi', 'accra', 'legon', 'region'],
    text: 'Same-day in Accra for orders placed before 12pm, Monday to Saturday (GHS 25). Standard delivery takes 3–5 working days and is free over GHS 500. Nationwide express reaches all 16 regions in 1–2 working days (GHS 45).',
    link: { label: 'Delivery information', to: '/delivery' },
  },
  {
    id: 'stock',
    keywords: ['stock', 'available', 'availability', 'sold out', 'do you have'],
    text: ({ product }) => {
      if (!product) return 'Each product page shows whether the item is in stock. Tell us which product you mean and we’ll check it for you on WhatsApp.'
      return product.inStock
        ? `Yes, the ${product.name} is in stock at ${formatPrice(product.price)}. Order before 12pm for same-day delivery in Accra.`
        : `The ${product.name} is out of stock right now. Use “Notify me” on its page and we’ll message you when it is back.`
    },
  },
  {
    id: 'thanks',
    keywords: ['thank', 'thanks', 'medaase'],
    text: 'You’re welcome! Is there anything else we can help with?',
  },
  {
    id: 'greeting',
    keywords: ['hello', 'hi ', 'hey', 'good morning', 'good afternoon', 'good evening'],
    text: 'Hello! Ask us about stock, delivery, payment, returns or an order.',
  },
]

export const fallbackReply = {
  id: 'fallback',
  text: 'I’m not sure about that one. One of our team can help you on WhatsApp, Mon–Fri 8am–6pm and Sat 9am–2pm.',
  link: { label: 'Continue on WhatsApp', whatsapp: true },
}

// Picks the canned answer for a message and resolves its text.
export const replyTo = (message, context = {}) => {
  const text = ` ${message.toLowerCase().replace(/[?!.,]/g, ' ')} `
  const match = cannedReplies.find((reply) => reply.keywords.some((keyword) => text.includes(keyword))) ?? fallbackReply
  return { text: typeof match.text === 'function' ? match.text(context) : match.text, link: match.link }
}

// "10:42", the visitor's local time.
export const chatTime = (date = new Date()) => `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
