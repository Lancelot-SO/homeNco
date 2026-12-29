import { useCallback, useEffect, useMemo, useState } from 'react'
import { useCart } from '../../../shared/context/cart'
import { CheckoutContext } from './checkout'

const storageKey = 'homeco.checkout.v1'

const emptyCard = { name: '', number: '', expiry: '', cvc: '' }

// Standard delivery and MTN MoMo are the pre-selected choices in the design.
const emptyDetails = {
  mode: null,
  contact: { name: '', phone: '', email: '', whatsappUpdates: true },
  delivery: { method: 'standard', region: '', city: '', gps: '', address: '', notes: '', fee: 0 },
  payment: { method: 'momo', network: 'mtn', momoNumber: '', saveCard: false, card: emptyCard },
}

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value)

// Saved details are laid over the defaults, so fields added later are always present.
const withDefaults = (details) => {
  if (!isObject(details)) return emptyDetails
  const section = (key) => {
    const merged = { ...emptyDetails[key] }
    for (const [field, value] of Object.entries(isObject(details[key]) ? details[key] : {})) {
      if (value !== null && value !== undefined) merged[field] = value
    }
    return merged
  }
  return {
    mode: details.mode ?? null,
    contact: section('contact'),
    delivery: section('delivery'),
    payment: { ...section('payment'), card: emptyCard },
  }
}

const read = () => {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKey))
    return saved ? { details: withDefaults(saved.details), lastOrder: saved.lastOrder ?? null } : null
  } catch {
    return null
  }
}

// Mock checkout state for HOME & CO., kept for the browser session. Nothing is sent anywhere.
function CheckoutProvider({ children }) {
  const cart = useCart()
  const [state, setState] = useState(() => read() ?? { details: emptyDetails, lastOrder: null })

  useEffect(() => {
    try {
      // Card details are never written to storage.
      const payment = { ...state.details.payment, card: emptyCard }
      window.sessionStorage.setItem(storageKey, JSON.stringify({ ...state, details: { ...state.details, payment } }))
    } catch {
      // Storage can be unavailable; the state then lasts for the page view.
    }
  }, [state])

  const update = useCallback((patch) => {
    setState((current) => {
      const details = { ...current.details }
      for (const [key, value] of Object.entries(patch)) {
        details[key] = isObject(value) && isObject(details[key]) ? { ...details[key], ...value } : value
      }
      return { ...current, details }
    })
  }, [])

  const reset = useCallback(() => setState((current) => ({ ...current, details: emptyDetails })), [])

  const completeOrder = useCallback(
    (extra = {}) => {
      const { card: _card, ...payment } = state.details.payment
      const order = {
        id: `HC-${String(Date.now()).slice(-5)}`,
        placedAt: new Date().toISOString(),
        items: cart.items,
        subtotal: cart.subtotal,
        promo: cart.promo,
        details: { ...state.details, payment },
        ...extra,
      }
      setState({ details: emptyDetails, lastOrder: order })
      cart.clear()
      return order
    },
    [cart, state.details],
  )

  const value = useMemo(() => ({ details: state.details, lastOrder: state.lastOrder, update, reset, completeOrder }), [state, update, reset, completeOrder])

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>
}

export default CheckoutProvider
