// The top-bar search: customers, orders and products of the chosen store, looked up in Supabase as staff type.
import { supabase } from '../../shared/lib/supabase'
import cartIcon from '../assets/icons/cart-16.svg'
import tagIcon from '../assets/icons/tag-16.svg'
import userIcon from '../assets/icons/user-16.svg'
import { whenLabel } from '../session/ordersApi'
import { formatGhs, orderStatuses } from './orders'

const statusOf = { new: 'new', accepted: 'paid', packed: 'packed', on_hold: 'on-hold', out_for_delivery: 'out-for-delivery', delivered: 'delivered', cancelled: 'cancelled' }
// Characters that would change the meaning of the filter are left out of what is searched for.
const clean = (query) => query.trim().replace(/[%_,()\\*]/g, ' ').replace(/\s+/g, ' ').trim()

// Up to `limit` matches per group, groups without a match left out:
// [{ label, icon, items: [{ title, detail, status?, tone?, to }] }]
export async function searchAdmin(query, storeId, limit = 4) {
  const text = clean(query)
  if (text.length < 2) return []
  const like = `%${text}%`
  const [customers, orders, products] = await Promise.all([
    supabase.from('customers').select('id, full_name, email, phone').or(`full_name.ilike.${like},email.ilike.${like},phone.ilike.${like}`).limit(limit),
    supabase.from('orders').select('number, customer_name, placed_at, total, status').eq('store_id', storeId).or(`number.ilike.${like},customer_name.ilike.${like},customer_phone.ilike.${like}`).order('placed_at', { ascending: false }).limit(limit),
    supabase.from('products').select('slug, name, price, status').eq('store_id', storeId).neq('status', 'archived').ilike('name', like).limit(limit),
  ])
  return [
    {
      label: 'Customers',
      icon: userIcon,
      items: (customers.data ?? []).map((row) => ({ title: row.full_name || row.email || 'Customer', detail: [row.email, row.phone].filter(Boolean).join(' · '), to: `/admin/customers/${row.id}` })),
    },
    {
      label: 'Orders',
      icon: cartIcon,
      items: (orders.data ?? []).map((row) => {
        const status = orderStatuses[statusOf[row.status] ?? 'new']
        return { title: `${row.number} · ${row.customer_name}`, detail: `${whenLabel(row.placed_at)} · ${formatGhs(Number(row.total) || 0)}`, status: status.label, tone: status.tone, to: `/admin/orders/${row.number}` }
      }),
    },
    {
      label: 'Products',
      icon: tagIcon,
      items: (products.data ?? []).map((row) => ({ title: row.name, detail: [formatGhs(Number(row.price) || 0), row.status === 'draft' ? 'Draft' : ''].filter(Boolean).join(' · '), to: `/admin/products/${row.slug}` })),
    },
  ].filter((group) => group.items.length)
}
