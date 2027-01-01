// The bell's notifications, read from Supabase. The database writes one when an order is placed, when a
// customer cancels an order and when a return is requested (public.admin_notifications); what each member of
// staff has read is kept per person (public.admin_notification_reads).
import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../shared/lib/supabase'
import cartIcon from '../assets/icons/cart-18.svg'
import packageIcon from '../assets/icons/package-18.svg'
import returnsIcon from '../assets/icons/returns-18.svg'
import starIcon from '../assets/icons/star-18.svg'
import walletIcon from '../assets/icons/wallet-18.svg'

export const notificationFilters = [
  { id: 'all', label: 'All' },
  { id: 'orders', label: 'Orders' },
  { id: 'stock', label: 'Stock' },
  { id: 'payments', label: 'Payments' },
]

// By the `kind` the database writes: the filter it sits under and its icon.
const kinds = {
  order: { kind: 'orders', icon: cartIcon },
  return: { kind: 'orders', icon: returnsIcon },
  stock: { kind: 'stock', icon: packageIcon },
  payment: { kind: 'payments', icon: walletIcon },
  review: { kind: 'reviews', icon: starIcon },
}

// "2 min", "3 h", "Yesterday", "12 Dec".
const ago = (iso, now = new Date()) => {
  const date = new Date(iso)
  const minutes = Math.max(0, Math.round((now - date) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min`
  if (minutes < 24 * 60) return `${Math.round(minutes / 60)} h`
  if (minutes < 48 * 60) return 'Yesterday'
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

// Returns are shown under Orders; older notifications carry the address without it.
const linkOf = (link) => (link ?? '/admin').replace(/^\/admin\/returns\//, '/admin/orders/returns/')

let state = { storeId: null, userId: null, items: [] }
const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const setState = (patch) => {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

async function load(storeId, userId) {
  const [rows, reads] = await Promise.all([
    supabase.from('admin_notifications').select('*').or(`store_id.eq.${storeId},store_id.is.null`).order('created_at', { ascending: false }).limit(40),
    supabase.from('admin_notification_reads').select('notification_id').eq('user_id', userId),
  ])
  if (rows.error) return
  const read = new Set((reads.data ?? []).map((row) => row.notification_id))
  setState({
    storeId,
    userId,
    items: rows.data.map((row) => ({ id: row.id, ...(kinds[row.kind] ?? kinds.order), title: row.title, body: row.body, time: ago(row.created_at), unread: !read.has(row.id), to: linkOf(row.link) })),
  })
}

// Marks notifications read for the signed-in member of staff. Shown straight away, saved behind it.
export function markNotificationsRead(ids) {
  const fresh = state.items.filter((item) => item.unread && ids.includes(item.id)).map((item) => item.id)
  if (!fresh.length || !state.userId) return
  setState({ items: state.items.map((item) => (fresh.includes(item.id) ? { ...item, unread: false } : item)) })
  supabase.from('admin_notification_reads').upsert(fresh.map((id) => ({ notification_id: id, user_id: state.userId })), { onConflict: 'notification_id,user_id', ignoreDuplicates: true }).then(() => {})
}

// The chosen store's notifications, newest first, checked again every minute while the admin is open.
// [{ id, kind, icon, title, body, time, unread, to }]
export function useNotifications(storeId, userId) {
  const snapshot = useSyncExternalStore(subscribe, () => state)
  useEffect(() => {
    if (!storeId || !userId) return undefined
    load(storeId, userId)
    const timer = window.setInterval(() => load(storeId, userId), 60000)
    return () => window.clearInterval(timer)
  }, [storeId, userId])
  return snapshot.storeId === storeId ? snapshot.items : []
}
