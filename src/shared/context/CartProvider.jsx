import { useCallback, useEffect, useMemo, useState } from 'react'
import { CartContext } from './cart'

const storageKey = 'basket.v2'

const read = () => {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey))
  } catch {
    return null
  }
}

// A basket line is a snapshot of the product, so the basket works for any brand's catalogue.
const toLine = (product, quantity, option) => ({
  key: option ? `${product.slug}|${option}` : product.slug,
  slug: product.slug,
  name: product.name,
  price: product.price,
  oldPrice: product.oldPrice,
  image: product.photo?.src ?? product.image,
  to: product.to ?? `/products/${product.slug}`,
  option,
  quantity,
  // Set on a bundle's line: { slug, parts: [variant ids] }, so checkout can order its items.
  bundle: product.bundle,
})

// The basket, kept in this browser. For a signed-in shopper a brand's account code mirrors it to the database
// (see `replace`). `initialItems` seeds a first visit: [{ product, quantity, option }].
function CartProvider({ children, initialItems = [] }) {
  const [state, setState] = useState(() => {
    const saved = read()
    if (saved?.items) return saved
    return { items: initialItems.map(({ product, quantity = 1, option }) => toLine(product, quantity, option)), promo: null }
  })
  const [lastAdded, setLastAdded] = useState(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // Storage can be unavailable (private mode); the basket then lasts for the page view.
    }
  }, [state])

  const addItem = useCallback((product, { quantity = 1, option } = {}) => {
    if (!product?.slug) return
    const line = toLine(product, quantity, option)
    setState((current) => {
      const existing = current.items.find((item) => item.key === line.key)
      const items = existing
        ? current.items.map((item) => (item.key === line.key ? { ...item, quantity: item.quantity + quantity } : item))
        : [...current.items, line]
      return { ...current, items }
    })
    setLastAdded(line)
  }, [])

  const updateQuantity = useCallback((key, quantity) => {
    setState((current) => ({
      ...current,
      items: quantity < 1 ? current.items.filter((item) => item.key !== key) : current.items.map((item) => (item.key === key ? { ...item, quantity } : item)),
    }))
  }, [])

  const removeItem = useCallback((key) => updateQuantity(key, 0), [updateQuantity])
  const clear = useCallback(() => setState({ items: [], promo: null }), [])
  // Swaps every line at once: [{ product, quantity, option }]. The applied promo is kept.
  const replace = useCallback((entries) => setState((current) => ({ ...current, items: entries.map(({ product, quantity = 1, option }) => toLine(product, quantity, option)) })), [])
  const setPromo = useCallback((promo) => setState((current) => ({ ...current, promo })), [])
  const dismissLastAdded = useCallback(() => setLastAdded(null), [])

  const value = useMemo(
    () => ({
      items: state.items,
      promo: state.promo,
      count: state.items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      clear,
      replace,
      setPromo,
      lastAdded,
      dismissLastAdded,
    }),
    [state, lastAdded, addItem, updateQuantity, removeItem, clear, replace, setPromo, dismissLastAdded],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
