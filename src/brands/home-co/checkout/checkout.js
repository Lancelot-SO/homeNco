import { createContext, useContext } from 'react'

export const CheckoutContext = createContext(null)

// Checkout API (see CheckoutProvider):
//   details              everything the shopper has entered so far (shape below)
//   update(patch)        shallow-merges into `details`; nested objects are merged one level deep
//   reset()
//   lastOrder            snapshot of the most recent completed order, or null
//   completeOrder(extra) snapshots basket + details as `lastOrder` (merging `extra`, e.g. totals), empties the basket, returns the order
//
// details = {
//   mode: 'guest' | 'account' | null,
//   contact:  { name, phone, email, whatsappUpdates },
//   delivery: { method, region, city, gps, address, notes, fee },   // method id and fee come from the delivery options in data/checkout.js
//   payment:  { method: 'momo' | 'card' | 'bank' | 'ussd', network: 'mtn' | 'telecel' | 'at' | '', momoNumber, saveCard,
//               card: { name, number, expiry, cvc } },               // card is held in memory only and never reaches an order
// }
// order = { id, placedAt, items, subtotal, promo, details, ...extra }
export function useCheckout() {
  const checkout = useContext(CheckoutContext)
  if (!checkout) throw new Error('useCheckout must be used inside <CheckoutProvider>')
  return checkout
}
