// Copy, rules and validation for the sign-in screens.
import airFryer from '../assets/images/air-fryer.png'
import dutchOven from '../assets/images/auth-dutch-oven.webp'
import kettle from '../assets/images/auth-kettle.webp'
import { isEmail, isGhanaPhone } from './checkout'

export const authImages = { airFryer, dutchOven, kettle }

export const authTabs = [
  { id: 'sign-in', label: 'Sign in', to: '/account/sign-in' },
  { id: 'register', label: 'Create account', to: '/account/register' },
]

export const accountPerks = ['Save favourites to your wishlist', 'Track orders and get WhatsApp updates', 'Check out faster with saved addresses and MoMo']

export const helpLine = 'Need help? WhatsApp +233 20 738 6135'
export const unavailableNote = 'Google sign-in is coming soon. Use your email and password for now.'
export const whatsAppUnavailableNote = 'WhatsApp codes are coming soon. Use your email and password for now.'

export const codeLength = 6
export const resendSeconds = 45
export const resetLinkMinutes = 30

export const passwordRules = [
  { id: 'length', label: 'At least 8 characters', test: (password) => password.length >= 8 },
  { id: 'number', label: 'One number', test: (password) => /\d/.test(password) },
]

// Create account asks for the length only; the reset screen lists every rule.
export const newAccountPasswordError = (password) => (!password ? 'Enter a password' : password.length < 8 ? 'Use at least 8 characters' : '')

export const passwordError = (password) => {
  if (!password) return 'Enter a new password'
  const missed = passwordRules.find((rule) => !rule.test(password))
  if (!missed) return ''
  return missed.id === 'length' ? 'Use at least 8 characters' : 'Include at least one number'
}

const filled = (value) => String(value ?? '').trim() !== ''

export const identifierError = (value) => {
  if (!filled(value)) return 'Enter your email or phone number'
  return isEmail(value) || isGhanaPhone(value) ? '' : 'Enter a valid email or a Ghana number, e.g. 024 123 4567'
}

export const emailError = (value) => {
  if (!filled(value)) return 'Enter your email address'
  return isEmail(value) ? '' : 'Enter a valid email address'
}

export const phoneError = (value) => {
  if (!filled(value)) return 'Enter your phone number'
  return isGhanaPhone(value) ? '' : 'Enter a Ghana number, e.g. 024 123 4567'
}

export const nameError = (value) => (String(value ?? '').trim().length < 2 ? 'Enter your full name' : '')

export { isGhanaPhone }

// 024 123 4567 or 233241234567 → +233 24 123 4567.
export const formatGhanaPhone = (value) => {
  const local = String(value ?? '')
    .replace(/\D/g, '')
    .replace(/^(?:233|0)/, '')
  return `+233 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`
}

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// Only in-app paths are followed after signing in.
export const safeReturnPath = (from) => (typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/account')
