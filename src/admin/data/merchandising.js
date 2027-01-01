// Reads and saves what the Categories, Collections and Reviews screens work on, in Supabase. Every function
// resolves to its data or to { error }; the screens show a red line when a change could not be saved.
import { supabase } from '../../shared/lib/supabase'
import { slugify } from './products'
import { initialsOf } from './staff'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const names = (text) => [...new Set(text.split(',').map((name) => name.trim()).filter(Boolean))]

/* ---------- Categories ---------- */

// { [storeId]: [{ id, name, slug, sub ('Woks, Frying pans'), products, visible }] }, in menu order.
export async function loadCategories() {
  const [categories, products] = await Promise.all([supabase.from('categories').select('*').order('position').order('name'), supabase.from('products').select('category_id').neq('status', 'archived')])
  if (categories.error) return { error: categories.error }
  const counts = new Map()
  ;(products.data ?? []).forEach((row) => counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1))
  const byStore = {}
  categories.data
    .filter((row) => !row.parent_id)
    .forEach((row) => {
      const children = categories.data.filter((child) => child.parent_id === row.id)
      byStore[row.store_id] = [...(byStore[row.store_id] ?? []), { id: row.id, name: row.name, slug: row.slug, sub: children.map((child) => child.name).join(', '), products: counts.get(row.id) ?? 0, visible: row.is_visible }]
    })
  return { byStore }
}

// A slug no other category of the store has.
const freeSlug = async (storeId, wanted) => {
  const { data } = await supabase.from('categories').select('slug').eq('store_id', storeId)
  const taken = new Set((data ?? []).map((row) => row.slug))
  let slug = wanted || 'category'
  for (let count = 2; taken.has(slug); count += 1) slug = `${wanted}-${count}`
  return slug
}

// Adds a category (no `current`) or saves one: its name, whether shoppers see it, and its sub-categories by name.
// Sub-categories taken off the list are deleted; their products keep their main category.
export async function saveCategory(storeId, current, values, position) {
  let id = current?.id
  if (current) {
    const { error } = await supabase.from('categories').update({ name: values.name, is_visible: values.visible }).eq('id', id)
    if (error) return { error }
  } else {
    const { data, error } = await supabase.from('categories').insert({ store_id: storeId, name: values.name, slug: await freeSlug(storeId, slugify(values.name)), is_visible: values.visible, position }).select('id').single()
    if (error) return { error }
    id = data.id
  }
  const wanted = names(values.sub)
  const children = await supabase.from('categories').select('id, name').eq('parent_id', id)
  if (children.error) return { error: children.error }
  const same = (a, b) => a.toLowerCase() === b.toLowerCase()
  const gone = children.data.filter((child) => !wanted.some((name) => same(name, child.name)))
  if (gone.length) {
    const { error } = await supabase.from('categories').delete().in('id', gone.map((child) => child.id))
    if (error) return { error }
  }
  for (const [index, name] of wanted.entries()) {
    const existing = children.data.find((child) => same(name, child.name))
    const { error } = existing
      ? await supabase.from('categories').update({ name, position: index }).eq('id', existing.id)
      : await supabase.from('categories').insert({ store_id: storeId, parent_id: id, name, slug: await freeSlug(storeId, slugify(name)), position: index })
    if (error) return { error }
  }
  return {}
}

export const deleteCategory = async (id) => ({ error: (await supabase.from('categories').delete().eq('id', id)).error })

// Saves the menu order: the categories' ids, first to last.
export async function reorderCategories(ids) {
  const results = await Promise.all(ids.map((id, position) => supabase.from('categories').update({ position }).eq('id', id)))
  return { error: results.find((result) => result.error)?.error }
}

/* ---------- Collections ---------- */

