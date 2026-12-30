import { Navigate, Outlet, useLocation } from 'react-router'
import { useAdmin } from './admin'

// Admin screens are for signed-in staff. Anyone else is sent to sign in and brought back afterwards
// (the sign-in screens pass `location.state.from` along).
function AdminGate() {
  const { signedIn } = useAdmin()
  const location = useLocation()
  if (signedIn) return <Outlet />
  return <Navigate to="/admin/sign-in" replace state={{ from: location.pathname + location.search }} />
}

export default AdminGate
