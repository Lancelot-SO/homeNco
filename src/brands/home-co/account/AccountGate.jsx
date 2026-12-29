import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAccount } from './account'

// Account pages need a signed-in shopper. Someone who arrives signed out is sent to sign in and brought back
// afterwards (the sign-in page reads `location.state.from`); someone who signs out or deletes their account
// while on an account page goes to the home page instead.
function AccountGate() {
  const { signedIn } = useAccount()
  const location = useLocation()
  const [arrivedSignedIn] = useState(signedIn)
  if (signedIn) return <Outlet />
  if (arrivedSignedIn) return <Navigate to="/" replace />
  return <Navigate to="/account/sign-in" replace state={{ from: location.pathname + location.search }} />
}

export default AccountGate
