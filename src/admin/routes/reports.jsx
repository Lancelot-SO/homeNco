import { Route } from 'react-router'
import CustomersGate from '../components/customers/CustomersGate'
import CatalogueGate from '../components/products/CatalogueGate'
import CustomerReport from '../pages/reports/CustomerReport'
import ProductPerformance from '../pages/reports/ProductPerformance'
import Reports from '../pages/reports/Reports'
import TransactionsByStore from '../pages/reports/TransactionsByStore'
import WebsiteTraffic from '../pages/reports/WebsiteTraffic'

// Routes for the admin's Reports screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
// The reports are worked out from the orders, the catalogue and the customers, so they wait for those to be read.
export const reportsRoutes = (
  <>
    <Route element={<CatalogueGate />}>
      <Route path="reports" element={<Reports />} />
      <Route path="reports/products" element={<ProductPerformance />} />
      <Route path="reports/transactions" element={<TransactionsByStore />} />
      <Route element={<CustomersGate />}>
        <Route path="reports/customers" element={<CustomerReport />} />
      </Route>
    </Route>
    <Route path="reports/traffic" element={<WebsiteTraffic />} />
  </>
)
