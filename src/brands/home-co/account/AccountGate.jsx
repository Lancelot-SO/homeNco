import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAccount } from './account'

// Account pages need a signed-in shopper. Someone who arrives signed out is sent to sign in and brought back
// afterwards (the sign-in page reads `location.state.from`); someone who signs out or deletes their account
// while on an account page goes to the home page instead.
function AccountGate() {
  const { signedIn, isStaff } = useAccount()
  const location = useLocation()
  const [arrivedSignedIn] = useState(signedIn)
  // Staff have the admin instead of a shopper profile: the account icon takes them there.
  if (signedIn && isStaff === undefined) return null
  if (signedIn && isStaff && location.pathname === '/account') return <Navigate to="/admin" replace />
  if (signedIn) return <Outlet />
  if (arrivedSignedIn) return <Navigate to="/" replace />
  return <Navigate to="/account/sign-in" replace state={{ from: location.pathname + location.search }} />
}

export default AccountGate
