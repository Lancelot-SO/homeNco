// Mock basket data. Replace with Supabase queries in the backend phase.
//
// Order maths lives here; import it rather than recomputing totals elsewhere:
//
//   basketTotals({ items, promo, deliveryFee })
//     items        basket lines from useCart().items
//     promo        the applied promo from useCart().promo (or null)
//     deliveryFee  optional: the fee of the delivery method chosen at checkout. Without it,
//                  standard delivery is assumed (free from `freeDeliveryThreshold`).
//   returns {
//     count,              units in the basket
//     subtotal,           sum of price × quantity
//     discount,           amount taken off by the promo code (0 without one)
//     delivery,           delivery charge (0 when free)
//     total,              subtotal − discount + delivery
//     savings,            discount plus what the lines save against their old prices
//     freeDelivery,       whether the subtotal reaches the free-delivery threshold
//     toFreeDelivery,     amount still to add to reach it (0 once reached)
//     deliveryProgress,   0–1 towards the threshold
//   }
//
// Also exported: seedBasket, promoCodes, checkPromo(code), freeDeliveryThreshold, standardDeliveryFee,
// formatMoney(amount), approxUsd(amount), lineDetail(line), orderWhatsAppLink(...), and the
// recommendation lists (oftenBoughtTogether, popularNow, goesWellWith).
import { getProduct } from './products'

const round = (amount) => Math.round(amount * 100) / 100

export const freeDeliveryThreshold = 500
export const standardDeliveryFee = 20
export const deliveryArea = 'East Legon'
export const deliveryEstimate = 'Arrives Thu 26 Nov · or today with same-day (GHS 25)'
export const whatsappNumber = '233207386135'
export const whatsappDisplay = '+233 20 738 6135'
export const paymentMethods = ['MTN MoMo', 'Telecel Cash', 'AT Money', 'Visa', 'Mastercard', 'Bank transfer', 'Pay with USSD']

// What a first-time visitor's basket holds, so the basket and checkout screens have content to show.
// The tumblers carry the price the basket design shows for them.
const tumblers = getProduct('ribbed-tumblers-set-of-4')
export const seedBasket = [
  { product: getProduct('honeycomb-stainless-wok'), quantity: 1, option: 'Stainless · 32cm' },
  { product: getProduct('silicone-utensil-set'), quantity: 1 },
  { product: tumblers && { ...tumblers, price: 145, oldPrice: undefined }, quantity: 1 },
].filter((line) => line.product)

// Promo codes: an applied code is stored in the basket as { code, percent, label }.
export const promoCodes = {
  HOMECO10: { code: 'HOMECO10', percent: 10, label: 'HOMECO10 applied. 10% off' },
  WELCOME20: { code: 'WELCOME20', expired: true },
}

const suggestedCode = promoCodes.HOMECO10

// Validates what the shopper typed: { promo } for a usable code, otherwise { error, shortError }.
export const checkPromo = (input) => {
  const code = input.trim().toUpperCase()
  if (!code) return { error: 'Enter a discount code.', shortError: 'Enter a discount code' }
  const match = promoCodes[code]
  if (match && !match.expired) return { promo: match }
  const problem = match?.expired ? `${code} has expired` : `${code} isn’t a valid code`
  return { error: `${problem}. Try ${suggestedCode.code} for ${suggestedCode.percent}% off.`, shortError: problem }
}

export const basketTotals = ({ items = [], promo = null, deliveryFee } = {}) => {
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = round(items.reduce((sum, item) => sum + item.price * item.quantity, 0))
  const discount = promo?.percent ? round((subtotal * promo.percent) / 100) : 0
  const freeDelivery = subtotal >= freeDeliveryThreshold
  const delivery = count === 0 ? 0 : (deliveryFee ?? (freeDelivery ? 0 : standardDeliveryFee))
  const lineSavings = items.reduce((sum, item) => sum + (item.oldPrice > item.price ? (item.oldPrice - item.price) * item.quantity : 0), 0)

  return {
    count,
    subtotal,
    discount,
    delivery,
    total: round(subtotal - discount + delivery),
    savings: round(discount + lineSavings),
    freeDelivery,
    toFreeDelivery: round(Math.max(0, freeDeliveryThreshold - subtotal)),
    deliveryProgress: Math.min(1, subtotal / freeDeliveryThreshold),
  }
}

