import { Route } from 'react-router'
import CurrencySettings from '../pages/settings/CurrencySettings'
import DeliverySettings from '../pages/settings/DeliverySettings'
import NotificationSettings from '../pages/settings/NotificationSettings'
import PaymentSettings from '../pages/settings/PaymentSettings'
import SecuritySettings from '../pages/settings/SecuritySettings'
import SettingsLayout from '../pages/settings/SettingsLayout'
import StaffSettings from '../pages/settings/StaffSettings'
import StoreSettings from '../pages/settings/StoreSettings'
import WhatsAppSettings from '../pages/settings/WhatsAppSettings'

// Routes for the admin's Settings screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const settingsRoutes = (
  <>
    <Route path="settings" element={<SettingsLayout />}>
      {/* One element for both addresses, so the store page keeps its state while the add-store dialog opens and closes. */}
      <Route element={<StoreSettings />}>
        <Route index element={null} />
        <Route path="stores/new" element={null} />
      </Route>
      <Route path="payments" element={<PaymentSettings />} />
      <Route path="delivery" element={<DeliverySettings />} />
      <Route path="currency" element={<CurrencySettings />} />
      <Route path="staff" element={<StaffSettings />} />
      <Route path="notifications" element={<NotificationSettings />} />
      <Route path="whatsapp" element={<WhatsAppSettings />} />
      <Route path="security" element={<SecuritySettings />} />
    </Route>
  </>
)
