// Mock content and browser storage for the site-wide overlays
// (cookie consent, region & currency, welcome offer).

export const regions = [
  { code: 'GH', name: 'Ghana', currency: 'GHS', symbol: '₵', note: 'prices as charged' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', symbol: '£', note: 'estimate' },
  { code: 'US', name: 'United States', currency: 'USD', symbol: '$', note: 'estimate' },
  { code: 'NG', name: 'Nigeria', currency: 'NGN', symbol: '₦', note: 'estimate' },
]

export const defaultRegion = regions[0]

export const findRegion = (code) => regions.find((region) => region.code === code) ?? defaultRegion

export const regionLabel = (region) => `${region.name} · ${region.currency} ${region.symbol}`

export const regionNote = {
  desktop:
    'You’re always charged in Ghana cedis. Other currencies are estimates at today’s rate (US$1 ≈ GHS 15.40). International delivery is coming soon.',
  mobile: 'You’re always charged in GHS. Other currencies are estimates (US$1 ≈ GHS 15.40).',
}

export const cookieCopy = {
  title: 'We use cookies',
  body: 'Essential cookies keep you signed in and remember your basket. With your OK we also use analytics cookies to improve the store.',
}

export const cookieCategories = [
  {
    key: 'essential',
    name: 'Essential',
    description: 'Keep you signed in and remember your basket. Always on.',
    locked: true,
  },
  {
    key: 'analytics',
    name: 'Analytics',
    description: 'Help us see which pages and products are useful so we can improve the store.',
  },
]

export const welcomeOffer = {
  eyebrow: 'Welcome to HOME & CO.',
  title: 'GHS 50 off your first order',
  code: 'WELCOME50',
  body: 'Join with your email or WhatsApp number and get a code for your first order over GHS 300.',
  mobileBody: 'Join with your email or WhatsApp and get a code for your first order over GHS 300.',
  fieldLabel: 'Email or WhatsApp',
  placeholder: 'ama@example.com',
  submitLabel: 'Get my GHS 50 code',
  dismissLabel: 'No thanks',
  terms: 'One code per customer, on a first order.',
  successTitle: 'Here’s your code',
}

// Accepts an email address or a phone number (local or international format).
export const parseContact = (value) => {
  const trimmed = value.trim()
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return { type: 'email', value: trimmed }
  const digits = trimmed.replace(/[\s().-]/g, '')
  if (/^\+?\d{9,15}$/.test(digits)) return { type: 'whatsapp', value: digits }
  return null
}

export const storageKeys = {
  cookies: 'homeco.cookieConsent',
  region: 'homeco.region',
  welcome: 'homeco.welcomeOffer',
}

// Storage can be unavailable (private mode, blocked cookies); the overlays then just don't persist.
export const readStored = (key) => {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

export const writeStored = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore: the choice still applies for this page view.
  }
}
