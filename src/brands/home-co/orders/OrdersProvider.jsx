import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAccount } from '../account/account'
import { useCheckout } from '../checkout/checkout'
import { OrdersContext } from './orders'
import { cancelOrder as sendCancel, fetchMyOrders, requestReturn } from './orderApi'

const normalise = (id = '', prefix) => {
  const value = String(id).trim().toUpperCase().replace(/\s+/g, '')
  return value.startsWith(`${prefix}-`) ? value : `${prefix}-${value.replace(new RegExp(`^${prefix}`), '')}`
}

// A signed-in shopper's orders and returns, read from the database. A visitor who is not signed in only has the
// order they have just placed in this browser session (order tracking looks others up by number and phone).
function OrdersProvider({ children }) {
  const { customerId, signedIn } = useAccount()
  const { lastOrder } = useCheckout()
  // What was loaded, tagged with the shopper it belongs to, so one shopper's orders are never shown to the next.
  const [loaded, setLoaded] = useState({ customerId: null, orders: [], error: null })
  const [attempt, setAttempt] = useState(0)
  const lastOrderId = lastOrder?.id

  useEffect(() => {
    if (!customerId) return undefined
    let active = true
    fetchMyOrders().then(
      (orders) => active && setLoaded({ customerId, orders, error: null }),
      (failure) => active && setLoaded({ customerId, orders: [], error: failure.message }),
    )
    return () => {
      active = false
    }
    // An order placed a moment ago belongs in the list too.
  }, [customerId, attempt, lastOrderId])

  const mine = Boolean(customerId) && loaded.customerId === customerId
  const loading = signedIn && !mine
  const error = mine ? loaded.error : null
  const refresh = useCallback(() => setAttempt((current) => current + 1), [])

  const orders = useMemo(() => {
    if (signedIn) return mine ? loaded.orders : []
    return lastOrder ? [lastOrder] : []
  }, [signedIn, mine, loaded.orders, lastOrder])

  const returns = useMemo(() => orders.flatMap((order) => order.returns ?? []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [orders])

  const getOrder = useCallback((id) => orders.find((order) => order.id.toUpperCase() === normalise(id, 'HC')), [orders])
  const getReturn = useCallback((id) => returns.find((item) => item.id.toUpperCase() === normalise(id, 'R')), [returns])
  const getOrderReturn = useCallback((orderId) => returns.find((item) => item.orderId === orderId), [returns])

  const replaceOrder = useCallback((next) => setLoaded((current) => ({ ...current, orders: current.orders.map((order) => (order.id === next.id ? next : order)) })), [])

  const cancelOrder = useCallback(
    async (id, details = {}) => {
      const cancelled = await sendCancel(id, details)
      replaceOrder(cancelled)
      return cancelled
    },
    [replaceOrder],
  )

  const createReturn = useCallback(
    async (request) => {
      const order = orders.find((candidate) => candidate.id === request.orderId)
      if (!order) throw new Error('We can’t find that order')
      const created = await requestReturn(order, request)
      replaceOrder({ ...order, returns: [created, ...(order.returns ?? [])], returnId: created.id })
      return created
    },
    [orders, replaceOrder],
  )

  const value = useMemo(
    () => ({ orders, returns, loading, error, refresh, getOrder, getReturn, getOrderReturn, cancelOrder, createReturn }),
    [orders, returns, loading, error, refresh, getOrder, getReturn, getOrderReturn, cancelOrder, createReturn],
  )

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

export default OrdersProvider
