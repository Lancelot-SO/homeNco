import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../shared/lib/supabase'
import { clockLabel, todayLabel } from './inventory'
import { slugify, stockRows, storeCatalogue } from './products'

// The catalogue the Products and Inventory screens share, read from and saved to Supabase.
// It lives in this module (not in a provider) so every screen sees the same products. A change shows straight
// away and is saved behind it, one save after another; when the saves are done the catalogue is read again, so
// the screen always ends up showing what is really stored. A save that fails sets `error`.
//
// Product and variant shapes are described in data/products.js. On top of those, a stored product carries
// `uuid` (its row) and its `id` is its slug; a stored variant's `id` is its row id.

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dayLabel = (date) => `${date.getDate()} ${months[date.getMonth()]}`
const timeLabel = (date) => `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}${date.getHours() < 12 ? 'am' : 'pm'}`
const money = (value) => Number(value) || 0
const valuesKey = (values) => (values ?? []).join('|')

let state = { status: 'idle', products: [], movements: [], error: '' }
// What the catalogue was last read as, for working out what a save has to change.
let categories = []
// Photo address → its path in the product-images bucket.
const imagePaths = new Map()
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

const imageUrl = (path) => {
  const url = supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl
  imagePaths.set(url, path)
  return url
}
// The storage path of a photo that is already uploaded, or undefined for one that is not.
export const imagePathOf = (url) => imagePaths.get(url)

/* ---------- Reading ---------- */

const reasonLabels = { Sale: 'Sold' }

const toProduct = (row, sold30) => {
  const category = categories.find((entry) => entry.id === row.category_id)
  const sub = categories.find((entry) => entry.id === row.subcategory_id)
  const images = [...(row.images ?? [])].sort((a, b) => a.position - b.position)
  const variants = [...(row.variants ?? [])].sort((a, b) => a.position - b.position || a.sku.localeCompare(b.sku))
  const options = Array.isArray(row.options) ? row.options : []
  const restock = row.restock_due ? new Date(`${row.restock_due}T12:00:00`) : null
  return {
    id: row.slug,
    uuid: row.id,
    storeId: row.store_id,
    name: row.name,
    shortName: row.short_name ?? undefined,
    sku: variants[0]?.sku ?? '',
    category: category?.name ?? '',
    subCategory: sub?.name ?? undefined,
    brand: row.brand ?? '',
    price: money(row.price),
    wasPrice: row.was_price == null ? undefined : money(row.was_price),
    cost: money(row.cost?.cost ?? row.cost?.[0]?.cost),
    photos: images.map((image) => imageUrl(image.path)),
    labels: row.labels ?? [],
    status: row.status,
    sold: row.sold_count,
    lowAt: row.low_stock_at,
    restockDue: restock ? dayLabel(restock) : undefined,
    sizes: options.length === 1 && /size/i.test(options[0].name),
    rating: money(row.rating_avg),
    reviews: row.rating_count,
    tags: (row.tags ?? []).join(', '),
    description: row.description ?? '',
    options,
    variants: variants.map((variant) => ({
      id: variant.id,
      values: variant.option_values ?? [],
      sku: variant.sku,
      price: variant.price == null ? money(row.price) : money(variant.price),
      onHand: variant.on_hand,
      reserved: variant.reserved,
      target: variant.target ?? 20,
      sold30: sold30.get(variant.id) ?? 0,
      ...(variant.low_stock_at == null ? {} : { lowAt: variant.low_stock_at }),
    })),
  }
}

// The pickers on the product forms offer what is really in the database once a store has categories of its own.
const applyPickers = (products) => {
  Object.keys(storeCatalogue).forEach((storeId) => {
    const top = categories.filter((entry) => entry.store_id === storeId && !entry.parent_id)
    if (top.length) storeCatalogue[storeId].categories = top.map((entry) => ({ name: entry.name, sub: categories.filter((child) => child.parent_id === entry.id).map((child) => child.name) }))
    const brands = new Set([...storeCatalogue[storeId].brands, ...products.filter((product) => product.storeId === storeId && product.brand).map((product) => product.brand)])
    storeCatalogue[storeId].brands = [...brands]
  })
}

