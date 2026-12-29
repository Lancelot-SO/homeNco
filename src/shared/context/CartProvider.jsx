import { useMemo, useState } from 'react'
import { CartContext } from './cart'

// Mock basket: starts at the 3 items shown in the design until the backend exists.
function CartProvider({ children }) {
  const [count, setCount] = useState(3)
  const value = useMemo(() => ({ count, addItem: () => setCount((c) => c + 1) }), [count])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
