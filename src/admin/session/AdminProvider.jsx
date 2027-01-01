import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../../shared/lib/supabase'
import { initialsOf } from '../data/staff'
import { defaultStoreId, storeById } from '../data/stores'
import { AdminContext } from './admin'
import { forgetActivity, useIdleSignOut } from './useIdleSignOut'

// What stays in this browser: the store being looked at and which notifications were read.
const storageKey = 'homenco.admin.v2'
const initialLocal = { storeId: defaultStoreId, readNotifications: [] }

const read = () => {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey))
  } catch {
    return null
  }
}

const roleLabels = { owner: 'Owner', manager: 'Manager', staff: 'Staff' }

const toUser = (authUser, staff) => {
  const title = staff.job_title || roleLabels[staff.role]
  const where = staff.store_ids?.length ? staff.store_ids.map((id) => storeById(id).name).join(', ') : 'all stores'
  return {
    id: authUser.id,
    name: staff.full_name,
    initials: initialsOf(staff.full_name),
    email: authUser.email ?? staff.email ?? '',
    phone: staff.phone ?? '',
    // 'owner' | 'manager' | 'staff': what the database lets them do.
    roleKey: staff.role,
    storeIds: staff.store_ids ?? null,
    role: `${title} · ${where}`,
    access: staff.role === 'owner' ? 'Admin · full access' : `${title} · ${where}`,
  }
}

// What to tell someone when signing in or joining fails.
const authMessage = (error) => {
  const text = error?.message ?? ''
  if (/invalid login credentials/i.test(text)) return 'That email or password isn’t right'
  if (/email not confirmed/i.test(text)) return 'Confirm your email first: open the link we sent you, then sign in'
  if (/already registered/i.test(text)) return 'An account already uses that email. Sign in instead'
  if (/rate limit|too many/i.test(text)) return 'Too many tries. Wait a few minutes and try again'
  if (/password/i.test(text)) return text
  return 'Something went wrong. Check your connection and try again'
}

// The admin session: a Supabase sign-in whose account has a row in the staff table.
function AdminProvider({ children }) {
  // `undefined` until the saved session has been checked.
  const [session, setSession] = useState(undefined)
  // The staff record that was looked up, tagged with the account it belongs to.
  const [lookup, setLookup] = useState({ userId: null, staff: null })
  const [local, setLocal] = useState(() => ({ ...initialLocal, ...read() }))

  const authUser = session?.user ?? null
  const userId = authUser?.id ?? null

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => active && setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  // Who is this? Their staff record, or (for someone who has just been invited) the record their invite turns into.
  useEffect(() => {
    if (!userId) return undefined
    let active = true
    const find = async () => {
      const { data, error } = await supabase.from('staff').select('*').eq('user_id', userId).maybeSingle()
      if (error) console.error('Could not load the staff record', error)
      if (data) return data
      const invite = await supabase.rpc('accept_staff_invite')
      if (invite.error) console.error('Could not check for an invite', invite.error)
      return invite.data?.user_id ? invite.data : null
    }
    find().then((staff) => active && setLookup({ userId, staff }))
    return () => {
      active = false
    }
  }, [userId])

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(local))
    } catch {
      // Storage can be unavailable; these choices then last for the page view.
    }
  }, [local])

  const looked = lookup.userId === userId
  const staff = looked && lookup.staff?.is_active ? lookup.staff : null
  // 'loading' | 'signed-out' | 'not-staff' (signed in, but not on the team) | 'staff'
  const status = session === undefined || (userId && !looked) ? 'loading' : !userId ? 'signed-out' : staff ? 'staff' : 'not-staff'
  const user = useMemo(() => (authUser && staff ? toUser(authUser, staff) : null), [authUser, staff])

  const signIn = useCallback(async ({ email, password }) => {
    // A new sign-in starts its own count towards the inactivity limit.
    forgetActivity()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? { error: authMessage(error) } : {}
  }, [])

  // Creates the account an invite is waiting for. Supabase emails a confirmation link; opening it signs them in,
  // and the lookup above then turns the invite into their staff record.
  const join = useCallback(async ({ email, name, phone, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name, phone, account_type: 'staff' }, emailRedirectTo: `${window.location.origin}/admin/invite` },
    })
    if (error) return { error: authMessage(error) }
    return { needsConfirmation: !data.session }
  }, [])

  const signOut = useCallback(() => supabase.auth.signOut({ scope: 'local' }), [])
  const signOutEverywhere = useCallback(() => supabase.auth.signOut({ scope: 'global' }), [])
  useIdleSignOut(status === 'staff', local.storeId, signOut)

  const sendPasswordReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/account/new-password` })
    return error ? { error: authMessage(error) } : {}
  }, [])

  // patch = { name, phone, email }. A new email address takes effect once it is confirmed from the inbox.
  const updateProfile = useCallback(
    async (patch) => {
      const saved = await supabase.rpc('update_my_staff_profile', { p_name: patch.name, p_phone: patch.phone })
      if (saved.error) return { error: saved.error.code === 'P0001' ? saved.error.message : 'We couldn’t save your profile. Try again' }
      setLookup((current) => (current.userId === saved.data.user_id ? { ...current, staff: saved.data } : current))
      if (patch.email && patch.email.toLowerCase() !== (authUser?.email ?? '').toLowerCase()) {
        const { error } = await supabase.auth.updateUser({ email: patch.email }, { emailRedirectTo: `${window.location.origin}/admin/profile` })
        if (error) return { error: authMessage(error) }
        return { emailPending: patch.email }
      }
      return {}
    },
    [authUser],
  )

  const changePassword = useCallback(
    async ({ current, next }) => {
      const check = await supabase.auth.signInWithPassword({ email: authUser?.email ?? '', password: current })
      if (check.error) return { error: 'Your current password isn’t right', field: 'current' }
      const { error } = await supabase.auth.updateUser({ password: next })
      return error ? { error: authMessage(error), field: 'next' } : {}
    },
    [authUser],
  )

  const switchStore = useCallback((storeId) => setLocal((current) => ({ ...current, storeId: storeById(storeId).id })), [])
  const markNotificationsRead = useCallback(
    (ids) => setLocal((current) => ({ ...current, readNotifications: [...new Set([...current.readNotifications, ...ids])] })),
    [],
  )

  const value = useMemo(
    () => ({
      status,
      user,
      signedIn: status === 'staff',
      // The email of someone who is signed in but not on the team (see the sign-in and invite screens).
      accountEmail: authUser?.email ?? '',
      storeId: local.storeId,
      store: storeById(local.storeId),
      readNotifications: local.readNotifications,
      signIn,
      join,
      signOut,
      signOutEverywhere,
      sendPasswordReset,
      updateProfile,
      changePassword,
      switchStore,
      markNotificationsRead,
    }),
    [status, user, authUser, local, signIn, join, signOut, signOutEverywhere, sendPasswordReset, updateProfile, changePassword, switchStore, markNotificationsRead],
  )

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export default AdminProvider
