import { Navigate, Outlet, Route } from 'react-router'
import AdminLayout from './components/AdminLayout'
import AcceptInvite from './pages/AcceptInvite'
import Dashboard from './pages/Dashboard'
import ForgotPassword from './pages/ForgotPassword'
import More from './pages/More'
import NotBuilt from './pages/NotBuilt'
import Profile from './pages/Profile'
import StoreSetup from './pages/StoreSetup'
import { ordersRoutes } from './routes/orders'
import { paymentsRoutes } from './routes/payments'
import { customersRoutes } from './routes/customers'
import { productsRoutes } from './routes/products'
import { inventoryRoutes } from './routes/inventory'
import { discountsRoutes } from './routes/discounts'
import { deliveryRoutes } from './routes/delivery'
import { contentRoutes } from './routes/content'
import { reportsRoutes } from './routes/reports'
import { settingsRoutes } from './routes/settings'
import { helpRoutes } from './routes/help'
import AdminGate, { RoleGate } from './session/AdminGate'
import AdminProvider from './session/AdminProvider'
import OrdersProvider from './session/OrdersProvider'

// One admin for every store on the site, mounted at /admin.
// The password and invite screens stand alone; everything else sits in the admin layout behind the sign-in gate.
export const adminRoutes = (
  <Route path="admin" element={<AdminProvider><OrdersProvider><Outlet /></OrdersProvider></AdminProvider>}>
    {/* Staff sign in on the shop's sign-in page, like everyone else, and land here. */}
    <Route path="sign-in" element={<Navigate to="/account/sign-in" replace />} />
    <Route path="verify" element={<Navigate to="/account/sign-in" replace />} />
    <Route path="forgot-password" element={<ForgotPassword />} />
    <Route path="invite" element={<AcceptInvite />} />
    <Route element={<AdminGate />}>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="setup" element={<StoreSetup />} />
        <Route path="profile" element={<Profile />} />
        <Route path="more" element={<More />} />
        {ordersRoutes}
        {deliveryRoutes}
        {helpRoutes}
        <Route element={<RoleGate min="manager" />}>
          {paymentsRoutes}
          {customersRoutes}
          {productsRoutes}
          {inventoryRoutes}
          {discountsRoutes}
          {contentRoutes}
          {reportsRoutes}
        </Route>
        <Route element={<RoleGate min="owner" />}>{settingsRoutes}</Route>
        <Route path="*" element={<NotBuilt />} />
      </Route>
    </Route>
  </Route>
)
