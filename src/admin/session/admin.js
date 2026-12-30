import { createContext, useContext } from 'react'

export const AdminContext = createContext(null)

// Admin session API (see AdminProvider), available on every /admin route.
//   status                   'loading' | 'signed-out' | 'not-staff' (signed in, but not on the team) | 'staff'
//   user                     { id, name, initials, role, access, roleKey: 'owner'|'manager'|'staff', storeIds, email, phone }, or null
//   signedIn                 status === 'staff'
//   accountEmail             the signed-in account's email, staff or not
//   signIn({ email, password })            async → { error? }
//   join({ email, name, phone, password }) async → { needsConfirmation } | { error }: creates the account an invite is waiting for
//   signOut(), signOutEverywhere()
//   sendPasswordReset(email)               async → { error? }
//   updateProfile({ name, phone, email })  async → { emailPending? } | { error }
//   changePassword({ current, next })      async → { error?, field? }
//   store, storeId           the store the admin is looking at (see data/stores.js)
//   switchStore(id)
//   readNotifications        ids of notifications already read
//   markNotificationsRead(ids)
export function useAdmin() {
  const admin = useContext(AdminContext)
  if (!admin) throw new Error('useAdmin must be used inside <AdminProvider>')
  return admin
}

// Where to land after signing in: the admin page the visitor was after (see AdminGate), or the dashboard.
export const adminReturnPath = (from) => (typeof from === 'string' && /^\/admin(\/|\?|$)/.test(from) && !from.startsWith('/admin/sign-in') ? from : '/admin')

// Whether a member of staff may open a section limited to 'manager' (owners and managers) or 'owner'.
export const canSee = (user, min) => !min || (min === 'owner' ? user.roleKey === 'owner' : user.roleKey !== 'staff')