async function read() {
  const [products, cats, moves, staff] = await Promise.all([
    supabase.from('products').select('*, variants:product_variants(*), images:product_images(id, path, position), cost:product_costs(cost)').order('sold_count', { ascending: false }).order('name'),
    supabase.from('categories').select('id, store_id, parent_id, name, slug, position').order('position'),
    supabase.from('stock_movements').select('*').order('created_at', { ascending: false }).limit(2000),
    supabase.from('staff').select('user_id, full_name'),
  ])
  const failed = products.error ?? cats.error
  if (failed) throw failed
  categories = cats.data
  const names = Object.fromEntries((staff.data ?? []).map((member) => [member.user_id, member.full_name]))
  const monthAgo = Date.now() - 30 * 86400000
  const sold30 = new Map()
  const movements = (moves.data ?? []).map((move) => {
    const at = new Date(move.created_at)
    if (move.reason === 'Sale' && at.getTime() >= monthAgo) sold30.set(move.variant_id, (sold30.get(move.variant_id) ?? 0) - move.change)
    return { id: move.id, variantId: move.variant_id, date: dayLabel(at), time: timeLabel(at), change: move.change, after: move.on_hand_after, reason: reasonLabels[move.reason] ?? move.reason, by: names[move.actor_id] ?? 'Website', reference: move.reference ?? '' }
  })
  const list = products.data.map((row) => toProduct(row, sold30))
  applyPickers(list)
  return { products: list, movements }
}

let reading = null
const reload = () => {
  reading ??= read()
    .then((result) => setState({ status: 'ready', ...result }))
    .catch((error) => {
      console.error('Could not load the catalogue', error)
      setState({ status: 'ready', error: 'Products couldn’t be loaded. Check your connection and reload the page.' })
    })
    .finally(() => {
      reading = null
    })
  return reading
}

// A different account has signed in (or everyone has signed out): what was read no longer applies.
supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') setState({ status: 'idle', products: [], movements: [], error: '' })
  else if (event === 'SIGNED_IN' && state.status === 'ready' && pending === 0) reload()
})

/* ---------- Saving ---------- */

// The database's own sentences (raised by its functions) are shown as they are; anything else gets a plain line.
const messageOf = (error) => {
  if (error?.code === 'P0001' && error.message) return error.message
  if (error?.code === '23505') return /sku/.test(error.message ?? '') ? 'Another product already uses that SKU.' : 'A product with that name already exists.'
  if (error?.code === '23514' && /was_price/.test(error.message ?? '')) return 'The was price must be higher than the selling price.'
  return 'That change couldn’t be saved. Check your connection and try again.'
}

let queue = Promise.resolve()
let pending = 0
// Runs saves one after another, then reads the catalogue again.
const save = (work) => {
  pending += 1
  queue = queue
    .then(work)
    .catch((error) => {
      console.error('Could not save to the catalogue', error)
      setState({ error: messageOf(error) })
    })
    .then(() => {
      pending -= 1
      return pending === 0 ? reload() : undefined
    })
}
const check = ({ data, error }) => {
  if (error) throw error
  return data
}

const tagList = (tags) => (Array.isArray(tags) ? tags : String(tags ?? '').split(',')).map((tag) => tag.trim()).filter(Boolean)

// The category row with this name, added when the store has none by that name yet.
async function categoryId(storeId, name, parentId = null) {
  if (!name) return null
  const found = categories.find((entry) => entry.store_id === storeId && (entry.parent_id ?? null) === parentId && entry.name.toLowerCase() === name.toLowerCase())
  if (found) return found.id
  const parent = categories.find((entry) => entry.id === parentId)
  const { data, error } = await supabase
    .from('categories')
    .insert({ store_id: storeId, parent_id: parentId, name, slug: [parent?.slug, slugify(name)].filter(Boolean).join('-'), position: categories.length + 1 })
    .select('id, store_id, parent_id, name, slug, position')
    .single()
  if (error) return null
  categories = [...categories, data]
  return data.id
}

