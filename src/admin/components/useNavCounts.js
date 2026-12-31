import { stockRows, stockState } from '../data/products'
import { useCatalogue } from '../data/productsStore'
import { useAdmin } from '../session/admin'
import { useOrders } from '../session/orders'

// The counts beside the menu items, by path: new orders waiting to be accepted, and stock items of the
// chosen store that are low or sold out. A count of 0 is left out, so no badge shows.
export function useNavCounts() {
  const { storeId } = useAdmin()
  const { orders } = useOrders()
  const { products } = useCatalogue()
  const waiting = orders.filter((order) => order.status === 'new').length
  const low = stockRows(products.filter((product) => product.storeId === storeId && product.status === 'active')).filter((row) => stockState(row.product, row.variant) !== 'ok').length
  return { ...(waiting ? { '/admin/orders': waiting } : {}), ...(low ? { '/admin/inventory': low } : {}) }
}
