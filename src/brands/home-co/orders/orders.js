import { createContext, useContext } from 'react'

export const OrdersContext = createContext(null)

// Orders API (see OrdersProvider), available on every HOME & CO. route:
//   orders                     newest first: the order just placed at checkout (if any) followed by data/orderHistory.js,
//                              with this browser's cancellations applied
//   getOrder(id)               case-insensitive, "HC-" prefix optional; undefined when there is no such order
//   cancelOrder(id, details)   marks the order { status: 'cancelled', cancellation: { ...details, at } }
//   returns                    newest first: returns made in this browser followed by data/returns.js
//   getReturn(id)              case-insensitive, "R-" prefix optional
//   getOrderReturn(orderId)    the latest return for an order, if any
//   createReturn(request)      request = { orderId, items: [{ key, quantity }], reason, note, method, ...anything else };
//                              stores and returns { id: 'R-1234', createdAt, status: 'requested', ...request }
export function useOrders() {
  const orders = useContext(OrdersContext)
  if (!orders) throw new Error('useOrders must be used inside <OrdersProvider>')
  return orders
}
