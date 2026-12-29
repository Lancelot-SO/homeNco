import { useCallback, useEffect, useMemo, useState } from 'react'
import { seedAccount } from '../data/account'
import { AccountContext } from './account'

const storageKey = 'homeco.account.v1'
const signedOut = { user: null, addresses: [], payments: [], settings: {} }

const read = () => {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey))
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

// Mock account for HOME & CO., kept in localStorage. A first visit starts signed in as the shopper the designs show.
// No password, full card number or CVV is ever stored, and nothing is sent anywhere.
function AccountProvider({ children }) {
  const [state, setState] = useState(() => ({ ...signedOut, ...(read() ?? seedAccount) }))

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // Storage can be unavailable; the account then lasts for the page view.
    }
  }, [state])

  const signIn = useCallback(() => {
    // The mock has one shopper: signing in restores them, keeping anything already saved in this browser.
    let user = null
    setState((current) => {
      const next = current.user ? current : { ...seedAccount, ...current, user: seedAccount.user, addresses: current.addresses.length ? current.addresses : seedAccount.addresses, payments: current.payments.length ? current.payments : seedAccount.payments }
      user = next.user
      return next
    })
    return user ?? seedAccount.user
  }, [])

  const register = useCallback((profile = {}) => {
    const { password: _password, confirmPassword: _confirm, ...details } = profile
    const user = { memberSince: new Date().toISOString().slice(0, 10), ...details }
    setState({ ...signedOut, user })
    return user
  }, [])

  const signOut = useCallback(() => setState((current) => ({ ...current, user: null })), [])
  const deleteAccount = useCallback(() => setState(signedOut), [])
  const updateProfile = useCallback((patch) => setState((current) => (current.user ? { ...current, user: { ...current.user, ...patch } } : current)), [])
  const updateSettings = useCallback((patch) => setState((current) => ({ ...current, settings: { ...current.settings, ...patch } })), [])

  const addAddress = useCallback((address) => {
    const stored = { id: newId('address'), ...address }
    setState((current) => ({ ...current, addresses: withItem(current.addresses, stored) }))
    return stored
  }, [])
  const updateAddress = useCallback((id, patch) => {
    setState((current) => {
      const addresses = current.addresses.map((entry) => (entry.id === id ? { ...entry, ...patch, id } : entry))
      return { ...current, addresses: patch.isDefault ? withDefault(addresses, id) : addresses }
    })
  }, [])
  const removeAddress = useCallback((id) => setState((current) => ({ ...current, addresses: without(current.addresses, id) })), [])
  const setDefaultAddress = useCallback((id) => setState((current) => ({ ...current, addresses: withDefault(current.addresses, id) })), [])

  const addPayment = useCallback((payment) => {
    // Only what is needed to recognise the method is kept.
    const { number: _number, cvv: _cvv, cvc: _cvc, ...safe } = payment
    const stored = { id: newId('payment'), ...safe }
    setState((current) => ({ ...current, payments: withItem(current.payments, stored) }))
    return stored
  }, [])
  const updatePayment = useCallback((id, patch) => {
    const { number: _number, cvv: _cvv, cvc: _cvc, ...safe } = patch
    setState((current) => {
      const payments = current.payments.map((entry) => (entry.id === id ? { ...entry, ...safe, id } : entry))
      return { ...current, payments: safe.isDefault ? withDefault(payments, id) : payments }
    })
  }, [])
  const removePayment = useCallback((id) => setState((current) => ({ ...current, payments: without(current.payments, id) })), [])
  const setDefaultPayment = useCallback((id) => setState((current) => ({ ...current, payments: withDefault(current.payments, id) })), [])

  const value = useMemo(
    () => ({
      ...state,
      signedIn: Boolean(state.user),
      signIn,
      register,
      signOut,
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
    [state, signIn, register, signOut, deleteAccount, updateProfile, updateSettings, addAddress, updateAddress, removeAddress, setDefaultAddress, addPayment, updatePayment, removePayment, setDefaultPayment],
  )

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export default AccountProvider
