// Help & company policy pages (delivery, returns, privacy, terms), rendered by components/PolicyPage.jsx.
//
// A page: { title, barTitle (mobile title bar), intro, updated, sections, related }.
// A section: { id (the #anchor), title, blocks, highlight? }. Highlight sections open the page and are
// left out of the "On this page" list, as in the design.
// Blocks:
//   { type: 'paragraph', text }
//   { type: 'list', items }                    bulleted; an item may be { text, marker: false } (drawn without a bullet)
//   { type: 'cards', ordered?, items }         items: { label, title, text, tone? }; tone 'sky' | 'ink' | 'mint' colours the desktop card
// Text is a string or an array of strings and links ({ text, to } for a route, { text, href } for an external link).
import { whatsappNumber } from './basket'

export const supportPhone = '+233 20 738 6135'
export const supportEmail = 'hello@homeandco.com.gh'
export const whatsappLink = `https://wa.me/${whatsappNumber}`
const emailLink = `mailto:${supportEmail}`

// The wording is the draft from the design and still has to be reviewed by HOME & CO.
const updated = 'Last updated: 28 November 2026 · Draft for HOME & CO. to review'

export const policyHelp = {
  title: 'Still need help?',
  text: ['Chat with us on WhatsApp: ', { text: supportPhone, href: whatsappLink }, '. Mon–Fri 8am–6pm, Sat 9am–2pm.'],
  action: 'Chat on WhatsApp',
}

const faqs = { label: 'FAQs', to: '/faqs' }
const contact = { label: 'Contact us', to: '/contact' }

export const deliveryPolicy = {
  title: 'Delivery Information',
  barTitle: 'Delivery information',
  intro: "We deliver across Ghana. Here's how delivery works, what it costs and when to expect your order.",
  updated,
  sections: [
    {
      id: 'delivery-options',
      title: 'Delivery options',
      highlight: true,
      blocks: [
        {
          type: 'cards',
          items: [
            { label: 'Same-day · Accra', title: 'GHS 25', text: 'Order before 12pm, Monday to Saturday, and receive it the same day within Accra.' },
            { label: 'Standard', title: 'Free over GHS 500', text: 'Delivered in 3–5 working days. GHS 30 for orders under GHS 500.' },
            { label: 'Nationwide express', title: 'GHS 45', text: 'Delivered in 1–2 working days to all regions of Ghana.' },
          ],
        },
      ],
    },
    {
      id: 'where-we-deliver',
      title: 'Where we deliver',
      blocks: [
        {
          type: 'paragraph',
          text: 'We deliver to all 16 regions of Ghana, subject to our delivery coverage. Enter your address and GhanaPost GPS code at checkout to see the options available to you.',
        },
      ],
    },
    {
      id: 'processing-times',
      title: 'Processing times',
      blocks: [
        {
          type: 'paragraph',
          text: 'Orders placed before 12pm on a working day are packed the same day. Orders placed after 12pm, on Sundays or on public holidays are packed the next working day.',
        },
      ],
    },
    {
      id: 'tracking-your-order',
      title: 'Tracking your order',
      blocks: [
        {
          type: 'paragraph',
          text: [
            'Once your order is on its way, we send updates by WhatsApp and email. You can also track it any time on the ',
            { text: 'Track Your Order', to: '/track-order' },
            ' page using your order number and phone number.',
          ],
        },
      ],
    },
    {
      id: 'missed-deliveries',
      title: 'Missed deliveries',
      blocks: [
        {
          type: 'paragraph',
          text: [
            'Our rider will call you before arriving. If we cannot reach you, we will try again the next working day. After two missed attempts, please ',
            { text: 'contact us', to: '/contact' },
            ' to rearrange delivery.',
          ],
        },
      ],
    },
    {
      id: 'international-orders',
      title: 'International orders',
      blocks: [
        {
          type: 'paragraph',
          text: 'Prices can be shown in US dollars for international customers. International shipping options and rates will be confirmed before launch.',
        },
      ],
    },
  ],
  related: [{ label: 'Returns & Refunds', to: '/returns' }, { label: 'Track your order', to: '/track-order' }, faqs, contact],
}

