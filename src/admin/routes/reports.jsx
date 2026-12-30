import { Route } from 'react-router'
import CustomerReport from '../pages/reports/CustomerReport'
import ProductPerformance from '../pages/reports/ProductPerformance'
import Reports from '../pages/reports/Reports'
import TransactionsByStore from '../pages/reports/TransactionsByStore'
import WebsiteTraffic from '../pages/reports/WebsiteTraffic'

// Routes for the admin's Reports screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const reportsRoutes = (
  <>
    <Route path="reports" element={<Reports />} />
    <Route path="reports/products" element={<ProductPerformance />} />
    <Route path="reports/customers" element={<CustomerReport />} />
    <Route path="reports/traffic" element={<WebsiteTraffic />} />
    <Route path="reports/transactions" element={<TransactionsByStore />} />
  </>
)
