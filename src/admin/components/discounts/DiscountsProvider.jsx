import { useCallback, useEffect, useMemo, useState } from 'react'
import { Outlet } from 'react-router'
import { supabase } from '../../../shared/lib/supabase'
import { localStamp, offerLabel, setDiscountCategories } from '../../data/discounts'
import { stores } from '../../data/stores'
import { DiscountsContext } from './discounts'

const sameCode = (a, b) => a.toLowerCase() === b.toLowerCase()
const fromKind = { percent: 'percent', amount: 'fixed', free_delivery: 'delivery' }
const toKind = { percent: 'percent', fixed: 'amount', delivery: 'free_delivery' }

// A row of public.discounts as the screens use it (see data/discounts.js). What the table has no column for
// (the category, first order only, combining, and "no start date") is kept in `applies_to`.
const toDiscount = (row) => {
  const extra = row.applies_to ?? {}
  const base = {
    uuid: row.id,
    code: row.code,
    type: fromKind[row.kind] ?? 'percent',
    value: Number(row.value) || 0,
    category: extra.category ?? 'all',
    minOrder: Number(row.min_spend) || 0,
    firstOrder: Boolean(extra.first_order),
    combine: Boolean(extra.combine),
    perCustomer: row.per_customer_limit ?? null,
    limit: row.usage_limit ?? null,
    start: extra.open_start ? null : localStamp(new Date(row.starts_at)),
    end: row.ends_at ? localStamp(new Date(row.ends_at)) : null,
    used: row.used_count ?? 0,
    on: row.is_active,
    stores: row.store_id ? [row.store_id] : stores.map((store) => store.id),
  }
  return { ...base, summary: offerLabel(base) }
}

const toRow = (discount) => ({
  code: discount.code,
  store_id: discount.stores.length === 1 ? discount.stores[0] : null,
  kind: toKind[discount.type],
  value: discount.value,
  min_spend: discount.minOrder,
  applies_to: {
    ...(discount.category !== 'all' ? { category: discount.category } : {}),
    ...(discount.firstOrder ? { first_order: true } : {}),
    ...(discount.combine ? { combine: true } : {}),
    ...(discount.start ? {} : { open_start: true }),
  },
  usage_limit: discount.limit,
  per_customer_limit: discount.perCustomer,
  ...(discount.start ? { starts_at: new Date(discount.start).toISOString() } : {}),
  ends_at: discount.end ? new Date(discount.end).toISOString() : null,
  is_active: discount.on,
})

const read = () => supabase.from('discounts').select('*').order('created_at', { ascending: false })
// The categories a discount can be limited to. They are set before the discounts, whose summaries name them.
const readCategories = () =>
  supabase
    .from('categories')
    .select('store_id, slug, name')
    .is('parent_id', null)
    .order('position')
    .then(({ data }) => setDiscountCategories((data ?? []).map((row) => ({ storeId: row.store_id, slug: row.slug, name: row.name }))))

// Layout route around the Discounts screens. A change shows straight away and is saved behind it; then the
// discounts are read again, so the screens end up showing what is really stored.
function DiscountsProvider() {
  const [discounts, setDiscounts] = useState(null)
  const [error, setError] = useState('')

  const apply = useCallback(({ data, error: failed }) => {
    if (failed) {
      console.error('Could not load discounts', failed)
      setError('Discounts couldn’t be loaded. Check your connection and reload the page.')
      setDiscounts((current) => current ?? [])
    } else setDiscounts(data.map(toDiscount))
  }, [])
  useEffect(() => {
    readCategories().then(read).then(apply)
  }, [apply])
  useEffect(() => {
    if (!error) return undefined
    const timer = window.setTimeout(() => setError(''), 8000)
    return () => window.clearTimeout(timer)
  }, [error])

  const value = useMemo(() => {
    const list = discounts ?? []
    const settle = ({ error: failed }) => {
      if (failed) {
        console.error('Could not save the discount', failed)
        setError(failed.code === '23505' ? 'That code is already in use.' : failed.code === '42501' ? 'Only owners and managers can change discounts.' : 'That change couldn’t be saved. Check your connection and try again.')
      }
      return read().then(apply)
    }
    return {
      discounts: list,
      getDiscount: (code) => list.find((entry) => sameCode(entry.code, code)),
      addDiscount: (discount) => {
        setDiscounts((current) => [discount, ...(current ?? [])])
        return supabase.from('discounts').insert(toRow(discount)).then(settle)
      },
      updateDiscount: (code, patch) => {
        const before = list.find((entry) => sameCode(entry.code, code))
        if (!before?.uuid) return Promise.resolve()
        const after = { ...before, ...patch }
        setDiscounts((current) => current.map((entry) => (entry.uuid === before.uuid ? after : entry)))
        // `.select()` so that a change the access rules silently drop is noticed.
        return supabase
          .from('discounts')
          .update(toRow(after))
          .eq('id', before.uuid)
          .select('id')
          .then((result) => settle(result.error || result.data.length ? result : { error: { code: '42501' } }))
      },
    }
  }, [discounts, apply])

  return (
    <DiscountsContext.Provider value={value}>
      {discounts && <Outlet />}
      {error && (
        <p role="alert" className="fixed bottom-5 left-1/2 z-[100] w-[min(92vw,460px)] -translate-x-1/2 rounded-[12px] bg-[#b42318] px-4 py-3 text-center text-[13px] font-medium text-white shadow-lg">
          {error}
        </p>
      )}
    </DiscountsContext.Provider>
  )
}

export default DiscountsProvider
