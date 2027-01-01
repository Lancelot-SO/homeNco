import { createContext, useContext } from 'react'

export const OrdersContext = createContext(null)

// Orders and returns shared by every admin screen (see OrdersProvider). They are read from and saved to Supabase.
//   orders                    newest first; shape in data/orders.js
//   loading                   true until the orders have been read
//   getOrder(id)              the order, or undefined
//   updateOrder(id, patch)    shallow merge, e.g. { status: 'packed' } or { rider: { name } }
//   addOrder(order)           async: saves a hand-entered order and resolves to it (with its real id), or { error }
//   nextOrderId               a guess at the id the next order will get, for previews
//   returns                   return requests, newest first; shape in data/ordersReturns.js
//   getReturn(id)             by return id (R-2292) or by the id of the order it belongs to (HC-10491)
//   updateReturn(id, patch)   e.g. { status: 'approved' }, { resolution: 'exchange' } or { status: 'rejected', rejectReason }; resolves to { error? } once saved
export function useOrders() {
  const orders = useContext(OrdersContext)
  if (!orders) throw new Error('useOrders must be used inside <OrdersProvider>')
  return orders
}
