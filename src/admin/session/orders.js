import { createContext, useContext } from 'react'

export const OrdersContext = createContext(null)

// Orders shared by every admin screen (see OrdersProvider). A local mock: changes last until the page is reloaded.
//   orders                    newest first; shape in data/orders.js
//   getOrder(id)              the order, or undefined
//   updateOrder(id, patch)    shallow merge, e.g. { status: 'packed' } or { rider: { name } }
//   addOrder(order)           puts a new order at the top and returns it (an id is made up when missing)
//   nextOrderId               the id addOrder will give the next order
//   returns                   return requests, newest first; shape in data/ordersReturns.js
//   getReturn(id)             by return id (R-2292) or by the id of the order it belongs to (HC-10491)
//   updateReturn(id, patch)   shallow merge, e.g. { status: 'approved' }
export function useOrders() {
  const orders = useContext(OrdersContext)
  if (!orders) throw new Error('useOrders must be used inside <OrdersProvider>')
  return orders
}
