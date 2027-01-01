import { Route } from 'react-router'
import CustomersGate from '../components/customers/CustomersGate'
import CustomerDetail from '../pages/customers/CustomerDetail'
import Customers from '../pages/customers/Customers'
import Messages from '../pages/customers/Messages'
import Segments from '../pages/customers/Segments'

// Routes for the admin's Customers screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const customersRoutes = (
  <Route element={<CustomersGate />}>
    <Route path="customers" element={<Customers />} />
    <Route path="customers/segments" element={<Segments />} />
    <Route path="customers/messages" element={<Messages />} />
    <Route path="customers/:customerId" element={<CustomerDetail />} />
  </Route>
)
