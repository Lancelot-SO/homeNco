import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../shared/lib/supabase'
import { builtInSegments, customerId, initialsOf, segmentRules } from './customers'
import { orderStatuses } from './orders'

// Customers and segments shared by the Customers screens, read from and saved to Supabase.
// A customer is a row of public.customers with their saved address, staff notes and orders worked in; the
// shape is described in data/customers.js. On top of that a stored customer carries `uuid` (their row);
// their `id` stays their name as a slug, so other screens can link to them from a name alone.
// A change shows straight away and is saved behind it; then everything is read again. A save that fails sets `error`.

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const digits = (value) => (value ?? '').replace(/\D/g, '')
// 024 900 3321 and +233 24 900 3321 are the same number.
const phoneKey = (value) => digits(value).replace(/^233/, '0')
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
const daysAgo = (value) => Math.max(0, Math.round((startOfDay(new Date()) - startOfDay(new Date(value))) / 86400000))
const dateLabel = (value) => {
  const date = new Date(value)
  const ago = daysAgo(value)
  if (ago === 0) return 'Today'
  if (ago === 1) return 'Yesterday'
  return `${date.getDate()} ${months[date.getMonth()]}${date.getFullYear() === new Date().getFullYear() ? '' : ` ${date.getFullYear()}`}`
}
const statusOf = { new: 'new', accepted: 'paid', packed: 'packed', on_hold: 'on-hold', out_for_delivery: 'out-for-delivery', delivered: 'delivered', cancelled: 'cancelled' }
const knownTags = ['vip', 'whatsapp', 'international', 'new']

let state = { status: 'idle', customers: [], segments: [], error: '' }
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

/* ---------- Reading ---------- */

const itemsSummary = (items) => {
  if (!items?.length) return 'Order'
  return `${items[0].name}${items.length > 1 ? ` + ${items.length - 1} more` : items[0].quantity > 1 ? ` ×${items[0].quantity}` : ''}`
}

const toCustomer = (row, orders, id) => {
  const address = (row.addresses ?? []).find((entry) => entry.is_default) ?? row.addresses?.[0] ?? orders[0]?.delivery_address ?? {}
  // Cancelled orders are in the history but are not counted or added up.
  const kept = orders.filter((order) => order.status !== 'cancelled')
  const name = row.full_name?.trim() || row.email || 'Customer'
  const created = new Date(row.created_at)
  const typed = (row.tags ?? []).map((tag) => (knownTags.includes(tag.toLowerCase()) ? tag.toLowerCase() : tag))
  const tags = [...new Set([...(daysAgo(row.created_at) <= 30 && kept.length <= 1 ? ['new'] : []), ...(row.whatsapp_opt_in ? ['whatsapp'] : []), ...typed])]
  return {
    id,
    uuid: row.id,
    name,
    initials: initialsOf(name) || 'C',
    email: row.email ?? '',
    phone: row.phone ?? '',
    location: [address.city, address.region].filter(Boolean).join(', ') || address.address_line || 'No address yet',
    region: address.region ?? '',
    orders: kept.length,
    spent: kept.reduce((sum, order) => sum + (Number(order.total) || 0) - (Number(order.refunded_amount) || 0), 0),
    lastOrder: orders[0] ? dateLabel(orders[0].placed_at) : 'No orders yet',
    lastOrderDaysAgo: orders[0] ? daysAgo(orders[0].placed_at) : Number.MAX_SAFE_INTEGER,
    tags,
    stores: [...new Set(orders.map((order) => order.store_id))],
    since: `${fullMonths[created.getMonth()]} ${created.getFullYear()}`,
    createdAt: row.created_at,
    account: Boolean(row.user_id),
    address: address.address_line ?? '',
    gps: address.gps ?? '',
    notes: [...(row.notes ?? [])].sort((a, b) => (a.created_at < b.created_at ? -1 : 1)).map((note) => note.body),
    history: orders.slice(0, 8).map((order) => ({ id: order.number, date: dateLabel(order.placed_at), items: itemsSummary(order.items), total: Number(order.total) || 0, status: orderStatuses[statusOf[order.status] ?? 'new'] })),
  }
}

const withCounts = (segments, customers) => segments.map((segment) => ({ ...segment, count: customers.filter(segment.matches).length }))

