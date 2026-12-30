import { useCallback, useMemo, useState } from 'react'
import { seedOrders } from '../data/orders'
import { seedReturns } from '../data/ordersReturns'
import { OrdersContext } from './orders'

const numberOf = (id) => Number(id.replace(/\D/g, '')) || 0

function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(seedOrders)
  const [returns, setReturns] = useState(seedReturns)

  const nextOrderId = `HC-${Math.max(...orders.map((entry) => numberOf(entry.id))) + 1}`
  const getOrder = useCallback((id) => orders.find((order) => order.id === id), [orders])
  const updateOrder = useCallback((id, patch) => setOrders((current) => current.map((order) => (order.id === id ? { ...order, ...patch, id } : order))), [])
  const addOrder = useCallback(
    (order) => {
      const stored = { id: nextOrderId, placed: 'Just now', daysAgo: 0, status: 'new', ...order }
      setOrders((current) => [stored, ...current])
      return stored
    },
    [nextOrderId],
  )
  const getReturn = useCallback((id) => returns.find((entry) => entry.id === id) ?? returns.find((entry) => entry.orderId === id), [returns])
  const updateReturn = useCallback((id, patch) => setReturns((current) => current.map((entry) => (entry.id === id ? { ...entry, ...patch, id } : entry))), [])

  const value = useMemo(
    () => ({ orders, getOrder, updateOrder, addOrder, nextOrderId, returns, getReturn, updateReturn }),
    [orders, getOrder, updateOrder, addOrder, nextOrderId, returns, getReturn, updateReturn],
  )
  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

export default OrdersProvider
