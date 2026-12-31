import { createContext, useContext } from 'react'

export const WishlistContext = createContext(null)

// Wishlist API (see WishlistProvider):
//   items            newest first: [{ slug, name, price, oldPrice, image, to, addedAt }]
//   count
//   has(slug)
//   toggle(product)  adds or removes; product needs slug, name, price and photo.src or image. Returns true when added.
//   add(product), remove(slug), clear()
//   replace(products) swaps every saved item; each product may carry `addedAt`
export function useWishlist() {
  const wishlist = useContext(WishlistContext)
  if (!wishlist) throw new Error('useWishlist must be used inside <WishlistProvider>')
  return wishlist
}
