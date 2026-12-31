import { createContext, useContext } from 'react'

export const AccountContext = createContext(null)

// Account API (see AccountProvider), available on every HOME & CO. route.
// Sign-in, profile and addresses are stored in Supabase; saved payment methods and preferences stay in this browser for now.
// The functions marked async resolve to {} on success or { error: 'message for the shopper' }.
//   user                      { id, name, email, phone, birthday, whatsappUpdates, memberSince } or null when signed out
//   signedIn
//   isStaff                   whether the account is on the staff list (undefined while that is being checked); staff are sent to the admin
//   customerId                the shopper's customer record, once loaded (null until then and when signed out)
//   signIn({ identifier, password, remember })      async. `identifier` is the email address
//   register({ name, email, phone, password, whatsappUpdates })   async → { needsConfirmation }: a confirmation email was sent
//   signOut()
//   sendPasswordReset(email)  async. Emails a link that opens /account/new-password
//   setNewPassword(password)  async. For a shopper who arrived from that link
//   changePassword({ current, next })   async → error also has `field`: 'current' | 'next'
//   updateProfile(patch)      async → { emailPending }: a new email needs confirming from the link sent to it
//   deleteAccount()           async. Removes the sign-in, addresses and wishlist; order records are kept
//   addresses                 [{ id, label, name, phone, region, city, gps, address, isDefault }]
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
