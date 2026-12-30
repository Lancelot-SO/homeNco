// Search helpers and navigation menus. The products searched come from the database.
import { catalogueProducts } from './catalogue'
import airFryer from '../assets/images/air-fryer.png'
import dinnerware from '../assets/images/dinnerware.png'
import dutchOven from '../assets/images/dutch-oven.png'
import storageGlasses from '../assets/images/search-storage-glasses.png'
import utensilSet from '../assets/images/utensil-set.png'

// The catalogue as the search pages use it, most reviewed first. `keywords` are extra search terms that are not in the name.
export const catalogue = catalogueProducts().map((product) => ({
  slug: product.slug,
  name: product.name,
  category: product.category,
  rating: product.rating,
  reviews: product.reviews,
  price: product.price,
  oldPrice: product.oldPrice,
  tag: product.isNew ? 'New' : undefined,
  discount: product.oldPrice ? `-${Math.round((1 - product.price / product.oldPrice) * 100)}%` : undefined,
  image: product.photo.src,
  inStock: product.inStock,
  sameDay: product.sameDay,
  keywords: product.keywords,
}))

export const recentSearches = ['air fryer', 'dinner set', 'kettle']
export const popularCategories = ['Woks', 'Air fryers', 'Blenders', 'Dinner sets', 'Kettles', 'Storage']

// Phrases offered as query suggestions while typing.
const phrases = [
  'wok set of 4', 'wok 32cm', 'wok with lid', 'non-stick wok', 'woks under GHS 500',
  'air fryer', 'air fryer 5.5L', 'blender', 'electric kettle', 'stockpot', 'cast iron stockpot',
  'frying pan', 'non-stick frying pan', 'dinner set', 'dinner set 12-piece', 'knife block',
  'utensil set', 'storage jars', 'pressure cooker', 'cookware sets',
]

const stem = (word) => (word.length > 3 ? word.replace(/s$/, '') : word)
const words = (text) => text.toLowerCase().split(/[^a-z0-9.]+/).filter(Boolean).map(stem)
const haystack = (product) => words(`${product.name} ${product.fullName ?? ''} ${product.category} ${product.keywords}`)

// Every word of the query has to start a word of the product (plurals ignored).
export function searchProducts(query) {
  const terms = words(query)
  if (!terms.length) return []
  return catalogue.filter((product) => {
    const hay = haystack(product)
    return terms.every((term) => hay.some((word) => word.startsWith(term)))
  })
}

export function suggestPhrases(query, limit = 4) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return phrases.filter((phrase) => phrase.toLowerCase().includes(q)).slice(0, limit)
}

// Splits a phrase around the typed text so the match can be emphasised: [before, match, after].
export function splitMatch(phrase, query) {
  const index = phrase.toLowerCase().indexOf(query.trim().toLowerCase())
  if (index < 0 || !query.trim()) return [phrase, '', '']
  const end = index + query.trim().length
  return [phrase.slice(0, index), phrase.slice(index, end), phrase.slice(end)]
}

// Category and brand chips related to the matching products.
export function relatedChips(products) {
  const chips = []
  const add = (label, query = label) => chips.push({ label, query })
  if (products.some((product) => haystack(product).includes('wok'))) add('Woks')
  if (products.some((product) => product.category === 'Cookware')) {
    add('Cookware sets')
    add('Frying pans')
  }
  for (const category of new Set(products.map((product) => product.category))) add(`HOME & CO. ${category.toLowerCase()}`, category)
  return chips.slice(0, 4)
}

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const current = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = current
    }
  }
  return row[b.length]
}

const vocabulary = [...new Set(catalogue.flatMap((product) => `${product.name} ${product.keywords}`.toLowerCase().split(/[^a-z]+/)))].filter((word) => word.length > 3)

// "Did you mean" for a query without results: fixes near-miss spellings word by word.
export function correctSpelling(query) {
  const fixed = query.trim().toLowerCase().split(/\s+/).map((word) => {
    if (word.length < 4 || vocabulary.includes(word)) return word
    const closest = vocabulary.map((candidate) => [editDistance(word, candidate), candidate]).sort((a, b) => a[0] - b[0])[0]
    return closest[0] <= 2 ? closest[1] : word
  }).join(' ')
  if (fixed === query.trim().toLowerCase()) return null
  const count = searchProducts(fixed).length
  return count ? { query: fixed, count } : null
}

export const youMightLike = ['honeycomb-stainless-wok', 'digital-air-fryer', 'stainless-electric-kettle', '12-piece-dinner-set'].map((slug) =>
  catalogue.find((product) => product.slug === slug),
).filter(Boolean)

const toSlug = (label) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const countIn = (slug) => catalogueProducts().filter((product) => product.categorySlug === slug).length
const menuCategory = (slug, name, image, types) => ({
  name,
  count: countIn(slug),
  image,
  to: `/categories/${slug}`,
  links: types.map((label) => ({ label, to: `/categories/${slug}?type=${toSlug(label)}` })),
})

// Shop menu: columns of the desktop mega menu and rows of the mobile menu.
export const shopMenu = [
  menuCategory('cookware', 'Cookware', dutchOven, ['Woks', 'Stockpots', 'Frying pans', 'Saucepans', 'Cookware sets', 'Bakeware']),
  menuCategory('kitchen-appliances', 'Kitchen appliances', airFryer, ['Air fryers', 'Blenders', 'Kettles', 'Rice cookers', 'Mixers', 'Toasters']),
  menuCategory('utensils-tools', 'Utensils & tools', utensilSet, ['Utensil sets', 'Knives & blocks', 'Chopping boards', 'Graters & peelers']),
  menuCategory('dining-tableware', 'Dining & tableware', dinnerware, ['Dinner sets', 'Glasses & tumblers', 'Cutlery', 'Serving bowls']),
  { ...menuCategory('storage-organisation', 'Storage', storageGlasses, ['Food containers', 'Jars & canisters', 'Laundry baskets', 'Shelving']), mobileName: 'Storage & organisation' },
]

export const menuPromo = { label: 'Deal of the week', title: 'Air Fryer 5.5L · GHS 899', image: airFryer, to: '/deals' }
export const menuDeal = { label: 'Kitchen Appliance Week', title: 'Up to 30% off · ends Sunday', to: '/deals' }

export const menuLinks = [
  { label: 'New arrivals', to: '/new-arrivals' },
  { label: 'Opening soon', to: '/coming-soon' },
  { label: 'Best sellers', to: '/collections/best-sellers' },
  { label: 'Track your order', to: '/track-order' },
  { label: 'Help & FAQs', to: '/faqs' },
  { label: 'About us', to: '/about' },
  { label: 'Delivery information', to: '/delivery' },
  { label: 'Returns & refunds', to: '/returns' },
  { label: 'Privacy policy', to: '/privacy' },
  { label: 'Terms & conditions', to: '/terms' },
  { label: 'Contact us', to: '/contact' },
]
