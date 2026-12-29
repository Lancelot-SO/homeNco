// Copy, channels and form rules for the Contact page (6.2) and its "Message sent" state (6.3).
// Nothing here is sent anywhere: the form is a local mock.
import photo from '../assets/images/contact-photo.webp'
import chatIcon from '../assets/icons/contact-chat-white-16.svg'
import infoIcon from '../assets/icons/contact-info-white-16.svg'
import phoneIcon from '../assets/icons/contact-phone-white-16.svg'
import { whatsappDisplay, whatsappNumber } from './basket'
import { isEmail } from './checkout'
import { footerColumns } from './home'

const email = footerColumns.find((column) => column.title === 'Contact').lines[0]

export const whatsAppLink = (text = 'Hello HOME & CO., I have a question.') => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`

export const contactCopy = {
  barTitle: 'Contact us',
  title: ['We’d love to', 'hear from you.'],
  intro: 'Have a question about a product, an order or delivery? Our team is happy to assist.',
  photo,
  online: 'We’re online now · replies in ~5 min',
  formTitle: 'Send us a message',
  topicLabel: 'What is it about?',
  replyNote: 'We reply within one working day.',
  submit: 'Send message',
  sending: 'Sending…',
}

export const contactChannels = [
  { id: 'whatsapp', label: 'WhatsApp', value: whatsappDisplay, mobileNote: 'replies in about 5 min', href: whatsAppLink(), icon: chatIcon, tile: 'bg-[#128c4d]', external: true },
  { id: 'phone', label: 'Call us', value: whatsappDisplay, href: `tel:+${whatsappNumber}`, icon: phoneIcon, tile: 'bg-brand' },
  { id: 'email', label: 'Email', value: email, href: `mailto:${email}`, icon: infoIcon, tile: 'bg-brand' },
]

export const contactTopics = ['Product question', 'Order & delivery', 'Returns', 'Other']

export const contactFields = {
  name: { label: 'Full name', placeholder: 'Ama Mensah', autoComplete: 'name' },
  email: { label: 'Email address', placeholder: 'ama@example.com', type: 'email', autoComplete: 'email', inputMode: 'email' },
  phone: { label: 'Phone / WhatsApp', placeholder: '+233 24 000 0000', type: 'tel', autoComplete: 'tel', inputMode: 'tel' },
  order: { label: 'Order number (optional)', placeholder: 'HC-10482', autoComplete: 'off' },
  message: { label: 'Message', placeholder: 'Tell us how we can help…' },
}

export const messageLimit = 1000

export const emptyMessage = (user) => ({
  name: user?.name ?? '',
  email: user?.email ?? '',
  phone: user?.phone ?? '',
  order: '',
  topic: contactTopics[0],
  message: '',
})

export const normaliseOrder = (value) => String(value ?? '').trim().toUpperCase()

export function validateMessage(values) {
  const errors = {}
  if (values.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!values.email.trim()) errors.email = 'Enter your email address.'
  else if (!isEmail(values.email)) errors.email = 'Enter a valid email address, like ama@example.com.'
  const phoneDigits = values.phone.replace(/\D/g, '')
  if (values.phone.trim() && (phoneDigits.length < 9 || phoneDigits.length > 15)) errors.phone = 'Enter a valid phone number, or leave it empty.'
  if (values.order.trim() && !/^HC-\d{4,6}$/.test(normaliseOrder(values.order))) errors.order = 'Order numbers look like HC-10482.'
  if (!contactTopics.includes(values.topic)) errors.topic = 'Choose what your message is about.'
  if (values.message.trim().length < 10) errors.message = 'Tell us a little more so we can help (at least 10 characters).'
  return errors
}

export const sendDelay = 900

// Support references look like HC-SUP-2291.
export const newReference = () => `HC-SUP-${Math.floor(1000 + Math.random() * 9000)}`

// What `?sent=1` shows: the state as drawn in 6.3.
export const sentPreview = { name: 'Ama Mensah', email: 'ama@example.com', order: 'HC-10482', reference: 'HC-SUP-2291' }

export const sentCopy = {
  title: (name) => `Message sent. Thank you${name ? `, ${name.trim().split(/\s+/)[0]}` : ''}!`,
  text: ({ order, email: to }) => `We’ve received your message${order ? ` about order ${order}` : ''} and sent a copy to ${to}. We reply within one working day, usually much sooner.`,
  mobileText: 'We reply within one working day, usually much sooner. A copy is in your inbox.',
  referenceLabel: 'Reference',
  back: { label: 'Back to shopping', to: '/shop' },
  whatsapp: 'Chat on WhatsApp now',
  again: 'Send another message',
}

export const contactHours = {
  title: 'Customer service hours',
  rows: [
    { days: 'Monday – Friday', hours: '8am – 6pm', open: true },
    { days: 'Saturday', hours: '9am – 2pm', open: true },
    { days: 'Sunday & holidays', hours: 'Closed', open: false },
  ],
}

export const contactLocation = {
  title: 'Location: Ghana',
  text: 'An online store delivering across Accra and nationwide. Same-day in Accra, 3–5 days standard.',
}

// The profile links are placeholders until the shop's real handles are known.
export const contactSocials = {
  title: 'Follow us',
  handle: '@homeandco.gh',
  links: [
    { label: 'Instagram', href: 'https://www.instagram.com/' },
    { label: 'Facebook', href: 'https://www.facebook.com/' },
    { label: 'TikTok', href: 'https://www.tiktok.com/' },
    { label: 'WhatsApp', href: whatsAppLink() },
  ],
}

// Only the first answer is drawn in the frames; the others are short mock answers in line with the rest of the site.
export const contactFaqs = {
  title: 'FAQs',
  all: { label: 'All FAQs', to: '/faqs' },
  items: [
    {
      question: 'How long does delivery take?',
      answer: 'Same-day in Accra for orders before 12pm (GHS 25). Standard delivery takes 3–5 working days and is free over GHS 500. Nationwide express reaches Kumasi, Takoradi, Tamale and more in 1–2 working days.',
      mobileAnswer: 'Same-day in Accra for orders before 12pm (GHS 25). Standard takes 3–5 working days and is free over GHS 500. Express reaches all regions in 1–2 working days.',
    },
    {
      question: 'Which payment methods do you accept?',
      answer: 'MTN MoMo, Telecel Cash, AT Money, Visa and Mastercard. You can also place your order on WhatsApp.',
    },
    {
      question: 'Can I return an item?',
      answer: 'Yes. Items can be returned within 7 days of delivery. Start a return from your order, or chat to us on WhatsApp.',
      link: { label: 'Returns & refunds', to: '/returns' },
    },
    {
      question: 'How do I track my order?',
      answer: 'Enter your order number on the tracking page to see where your delivery is.',
      link: { label: 'Track your order', to: '/track-order' },
    },
    {
      question: 'Do you show prices in USD for international customers?',
      mobileQuestion: 'Do you show prices in USD?',
      answer: 'Prices are charged in GHS. You can switch your region and currency at the bottom of the page to see approximate USD prices.',
    },
  ],
}
