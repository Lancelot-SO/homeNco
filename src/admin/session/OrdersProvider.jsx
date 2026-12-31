import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAdmin } from './admin'
import { OrdersContext } from './orders'
import { createOrder, loadOrders, saveMessage, saveOrderPatch } from './ordersApi'
import { loadReturns, saveReturnPatch } from './returnsApi'

const noOrders = []
const openReturn = (entry) => entry.status !== 'refunded' && entry.status !== 'rejected'

// Orders and returns together. A delivered order with a return still open shows as "Return requested".
const read = () =>
  Promise.all([loadOrders(), loadReturns()]).then(([orders, returns]) => {
    if (orders.error) return orders
    if (returns.error) return returns
    const returning = new Set(returns.returns.filter(openReturn).map((entry) => entry.orderId))
    return { returns: returns.returns, orders: orders.orders.map((order) => (order.status === 'delivered' && returning.has(order.id) ? { ...order, status: 'return-requested' } : order)) }
  })
const numberOf = (id) => Number(id.replace(/\D/g, '')) || 0

// Orders and returns come from Supabase (see ordersApi.js and returnsApi.js). A change shows straight away and is saved behind it; if the
// save fails the orders are read again, so the screen goes back to what is really stored, and staff are told.
function OrdersProvider({ children }) {
  const { status, user, storeId } = useAdmin()
  const userId = status === 'staff' ? user.id : null
  // `loadedFor` is the account the orders were read for: null until the first read comes back.
  const [state, setState] = useState({ loadedFor: null, orders: [], returns: [] })
  const [error, setError] = useState('')
  const saving = useRef(0)
  const latest = useRef(state.orders)
  const latestReturns = useRef(state.returns)
  useEffect(() => {
    latest.current = state.orders
    latestReturns.current = state.returns
  }, [state.orders, state.returns])

  const apply = useCallback(
    (result) => {
    if (result.error) {
      console.error('Could not load orders', result.error)
      setError('Orders couldn’t be loaded. Check your connection and reload the page.')
      setState((current) => (current.loadedFor === userId ? current : { loadedFor: userId, orders: [], returns: [] }))
    } else if (saving.current === 0) {
      setState({ loadedFor: userId, orders: result.orders, returns: result.returns })
    }
    },
    [userId],
  )
  const refresh = useCallback(() => (userId ? read().then(apply) : Promise.resolve()), [userId, apply])

  // Read the orders when staff sign in, and again whenever they come back to the tab.
  useEffect(() => {
    if (!userId) return undefined
    read().then(apply)
    const onFocus = () => read().then(apply)
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [userId, apply])

  useEffect(() => {
    if (!error) return undefined
    const timer = window.setTimeout(() => setError(''), 8000)
    return () => window.clearTimeout(timer)
  }, [error])

  const loading = Boolean(userId) && state.loadedFor !== userId
  const orders = loading ? noOrders : state.orders
  const returns = loading ? noOrders : state.returns

  const nextOrderId = `HC-${Math.max(10496, ...orders.map((entry) => numberOf(entry.id))) + 1}`
  const getOrder = useCallback((id) => orders.find((order) => order.id === id), [orders])

  const updateOrder = useCallback(
    (id, patch) => {
      const before = latest.current.find((order) => order.id === id)
      if (!before) return
      const after = { ...before, ...patch, id }
      latest.current = latest.current.map((order) => (order.id === id ? after : order))
      setState((current) => ({ ...current, orders: current.orders.map((order) => (order.id === id ? { ...order, ...patch, id } : order)) }))
      saving.current += 1
      saveOrderPatch(before, patch, userId).then((result) => {
        saving.current -= 1
        if (result.error) {
          console.error('Could not save the order', result.error)
          setError(saveMessage(result.error))
        }
        if (saving.current === 0) refresh()
      })
    },
    [userId, refresh],
  )

  // Saves an order staff entered by hand. Resolves to the stored order, or { error: 'message' }.
  const addOrder = useCallback(
    async (order) => {
      const saved = await createOrder(order, { storeId, userId })
      if (saved.error) {
        console.error('Could not create the order', saved.error)
        return { error: saveMessage(saved.error) }
      }
      await refresh()
      return { ...order, id: saved.number }
    },
    [storeId, userId, refresh],
  )

  const getReturn = useCallback((id) => returns.find((entry) => entry.id === id) ?? returns.find((entry) => entry.orderId === id), [returns])
  const updateReturn = useCallback(
    (id, patch) => {
      const before = latestReturns.current.find((entry) => entry.id === id)
      if (!before) return Promise.resolve({})
      const merge = (entry) => (entry.id === id ? { ...entry, ...patch, id } : entry)
      latestReturns.current = latestReturns.current.map(merge)
      setState((current) => ({ ...current, returns: current.returns.map(merge) }))
      saving.current += 1
      return saveReturnPatch(before, patch).then((result) => {
        saving.current -= 1
        if (result.error) {
          console.error('Could not save the return', result.error)
          setError(saveMessage(result.error))
        }
        if (saving.current === 0) refresh()
        return result
      })
    },
    [refresh],
  )

  const value = useMemo(
    () => ({ orders, loading, getOrder, updateOrder, addOrder, nextOrderId, returns, getReturn, updateReturn }),
    [orders, loading, getOrder, updateOrder, addOrder, nextOrderId, returns, getReturn, updateReturn],
  )
  return (
    <OrdersContext.Provider value={value}>
      {children}
      {error && (
        <p role="alert" className="fixed bottom-5 left-1/2 z-[100] w-[min(92vw,460px)] -translate-x-1/2 rounded-[12px] bg-[#b42318] px-4 py-3 text-center text-[13px] font-medium text-white shadow-lg">
          {error}
        </p>
      )}
    </OrdersContext.Provider>
  )
}

export default OrdersProvider
