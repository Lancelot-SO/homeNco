import { createContext, useContext } from 'react'

export const AdminContext = createContext(null)

// Admin session API (see AdminProvider), available on every /admin route. Everything is a local mock.
//   user                     { name, initials, role, access, email, phone } or null when signed out
//   signedIn
//   signIn(profile?)         signs the mock member of staff in (no password or code is checked, stored or sent)
//   signOut()
//   updateProfile(patch)
//   store, storeId           the store the admin is looking at (see data/stores.js)
//   switchStore(id)
//   sessions                 [{ id, device, detail, current }]
//   endSession(id)
//   readNotifications        ids of notifications already read
//   markNotificationsRead(ids)
export function useAdmin() {
  const admin = useContext(AdminContext)
  if (!admin) throw new Error('useAdmin must be used inside <AdminProvider>')
  return admin
}

// Where to land after signing in: the admin page the visitor was after (see AdminGate), or the dashboard.
export const adminReturnPath = (from) => (typeof from === 'string' && /^\/admin(\/|\?|$)/.test(from) && !from.startsWith('/admin/sign-in') ? from : '/admin')
