// Mock product reviews. Replace with Supabase queries in the backend phase.
import { useSyncExternalStore } from 'react'
import dinnerware from '../assets/images/dinnerware.png'
import dutchOven from '../assets/images/dutch-oven.png'
import fryingPan from '../assets/images/frying-pan.png'
import jollof from '../assets/images/review-photo-jollof.png'
import stove from '../assets/images/review-photo-stove.png'
import tumblers from '../assets/images/ribbed-tumblers.png'
import blackStockpot from '../assets/images/search-black-stockpot.png'
import utensilSet from '../assets/images/utensil-set.png'

export const ratingLabels = { 1: 'Poor', 2: 'Not great', 3: 'It’s okay', 4: 'Really good', 5: 'Excellent' }

export const reviewFilters = [
  { id: 'all', label: () => 'All', match: () => true, total: (s) => s.total },
  { id: 'photos', label: (s) => `With photos (${formatCount(s.photos)})`, match: (r) => r.photos.length > 0, total: (s) => s.photos },
  { id: '5', label: () => '5★', match: (r) => r.rating === 5, total: (s) => s.counts[5] },
  { id: '4', label: () => '4★', match: (r) => r.rating === 4, total: (s) => s.counts[4] },
  { id: 'low', label: () => '3★ and below', match: (r) => r.rating <= 3, total: (s) => s.counts[3] + s.counts[2] + s.counts[1] },
]

export const reviewSortOptions = [
  { id: 'helpful', label: 'Most helpful', compare: (a, b) => b.helpful - a.helpful },
  { id: 'newest', label: 'Newest', compare: (a, b) => b.date.localeCompare(a.date) },
  { id: 'highest', label: 'Highest rated', compare: (a, b) => b.rating - a.rating },
  { id: 'lowest', label: 'Lowest rated', compare: (a, b) => a.rating - b.rating },
]

export const formatCount = (count) => new Intl.NumberFormat('en-US').format(count)

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
// '2026-11-12' -> '12 Nov 2026'
export const formatReviewDate = (date) => dateFormat.format(new Date(`${date}T00:00:00Z`))

const review = (id, name, city, date, rating, body, helpful, photos = []) => ({ id, name, city, date, rating, body, helpful, photos, verified: true })

const wok = {
  // The design's wording for this product on the reviews screens.
  title: 'Honeycomb Stainless Wok',
  crumb: 'Honeycomb Wok',
  dialogName: 'Honeycomb Stainless Wok, 32cm',
  summary: { rating: 4.8, total: 1204, photos: 312, counts: { 5: 940, 4: 180, 3: 60, 2: 14, 1: 10 } },
  customerPhotos: [dutchOven, blackStockpot, fryingPan, utensilSet, dinnerware, tumblers],
  reviews: [
    review('wok-1', 'Akosua Mensah', 'Tema', '2026-11-12', 5, 'My fried rice has never been this good. Nothing sticks to the bottom anymore. Delivery to Tema was quick.', 24, [jollof, dutchOven, stove]),
    review('wok-2', 'Kwame Owusu', 'Kumasi', '2026-11-03', 5, 'Heavy, solid, worth every cedi. Paid with MoMo, super smooth.', 24, [stove]),
    review('wok-3', 'Efua Boateng', 'Accra', '2026-10-28', 5, 'Solid and easy to clean. Buying the stockpot next.', 24),
    review('wok-4', 'Esi Quaye', 'Takoradi', '2026-11-12', 5, 'Heavy, solid, worth every cedi. Paid with MoMo, super smooth.', 24, [jollof, dutchOven, stove]),
    review('wok-5', 'Kojo Asare', 'Kumasi', '2026-11-03', 5, 'Bought it for my mum in Kumasi, delivered in two days. She cooks palava sauce in it every Sunday now.', 24, [stove]),
    review('wok-6', 'Abena Darko', 'Accra', '2026-11-18', 4, 'Cooks beautifully and heats fast on gas. It is heavier than I expected, so I use two hands when it is full.', 19),
    review('wok-7', 'Yaw Boadu', 'Cape Coast', '2026-10-21', 5, 'The honeycomb surface really works. Eggs slide off with a little oil and it still looks new after a month.', 17, [jollof]),
    review('wok-8', 'Adwoa Sarpong', 'Tamale', '2026-10-15', 4, 'Good wok, even heat. Delivery to Tamale took five days, a bit longer than promised.', 12),
    review('wok-9', 'Nana Agyeman', 'Accra', '2026-10-09', 3, 'It cooks well but food does stick if the heat is too high. Take the time to season it first.', 9),
    review('wok-10', 'Mawuli Dotse', 'Ho', '2026-09-30', 5, 'Big enough for the whole family. Waakye stew, stir fry, everything goes in this one pan now.', 8, [stove, jollof]),
    review('wok-11', 'Serwaa Antwi', 'Kumasi', '2026-09-22', 2, 'The wok itself is fine but mine arrived with a small scratch on the handle. Support offered a swap.', 6),
    review('wok-12', 'Fiifi Mensah', 'Tema', '2026-09-14', 4, 'Solid build and easy to wash. I only wish it came with a lid.', 5),
  ],
}

