import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../shared/lib/supabase'
import { useAdmin } from '../session/admin'
import { siteDomain } from './settings'

// What the Settings screens read and save: the stores themselves (public.stores) and each store's settings
// (public.store_settings, one jsonb column per screen). Kept outside React so every settings area shares one read.
// Only owners and managers may change settings; the database refuses anyone else.

let state = { status: 'idle', stores: [], settings: {}, error: '' }
const listeners = new Set()
const setState = (patch) => {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const getState = () => state

const slugs = { 'home-co': '', 'nev-gray': 'nevgray', 'miss-keela': 'misskeela' }

// A row of the Stores table, with the details the form above it edits.
const toStore = (row, products) => {
  const slug = slugs[row.id] ?? row.id
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    address: slug ? `${siteDomain}/${slug}` : siteDomain,
    products,
    status: row.is_live ? 'live' : 'soon',
    details: { name: row.name, tagline: row.tagline ?? '', email: row.support_email ?? '', phone: row.phone ?? '', address: row.address ?? '', hours: row.opening_hours ?? '', registration: row.registration ?? '' },
  }
}

export async function loadSettings() {
  if (state.status === 'idle') setState({ status: 'loading' })
  const [stores, settings, products] = await Promise.all([
    supabase.from('stores').select('*').order('position'),
    supabase.from('store_settings').select('*'),
    supabase.from('products').select('store_id').neq('status', 'archived'),
  ])
  const failed = stores.error ?? settings.error
  if (failed) {
    console.error('Could not load settings', failed)
    return setState({ status: 'ready', error: 'Settings couldn’t be loaded. Check your connection and reload the page.' })
  }
  const counts = new Map()
  ;(products.data ?? []).forEach((row) => counts.set(row.store_id, (counts.get(row.store_id) ?? 0) + 1))
  setState({ status: 'ready', stores: stores.data.map((row) => toStore(row, counts.get(row.id) ?? 0)), settings: Object.fromEntries(settings.data.map((row) => [row.store_id, row])) })
}

const refused = (error) => {
  if (error) console.error('Could not save settings', error)
  setState({ error: error ? 'That change couldn’t be saved. Check your connection and try again.' : 'Only owners and managers can change settings.' })
  return { error: error ?? true }
}

// Merges `patch` into one settings area of a store, over what is stored now (another screen may have changed
// it since it was read). Resolves to { error? }.
export async function saveSetting(storeId, column, patch) {
  const current = await supabase.from('store_settings').select(column).eq('store_id', storeId).maybeSingle()
  if (current.error) return refused(current.error)
  const value = { ...(current.data?.[column] ?? {}), ...patch }
  const { data, error } = await supabase.from('store_settings').update({ [column]: value }).eq('store_id', storeId).select('store_id')
  if (error) return refused(error)
  // No row back means the database's rules dropped the change.
  if (!data.length) return refused()
  setState({ error: '', settings: { ...state.settings, [storeId]: { ...state.settings[storeId], [column]: value } } })
  return {}
}

// Saves a store's details (see toStore). Resolves to { error? }.
export async function saveStoreDetails(storeId, details) {
  const { data, error } = await supabase
    .from('stores')
    .update({ name: details.name, tagline: details.tagline, support_email: details.email, phone: details.phone, address: details.address, opening_hours: details.hours, registration: details.registration || null })
    .eq('id', storeId)
    .select('id')
  if (error) return refused(error)
  if (!data.length) return refused()
  setState({ error: '', stores: state.stores.map((store) => (store.id === storeId ? { ...store, name: details.name, details } : store)) })
  return {}
}

export const clearSettingsError = () => setState({ error: '' })

// { stores, loading, error }
export function useSettings() {
  const snapshot = useSyncExternalStore(subscribe, getState)
  return { stores: snapshot.stores, loading: snapshot.status !== 'ready', error: snapshot.error }
}

// One settings area of the chosen store: [what is stored (an object, empty until first saved), save(patch)].
export function useSetting(column) {
  const { storeId } = useAdmin()
  const snapshot = useSyncExternalStore(subscribe, getState)
  return [snapshot.settings[storeId]?.[column] ?? {}, (patch) => saveSetting(storeId, column, patch)]
}

// Reads the settings each time staff open Settings. Returns { loading, error }.
export function useSettingsLoader() {
  const { loading, error } = useSettings()
  useEffect(() => {
    loadSettings()
  }, [])
  return { loading, error }
}
