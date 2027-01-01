// Mock content for the "Help & FAQs" page. Replace with Supabase queries in the backend phase.
import { whatsappDisplay, whatsappNumber } from './basket'
import { storeHours } from './storeDetails'

export const faqCopy = {
  pageTitle: 'Help & FAQs',
  title: 'How can we help?',
  searchLabel: 'Search questions',
  searchPlaceholder: 'Search questions, e.g. “delivery to Kumasi”',
  searchPlaceholderShort: 'Search questions',
  noResultsTitle: 'No questions match',
  noResultsText: 'Try different words, or ask our team directly.',
  popularLabel: 'Popular searches',
  help: {
    title: 'Still need help?',
    text: `Our team is on WhatsApp ${storeHours}. We usually reply within 5 minutes.`,
    shortText: `WhatsApp us ${storeHours}. We reply in about 5 minutes.`,
    action: 'Chat on WhatsApp',
  },
}

export const faqWhatsAppLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hello HOME & CO., I have a question.')}`

export const popularSearches = ['delivery to Kumasi', 'MoMo', 'refund', 'track my order']

// `label` is the short chip name, `title` the name in the side list and above the questions.
export const faqCategories = [
  { id: 'orders', label: 'Orders', title: 'Orders' },
  { id: 'delivery', label: 'Delivery', title: 'Delivery' },
  { id: 'payments', label: 'Payments', title: 'Payments' },
  { id: 'returns', label: 'Returns', title: 'Returns & refunds' },
  { id: 'account', label: 'Account', title: 'Your account' },
  { id: 'products', label: 'Products', title: 'Products & care' },
]

export const defaultCategory = 'delivery'

// An answer is a list of plain strings and links: { text, to } (a page) or { text, href } (WhatsApp).
// The design only writes out the first delivery answer; every other question in the frames carries
// this placeholder, which is kept where the shop's real answer isn't known yet.
const askUs = ['Ask us on WhatsApp for the latest answer: ', { text: whatsappDisplay, href: faqWhatsAppLink }, '.']

export const faqs = [
  {
    id: 'track-my-order',
    category: 'orders',
    question: 'How do I track my order?',
    answer: ['Enter your order number (it starts with HC-) and the phone number used at checkout on the ', { text: 'Track your order', to: '/track-order' }, ' page. Signed-in shoppers can also follow every order under ', { text: 'My orders', to: '/orders' }, '.'],
  },
  {
    id: 'cancel-my-order',
    category: 'orders',
    question: 'Can I cancel my order?',
    answer: ['Yes, until it has been delivered. Open the order under ', { text: 'My orders', to: '/orders' }, ' and choose “Cancel order”.'],
  },
  {
    id: 'order-on-whatsapp',
    category: 'orders',
    question: 'Can I order on WhatsApp?',
    answer: ['Yes. Send us what you would like on ', { text: whatsappDisplay, href: faqWhatsAppLink }, ', or use “Send order on WhatsApp” in your ', { text: 'basket', to: '/cart' }, '.'],
  },
  { id: 'change-my-order', category: 'orders', question: 'Can I change an order after placing it?', answer: askUs },

  {
    id: 'delivery-time',
    category: 'delivery',
    question: 'How long does delivery take?',
    answer: ['Same-day in Accra for orders placed before 12pm, Monday to Saturday (GHS 25). Standard delivery takes 3–5 working days and is free over GHS 500. Nationwide express reaches all 16 regions in 1–2 working days (GHS 45). See ', { text: 'delivery information', to: '/delivery' }, ' for the details.'],
    // The shorter wording drawn on the mobile frame.
    shortAnswer: ['Same-day in Accra before 12pm (GHS 25). Standard 3–5 working days, free over GHS 500. Express to all regions in 1–2 working days (GHS 45). See ', { text: 'delivery information', to: '/delivery' }, '.'],
  },
  { id: 'delivery-outside-accra', category: 'delivery', question: 'Do you deliver outside Accra?', answer: askUs },
  { id: 'delivery-cost', category: 'delivery', question: 'How much does delivery cost?', answer: askUs },
  { id: 'change-delivery-address', category: 'delivery', question: 'Can I change my delivery address after ordering?', answer: askUs },
  { id: 'missed-delivery', category: 'delivery', question: 'What happens if I miss my delivery?', answer: askUs },
  { id: 'international-delivery', category: 'delivery', question: 'Do you deliver internationally?', answer: askUs },

  {
    id: 'payment-methods',
    category: 'payments',
    question: 'How can I pay?',
    answer: ['At checkout you can pay with MTN Mobile Money, Telecel Cash, AT Money, a Visa or Mastercard, bank transfer or USSD. If a payment does not go through, ', { text: 'contact us', to: '/contact' }, ' and we will help.'],
  },
  { id: 'pay-on-delivery', category: 'payments', question: 'Can I pay on delivery?', answer: askUs },
  { id: 'payment-failed', category: 'payments', question: 'My payment failed. What should I do?', answer: askUs },

  {
    id: 'return-an-item',
    category: 'returns',
    question: 'How do I return an item?',
    answer: ['Most items can be returned within 7 days of delivery. Open the delivered order under ', { text: 'My orders', to: '/orders' }, ' and start a return from there. Damaged or wrong items are collected free. The full policy is on the ', { text: 'returns', to: '/returns' }, ' page.'],
  },
  {
    id: 'refund-time',
    category: 'returns',
    question: 'When will I get my refund?',
    answer: ['Usually within 2 working days after we receive the item, back to the way the order was paid. See ', { text: 'returns & refunds', to: '/returns' }, '.'],
  },
  { id: 'exchange-an-item', category: 'returns', question: 'Can I exchange an item instead?', answer: askUs },

  {
    id: 'reset-password',
    category: 'account',
    question: 'I forgot my password. How do I reset it?',
    answer: ['Use ', { text: 'Forgot password', to: '/account/forgot-password' }, ' on the sign-in page and follow the steps to choose a new one.'],
  },
  {
    id: 'saved-addresses',
    category: 'account',
    question: 'Where do I change my saved addresses?',
    answer: ['Under ', { text: 'Addresses', to: '/account/addresses' }, ' in your account. Your details and password are under ', { text: 'Settings', to: '/account/settings' }, '.'],
  },
  { id: 'order-without-account', category: 'account', question: 'Do I need an account to order?', answer: askUs },

  { id: 'product-warranty', category: 'products', question: 'Do your products come with a warranty?', answer: askUs },
  { id: 'product-care', category: 'products', question: 'How do I care for my cookware?', answer: askUs },
  { id: 'back-in-stock', category: 'products', question: 'When will an item be back in stock?', answer: askUs },
]

export const answerText = (answer) => answer.map((part) => (typeof part === 'string' ? part : part.text)).join('')

// Live search over questions and answers; every word typed has to appear somewhere.
export const searchFaqs = (query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return faqs
  return faqs.filter((item) => {
    const text = `${item.question} ${answerText(item.answer)}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
