import { createContext, useContext } from 'react'

export const CheckoutContext = createContext(null)

// Checkout API (see CheckoutProvider):
//   details              everything the shopper has entered so far (shape below)
//   update(patch)        shallow-merges into `details`; nested objects are merged one level deep
//   reset()
//   lastOrder            snapshot of the most recent completed order, or null
//   completeOrder({ total })  async: places the order in the database (`total` is what the shopper was shown), keeps it as
//                             `lastOrder`, empties the basket and resolves to the order. Rejects with a message to show.
//
// details = {
//   mode: 'guest' | 'account' | null,
//   contact:  { name, phone, email, whatsappUpdates },
//   delivery: { method, region, city, gps, address, notes, fee },   // method id and fee come from the delivery options in data/checkout.js
//   payment:  { method: 'momo' | 'card' | 'bank' | 'ussd' | 'cod', network: 'mtn' | 'telecel' | 'at' | '', momoNumber, saveCard,
//               card: { name, number, expiry, cvc } },               // card is held in memory only and never reaches an order
// }
// order: see data/orderHistory.js
export function useCheckout() {
  const checkout = useContext(CheckoutContext)
  if (!checkout) throw new Error('useCheckout must be used inside <CheckoutProvider>')
  return checkout
}
