// Mock wishlist data. Replace with Supabase queries in the backend phase.
import { orderWhatsAppLink } from './basket'
import { getProduct } from './products'

const pick = (slugs) => slugs.map(getProduct).filter(Boolean)

// What a first-time visitor's wishlist holds, so the wishlist screen has content to show.
export const seedWishlist = pick([
  'honeycomb-stainless-wok',
  'stainless-steel-stockpot',
  'non-stick-frying-pan-28cm',
  'digital-air-fryer',
  'sonifer-stainless-blender',
  'stainless-electric-kettle',
  'silicone-utensil-set',
  '12-piece-dinner-set',
])

// Pills on the saved cards. `discount` shows the saving against the old price.
const badges = {
  'honeycomb-stainless-wok': { tag: 'Best seller', discount: true },
  'non-stick-frying-pan-28cm': { discount: true },
  'digital-air-fryer': { discount: true },
  'sonifer-stainless-blender': { tag: 'New' },
  'stainless-electric-kettle': { discount: true },
  '12-piece-dinner-set': { tag: 'New' },
}

// Mock: products that got cheaper after they were saved, with the name used in the note.
const priceDrops = {
  'digital-air-fryer': 'Air Fryer',
  'stainless-electric-kettle': 'Kettle',
}

const saving = (price, oldPrice) => (oldPrice > price ? `-${Math.round((1 - price / oldPrice) * 100)}%` : undefined)

// A saved item in the shape StoreProductCard expects, filled in from the catalogue where the product is known.
export const wishlistCard = (item) => {
  const product = getProduct(item.slug)
  const badge = badges[item.slug] ?? {}
  const price = product?.price ?? item.price
  const oldPrice = product?.oldPrice ?? item.oldPrice
  return {
    slug: item.slug,
    name: item.name,
    category: product?.category ?? '',
    rating: product?.rating ?? 0,
    reviews: product?.reviews ?? 0,
    price,
    oldPrice,
    image: product?.photo?.src ?? item.image,
    blend: product?.photo?.blend,
    inStock: product?.inStock ?? true,
    tag: priceDrops[item.slug] ? 'Price drop' : badge.tag,
    discount: badge.discount ? saving(price, oldPrice) : undefined,
    priceDrop: priceDrops[item.slug],
  }
}

const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and the ${names.at(-1)}` : names[0])

// "Good news: the Air Fryer and the Kettle are cheaper than when you saved them."
export const priceDropNote = (cards) => {
  const names = cards.map((card) => card.priceDrop).filter(Boolean)
  if (names.length === 0) return null
  return {
    count: names.length,
    long: `Good news: the ${list(names)} ${names.length > 1 ? 'are cheaper than when you saved them' : 'is cheaper than when you saved it'}.`,
    short: `${names.length} ${names.length > 1 ? 'items' : 'item'} dropped in price since you saved ${names.length > 1 ? 'them' : 'it'}`,
  }
}

// "Order list on WhatsApp": one of each saved item, written out as an order.
export const wishlistWhatsAppLink = (cards) => orderWhatsAppLink({ items: cards.map((card) => ({ ...card, quantity: 1 })), promo: null })

export const emptyWishlist = {
  title: 'Nothing saved yet',
  text: 'Tap the heart on any product to save it here. We’ll tell you when something you saved drops in price.',
  mobileText: 'Tap the heart on any product to save it. We’ll tell you when it drops in price.',
  action: { label: 'Browse best sellers', to: '/collections/best-sellers' },
}

// "Popular right now" under the empty wishlist.
export const wishlistPopular = pick(['honeycomb-stainless-wok', 'digital-air-fryer', 'stainless-electric-kettle', '12-piece-dinner-set']).map((product) => ({
  slug: product.slug,
  name: product.name,
  category: product.category,
  rating: product.rating,
  reviews: product.reviews,
  price: product.price,
  oldPrice: product.oldPrice,
  image: product.photo.src,
  blend: product.photo.blend,
}))
