// Suppliers, purchase orders and the refer-a-friend rules, read from and saved to Supabase.
// Every function resolves to its data or to { error }.
import { supabase } from '../../shared/lib/supabase'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const shortDate = (iso) => {
  const date = new Date(iso)
  return `${date.getDate()} ${months[date.getMonth()]}`
}
const statuses = { ordered: 'ordered', part_received: 'partial', received: 'received' }
const stored = { ordered: 'ordered', partial: 'part_received', received: 'received' }

// { suppliers: [{ id, name, location, contact, supplies }], orders: [the shape in data/inventory.js, plus rowId] }
export async function loadPurchasing() {
  const [suppliers, orders] = await Promise.all([supabase.from('suppliers').select('*').order('name'), supabase.from('purchase_orders').select('*, supplier:suppliers(name, location)').order('created_at', { ascending: false })])
  if (suppliers.error || orders.error) return { error: suppliers.error ?? orders.error }
  return {
    suppliers: suppliers.data.map((row) => ({ id: row.id, name: row.name, location: row.location ?? '', contact: row.phone ?? '', supplies: row.supplies ?? '' })),
    orders: orders.data.map((row) => ({
      id: row.number,
      rowId: row.id,
      created: shortDate(row.created_at),
      supplier: row.supplier?.name ?? 'Supplier removed',
      via: row.supplier?.location ?? '',
      summary: row.data?.summary ?? '',
      expected: row.data?.expected ?? '',
      note: row.data?.note,
      total: Number(row.data?.total) || 0,
      status: statuses[row.status] ?? 'ordered',
      items: row.data?.items ?? [],
    })),
  }
}

export const addSupplier = async ({ name, location, contact, supplies }) => ({ error: (await supabase.from('suppliers').insert({ name, location, phone: contact || null, supplies: supplies || null })).error })

// Resolves to { number } ('PO-0911').
export async function addPurchaseOrder({ supplierId, storeId, summary, total, expected, items }) {
  const { data, error } = await supabase.from('purchase_orders').insert({ supplier_id: supplierId, store_id: storeId, status: 'ordered', data: { summary, total, expected, items } }).select('number').single()
  return error ? { error } : { number: data.number }
}

// Saves an order after stock was counted in: `order` is the screen's order with its new items, status, expected and note.
export async function saveReceived(order) {
  const { data, error } = await supabase
    .from('purchase_orders')
    .update({ status: stored[order.status], received_at: order.status === 'received' ? new Date().toISOString() : null, data: { summary: order.summary, total: order.total, expected: order.expected, note: order.note, receivedNote: order.receivedNote, items: order.items } })
    .eq('id', order.rowId)
    .select('id')
  return { error: error ?? (data.length ? undefined : true) }
}

/* ---------- Refer a friend ---------- */

// { rules (what staff saved, possibly {}), friends, referrers: [{ name, friends }] most friends first }
export async function loadReferrals(storeId) {
  const [settings, referred] = await Promise.all([supabase.from('store_settings').select('referrals').eq('store_id', storeId).maybeSingle(), supabase.from('customers').select('id, referrer:referred_by(id, full_name)').not('referred_by', 'is', null)])
  if (settings.error) return { error: settings.error }
  const byReferrer = new Map()
  ;(referred.data ?? []).forEach((row) => {
    if (!row.referrer) return
    const entry = byReferrer.get(row.referrer.id) ?? { name: row.referrer.full_name || 'Customer', friends: 0 }
    byReferrer.set(row.referrer.id, { ...entry, friends: entry.friends + 1 })
  })
  return { rules: settings.data?.referrals ?? {}, friends: referred.data?.length ?? 0, referrers: [...byReferrer.values()].sort((a, b) => b.friends - a.friends) }
}

export async function saveReferralRules(storeId, rules) {
  const { data, error } = await supabase.from('store_settings').update({ referrals: rules }).eq('store_id', storeId).select('store_id')
  return { error: error ?? (data.length ? undefined : true) }
}
