// Product lookups and detail-page content. The products come from the database (see catalogue.js);
// the delivery notes come from the admin's delivery settings (deliveryNotes.js). Reviews are in reviews.js.
import { catalogueProduct, catalogueProducts } from './catalogue'
import { deliveryNotes } from './deliveryNotes'

// Every product has at least: slug, name, category, rating, reviews, price, photo, inStock.
// The optional fields are listed in catalogue.js.
export const products = catalogueProducts()

export const getProduct = (slug) => catalogueProduct(slug)

// The delivery options as facts ("Standard delivery: Free · Arrives Thu 26 Nov") and as the buy box's notes.
const shippingFacts = (notes) => notes.map((note) => ({ icon: note.icon, label: note.title, value: note.text }))
const deliveryLines = (notes) => notes.map((note) => ({ icon: note.icon, title: note.title, text: note.text }))

const defaultRelatedSlugs = ['non-stick-frying-pan-28cm', 'laundry-basket', '12-piece-dinner-set', 'stainless-electric-kettle', 'stainless-steel-stockpot']

// A catalogue product in the shape StoreProductCard expects.
const toCard = ({ slug, ...overrides }) => {
  const product = getProduct(slug)
  if (!product) return null
  return {
    slug,
    name: product.name,
    category: product.category,
    rating: product.rating,
    reviews: product.reviews,
    price: product.price,
    oldPrice: product.oldPrice,
    image: product.photo.src,
    blend: product.photo.blend,
    ...overrides,
  }
}

// Everything the detail page renders, with generic fallbacks for products that have no detail data.
export const getProductDetail = (product) => {
  // Only when staff have set a restock date on the product.
  const restockDate = product.restockDate
  const expected = restockDate ? ` · restock expected ${restockDate}` : ''
  const outOfStock = !product.inStock
  const notes = deliveryNotes(product.price)
  const related = product.related ?? defaultRelatedSlugs.filter((slug) => slug !== product.slug).slice(0, 4).map((slug) => ({ slug }))

  return {
    label: product.label ?? product.category,
    crumb: product.shortName ?? product.name,
    // Without a gallery the one photo is repeated; photos with their own backdrop fill the large tile.
    gallery: product.gallery ?? [
      product.photo.blend || product.photo.crop ? product.photo : { ...product.photo, cover: true },
      product.photo,
      product.photo,
      product.photo,
    ],
    ratingNote: product.ratingNote ?? 'Verified buyers',
    sold: product.sold,
    colours: product.colours ?? [],
    sizes: product.sizes,
    description:
      product.description ??
      `${product.name} from our ${product.category.toLowerCase()} range. Chosen for everyday use in a busy home, checked by our team before it ships and covered by our 7-day return policy.`,
    shipping: product.shipping ?? (outOfStock ? [{ icon: 'clock', label: 'Back in stock', value: restockDate ? `Around ${restockDate}` : 'Date to be confirmed' }] : shippingFacts(notes)),
    delivery: product.delivery ?? (outOfStock ? [{ icon: 'clock', title: 'Out of stock', text: 'Leave your number or email and we’ll tell you when it’s back' }] : deliveryLines(notes)),
    related: related.map(toCard).filter(Boolean),
    stockNote:
      product.stockNote ?? `Out of stock${expected}`,
    stockNoteShort: product.stockNoteShort ?? (restockDate ? `Out of stock · back around ${restockDate}` : 'Out of stock'),
  }
}

// Percentage saved against the old price, or null when the product isn't discounted.
export const savingPercent = (product) => (product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : null)
