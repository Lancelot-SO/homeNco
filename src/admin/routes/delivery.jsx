import { Route } from 'react-router'
import Delivery from '../pages/delivery/Delivery'
import FailedDeliveries from '../pages/delivery/FailedDeliveries'
import Riders from '../pages/delivery/Riders'
import Tracking from '../pages/delivery/Tracking'

// Routes for the admin's Delivery screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const deliveryRoutes = (
  <>
    <Route path="delivery" element={<Delivery />} />
    <Route path="delivery/riders" element={<Riders />} />
    <Route path="delivery/tracking" element={<Tracking />} />
    <Route path="delivery/failed" element={<FailedDeliveries />} />
  </>
)
