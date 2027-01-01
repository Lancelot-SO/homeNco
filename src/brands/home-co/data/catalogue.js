// The HOME & CO. catalogue, loaded from Supabase once before the storefront starts.
//
// `loadCatalogue()` must have finished before any other storefront module is imported (see StorefrontGate):
// the page data modules (home, listings, search, products, categories) read the catalogue as they load.
// After that, `catalogueProducts()`, `catalogueProduct(slug)` and `catalogueCategories()` are plain lookups.
import { supabase } from '../../../shared/lib/supabase'
import swatchStainlessMobile from '../assets/icons/product-m-swatch-stainless-24.svg'
import swatchStainless from '../assets/icons/product-swatch-stainless-28.svg'

const storeId = 'home-co'
const state = { products: [], bySlug: new Map(), categories: [] }

// Colour swatches are drawn icons; a colour without one still shows by name.
const swatches = { Stainless: { swatch: swatchStainless, mobileSwatch: swatchStainlessMobile } }

export const imageUrl = (path) => (path ? supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl : undefined)

const byPosition = (a, b) => a.position - b.position
const compactCount = (count) => (count >= 1000 ? `${Math.round(count / 100) / 10}k` : String(count))
const shortDate = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const daysSince = (date) => Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000))
const toPhoto = (image) => ({ src: imageUrl(image.path), ...image.display })

// A database product in the shape the storefront components use.
//   Always: id, slug, name, category, categorySlug, rating, reviews, price, inStock, photo, variants
//   When set: shortName, oldPrice, tag, isNew, gallery, description, label, ratingNote, sold, waiting,
//             restockDate, colours, sizes, related, brand, type, hob, features, colour, size, sameDay,
//             summary, keywords, addedDaysAgo
function toProduct(row) {
  const images = [...row.product_images].sort(byPosition)
  const variants = [...row.product_variants].sort(byPosition).map((variant) => ({
    id: variant.id,
    sku: variant.sku,
    optionValues: variant.option_values,
    price: Number(variant.price ?? row.price),
    available: Math.max(0, variant.on_hand - variant.reserved),
  }))
  const price = Number(row.price)
  const oldPrice = row.was_price == null ? undefined : Number(row.was_price)
  const isNew = row.labels.includes('New')
  const colourOption = row.options.find((option) => option.name === 'Colour')
  const sizeOption = row.options.find((option) => option.name !== 'Colour')
  const details = row.details ?? {}

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name ?? undefined,
    category: row.category?.short_name ?? row.category?.name ?? 'Home',
    categorySlug: row.category?.slug,
    rating: Number(row.rating_avg),
    reviews: row.rating_count,
    price,
    oldPrice,
    isNew,
    tag: isNew ? 'New' : oldPrice ? `-${Math.round((1 - price / oldPrice) * 100)}%` : undefined,
    inStock: variants.some((variant) => variant.available > 0),
    photo: images.length ? toPhoto(images[0]) : { src: undefined },
    gallery: images.length > 1 ? images.map(toPhoto) : undefined,
    description: row.description || undefined,
    label: details.label,
    ratingNote: details.ratingNote,
    sold: row.sold_count ? compactCount(row.sold_count) : undefined,
    waiting: details.waiting,
    restockDate: row.restock_due ? shortDate(row.restock_due) : undefined,
    colours: colourOption?.values.map((name) => ({ name, ...swatches[name] })),
    sizes: sizeOption && { label: sizeOption.name, values: sizeOption.values, initial: details.initialOption ?? sizeOption.values[0] },
    related: details.related?.map((slug) => ({ slug })),
    brand: row.brand ?? undefined,
    type: details.type,
    hob: details.hob ?? [],
    features: details.features ?? [],
    colour: details.colour,
    size: details.size,
    sameDay: details.sameDay ?? false,
    summary: details.summary,
    keywords: details.keywords ?? '',
    addedDaysAgo: daysSince(row.created_at),
    variants,
  }
}

async function fetchCatalogue() {
  const [products, categories, collections, store] = await Promise.all([
    supabase
      .from('products')
      .select(
        'id, slug, name, short_name, description, brand, price, was_price, labels, options, details, restock_due, rating_avg, rating_count, sold_count, created_at, category:categories!category_id(slug, name, short_name), product_images(path, position, display), product_variants(id, sku, option_values, price, on_hand, reserved, position)',
      )
      .eq('store_id', storeId)
      .eq('status', 'active')
      .order('rating_count', { ascending: false })
      .order('slug'),
    supabase.from('categories').select('id, parent_id, slug, name, short_name, image_path, position').eq('store_id', storeId).order('position'),
    supabase.from('collections').select('slug, name, kind, description, data, collection_products(position, product:products(slug))').eq('store_id', storeId).eq('is_visible', true).order('position').order('created_at'),
    supabase.from('stores').select('phone, support_email, address, opening_hours').eq('id', storeId).maybeSingle(),
  ])
  if (products.error) throw products.error
  if (categories.error) throw categories.error

  // The shop's contact details; when they cannot be read the shop falls back to its built-in ones.
  state.store = { phone: store.data?.phone, email: store.data?.support_email, address: store.data?.address, hours: store.data?.opening_hours }
  // Collections staff put together in the admin, each with its products' slugs in the order set there.
  // A shop without any still opens, so a failed read leaves them empty instead of stopping the load.
  // Bundles are kept with them: the same rows, with `percent`, the saving on each item bought as the set.
  const grouped = (collections.data ?? []).map((row) => ({
    kind: row.kind,
    slug: row.slug,
    name: row.name,
    description: row.description ?? '',
    percent: Math.min(90, Math.max(0, Number(row.data?.discount) || 0)),
    // A product the shop no longer sells comes back empty; a bundle with one is incomplete (see data/bundles.js).
    products: [...row.collection_products].sort(byPosition).map((entry) => entry.product?.slug),
  }))
  state.collections = grouped.filter((row) => row.kind === 'collection').map((row) => ({ ...row, products: row.products.filter(Boolean) }))
  state.bundles = grouped.filter((row) => row.kind === 'bundle')
  state.products = products.data.map(toProduct)
  state.bySlug = new Map(state.products.map((product) => [product.slug, product]))
  // Top-level categories, each with the names of its sub-categories.
  state.categories = categories.data
    .filter((category) => !category.parent_id)
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      shortName: category.short_name ?? undefined,
      image: imageUrl(category.image_path),
      types: categories.data.filter((child) => child.parent_id === category.id).map((child) => child.name),
    }))
}

let pending
// Safe to call more than once; a failed load can be retried.
export function loadCatalogue() {
  pending ??= fetchCatalogue().catch((error) => {
    pending = undefined
    throw error
  })
  return pending
}

export const catalogueProducts = () => state.products
export const catalogueProduct = (slug) => state.bySlug.get(slug)
export const catalogueCategories = () => state.categories
export const catalogueCollections = () => state.collections ?? []
export const catalogueStore = () => state.store ?? {}
export const catalogueBundles = () => state.bundles ?? []

// The variant a basket line stands for, or undefined for things the catalogue does not hold (bundles).
// A line's option lists the chosen values ("Stainless · 32cm", or just "32cm").
export function variantFor(line) {
  const product = catalogueProduct(line.slug)
  if (!product?.variants.length) return undefined
  if (!line.option) return product.variants.find((variant) => variant.optionValues.includes(product.sizes?.initial)) ?? product.variants[0]
  const chosen = line.option.split(' · ')
  return product.variants.find((variant) => chosen.every((value) => variant.optionValues.includes(value)))
}
