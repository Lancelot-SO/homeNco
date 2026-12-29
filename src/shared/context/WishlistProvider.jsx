import { useCallback, useEffect, useMemo, useState } from 'react'
import { WishlistContext } from './wishlist'

const storageKey = 'wishlist.v1'

const read = () => {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey))
  } catch {
    return null
  }
}

// A saved item is a snapshot of the product, so the wishlist works for any brand's catalogue.
const toItem = (product, addedAt = new Date().toISOString()) => ({
  slug: product.slug,
  name: product.name,
  price: product.price,
  oldPrice: product.oldPrice,
  image: product.photo?.src ?? product.image,
  to: product.to ?? `/products/${product.slug}`,
  addedAt,
})

// Mock wishlist kept in localStorage until the backend exists. `initialItems` seeds a first visit: an array of products.
function WishlistProvider({ children, initialItems = [] }) {
  const [items, setItems] = useState(() => read() ?? initialItems.filter(Boolean).map((product) => toItem(product, product.addedAt)))

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items))
    } catch {
      // Storage can be unavailable (private mode); the wishlist then lasts for the page view.
    }
  }, [items])

  const has = useCallback((slug) => items.some((item) => item.slug === slug), [items])
  const add = useCallback((product) => {
    if (!product?.slug) return
    setItems((current) => (current.some((item) => item.slug === product.slug) ? current : [toItem(product), ...current]))
  }, [])
  const remove = useCallback((slug) => setItems((current) => current.filter((item) => item.slug !== slug)), [])
  const toggle = useCallback(
    (product) => {
      if (!product?.slug) return false
      const saved = has(product.slug)
      if (saved) remove(product.slug)
      else add(product)
      return !saved
    },
    [has, add, remove],
  )
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(() => ({ items, count: items.length, has, toggle, add, remove, clear }), [items, has, toggle, add, remove, clear])

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export default WishlistProvider