async function reload() {
  const [customers, orders, segments] = await Promise.all([
    supabase.from('customers').select('*, addresses(*), notes:customer_notes(body, created_at)').order('created_at', { ascending: true }).limit(5000),
    supabase.from('orders').select('number, customer_id, customer_phone, store_id, status, total, refunded_amount, placed_at, delivery_address, items:order_items(name, quantity)').order('placed_at', { ascending: false }).limit(5000),
    supabase.from('customer_segments').select('id, name, rule').order('created_at', { ascending: true }),
  ])
  if (customers.error || orders.error) {
    console.error('Could not load customers', customers.error ?? orders.error)
    return setState({ status: 'ready', error: 'Customers couldn’t be loaded. Check your connection and reload the page.' })
  }

  // An order belongs to the customer it was placed by; one entered by hand is matched on its phone number.
  const byPhone = new Map(customers.data.filter((row) => phoneKey(row.phone)).map((row) => [phoneKey(row.phone), row.id]))
  const ordersOf = new Map()
  orders.data.forEach((order) => {
    const owner = order.customer_id ?? byPhone.get(phoneKey(order.customer_phone))
    if (owner) ordersOf.set(owner, [...(ordersOf.get(owner) ?? []), order])
  })
  // Oldest first, so a customer keeps their id when someone with the same name is added later.
  const taken = new Map()
  const list = customers.data.map((row) => {
    const base = customerId(row.full_name?.trim() || row.email || 'customer') || 'customer'
    const count = (taken.get(base) ?? 0) + 1
    taken.set(base, count)
    return toCustomer(row, ordersOf.get(row.id) ?? [], count === 1 ? base : `${base}-${count}`)
  })
  list.reverse()

  const saved = (segments.data ?? []).flatMap((row) => {
    const rule = segmentRules.find((entry) => entry.value === row.rule?.id)
    return rule ? [{ id: row.id, name: row.name, rule: rule.label, action: 'Send offer', matches: rule.matches }] : []
  })
  setState({ status: 'ready', customers: list, segments: withCounts([...builtInSegments, ...saved], list) })
}

/* ---------- Saving ---------- */

const failed = (error) => {
  console.error('Could not save the customer', error)
  setState({ error: 'That change couldn’t be saved. Check your connection and try again.' })
}

const actions = {
  // `customer` is what AddCustomerDrawer builds.
  addCustomer: async (customer) => {
    setState({ customers: [customer, ...state.customers] })
    const typed = customer.tags.filter((tag) => tag !== 'new' && tag !== 'whatsapp')
    const { data, error } = await supabase
      .from('customers')
      .insert({ full_name: customer.name, email: customer.email || null, phone: customer.phone, whatsapp_opt_in: customer.tags.includes('whatsapp'), tags: typed })
      .select('id')
      .single()
    if (error) failed(error)
    else if (customer.address) {
      const address = await supabase.from('addresses').insert({ customer_id: data.id, recipient_name: customer.name, phone: customer.phone, region: '', city: '', address_line: customer.address, gps: customer.gps || null, is_default: true })
      if (address.error) failed(address.error)
    }
    return reload()
  },
  addNote: async (id, text) => {
    const customer = state.customers.find((entry) => entry.id === id)
    if (!customer?.uuid) return
    setState({ customers: state.customers.map((entry) => (entry.id === id ? { ...entry, notes: [...entry.notes, text] } : entry)) })
    const user = (await supabase.auth.getUser()).data.user
    const { error } = await supabase.from('customer_notes').insert({ customer_id: customer.uuid, author_id: user?.id ?? null, body: text })
    if (error) failed(error)
    return reload()
  },
  // `segment` is what the New segment form builds; `ruleId` is the segmentRules value it was built from.
  addSegment: async (segment, ruleId) => {
    setState({ segments: [...state.segments, segment] })
    const { error } = await supabase.from('customer_segments').insert({ name: segment.name, rule: { id: ruleId } })
    if (error) failed(error)
    return reload()
  },
  refresh: () => reload(),
  clearError: () => setState({ error: '' }),
}

// { customers, segments, loading, error, addCustomer(customer), addNote(customerId, text), addSegment(segment, ruleId), refresh, clearError }
export function useCustomers() {
  const { status, customers, segments, error } = useSyncExternalStore(subscribe, getState)
  useEffect(() => {
    if (state.status === 'idle') {
      state = { ...state, status: 'loading' }
      reload()
    }
  }, [status])
  return { customers, segments, loading: status !== 'ready', error, ...actions }
}
