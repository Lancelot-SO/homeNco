import { useSyncExternalStore } from 'react'
import { clockLabel, seedMovements, todayLabel } from './inventory'
import { seedProducts, stockRows } from './products'

// The catalogue while the admin is open, shared by the Products and Inventory screens. A local mock: it lives in
// this module (not in a provider) so both sections see the same products, and it resets when the page is reloaded.
let state = { products: seedProducts, movements: seedMovements(stockRows(seedProducts)) }
const listeners = new Set()

const setState = (next) => {
  state = next
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const getState = () => state

const setProducts = (change) => setState({ ...state, products: change(state.products) })

const actions = {
  // Puts a new product at the top of the list.
  addProduct: (product) => setProducts((products) => [product, ...products]),
  addProducts: (added) => setProducts((products) => [...added, ...products]),
  // Shallow merge, e.g. { status: 'archived' } or { variants }.
  updateProduct: (id, patch) => setProducts((products) => products.map((product) => (product.id === id ? { ...product, ...patch } : product))),
  removeProduct: (id) => setProducts((products) => products.filter((product) => product.id !== id)),
  // Sets what is on hand for one variant and writes the change to its stock history.
  setStock: (variantId, onHand, { reason, by, reference = '' }) => {
    const row = stockRows(state.products).find((entry) => entry.id === variantId)
    if (!row || row.variant.onHand === onHand) return
    const movement = { id: `${variantId}-${Date.now()}`, variantId, date: todayLabel, time: clockLabel(), change: onHand - row.variant.onHand, after: onHand, reason, by, reference }
    setState({
      products: state.products.map((product) => (product.id === row.product.id ? { ...product, variants: product.variants.map((variant) => (variant.id === variantId ? { ...variant, onHand } : variant)) } : product)),
      movements: [movement, ...state.movements],
    })
  },
}

// { products, movements, addProduct, addProducts, updateProduct, removeProduct, setStock }
export function useCatalogue() {
  const { products, movements } = useSyncExternalStore(subscribe, getState)
  return { products, movements, ...actions }
}
