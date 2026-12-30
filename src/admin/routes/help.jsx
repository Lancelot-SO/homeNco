import { Route } from 'react-router'
import Help from '../pages/help/Help'

// Routes for the admin's Help & support screens, relative to /admin. Rendered inside the admin layout, behind the sign-in gate.
export const helpRoutes = (
  <>
    <Route path="help" element={<Help />} />
  </>
)
