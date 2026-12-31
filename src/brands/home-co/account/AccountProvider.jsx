import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { AccountContext } from './account'
import AccountSync from './AccountSync'

// Saved payment methods and preferences stay in this browser, per shopper, until payments are connected.
const localKey = (userId) => `homeco.account.v2.${userId}`
const emptyLocal = { payments: [], settings: {} }
// "Keep me signed in" switched off: the session ends when the browser is closed.
const sessionOnlyKey = 'homeco.session-only'
const sessionAliveKey = 'homeco.session-alive'

const readLocal = (userId) => {
  try {
    return { ...emptyLocal, ...JSON.parse(window.localStorage.getItem(localKey(userId))) }
  } catch {
    return emptyLocal
  }
}
const store = (storage, key, value) => {
  try {
    if (value == null) storage.removeItem(key)
    else storage.setItem(key, value)
  } catch {
    // Storage can be unavailable; the setting then lasts for the page view.
  }
}
const stored = (storage, key) => {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

const newId = (prefix) => `${prefix}-${Date.now().toString(36)}`

// Adds `item` to `list`, keeping exactly one default.
const withItem = (list, item) => {
  const isDefault = item.isDefault || list.length === 0
  return [...list.map((entry) => (isDefault ? { ...entry, isDefault: false } : entry)), { ...item, isDefault }]
}
const withDefault = (list, id) => list.map((entry) => ({ ...entry, isDefault: entry.id === id }))
const without = (list, id) => {
  const next = list.filter((entry) => entry.id !== id)
  return next.length && !next.some((entry) => entry.isDefault) ? next.map((entry, index) => ({ ...entry, isDefault: index === 0 })) : next
}

const toAddress = (row) => ({
  id: row.id,
  label: row.label,
  name: row.recipient_name,
  phone: row.phone,
  region: row.region,
  city: row.city,
  gps: row.gps ?? '',
  address: row.address_line,
  isDefault: row.is_default,
})
const toAddressRow = (address) => ({
  label: address.label,
  recipient_name: address.name,
  phone: address.phone,
  region: address.region,
  city: address.city,
  gps: address.gps || null,
  address_line: address.address,
})

// What to tell the shopper when signing in or up fails.
const authMessage = (error) => {
  const text = error?.message ?? ''
  if (/invalid login credentials/i.test(text)) return 'That email or password isn’t right'
  if (/email not confirmed/i.test(text)) return 'Confirm your email first: open the link we sent you, then sign in'
  if (/rate limit|too many|security purposes/i.test(text)) return 'Too many tries. Wait a minute and try again'
  if (/different from the old password/i.test(text)) return 'Choose a password you haven’t used here'
  if (/password/i.test(text) && /weak|least|should/i.test(text)) return 'Choose a stronger password: at least 8 characters with a number'
  if (/fetch|network/i.test(text)) return 'We couldn’t reach the server. Check your connection and try again'
  return 'Something went wrong. Please try again'
}

// The shopper's account for HOME & CO.: sign-in, profile and addresses live in Supabase.
// Passwords go straight to Supabase Auth and are never stored here. No card number or CVV is ever stored.
function AccountProvider({ children }) {
  // `undefined` until the saved session has been checked.
  const [session, setSession] = useState(undefined)
  // What has been loaded, tagged with the shopper it belongs to: after signing in or out, the previous
  // shopper's data is ignored straight away rather than cleared a moment later.
  const [data, setData] = useState({ userId: null, customer: null, addresses: [], local: emptyLocal })

  const authUser = session?.user ?? null
  const userId = authUser?.id ?? null

  const fresh = useMemo(() => ({ userId, customer: null, addresses: [], local: userId ? readLocal(userId) : emptyLocal }), [userId])
  const { customer, addresses, local } = data.userId === userId ? data : fresh
  const change = useCallback(
    (key, next) =>
      setData((current) => {
        const base = current.userId === userId ? current : fresh
        return { ...base, [key]: typeof next === 'function' ? next(base[key]) : next }
      }),
    [userId, fresh],
  )
  const setCustomer = useCallback((next) => change('customer', next), [change])
  const setAddresses = useCallback((next) => change('addresses', next), [change])
  const setLocal = useCallback((next) => change('local', next), [change])

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      // A session that was not meant to outlive the browser is dropped on the next visit.
      if (data.session && stored(window.localStorage, sessionOnlyKey) && !stored(window.sessionStorage, sessionAliveKey)) {
        supabase.auth.signOut({ scope: 'local' })
        setSession(null)
      } else {
        setSession(data.session)
      }
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const [team, setTeam] = useState({ userId: null, staff: false })

  const loadAddresses = useCallback(
    async (customerId) => {
    const { data, error } = await supabase.from('addresses').select('*').eq('customer_id', customerId).order('created_at')
    if (error) console.error('Could not load addresses', error)
    else setAddresses(data.map(toAddress))
    },
    [setAddresses],
  )

  // Load the shopper's profile and addresses whenever who is signed in changes.
  useEffect(() => {
    if (!userId) return undefined
    let active = true
    supabase
      .from('customers')
      .select('id, full_name, email, phone, whatsapp_opt_in, marketing_opt_in, created_at')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error('Could not load the profile', error)
        setCustomer(data ?? null)
        if (data) loadAddresses(data.id)
      })
    return () => {
      active = false
    }
  }, [userId, loadAddresses, setCustomer])

  useEffect(() => {
    if (userId) store(window.localStorage, localKey(userId), JSON.stringify(local))
  }, [userId, local])

  // Is this account on the staff list? Staff are sent to the admin instead of the shopper account pages.
  useEffect(() => {
    if (!userId) return undefined
    let active = true
    supabase
      .from('staff')
      .select('user_id')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) console.error('Could not check the staff list', error)
        if (active) setTeam({ userId, staff: Boolean(data) })
      })
    return () => {
      active = false
    }
  }, [userId])
  // true | false, or undefined while a signed-in account is still being checked.
  const isStaff = !userId ? false : team.userId === userId ? team.staff : undefined

  const customerId = customer?.id ?? null

  const user = useMemo(() => {
    if (!authUser) return null
    const meta = authUser.user_metadata ?? {}
    return {
      id: authUser.id,
      name: customer?.full_name || meta.full_name || '',
      email: authUser.email ?? customer?.email ?? '',
      phone: customer?.phone ?? meta.phone ?? '',
      birthday: meta.birthday ?? '',
      whatsappUpdates: customer?.whatsapp_opt_in ?? false,
      memberSince: (customer?.created_at ?? authUser.created_at ?? '').slice(0, 10),
    }
  }, [authUser, customer])

  /* ---------- Signing in and out ---------- */

  const signIn = useCallback(async ({ identifier, password, remember = true }) => {
    const { error } = await supabase.auth.signInWithPassword({ email: identifier, password })
    if (error) return { error: authMessage(error) }
    store(window.localStorage, sessionOnlyKey, remember ? null : '1')
    store(window.sessionStorage, sessionAliveKey, '1')
    return {}
  }, [])

  // Creates the account. Supabase emails a confirmation link; the shopper can sign in once they have opened it.
  const register = useCallback(async ({ name, email, phone, password, whatsappUpdates = false }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name, phone, whatsapp_updates: whatsappUpdates }, emailRedirectTo: `${window.location.origin}/account` },
    })
    if (error) return { error: authMessage(error) }
    return { needsConfirmation: !data.session }
  }, [])

  const signOut = useCallback(() => supabase.auth.signOut({ scope: 'local' }), [])

  const sendPasswordReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/account/new-password` })
    return error ? { error: authMessage(error) } : {}
  }, [])

  // For a shopper who arrived from a reset link (which signs them in): sets the password and signs out their other devices.
  const setNewPassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return { error: authMessage(error) }
    await supabase.auth.signOut({ scope: 'others' })
    return {}
  }, [])

  const changePassword = useCallback(
    async ({ current, next }) => {
      const check = await supabase.auth.signInWithPassword({ email: authUser?.email, password: current })
      if (check.error) return { error: /invalid login/i.test(check.error.message) ? 'That isn’t your current password' : authMessage(check.error), field: 'current' }
      const { error } = await supabase.auth.updateUser({ password: next })
      return error ? { error: authMessage(error), field: 'next' } : {}
    },
    [authUser?.email],
  )

  const deleteAccount = useCallback(async () => {
    const { error } = await supabase.rpc('delete_my_account')
    if (error) {
      console.error('Could not delete the account', error)
      return { error: 'We couldn’t delete your account. Please try again' }
    }
    if (userId) store(window.localStorage, localKey(userId), null)
    await supabase.auth.signOut({ scope: 'local' })
    return {}
  }, [userId])

  /* ---------- Profile ---------- */

  // patch: { name, phone, birthday, email, whatsappUpdates }. A new email only takes effect once the shopper
  // opens the confirmation link sent to it; `emailPending` says that link has been sent.
  const updateProfile = useCallback(
    async (patch) => {
      if (!customerId) return { error: 'Your profile is still loading. Try again in a moment' }
      const row = {}
      if (patch.name !== undefined) row.full_name = patch.name
      if (patch.phone !== undefined) row.phone = patch.phone
      if (patch.whatsappUpdates !== undefined) row.whatsapp_opt_in = patch.whatsappUpdates
      if (Object.keys(row).length) {
        const { data, error } = await supabase.from('customers').update(row).eq('id', customerId).select('id, full_name, email, phone, whatsapp_opt_in, marketing_opt_in, created_at').single()
        if (error) return { error: 'We couldn’t save that. Please try again' }
        setCustomer(data)
      }
      const changes = {}
      if (patch.birthday !== undefined && patch.birthday !== (authUser?.user_metadata?.birthday ?? '')) changes.data = { birthday: patch.birthday }
      const emailChanged = patch.email !== undefined && patch.email.toLowerCase() !== (authUser?.email ?? '').toLowerCase()
      if (emailChanged) changes.email = patch.email
      if (Object.keys(changes).length) {
        const { error } = await supabase.auth.updateUser(changes, emailChanged ? { emailRedirectTo: `${window.location.origin}/account/settings` } : undefined)
        if (error) return { error: authMessage(error) }
      }
      return { emailPending: emailChanged }
    },
    [customerId, authUser, setCustomer],
  )

  const updateSettings = useCallback((patch) => setLocal((current) => ({ ...current, settings: { ...current.settings, ...patch } })), [setLocal])

  /* ---------- Addresses ---------- */
  // The list updates straight away; if saving fails it is reloaded from the database.

  const saved = useCallback(
    (request) =>
      Promise.resolve(request).then(({ error }) => {
        if (!error) return
        console.error('Could not save the address', error)
        if (customerId) loadAddresses(customerId)
      }),
    [customerId, loadAddresses],
  )
  // Only one address may be the default, so the others are cleared first.
  const clearDefault = useCallback((exceptId) => supabase.from('addresses').update({ is_default: false }).eq('customer_id', customerId).neq('id', exceptId), [customerId])

  const addAddress = useCallback(
    (address) => {
      const isDefault = Boolean(address.isDefault) || addresses.length === 0
      const next = { ...address, id: crypto.randomUUID(), isDefault }
      setAddresses((current) => withItem(current, next))
      const insert = () => supabase.from('addresses').insert({ id: next.id, customer_id: customerId, ...toAddressRow(next), is_default: isDefault })
      saved(isDefault ? clearDefault(next.id).then(insert) : insert())
      return next
    },
    [addresses.length, customerId, saved, clearDefault, setAddresses],
  )

  const updateAddress = useCallback(
    (id, patch) => {
      const existing = addresses.find((entry) => entry.id === id)
      if (!existing) return
      const next = { ...existing, ...patch, id }
      setAddresses((current) => {
        const list = current.map((entry) => (entry.id === id ? next : entry))
        return patch.isDefault ? withDefault(list, id) : list
      })
      const update = () => supabase.from('addresses').update({ ...toAddressRow(next), ...(patch.isDefault ? { is_default: true } : {}) }).eq('id', id)
      saved(patch.isDefault ? clearDefault(id).then(update) : update())
    },
    [addresses, saved, clearDefault, setAddresses],
  )

  const removeAddress = useCallback(
    (id) => {
      const next = without(addresses, id)
      const promoted = next.find((entry) => entry.isDefault && !addresses.find((before) => before.id === entry.id)?.isDefault)
      setAddresses(next)
      saved(
        supabase
          .from('addresses')
          .delete()
          .eq('id', id)
          .then((result) => (result.error || !promoted ? result : supabase.from('addresses').update({ is_default: true }).eq('id', promoted.id))),
      )
    },
    [addresses, saved, setAddresses],
  )

  const setDefaultAddress = useCallback(
    (id) => {
      setAddresses((current) => withDefault(current, id))
      saved(clearDefault(id).then(() => supabase.from('addresses').update({ is_default: true }).eq('id', id)))
    },
    [saved, clearDefault, setAddresses],
  )

  /* ---------- Saved payment methods (this browser only) ---------- */

  const addPayment = useCallback((payment) => {
    // Only what is needed to recognise the method is kept.
    const { number: _number, cvv: _cvv, cvc: _cvc, ...safe } = payment
    const next = { id: newId('payment'), ...safe }
    setLocal((current) => ({ ...current, payments: withItem(current.payments, next) }))
    return next
  }, [setLocal])
  const updatePayment = useCallback((id, patch) => {
    const { number: _number, cvv: _cvv, cvc: _cvc, ...safe } = patch
    setLocal((current) => {
      const payments = current.payments.map((entry) => (entry.id === id ? { ...entry, ...safe, id } : entry))
      return { ...current, payments: safe.isDefault ? withDefault(payments, id) : payments }
    })
  }, [setLocal])
  const removePayment = useCallback((id) => setLocal((current) => ({ ...current, payments: without(current.payments, id) })), [setLocal])
  const setDefaultPayment = useCallback((id) => setLocal((current) => ({ ...current, payments: withDefault(current.payments, id) })), [setLocal])

  const value = useMemo(
    () => ({
      user,
      signedIn: Boolean(user),
      isStaff,
      customerId,
      addresses,
      payments: local.payments,
      settings: local.settings,
      signIn,
      register,
      signOut,
      sendPasswordReset,
      setNewPassword,
      changePassword,
      deleteAccount,
      updateProfile,
      updateSettings,
      addAddress,
      updateAddress,
      removeAddress,
      setDefaultAddress,
      addPayment,
      updatePayment,
      removePayment,
      setDefaultPayment,
    }),
    [user, isStaff, customerId, addresses, local, signIn, register, signOut, sendPasswordReset, setNewPassword, changePassword, deleteAccount, updateProfile, updateSettings, addAddress, updateAddress, removeAddress, setDefaultAddress, addPayment, updatePayment, removePayment, setDefaultPayment],
  )

  // Nothing is shown until the saved session has been checked, so account pages never flash the sign-in screen.
  if (session === undefined) return null

  return (
    <AccountContext.Provider value={value}>
      <AccountSync />
      {children}
    </AccountContext.Provider>
  )
}

export default AccountProvider
