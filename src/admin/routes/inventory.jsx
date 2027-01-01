import { Route } from 'react-router'
import CatalogueGate from '../components/products/CatalogueGate'
import Inventory from '../pages/inventory/Inventory'
import PurchaseOrders from '../pages/inventory/PurchaseOrders'
import StockHistory from '../pages/inventory/StockHistory'

// Routes for the admin's Inventory screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const inventoryRoutes = (
  <Route element={<CatalogueGate />}>
    <Route path="inventory" element={<Inventory />} />
    <Route path="inventory/history" element={<StockHistory />} />
    <Route path="inventory/history/:variantId" element={<StockHistory />} />
    <Route path="inventory/purchase-orders" element={<PurchaseOrders />} />
  </Route>
)
