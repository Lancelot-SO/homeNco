import { Route } from 'react-router'
import FailedPayments from '../pages/payments/FailedPayments'
import Payments from '../pages/payments/Payments'
import Payouts from '../pages/payments/Payouts'
import Refunds from '../pages/payments/Refunds'

// Routes for the admin's Payments screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const paymentsRoutes = (
  <>
    <Route path="payments" element={<Payments />} />
    <Route path="payments/failed" element={<FailedPayments />} />
    <Route path="payments/refunds" element={<Refunds />} />
    <Route path="payments/payouts" element={<Payouts />} />
  </>
)