export const returnsPolicy = {
  title: 'Returns & Refunds',
  barTitle: 'Returns & refunds',
  intro: "Not quite right? Most items can be returned within 7 days of delivery. Here's how it works.",
  updated,
  sections: [
    {
      id: 'how-to-return',
      title: 'How to return an item',
      highlight: true,
      blocks: [
        {
          type: 'cards',
          ordered: true,
          items: [
            {
              label: 'Step 1',
              title: 'Contact us',
              tone: 'sky',
              text: [
                'Send your order number and a photo of the item on ',
                { text: 'WhatsApp', href: whatsappLink },
                ' or by ',
                { text: 'email', href: emailLink },
                ' within 7 days of delivery.',
              ],
            },
            {
              label: 'Step 2',
              title: 'Send it back',
              tone: 'ink',
              text: 'We will arrange a pickup or tell you where to drop the item off. Keep it unused and in its original packaging.',
            },
            {
              label: 'Step 3',
              title: 'Get your refund',
              tone: 'mint',
              text: 'Once we have checked the item, we refund you to your MoMo wallet or card within 5–7 working days.',
            },
          ],
        },
      ],
    },
    {
      id: 'what-you-can-return',
      title: 'What you can return',
      blocks: [
        {
          type: 'list',
          items: ['Unused items in their original packaging, with all parts and accessories', 'Items that arrived damaged, faulty or different from what you ordered'],
        },
      ],
    },
    {
      id: 'what-you-cannot-return',
      title: 'What you cannot return',
      blocks: [
        {
          type: 'list',
          items: [
            'Items that have been used, washed or cooked with, unless they are faulty',
            'Items bought on final sale, where this is stated on the product page',
            { text: 'Gift cards', marker: false },
          ],
        },
      ],
    },
    {
      id: 'damaged-or-wrong-items',
      title: 'Damaged or wrong items',
      blocks: [
        {
          type: 'paragraph',
          text: [
            'If your order arrives damaged or you received the wrong item, ',
            { text: 'contact us', to: '/contact' },
            ' within 48 hours of delivery. We will collect it at no cost and send a replacement or give you a full refund, including delivery fees.',
          ],
        },
      ],
    },
    {
      id: 'refunds',
      title: 'Refunds',
      blocks: [
        {
          type: 'paragraph',
          text: 'Refunds go back to the payment method you used. Mobile money refunds usually arrive within 2 working days of approval; card refunds can take 5–7 working days depending on your bank.',
        },
      ],
    },
    {
      id: 'exchanges',
      title: 'Exchanges',
      blocks: [{ type: 'paragraph', text: 'Want a different size or colour? Tell us when you contact us and we will swap it for you, subject to stock.' }],
    },
  ],
  related: [{ label: 'Start a return from your orders', to: '/orders' }, { label: 'Delivery Information', to: '/delivery' }, faqs, contact],
}