// A store's collections and bundles, newest first: [{ id, name, note, type, rule, products, status }].
export async function loadCollections(storeId) {
  const { data, error } = await supabase.from('collections').select('*, collection_products(product_id, position)').eq('store_id', storeId).order('created_at', { ascending: false })
  if (error) return { error }
  return {
    collections: data.map((row) => ({
      id: row.id,
      name: row.name,
      note: row.description,
      type: row.data?.type ?? (row.kind === 'bundle' ? 'Bundle' : 'Manual'),
      rule: row.kind === 'bundle' ? (row.data?.discount ? `${row.data.discount}% off as a set` : 'No saving set') : (row.data?.rule ?? 'Hand-picked'),
      // The products in it (their row ids), in the order the shop shows them.
      productIds: [...(row.collection_products ?? [])].sort((a, b) => a.position - b.position).map((entry) => entry.product_id),
      products: row.collection_products?.length ?? 0,
      status: row.data?.status ?? (row.is_visible ? 'live' : 'draft'),
      // Bundles: the percentage off each item when the set is bought together, and the bundle's page on the shop.
      discount: row.data?.discount ?? '',
      slug: row.slug,
    })),
  }
}

export async function saveCollection(storeId, current, values) {
  const row = {
    name: values.name,
    description: values.note ?? '',
    kind: values.type === 'Bundle' ? 'bundle' : 'collection',
    is_visible: values.status === 'live',
    data: { type: values.type, rule: values.rule, status: values.status, ...(values.type === 'Bundle' ? { discount: Number(values.discount) } : {}) },
  }
  if (current) {
    const { error } = await supabase.from('collections').update(row).eq('id', current.id)
    return { error: error ?? (await saveCollectionProducts(current.id, current.productIds ?? [], values.productIds ?? [])) }
  }
  const { data } = await supabase.from('collections').select('slug').eq('store_id', storeId)
  const taken = new Set((data ?? []).map((entry) => entry.slug))
  const wanted = slugify(values.name) || 'collection'
  let slug = wanted
  for (let count = 2; taken.has(slug); count += 1) slug = `${wanted}-${count}`
  const created = await supabase.from('collections').insert({ ...row, store_id: storeId, slug }).select('id').single()
  return { error: created.error ?? (await saveCollectionProducts(created.data.id, [], values.productIds ?? [])) }
}

// Makes a collection hold exactly `wanted` (product row ids), in that order. Returns the error, if any.
async function saveCollectionProducts(collectionId, before, wanted) {
  const removed = before.filter((id) => !wanted.includes(id))
  if (removed.length) {
    const { error } = await supabase.from('collection_products').delete().eq('collection_id', collectionId).in('product_id', removed)
    if (error) return error
  }
  if (!wanted.length) return null
  const rows = wanted.map((id, position) => ({ collection_id: collectionId, product_id: id, position }))
  return (await supabase.from('collection_products').upsert(rows)).error
}

export const deleteCollection = async (id) => ({ error: (await supabase.from('collections').delete().eq('id', id)).error })

/* ---------- Reviews ---------- */

const states = { pending: 'pending', approved: 'published', rejected: 'hidden' }
const statuses = { pending: 'pending', published: 'approved', hidden: 'rejected' }

// The reviews of a store's products, newest first, in the shape the Reviews screen draws (see data/productsMerchandising.js).
export async function loadReviews(storeId) {
  const { data, error } = await supabase.from('reviews').select('*, product:products!inner(name, store_id)').eq('product.store_id', storeId).order('created_at', { ascending: false }).limit(500)
  if (error) return { error }
  return {
    reviews: data.map((row) => {
      const date = new Date(row.created_at)
      return {
        id: row.id,
        name: row.author_name,
        initials: initialsOf(row.author_name),
        area: '',
        stars: row.rating,
        product: row.product.name,
        date: `${date.getDate()} ${months[date.getMonth()]}`,
        text: [row.title, row.body].filter(Boolean).join('. '),
        photos: row.photos?.length ?? 0,
        state: states[row.status] ?? 'pending',
        reply: row.reply ?? undefined,
        featured: row.is_featured,
      }
    }),
  }
}

// Saves what the screen changed on a review: { state?, reply?, featured? }.
export async function saveReview(id, patch) {
  const row = {
    ...(patch.state ? { status: statuses[patch.state] } : {}),
    ...(patch.reply !== undefined ? { reply: patch.reply, replied_at: new Date().toISOString() } : {}),
    ...(patch.featured !== undefined ? { is_featured: patch.featured } : {}),
  }
  const { data, error } = await supabase.from('reviews').update(row).eq('id', id).select('id')
  return { error: error ?? (data.length ? undefined : true) }
}
