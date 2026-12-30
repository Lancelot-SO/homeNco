import { Navigate, Outlet, useLocation } from 'react-router'
import { canSee, useAdmin } from './admin'

// Admin screens are for signed-in staff. Anyone else is sent to sign in and brought back afterwards
// (the sign-in screen passes `location.state.from` along).
function AdminGate() {
  const { status } = useAdmin()
  const location = useLocation()
  if (status === 'loading') return null
  if (status === 'staff') return <Outlet />
  return <Navigate to="/admin/sign-in" replace state={{ from: location.pathname + location.search }} />
}

// Sections only some of the team may open. `min` is 'manager' (owners and managers) or 'owner'.
// The database enforces the same rule; this just explains it instead of showing an empty screen.
export function RoleGate({ min }) {
  const { user } = useAdmin()
  if (canSee(user, min)) return <Outlet />
  return (
    <div className="flex flex-col gap-2 py-16 text-center">
      <h1 className="text-[20px] font-semibold text-[#111]">You don’t have access to this section</h1>
      <p className="text-[14px] text-[#6b6b6b]">It is open to {min === 'owner' ? 'the store owner' : 'owners and managers'}. Ask the owner if you need it.</p>
    </div>
  )
}

export default AdminGate
