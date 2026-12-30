import { createContext, useContext } from 'react'

export const CartContext = createContext(null)

// Basket API (see CartProvider):
//   items            [{ key, slug, name, price, oldPrice, image, option, quantity, to }]
//   count            total units in the basket
//   subtotal         sum of price × quantity
//   addItem(product, { quantity = 1, option } = {})   product needs slug, name, price and photo.src or image
//   updateQuantity(key, quantity)                      a quantity below 1 removes the line
//   removeItem(key), clear()
//   replace(entries)                                   swaps every line: [{ product, quantity, option }]
//   promo, setPromo(promo | null)                      whatever object the basket page stores for an applied code
//   lastAdded, dismissLastAdded()                      the line most recently added, for the "added to basket" notice
export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart must be used inside <CartProvider>')
  return cart
}
