import { useCallback, useEffect, useMemo, useState } from 'react'
import { useCheckout } from '../checkout/checkout'
import { orderHistory } from '../data/orderHistory'
import { seedReturns } from '../data/returns'
import { OrdersContext } from './orders'

const storageKey = 'homeco.orders.v1'

const read = () => {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey))
  } catch {
    return null
  }
}

const normalise = (id = '', prefix) => {
  const value = String(id).trim().toUpperCase().replace(/\s+/g, '')
  return value.startsWith(`${prefix}-`) ? value : `${prefix}-${value.replace(new RegExp(`^${prefix}`), '')}`
}

// Mock order history for HOME & CO. Cancellations and returns made here are kept in localStorage; nothing is sent anywhere.
function OrdersProvider({ children }) {
  const { lastOrder } = useCheckout()
  const [state, setState] = useState(() => ({ changes: {}, returns: [], ...read() }))

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // Storage can be unavailable; the changes then last for the page view.
    }
  }, [state])

  const orders = useMemo(() => {
    const placed = lastOrder && !orderHistory.some((order) => order.id === lastOrder.id) ? [{ status: 'processing', ...lastOrder }] : []
    return [...placed, ...orderHistory].map((order) => ({ ...order, ...state.changes[order.id] }))
  }, [lastOrder, state.changes])

  const returns = useMemo(() => [...state.returns, ...seedReturns], [state.returns])

  const getOrder = useCallback((id) => orders.find((order) => order.id.toUpperCase() === normalise(id, 'HC')), [orders])
  const getReturn = useCallback((id) => returns.find((item) => item.id.toUpperCase() === normalise(id, 'R')), [returns])
  const getOrderReturn = useCallback((orderId) => returns.find((item) => item.orderId === orderId), [returns])

  const cancelOrder = useCallback((id, details = {}) => {
    setState((current) => ({
      ...current,
      changes: { ...current.changes, [id]: { status: 'cancelled', cancellation: { ...details, at: new Date().toISOString() } } },
    }))
  }, [])

  const createReturn = useCallback((request) => {
    const created = { id: `R-${String(Date.now()).slice(-4)}`, createdAt: new Date().toISOString(), status: 'requested', ...request }
    setState((current) => ({ ...current, returns: [created, ...current.returns] }))
    return created
  }, [])

  const value = useMemo(
    () => ({ orders, returns, getOrder, getReturn, getOrderReturn, cancelOrder, createReturn }),
    [orders, returns, getOrder, getReturn, getOrderReturn, cancelOrder, createReturn],
  )

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

export default OrdersProvider
