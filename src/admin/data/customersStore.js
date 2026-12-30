import { useSyncExternalStore } from 'react'
import { seedCustomers, seedSegments } from './customers'

// Customers and segments shared by the Customers screens, so a customer added on the list can be opened on
// their own page. Kept in memory only: a reload goes back to the seed data.
let state = { customers: seedCustomers, segments: seedSegments }
const listeners = new Set()

const update = (patch) => {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const actions = {
  addCustomer: (customer) => update({ customers: [customer, ...state.customers] }),
  addNote: (id, note) => update({ customers: state.customers.map((customer) => (customer.id === id ? { ...customer, notes: [...customer.notes, note] } : customer)) }),
  addSegment: (segment) => update({ segments: [...state.segments, segment] }),
}

// { customers, segments, addCustomer(customer), addNote(customerId, text), addSegment(segment) }
export function useCustomers() {
  const { customers, segments } = useSyncExternalStore(subscribe, () => state)
  return { customers, segments, ...actions }
}
