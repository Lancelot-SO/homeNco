import { useMemo } from 'react'
import { dashboardFigures } from '../data/dashboard'
import { useAdmin } from '../session/admin'
import { useOrders } from '../session/orders'
import { useNavCounts } from './useNavCounts'

// The dashboard's figures for the chosen store (see dashboardFigures in data/dashboard.js).
export function useDashboard() {
  const { storeId } = useAdmin()
  const { orders, returns } = useOrders()
  const lowStock = useNavCounts()['/admin/inventory'] ?? 0
  return useMemo(() => {
    const mine = orders.filter((order) => order.store === storeId)
    const ids = new Set(mine.map((order) => order.id))
    return dashboardFigures({ orders: mine, returns: returns.filter((entry) => ids.has(entry.orderId)), lowStock })
  }, [orders, returns, storeId, lowStock])
}
