import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../shared/lib/supabase'
import { initialsOf } from './staff'

// Riders and partner couriers, shared by the Delivery screens and the Assign a rider dialog, read from and
// saved to Supabase (public.riders). What a rider is doing today is not stored: screens work it out from the
// orders they carry (see ridersToday in data/delivery.js).
//   rider: { id, name, initials, phone, vehicle, courier, areas: [text], zone: 'Madina · Adenta', active }

let state = { status: 'idle', riders: [], error: '' }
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

const toRider = (row) => ({
  id: row.id,
  name: row.name,
  initials: initialsOf(row.name),
  phone: row.phone ?? '',
  vehicle: row.vehicle ?? '',
  courier: row.kind === 'courier',
  areas: row.areas ?? [],
  zone: (row.areas ?? []).join(' · '),
  active: row.is_active,
})
// "Madina · Adenta" or "Madina, Adenta" → ['Madina', 'Adenta']
const areasOf = (zone) => zone.split(/[·,]/).map((area) => area.trim()).filter(Boolean)

async function reload() {
  const { data, error } = await supabase.from('riders').select('*').order('created_at', { ascending: true })
  if (error) {
    console.error('Could not load riders', error)
    return setState({ status: 'ready', error: 'Riders couldn’t be loaded. Check your connection and reload the page.' })
  }
  return setState({ status: 'ready', riders: data.map(toRider) })
}

const settle = ({ error }) => {
  if (error) {
    console.error('Could not save the rider', error)
    setState({ error: 'That change couldn’t be saved. Check your connection and try again.' })
  }
  return reload()
}

const actions = {
  // `values` is what RiderModal gives: { name, phone, vehicle, zone, status? } ('off' takes a rider off the list for now).
  addRider: (values) => supabase.from('riders').insert({ name: values.name, phone: values.phone || null, vehicle: values.vehicle || null, areas: areasOf(values.zone) }).then(settle),
  updateRider: (id, values) =>
    supabase
      .from('riders')
      .update({ name: values.name, phone: values.phone || null, vehicle: values.vehicle || null, areas: areasOf(values.zone), ...(values.status ? { is_active: values.status !== 'off' } : {}) })
      .eq('id', id)
      .then(settle),
  refreshRiders: () => reload(),
  clearRidersError: () => setState({ error: '' }),
}

// { riders, loading, error, addRider(values), updateRider(id, values), refreshRiders, clearRidersError }
export function useRiders() {
  const { status, riders, error } = useSyncExternalStore(subscribe, getState)
  useEffect(() => {
    if (state.status === 'idle') {
      state = { ...state, status: 'loading' }
      reload()
    }
  }, [status])
  return { riders, loading: status !== 'ready', error, ...actions }
}
