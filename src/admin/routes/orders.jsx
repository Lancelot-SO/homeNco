import { Route } from 'react-router'
import CatalogueGate from '../components/products/CatalogueGate'
import NewOrder from '../pages/orders/NewOrder'
import OrderDetail from '../pages/orders/OrderDetail'
import Orders from '../pages/orders/Orders'
import PackingSlip from '../pages/orders/PackingSlip'
import ReturnDetail from '../pages/orders/ReturnDetail'
import Returns from '../pages/orders/Returns'

// Routes for the admin's Orders screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
// The fixed paths (new, returns) come before orders/:orderId.
export const ordersRoutes = (
  <>
    <Route path="orders" element={<Orders />} />
    {/* The new-order form picks from the catalogue. */}
    <Route element={<CatalogueGate />}>
      <Route path="orders/new" element={<NewOrder />} />
    </Route>
    <Route path="orders/returns" element={<Returns />} />
    <Route path="orders/returns/:returnId" element={<ReturnDetail />} />
    <Route path="orders/:orderId" element={<OrderDetail />} />
    <Route path="orders/:orderId/packing-slip" element={<PackingSlip />} />
  </>
)
