import { forgetReferral, reloadReferrals } from '../account/referrals'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useCart } from '../../../shared/context/cart'
import { placeOrder } from '../orders/orderApi'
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

// What the shopper has entered at checkout, kept for the browser session, and the order it becomes.
// Card details stay in memory and are never stored or sent to our database.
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
    async ({ total } = {}) => {
      const order = await placeOrder({ items: cart.items, promo: cart.promo, details: state.details, total })
      order.details.mode = state.details.mode
      setState({ details: emptyDetails, lastOrder: order })
      cart.clear()
      // The order may have used store credit or a friend's referral code.
      forgetReferral()
      reloadReferrals()
      return order
    },
    [cart, state.details],
  )

  const value = useMemo(() => ({ details: state.details, lastOrder: state.lastOrder, update, reset, completeOrder }), [state, update, reset, completeOrder])

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>
}

export default CheckoutProvider