// The columns of public.products that `fields` (in the admin's product shape) asks to set.
async function productColumns(fields, storeId) {
  const columns = {}
  const set = (key, column, value = fields[key]) => {
    if (key in fields) columns[column] = value
  }
  set('storeId', 'store_id')
  set('name', 'name')
  set('shortName', 'short_name', fields.shortName ?? null)
  set('description', 'description', fields.description ?? '')
  set('brand', 'brand', fields.brand || null)
  set('status', 'status')
  set('price', 'price')
  set('wasPrice', 'was_price', fields.wasPrice ?? null)
  set('labels', 'labels', fields.labels ?? [])
  set('tags', 'tags', tagList(fields.tags))
  set('options', 'options', fields.options ?? [])
  set('lowAt', 'low_stock_at')
  if ('category' in fields) {
    columns.category_id = await categoryId(storeId, fields.category)
    columns.subcategory_id = fields.subCategory && columns.category_id ? await categoryId(storeId, fields.subCategory, columns.category_id) : null
  }
  return columns
}

const takenSkus = (exceptProduct) => new Set(state.products.filter((product) => product.uuid !== exceptProduct).flatMap((product) => product.variants.map((variant) => variant.sku)))
// SKUs are unique across the whole catalogue: a clash gets a number on the end.
const freeSku = (sku, taken) => {
  let next = sku || 'SKU'
  for (let number = 2; taken.has(next); number += 1) next = `${sku}-${number}`
  taken.add(next)
  return next
}

// Uploads the photos that are still only in the browser and returns every photo's storage path, in order.
async function photoPaths(photos, storeId, slug) {
  const paths = []
  for (const [index, photo] of (photos ?? []).entries()) {
    if (!photo) continue
    const known = imagePaths.get(photo)
    if (known) {
      paths.push(known)
      continue
    }
    const file = await fetch(photo).then((response) => response.blob())
    const path = `${storeId}/${slug}-${Date.now()}-${index}.${file.type === 'image/png' ? 'png' : 'jpg'}`
    check(await supabase.storage.from('product-images').upload(path, file, { contentType: file.type || 'image/jpeg' }))
    imagePaths.set(photo, path)
    paths.push(path)
  }
  return paths
}

async function insertProduct(product) {
  const columns = await productColumns(product, product.storeId)
  const row = check(await supabase.from('products').insert({ ...columns, slug: product.id }).select('id').single())
  try {
    const taken = takenSkus(row.id)
    check(
      await supabase.from('product_variants').insert(
        product.variants.map((variant, index) => ({
          product_id: row.id,
          sku: freeSku(variant.sku ?? product.sku, taken),
          option_values: variant.values ?? [],
          price: variant.price === product.price ? null : variant.price,
          on_hand: variant.onHand ?? 0,
          target: variant.target ?? null,
          low_stock_at: variant.lowAt ?? null,
          position: index + 1,
        })),
      ),
    )
    if (product.cost) check(await supabase.from('product_costs').insert({ product_id: row.id, cost: product.cost }))
    const paths = await photoPaths(product.photos, product.storeId, product.id)
    if (paths.length) check(await supabase.from('product_images').insert(paths.map((path, index) => ({ product_id: row.id, path, position: index + 1 }))))
  } catch (error) {
    // Half a product is of no use: take it back out.
    await supabase.from('products').delete().eq('id', row.id)
    throw error
  }
}

