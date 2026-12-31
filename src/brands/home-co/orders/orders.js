import { createContext, useContext } from 'react'

export const OrdersContext = createContext(null)

// Orders API (see OrdersProvider), available on every HOME & CO. route:
//   orders                     the signed-in shopper's orders from the database, newest first. A visitor who is not
//                              signed in has only the order they just placed in this browser session.
//   loading, error, refresh()  while a signed-in shopper's orders are being fetched; the failure message; fetch again
//   getOrder(id)               case-insensitive, "HC-" prefix optional; undefined when there is no such order
//   cancelOrder(id, details)   async; details = { reason, note }. Resolves to the cancelled order, rejects with a message to show
//   returns                    every return on those orders, newest first
//   getReturn(id)              case-insensitive, "R-" prefix optional
//   getOrderReturn(orderId)    the latest return for an order, if any
//   createReturn(request)      async; request = { orderId, items: [{ key, quantity }], reason, note, method, pickup }.
//                              Resolves to the new return, rejects with a message to show
export function useOrders() {
  const orders = useContext(OrdersContext)
  if (!orders) throw new Error('useOrders must be used inside <OrdersProvider>')
  return orders
}
