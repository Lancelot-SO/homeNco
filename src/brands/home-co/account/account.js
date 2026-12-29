import { createContext, useContext } from 'react'

export const AccountContext = createContext(null)

// Account API (see AccountProvider), available on every HOME & CO. route. Everything is a local mock.
//   user                      { name, email, phone, memberSince, ... } or null when signed out
//   signedIn
//   signIn({ identifier })    signs the mock shopper in (no password is checked, stored or sent); returns the user
//   register(profile)         { name, email, phone, ... } → creates and signs in a new mock account; returns the user
//   signOut()
//   updateProfile(patch)
//   deleteAccount()           signs out and wipes the stored account
//   addresses                 [{ id, label, name, phone, region, city, gps, address, isDefault, ... }]
//   addAddress(address)       returns the stored address (with id); the first address, or one with isDefault, becomes the default
//   updateAddress(id, patch), removeAddress(id), setDefaultAddress(id)
//   payments                  [{ id, type: 'momo' | 'card', network | brand, label, last4, expiry, isDefault, ... }]
//                             Never pass a full card number or CVV: store brand, last4 and expiry only.
//   addPayment(payment), updatePayment(id, patch), removePayment(id), setDefaultPayment(id)
//   settings                  free-form object of preferences (notifications, language, ...)
//   updateSettings(patch)     shallow merge
export function useAccount() {
  const account = useContext(AccountContext)
  if (!account) throw new Error('useAccount must be used inside <AccountProvider>')
  return account
}
