import { useCallback, useEffect, useMemo, useState } from 'react'
import { initialsOf, seedAdmin, seedSessions } from '../data/staff'
import { defaultStoreId, storeById } from '../data/stores'
import { AdminContext } from './admin'

const storageKey = 'homenco.admin.v1'
const initial = { user: null, storeId: defaultStoreId, sessions: seedSessions, readNotifications: [] }

const read = () => {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey))
  } catch {
    return null
  }
}

// Mock admin session, kept in localStorage. No password or sign-in code is ever stored, and nothing is sent anywhere.
function AdminProvider({ children }) {
  const [state, setState] = useState(() => ({ ...initial, ...read() }))

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // Storage can be unavailable; the session then lasts for the page view.
    }
  }, [state])

  const signIn = useCallback((profile = {}) => {
    const { password: _password, code: _code, ...details } = profile
    const user = { ...seedAdmin, ...details }
    setState((current) => ({ ...current, user: { ...user, initials: initialsOf(user.name) }, sessions: seedSessions }))
  }, [])
  const signOut = useCallback(() => setState((current) => ({ ...current, user: null })), [])
  const updateProfile = useCallback(
    (patch) =>
      setState((current) => {
        if (!current.user) return current
        const user = { ...current.user, ...patch }
        return { ...current, user: { ...user, initials: initialsOf(user.name) } }
      }),
    [],
  )
  const switchStore = useCallback((storeId) => setState((current) => ({ ...current, storeId: storeById(storeId).id })), [])
  const endSession = useCallback((id) => setState((current) => ({ ...current, sessions: current.sessions.filter((session) => session.id !== id || session.current) })), [])
  const markNotificationsRead = useCallback(
    (ids) => setState((current) => ({ ...current, readNotifications: [...new Set([...current.readNotifications, ...ids])] })),
    [],
  )

  const value = useMemo(
    () => ({
      ...state,
      signedIn: Boolean(state.user),
      store: storeById(state.storeId),
      signIn,
      signOut,
      updateProfile,
      switchStore,
      endSession,
      markNotificationsRead,
    }),
    [state, signIn, signOut, updateProfile, switchStore, endSession, markNotificationsRead],
  )

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export default AdminProvider