async function saveVariants(stored, variants, price) {
  const taken = takenSkus(stored.uuid)
  const kept = new Set()
  for (const [index, variant] of variants.entries()) {
    // Matched by its option values, so a variant added a moment ago is not added twice.
    const existing = stored.variants.find((entry) => entry.id === variant.id) ?? stored.variants.find((entry) => valuesKey(entry.values) === valuesKey(variant.values))
    const columns = { option_values: variant.values ?? [], price: variant.price === price ? null : variant.price, target: variant.target ?? null, low_stock_at: variant.lowAt ?? null, position: index + 1 }
    if (existing) {
      kept.add(existing.id)
      check(await supabase.from('product_variants').update({ ...columns, sku: variant.sku === existing.sku ? existing.sku : freeSku(variant.sku, taken) }).eq('id', existing.id))
      if (variant.onHand !== existing.onHand) check(await supabase.rpc('admin_set_stock', { p_variant: existing.id, p_on_hand: variant.onHand, p_reason: 'Stock count correction', p_reference: 'Product page' }))
    } else {
      check(await supabase.from('product_variants').insert({ ...columns, product_id: stored.uuid, sku: freeSku(variant.sku, taken), on_hand: variant.onHand ?? 0 }))
    }
  }
  const gone = stored.variants.filter((entry) => !kept.has(entry.id)).map((entry) => entry.id)
  if (gone.length) check(await supabase.from('product_variants').delete().in('id', gone))
}

async function changeProduct(stored, patch) {
  const storeId = patch.storeId ?? stored.storeId
  const columns = await productColumns(patch, storeId)
  if (Object.keys(columns).length) check(await supabase.from('products').update(columns).eq('id', stored.uuid))
  if ('cost' in patch) check(await supabase.from('product_costs').upsert({ product_id: stored.uuid, cost: patch.cost || 0 }))
  if (patch.variants) await saveVariants(stored, patch.variants, patch.price ?? stored.price)
  if (patch.photos) {
    const paths = await photoPaths(patch.photos, storeId, stored.id)
    check(await supabase.from('product_images').delete().eq('product_id', stored.uuid))
    if (paths.length) check(await supabase.from('product_images').insert(paths.map((path, index) => ({ product_id: stored.uuid, path, position: index + 1 }))))
  }
}

const stored = (id) => state.products.find((product) => product.id === id)
const setProducts = (change) => setState({ products: change(state.products) })

const actions = {
  // Puts a new product at the top of the list.
  addProduct: (product) => {
    setProducts((products) => [product, ...products])
    save(() => insertProduct(product))
  },
  addProducts: (added) => {
    setProducts((products) => [...added, ...products])
    added.forEach((product) => save(() => insertProduct(product)))
  },
  // Shallow merge, e.g. { status: 'archived' } or { variants }.
  updateProduct: (id, patch) => {
    const before = stored(id)
    if (!before) return
    setProducts((products) => products.map((product) => (product.id === id ? { ...product, ...patch } : product)))
    if (before.uuid) save(() => changeProduct(before, patch))
  },
  removeProduct: (id) => {
    const before = stored(id)
    if (!before) return
    setProducts((products) => products.filter((product) => product.id !== id))
    if (before.uuid) save(async () => check(await supabase.from('products').delete().eq('id', before.uuid)))
  },
  // Sets what is on hand for one variant and writes the change to its stock history.
  setStock: (variantId, onHand, { reason, by, reference = '' }) => {
    const row = stockRows(state.products).find((entry) => entry.id === variantId)
    if (!row || row.variant.onHand === onHand) return
    const movement = { id: `${variantId}-${Date.now()}`, variantId, date: todayLabel, time: clockLabel(), change: onHand - row.variant.onHand, after: onHand, reason, by, reference }
    setState({
      products: state.products.map((product) => (product.id === row.product.id ? { ...product, variants: product.variants.map((variant) => (variant.id === variantId ? { ...variant, onHand } : variant)) } : product)),
      movements: [movement, ...state.movements],
    })
    save(async () => check(await supabase.rpc('admin_set_stock', { p_variant: variantId, p_on_hand: onHand, p_reason: reason, p_reference: reference || null })))
  },
  clearError: () => setState({ error: '' }),
}

// { products, movements, loading, error, addProduct, addProducts, updateProduct, removeProduct, setStock, clearError }
export function useCatalogue() {
  const { status, products, movements, error } = useSyncExternalStore(subscribe, getState)
  useEffect(() => {
    if (state.status === 'idle') {
      state = { ...state, status: 'loading' }
      reload()
    }
  }, [status])
  return { products, movements, loading: status !== 'ready', error, ...actions }
}
