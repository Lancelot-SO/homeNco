// Product reviews, read from and written to Supabase (public.reviews, photos in the `review-photos` bucket).
// Anyone reads the approved ones; a signed-in shopper also gets their own that are still being checked.
import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../../shared/lib/supabase'

export const ratingLabels = { 1: 'Poor', 2: 'Not great', 3: 'It’s okay', 4: 'Really good', 5: 'Excellent' }

export const reviewFilters = [
  { id: 'all', label: () => 'All', match: () => true, total: (s) => s.total },
  { id: 'photos', label: (s) => `With photos (${formatCount(s.photos)})`, match: (r) => r.photos.length > 0, total: (s) => s.photos },
  { id: '5', label: () => '5★', match: (r) => r.rating === 5, total: (s) => s.counts[5] },
  { id: '4', label: () => '4★', match: (r) => r.rating === 4, total: (s) => s.counts[4] },
  { id: 'low', label: () => '3★ and below', match: (r) => r.rating <= 3, total: (s) => s.counts[3] + s.counts[2] + s.counts[1] },
]

export const reviewSortOptions = [
  { id: 'newest', label: 'Newest', compare: (a, b) => b.at.localeCompare(a.at) },
  { id: 'highest', label: 'Highest rated', compare: (a, b) => b.rating - a.rating || b.at.localeCompare(a.at) },
  { id: 'lowest', label: 'Lowest rated', compare: (a, b) => a.rating - b.rating || b.at.localeCompare(a.at) },
]

export const formatCount = (count) => new Intl.NumberFormat('en-US').format(count)

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
// '2026-11-12' -> '12 Nov 2026'
export const formatReviewDate = (date) => dateFormat.format(new Date(`${date}T00:00:00Z`))

const photoUrl = (path) => supabase.storage.from('review-photos').getPublicUrl(path).data.publicUrl

// review: { id, name, date ('2026-11-12'), at, rating, body, photos: [url], reply?, featured, pending }
const toReview = (row) => ({
  id: row.id,
  name: row.author_name,
  city: '',
  date: row.created_at.slice(0, 10),
  at: row.created_at,
  rating: row.rating,
  body: [row.title, row.body].filter(Boolean).join('. '),
  photos: (row.photos ?? []).map(photoUrl),
  reply: row.reply ?? undefined,
  featured: row.is_featured,
  pending: row.status !== 'approved',
})

const columns = 'id, author_name, rating, title, body, photos, status, reply, is_featured, created_at'

// By product id: { status: 'loading' | 'ready', reviews }. Read once per visit, and again after the shopper writes one.
let state = {}
const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const set = (productId, entry) => {
  state = { ...state, [productId]: entry }
  listeners.forEach((listener) => listener())
}

async function read(productId) {
  // A rejected review is shown to nobody, its writer included.
  const { data, error } = await supabase.from('reviews').select(columns).eq('product_id', productId).neq('status', 'rejected').order('created_at', { ascending: false }).limit(500)
  set(productId, { status: 'ready', reviews: error ? [] : data.map(toReview) })
}

const loading = { status: 'loading', reviews: [] }

// Everything the reviews screens need for one catalogue product:
// { loading, title, crumb, dialogName, summary: { rating, total, photos, counts }, customerPhotos: [url], reviews }
// The shopper's own review that is still being checked is listed first and left out of the figures.
export function useReviews(product) {
  const entry = useSyncExternalStore(subscribe, () => state[product.id] ?? loading)
  useEffect(() => {
    if (!state[product.id]) {
      state = { ...state, [product.id]: loading }
      read(product.id)
    }
  }, [product.id])

  const live = entry.reviews.filter((review) => !review.pending)
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  live.forEach((review) => (counts[review.rating] += 1))
  const rating = live.length ? Math.round((live.reduce((sum, review) => sum + review.rating, 0) / live.length) * 10) / 10 : 0
  return {
    loading: entry.status === 'loading',
    title: product.name,
    crumb: product.shortName ?? product.name,
    dialogName: product.name,
    summary: { rating, total: live.length, photos: live.filter((review) => review.photos.length > 0).length, counts },
    customerPhotos: live.flatMap((review) => review.photos).slice(0, 6),
    reviews: live,
    mine: entry.reviews.filter((review) => review.pending),
  }
}

// Sends a signed-in shopper's review for checking: { rating, body, name, files: [File] }.
// Resolves to {} or { error: 'message for the shopper' }.
export async function addReview(product, { name, rating, body, files = [] }) {
  const { data: auth } = await supabase.auth.getUser()
  const user = auth?.user
  if (!user) return { error: 'Sign in to write a review.' }
  const photos = []
  for (const [index, file] of files.entries()) {
    const extension = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
    const path = `${user.id}/${product.id}-${Date.now()}-${index}.${extension || 'jpg'}`
    const { error } = await supabase.storage.from('review-photos').upload(path, file, { contentType: file.type })
    if (error) return { error: 'A photo couldn’t be uploaded. Try a smaller picture, or send the review without it.' }
    photos.push(path)
  }
  const { error } = await supabase.from('reviews').insert({ product_id: product.id, user_id: user.id, author_name: name || user.user_metadata?.full_name || 'HOME & CO. customer', rating, body, photos })
  if (error) return { error: 'Your review couldn’t be sent. Check your connection and try again.' }
  await read(product.id)
  return {}
}

// The reviews staff chose to feature, newest first, for the homepage: [{ id, name, rating, body, product }].
export async function loadFeaturedReviews(limit = 6) {
  const { data, error } = await supabase.from('reviews').select(`${columns}, product:products(name)`).eq('status', 'approved').eq('is_featured', true).order('created_at', { ascending: false }).limit(limit)
  return error ? [] : data.map((row) => ({ ...toReview(row), product: row.product?.name ?? '' }))
}
