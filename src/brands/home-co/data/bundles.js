// The bundles staff build in the admin (Products → Collections, type "Bundle"), made up of catalogue products.
// A bundle takes a percentage off each of its items when the whole set is bought together; checkout works the
// price out the same way (see supabase/migrations/0022_bundles.sql).
import { catalogueBundles, catalogueProduct } from './catalogue'

const bundleDelivery = 'Same-day in Accra if you order before 12pm · 7-day returns on each item'

// One item's price inside a bundle. Worked in pesewas so it rounds exactly as the database does.
const discounted = (price, percent) => Math.round((Math.round(price * 100) * (100 - percent)) / 100) / 100
const sum = (values) => Math.round(values.reduce((total, value) => total + value, 0) * 100) / 100

// A product as a bundle item: its variants are the options the shopper can switch between.
const toItem = (product) => {
  const options = product.variants.map((variant) => ({ id: variant.id, label: variant.optionValues.join(' · ') || 'One size', price: variant.price, available: variant.available }))
  return { slug: product.slug, name: product.shortName ?? product.name, photo: { ...product.photo, cover: true }, selected: (options.find((option) => option.available > 0) ?? options[0]).id, options }
}

// A bundle needs every one of its products to be on sale; one that does not is left off the shop.
export const bundles = catalogueBundles().flatMap((row) => {
  const products = row.products.map(catalogueProduct)
  if (products.length < 2 || products.some((product) => !product?.variants.length)) return []
  return [{ slug: row.slug, name: row.name, breadcrumb: row.name, description: row.description, percent: row.percent, delivery: bundleDelivery, items: products.map(toItem) }]
})

export const getBundle = (slug) => bundles.find((bundle) => bundle.slug === slug)

// What a bundle comes to with the options chosen, { [item slug]: option id } (the defaults when not given):
//   { chosen: [{ item, option }], total: bought separately, price: as a bundle, inStock }
export const bundleOffer = (bundle, selection = {}) => {
  const chosen = bundle.items.map((item) => ({ item, option: item.options.find((option) => option.id === (selection[item.slug] ?? item.selected)) }))
  return {
    chosen,
    total: sum(chosen.map(({ option }) => option.price)),
    price: sum(chosen.map(({ option }) => discounted(option.price, bundle.percent))),
    inStock: chosen.every(({ option }) => option.available > 0),
  }
}

// The arguments for the basket's addItem: the bundle as one line that remembers which variants were chosen.
export const bundleLine = (bundle, offer = bundleOffer(bundle)) => [
  {
    slug: `bundle-${bundle.slug}`,
    name: bundle.name,
    price: offer.price,
    oldPrice: offer.total,
    image: offer.chosen[0].item.photo.src,
    to: `/bundles/${bundle.slug}`,
    bundle: { slug: bundle.slug, parts: offer.chosen.map(({ option }) => option.id) },
  },
  { option: offer.chosen.map(({ item, option }) => (option.label === 'One size' ? item.name : `${item.name} ${option.label}`)).join(' · ') },
]