// Totals are shown with pesewas ("GHS 1,055.00"); `formatPrice` in home.js is the short product-card form.
export const formatMoney = (amount) => `GHS ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`

// Rough dollar equivalent shown under the total, to the nearest 10 cents.
const usdRate = 0.06495
export const approxUsd = (amount) => `US$ ${(Math.round(amount * usdRate * 10) / 10).toFixed(2)}`

// Extra line information the basket shows that a basket line doesn't carry.
//   attributes  spec chips, shown after the options the shopper chose ("Stainless · 32cm")
//   stock       { text, low } availability note
//   shortName   the tighter name used on mobile
const details = {
  'honeycomb-stainless-wok': { name: 'Honeycomb Stainless Wok', attributes: ['Stainless', 'Honeycomb'], stock: { text: 'In stock. Ships today' } },
  'silicone-utensil-set': { attributes: ['Black', '6 pieces'], shortAttributes: ['Black', '6 pc'] },
  'ribbed-tumblers-set-of-4': { shortName: 'Ribbed Tumblers ×4', attributes: ['Clear', '350ml'], stock: { text: 'Only 3 left', low: true } },
}

const inStock = { text: 'In stock' }

export const lineDetail = (line) => {
  const detail = details[line.slug] ?? {}
  const name = detail.name ?? line.name
  const chosen = line.option ? line.option.split(' · ') : []
  const withOption = (attributes = []) => [...new Set([...chosen, ...attributes])]
  return {
    name,
    shortName: detail.shortName ?? name,
    attributes: withOption(detail.attributes),
    shortAttributes: withOption(detail.shortAttributes ?? detail.attributes).slice(0, 2),
    stock: detail.stock ?? inStock,
  }
}

// "Send order on WhatsApp": opens a chat with the order written out.
export const orderWhatsAppLink = ({ items, promo }) => {
  const totals = basketTotals({ items, promo })
  const lines = items.map((item) => `• ${item.quantity} × ${item.name}${item.option ? ` (${item.option})` : ''}, ${formatMoney(item.price * item.quantity)}`)
  const message = ['Hello HOME & CO., I’d like to place this order:', ...lines, promo ? `Discount code: ${promo.code}` : null, `Total: ${formatMoney(totals.total)}`]
    .filter(Boolean)
    .join('\n')
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
}

// A catalogue product in the shape StoreProductCard expects (it is also what `addItem` needs).
const card = (slug, overrides = {}) => {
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

const cards = (list) => list.filter(Boolean)

// Under the basket lines.
export const oftenBoughtTogether = cards([
  card('non-stick-frying-pan-28cm', { name: 'Non-Stick Frying Pan', tag: 'Pairs well', discount: '-20%' }),
  card('laundry-basket'),
  card('12-piece-dinner-set', { tag: 'New' }),
  card('stainless-electric-kettle', { discount: '-22%' }),
])

// Under the empty basket.
export const popularNow = cards([
  card('honeycomb-stainless-wok', { name: 'Honeycomb Stainless Wok', tag: 'Best seller', discount: '-17%' }),
  card('stainless-steel-stockpot'),
  card('non-stick-frying-pan-28cm', { discount: '-20%' }),
  card('digital-air-fryer', { tag: 'Deal', discount: '-30%' }),
])

// Suggestions in the "added to basket" panel; it shows the first two that aren't in the basket yet.
export const goesWellWith = cards([
  card('silicone-utensil-set'),
  card('stainless-steel-stockpot'),
  card('non-stick-frying-pan-28cm'),
  card('12-piece-dinner-set'),
  card('stainless-electric-kettle'),
])

// Wishlist count shown on the empty basket until wishlists exist.
export const wishlistCount = 8