export const privacyPolicy = {
  title: 'Privacy Policy',
  barTitle: 'Privacy policy',
  intro: 'This policy explains what personal information HOME & CO. collects, how we use it and the choices you have.',
  updated,
  sections: [
    {
      id: 'information-we-collect',
      title: 'Information we collect',
      blocks: [
        {
          type: 'list',
          items: [
            'Details you give us: your name, email address, phone number, delivery address and GhanaPost GPS code',
            'Order details: what you buy, when, and how you pay',
            ['Messages you send us by WhatsApp, email or the ', { text: 'contact form', to: '/contact' }],
            'Browsing information collected through cookies, such as pages viewed and the device you use',
          ],
        },
      ],
    },
    {
      id: 'how-we-use-your-information',
      title: 'How we use your information',
      blocks: [
        {
          type: 'list',
          items: [
            'To process, deliver and support your orders',
            'To send order and delivery updates by WhatsApp, SMS or email',
            'To improve our website, products and service',
            'To send offers and news, only if you have agreed to receive them',
          ],
        },
      ],
    },
    {
      id: 'payments',
      title: 'Payments',
      blocks: [{ type: 'paragraph', text: 'Payments are processed securely by our payment partner. We do not store your full card details or mobile money PIN.' }],
    },
    {
      id: 'cookies',
      title: 'Cookies',
      blocks: [
        {
          type: 'paragraph',
          text: [
            'We use cookies to keep you signed in, remember your basket and understand how our website is used. You can choose which non-essential cookies to allow in the ',
            // The shared layout opens the cookie prompt for this query parameter.
            { text: 'cookie settings', to: '/privacy?show=cookies#cookies' },
            '.',
          ],
        },
      ],
    },
    {
      id: 'sharing-your-information',
      title: 'Sharing your information',
      blocks: [
        {
          type: 'paragraph',
          text: 'We only share your information with partners who help us run the store, such as payment providers, delivery riders and website hosting. We never sell your personal information.',
        },
      ],
    },
    {
      id: 'your-rights',
      title: 'Your rights',
      blocks: [
        {
          type: 'paragraph',
          text: "Under Ghana's Data Protection Act, 2012 (Act 843), you can ask to see the personal information we hold about you, ask us to correct it, or ask us to delete it. You can unsubscribe from marketing messages at any time.",
        },
      ],
    },
    {
      id: 'contact-us',
      title: 'Contact us',
      blocks: [
        {
          type: 'paragraph',
          text: ['For any privacy question, ', { text: 'email us', href: emailLink }, ' or message us on ', { text: 'WhatsApp', href: whatsappLink }, ` at ${supportPhone}.`],
        },
      ],
    },
  ],
  related: [{ label: 'Terms & Conditions', to: '/terms' }, faqs, contact],
}

export const termsPolicy = {
  title: 'Terms & Conditions',
  barTitle: 'Terms & conditions',
  intro: 'These terms apply when you use the HOME & CO. website and buy from us. Please read them before placing an order.',
  updated,
  sections: [
    {
      id: 'about-these-terms',
      title: 'About these terms',
      blocks: [
        {
          type: 'paragraph',
          text: 'By using our website or placing an order, you agree to these terms. We may update them from time to time, and the version on this page applies to your order.',
        },
      ],
    },
    {
      id: 'your-account',
      title: 'Your account',
      blocks: [
        { type: 'paragraph', text: 'You are responsible for keeping your account details secure. Tell us straight away if you think someone else has used your account.' },
      ],
    },
    {
      id: 'prices-and-payment',
      title: 'Prices and payment',
      blocks: [
        {
          type: 'paragraph',
          text: 'All prices are in Ghana cedis (GHS) and include VAT where it applies. US dollar prices are shown as an estimate for international customers. We accept MTN Mobile Money, Telecel Cash, AT Money, Visa and Mastercard.',
        },
      ],
    },
    {
      id: 'orders-and-availability',
      title: 'Orders and availability',
      blocks: [
        {
          type: 'paragraph',
          text: 'Your order is confirmed once payment is received and you get an order confirmation. If an item becomes unavailable after you order, we will contact you and refund you in full for that item.',
        },
      ],
    },
    {
      id: 'delivery',
      title: 'Delivery',
      blocks: [
        {
          type: 'paragraph',
          text: [
            'Delivery times and fees are set out on our ',
            { text: 'Delivery Information', to: '/delivery' },
            ' page. Delivery times are estimates and may be affected by events outside our control.',
          ],
        },
      ],
    },
    {
      id: 'returns-and-refunds',
      title: 'Returns and refunds',
      blocks: [{ type: 'paragraph', text: ['Our ', { text: 'Returns & Refunds', to: '/returns' }, ' page explains how to return an item and how refunds work.'] }],
    },
    {
      id: 'reviews-and-photos',
      title: 'Reviews and photos',
      blocks: [
        { type: 'paragraph', text: 'When you post a review or photo, you confirm it is your own and you allow us to show it on our website and social media pages.' },
      ],
    },
    {
      id: 'governing-law',
      title: 'Governing law',
      blocks: [{ type: 'paragraph', text: 'These terms are governed by the laws of the Republic of Ghana.' }],
    },
  ],
  related: [{ label: 'Privacy Policy', to: '/privacy' }, faqs, contact],
}