const byProduct = { 'honeycomb-stainless-wok': wok }

// Reviews shown for products that have none of their own yet.
const genericReviews = [
  review('generic-1', 'Ama Owusu', 'Accra', '2026-11-20', 5, 'Exactly as pictured and well packed. Delivery in Accra came the next day.', 14),
  review('generic-2', 'Kofi Appiah', 'Kumasi', '2026-11-11', 5, 'Good quality for the price. Paid with MoMo and got updates all the way to my door.', 11),
  review('generic-3', 'Akua Frimpong', 'Tema', '2026-11-02', 4, 'Does the job well and feels sturdy. The box was a little dented but the item was fine.', 7),
  review('generic-4', 'Yaa Asantewaa', 'Takoradi', '2026-10-24', 5, 'I use it almost every day now. Would buy from HOME & CO. again.', 6),
  review('generic-5', 'Kwesi Arthur', 'Cape Coast', '2026-10-13', 3, 'It is okay. Smaller than I imagined, so check the measurements before you order.', 4),
  review('generic-6', 'Adjoa Nyarko', 'Accra', '2026-10-05', 4, 'Easy to clean and looks nice in my kitchen. Delivery took three days.', 2),
]

// Spreads a product's review count over the five star levels.
const spreadCounts = (total) => {
  const shares = { 4: 0.15, 3: 0.04, 2: 0.02, 1: 0.01 }
  const counts = {}
  let rest = total
  for (const stars of [4, 3, 2, 1]) {
    counts[stars] = Math.round(total * shares[stars])
    rest -= counts[stars]
  }
  counts[5] = Math.max(rest, 0)
  return counts
}

// Everything the reviews screens need for one product from data/products.js.
export function getReviews(product) {
  const own = byProduct[product.slug]
  if (own) return own
  const reviews = genericReviews.map((item) => ({ ...item, id: `${product.slug}-${item.id}` }))
  return {
    title: product.name,
    crumb: product.shortName ?? product.name,
    dialogName: product.name,
    summary: { rating: product.rating, total: product.reviews, photos: 0, counts: spreadCounts(product.reviews) },
    customerPhotos: [],
    reviews,
  }
}

// The order the review is written for (shown in the review form).
export const reviewOrder = { delivered: '26 Nov', number: 'HC-10482' }

// Reviews written in this session, newest first, kept in memory only.
let submitted = {}
const none = []
const listeners = new Set()

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function addReview(slug, { name, rating, body, photos }) {
  const entry = {
    id: `mine-${Date.now()}`,
    name: name || 'HOME & CO. customer',
    city: '',
    date: new Date().toISOString().slice(0, 10),
    rating,
    body,
    photos,
    helpful: 0,
    verified: false,
    pending: true,
  }
  submitted = { ...submitted, [slug]: [entry, ...(submitted[slug] ?? none)] }
  listeners.forEach((listener) => listener())
}

export function useSubmittedReviews(slug) {
  return useSyncExternalStore(subscribe, () => submitted[slug] ?? none)
}
