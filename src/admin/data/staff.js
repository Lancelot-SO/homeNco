// The member of staff the mock admin signs in as, and what the sign-in screens show.
export const seedAdmin = {
  name: 'Store owner',
  initials: 'SO',
  role: 'Owner · all stores',
  access: 'Admin · full access',
  email: 'owner@homeandco.com.gh',
  phone: '+233 20 738 6135',
}

export const seedSessions = [
  { id: 'macbook', device: 'MacBook · Chrome', detail: 'Accra · this device', current: true },
  { id: 'iphone', device: 'iPhone · Safari', detail: 'Accra · 2 h ago' },
  { id: 'samsung', device: 'Samsung · Chrome', detail: 'Kumasi · 3 days ago' },
]

// Pending invite shown on the accept-invite screen.
export const invite = { email: 'adwoa@homeandco.com.gh', invitedBy: 'Store owner', role: 'Manager', store: 'Miss Keela', expiresIn: '6 days' }

// "+233 20 738 6135" → "+233 20 ••• 6135"
export const maskPhone = (phone) => {
  const parts = phone.trim().split(/\s+/)
  return parts.length < 3 ? phone : [...parts.slice(0, -2), '•••', parts.at(-1)].join(' ')
}

export const initialsOf = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')

export const emailError = (value) => {
  const email = value.trim()
  if (!email) return 'Enter your work email'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Enter a valid email address'
}

const phoneDigits = (value) => value.replace(/[\s()+-]/g, '')
export const phoneError = (value) => (/^\d{9,13}$/.test(phoneDigits(value)) ? '' : 'Enter a valid phone number')

// For fields that take either: anything with an @ is checked as an email, the rest as a phone number.
export const emailOrPhoneError = (value) => {
  const entry = value.trim()
  if (!entry) return 'Enter your email or WhatsApp number'
  return entry.includes('@') ? emailError(entry) : phoneError(entry)
}

export const passwordRule = 'At least 8 characters and one number'
export const passwordMeetsRule = (value) => value.length >= 8 && /\d/.test(value)
