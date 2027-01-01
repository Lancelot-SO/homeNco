// Content for the Deals, New arrivals, Collection, Shop and category pages.
// The products come from the database, and so do the collections staff build in the admin (Products → Collections).
import airFryer from '../assets/images/air-fryer.png'
import heroCookware from '../assets/images/category-hero-cookware.png'
import thumbAll from '../assets/images/chip-thumb-all.png'
import thumbAppliances from '../assets/images/chip-thumb-appliances.png'
import thumbCookware from '../assets/images/chip-thumb-cookware.png'
import thumbDining from '../assets/images/chip-thumb-dining.png'
import thumbStorage from '../assets/images/chip-thumb-storage.png'
import dinnerware from '../assets/images/dinnerware.png'
import dutchOven from '../assets/images/dutch-oven.png'
import lifestyleCooking from '../assets/images/lifestyle-cooking.png'
import heroBlender from '../assets/images/listing-hero-blender.png'
import utensilSetDark from '../assets/images/utensil-set-collection.png'
import { bundleLine, bundleOffer, bundles as shopBundles } from './bundles'
import { catalogueCategories, catalogueCollections, catalogueProducts } from './catalogue'

// The brand filter uses short ids; the catalogue stores the brand's name. A product without a brand is the shop's own.
const ownBrand = 'HOME & CO. Essentials'
const brandIds = { [ownBrand]: 'essentials' }
const slugOf = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const brandIdOf = (name) => brandIds[name] ?? slugOf(name)
// Filter group for a product that has none set yet.
const typeOfCategory = { Cookware: 'pots-woks', Appliances: 'appliances', Utensils: 'utensils', Dining: 'dining', Storage: 'storage-home', Home: 'storage-home' }

// A catalogue product as the listing pages use it. `type`, `brand`, `hob`, `features`, `colour` and `size` feed
// the filter panel; `addedDaysAgo` feeds the sort options; `text` and `options` are shown in the quick view.
const toListing = (product) => ({
  slug: product.slug,
  name: product.name,
  category: product.category,
  categorySlug: product.categorySlug,
  type: product.type ?? typeOfCategory[product.category] ?? product.categorySlug,
  price: product.price,
  oldPrice: product.oldPrice,
  rating: product.rating,
  reviews: product.reviews,
  photo: product.photo,
  brand: brandIdOf(product.brand ?? ownBrand),
  hob: product.hob,
  features: product.features,
  colour: product.colour,
  size: product.size,
  inStock: product.inStock,
  sameDay: product.sameDay,
  addedDaysAgo: product.addedDaysAgo,
  tag: product.isNew ? 'New' : undefined,
  text: product.summary,
  options: product.sizes,
})

const catalogue = Object.fromEntries(catalogueProducts().map((product) => [product.slug, toListing(product)]))
const imageOf = (slug) => catalogue[slug]?.photo.src

// Every listing product, for pages that look products up by slug.
export const listingCatalogue = Object.values(catalogue)

const discountOf = (item) => (item.oldPrice ? `-${Math.round((1 - item.price / item.oldPrice) * 100)}%` : undefined)

// Picks a catalogue product, optionally overriding how one page presents it (a tag, a different photo).
// Prices always come from the catalogue. A product that is no longer in the catalogue gives null.
const pick = (slug, overrides = {}) => {
  if (!catalogue[slug]) return null
  const item = { ...catalogue[slug], ...overrides }
  return { ...item, discount: discountOf(item) }
}

/* ---------- Filter panel options ---------- */

// The slider reaches the dearest product, so "any price" never hides one.
const dearest = Math.max(0, ...listingCatalogue.map((item) => item.price))
export const priceBounds = { min: 0, max: Math.max(1500, Math.ceil(dearest / 50) * 50), step: 50 }

// The filter panel only offers what the catalogue holds: a value no product has is left out, and a value
// without a label here (a category or brand added in the admin) still appears, named after itself.
const valuesOf = (field) => [...new Set(listingCatalogue.flatMap((item) => [].concat(item[field] ?? [])))]
const titleOf = (id) => {
  const words = String(id).replace(/-/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
const offered = (field, known, labelOf = titleOf) => {
  const present = valuesOf(field)
  return [...known.filter((option) => present.includes(option.id)), ...present.filter((id) => !known.some((option) => option.id === id)).sort().map((id) => ({ id, label: labelOf(id) }))]
}

const categoryNames = Object.fromEntries(catalogueProducts().map((product) => [product.categorySlug, product.category]))
const brandNames = Object.fromEntries(catalogueProducts().map((product) => [brandIdOf(product.brand ?? ownBrand), product.brand ?? ownBrand]))
const hobOptions = offered('hob', [
  { id: 'gas', label: 'Gas' },
  { id: 'electric', label: 'Electric' },
  { id: 'induction', label: 'Induction' },
  { id: 'ceramic', label: 'Ceramic' },
  { id: 'oven-safe', label: 'Oven safe' },
])
const sizeOptions = offered('size', []).sort((a, b) => parseFloat(a.id) - parseFloat(b.id) || a.id.localeCompare(b.id))

export const filterOptions = {
  category: offered(
    'type',
    [
      { id: 'pots-woks', label: 'Pots & woks' },
      { id: 'appliances', label: 'Appliances' },
      { id: 'saucepans', label: 'Saucepans' },
      { id: 'pressure-cookers', label: 'Pressure cookers' },
      { id: 'bakeware', label: 'Bakeware' },
      { id: 'utensils', label: 'Utensils & tools' },
      { id: 'dining', label: 'Dining' },
      { id: 'storage-home', label: 'Storage & home' },
    ],
    (id) => categoryNames[id] ?? titleOf(id),
  ),
  brand: offered('brand', [{ id: 'essentials', label: ownBrand }], (id) => brandNames[id] ?? titleOf(id)),
  pricePresets: [
    { id: 'any', label: 'Any price', range: [priceBounds.min, priceBounds.max] },
    { id: 'under-200', label: 'Under GHS 200', range: [priceBounds.min, 200] },
    { id: '200-500', label: 'GHS 200 – 500', range: [200, 500] },
    { id: '500-1000', label: 'GHS 500 – 1,000', range: [500, 1000] },
  ],
  // `min` is the lowest average rating that still shows as that many stars.
  rating: [
    { id: 5, label: '★★★★★  only', chip: '5★ only', min: 4.8 },
    { id: 4, label: '★★★★☆  & up', chip: '4★ & up', min: 4 },
  ],
  hob: hobOptions,
  features: offered('features', [
    { id: 'non-stick', label: 'Non-stick' },
    { id: 'dishwasher-safe', label: 'Dishwasher safe' },
    { id: 'lid-included', label: 'Lid included' },
  ]),
  // A colour without a swatch here shows as a neutral dot, still named on hover.
  colour: offered('colour', [
    { id: 'white', label: 'White', hex: '#f5f5f5' },
    { id: 'black', label: 'Black', hex: '#111111' },
    { id: 'charcoal', label: 'Charcoal', hex: '#36383b' },
    { id: 'red', label: 'Red', hex: '#b42318' },
    { id: 'silver', label: 'Silver', hex: '#b3b3b3' },
  ]).map((colour) => ({ hex: '#d9d6d0', ...colour })),
  size: sizeOptions.map((size) => ({ ...size, label: size.id })),
  // Choices in the mobile "Filter & sort" sheet. sort/price/size/hob follow the design; moreGroups reuse the desktop options.
  sheet: {
    sort: ['best-selling', 'price-asc', 'price-desc', 'newest', 'top-rated'],
    price: [
      { id: 'under-200', label: 'Under 200', range: [priceBounds.min, 200] },
      { id: '200-500', label: '200 – 500', range: [200, 500] },
      { id: '500-1000', label: '500 – 1,000', range: [500, 1000] },
      { id: '1000-plus', label: '1,000+', range: [1000, priceBounds.max] },
    ],
    size: sizeOptions.map((size) => size.id),
    hob: hobOptions.map((option) => option.id),
    moreGroups: [
      { id: 'category', label: 'Category' },
      { id: 'brand', label: 'Brand' },
      { id: 'features', label: 'Features' },
      { id: 'colour', label: 'Colour' },
    ],
    toggles: ['inStock', 'sameDay', 'onSale'],
  },
  toggles: [
    { id: 'inStock', label: 'In stock only', chip: 'In stock' },
    { id: 'sameDay', label: 'Same-day delivery (Accra)', chip: 'Same-day delivery' },
    { id: 'onSale', label: 'On sale', chip: 'On sale' },
  ],
}

export const sortOptions = [
  // Each listing is stored best seller first; `rank` is that position.
  { id: 'best-selling', label: 'Best selling', compare: (a, b) => a.rank - b.rank },
  { id: 'newest', label: 'Newest', compare: (a, b) => a.addedDaysAgo - b.addedDaysAgo },
  { id: 'price-asc', label: 'Price: low to high', compare: (a, b) => a.price - b.price },
  { id: 'price-desc', label: 'Price: high to low', compare: (a, b) => b.price - a.price },
  { id: 'top-rated', label: 'Top rated', compare: (a, b) => b.rating - a.rating || b.reviews - a.reviews },
]

/* ---------- Bundles ---------- */

// The bundles as cards, priced with each item's default option. `line` is what "Add bundle" puts in the basket.
export const bundles = shopBundles.map((bundle) => {
  const offer = bundleOffer(bundle)
  return { slug: bundle.slug, name: bundle.name, text: bundle.description, price: offer.price, oldPrice: offer.total, saving: `${bundle.percent}%`, image: bundle.items[0].photo.src, inStock: offer.inStock, line: bundleLine(bundle, offer) }
})

// The bundle tile placed among a listing's products; none when the shop has no bundle.
const bundlePromo = bundles[0] ? { bundle: bundles[0], image: lifestyleCooking } : null

/* ---------- 1.4 Deals ---------- */

// The sale ends at midnight on the coming Sunday.
export const dealsEndTime = (now = new Date()) => {
  const end = new Date(now)
  end.setHours(24, 0, 0, 0)
  while (end.getDay() !== 1) end.setDate(end.getDate() + 1)
  return end
}

export const dealsHero = {
  tag: 'Kitchen Appliance Week',
  title: 'Big Kitchen Savings,',
  highlight: 'Up to 30% Off.',
  text: 'Air fryers, blenders, kettles and rice cookers. Ends Sunday at midnight.',
  image: airFryer,
}

// Every discounted product: the featured ones first, then the rest.
const featuredDeals = [
  pick('digital-air-fryer', { tag: 'Deal' }),
  pick('stainless-electric-kettle', { tag: 'Deal' }),
  pick('electric-rice-cooker', { tag: 'Ending soon', endingSoon: true }),
  pick('non-stick-frying-pan-28cm'),
  pick('6-piece-knife-block'),
  pick('ribbed-tumblers-set-of-4'),
  pick('silicone-utensil-set'),
].filter(Boolean)

export const deals = [
  ...featuredDeals,
  ...Object.keys(catalogue).filter((slug) => !featuredDeals.some((item) => item.slug === slug)).map((slug) => pick(slug)),
].filter((item) => item.oldPrice)

export const dealTabs = [
  { id: 'all', label: 'All deals', mobileLabel: 'All', match: () => true },
  { id: 'appliances', label: 'Appliances', match: (item) => item.category === 'Appliances' },
  { id: 'cookware', label: 'Cookware', match: (item) => item.category === 'Cookware' },
  { id: 'bundles', label: 'Bundles', bundlesOnly: true },
  { id: 'under-300', label: 'Under GHS 300', match: (item) => item.price < 300 },
  { id: 'ending-soon', label: 'Ending soon', match: (item) => Boolean(item.endingSoon) },
]

/* ---------- 1.11 New arrivals and 1.13 Collection ---------- */

const byCategory = (category) => (item) => item.category === category

const categoryQuickFilters = [
  { id: 'appliances', label: 'Appliances', thumb: thumbAppliances, match: byCategory('Appliances') },
  { id: 'cookware', label: 'Cookware', thumb: thumbCookware, match: byCategory('Cookware') },
  { id: 'dining', label: 'Dining', thumb: thumbDining, match: byCategory('Dining') },
  { id: 'storage', label: 'Storage', thumb: thumbStorage, match: (item) => item.type === 'storage-home' },
]

const newTag = { tag: 'New' }
const ranked = (products) => products.filter(Boolean).map((item, rank) => ({ ...item, rank }))
const storedCollection = (slug) => catalogueCollections().find((collection) => collection.slug === slug)

export const newArrivalsListing = {
  title: 'Fresh Finds,',
  highlight: 'Just Landed.',
  mobileTitle: 'New arrivals',
  breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: 'New arrivals' }],
  subtitle: (count) => `${count} new products`,
  mobileSubtitle: (count) => `${count} new`,
  image: heroBlender,
  quickFilters: [
    { id: 'all', label: 'All new', mobileLabel: 'All', thumb: thumbAll, match: () => true },
    { id: 'this-week', label: 'This week', thumb: thumbCookware, match: (item) => item.addedDaysAgo <= 7 },
    ...categoryQuickFilters,
  ],
  promo: bundlePromo,
  // The admin's "New arrivals" collection when it has products; otherwise whatever was added most recently.
  products: ranked(
    (storedCollection('new-arrivals')?.products.length
      ? storedCollection('new-arrivals').products.map((slug) => pick(slug))
      : [...listingCatalogue].sort((a, b) => a.addedDaysAgo - b.addedDaysAgo).slice(0, 24).map((item) => pick(item.slug))
    ).map((item) => item && (item.addedDaysAgo <= 14 ? { ...item, ...newTag } : item)),
  ),
}

const upgradeYourKitchen = {
  slug: 'upgrade-your-kitchen',
  title: 'Upgrade Your',
  highlight: 'Kitchen.',
  mobileTitle: 'Upgrade your kitchen',
  breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Collections' }, { label: 'Upgrade Your Kitchen' }],
  subtitle: (count) => `Appliances and cookware that make everyday cooking easier · ${count} products`,
  mobileSubtitle: (count) => `${count} products`,
  image: heroBlender,
  quickFilters: [
    { id: 'all', label: 'All', thumb: thumbAll, match: () => true },
    { id: 'under-500', label: 'Under GHS 500', thumb: thumbCookware, match: (item) => item.price < 500 },
    ...categoryQuickFilters,
  ],
  promo: bundlePromo,
  products: ranked([
    pick('honeycomb-stainless-wok', { tag: 'Best seller' }),
    pick('stainless-steel-stockpot'),
    pick('stainless-stockpot-28cm', newTag),
    pick('non-stick-frying-pan-28cm', { tag: 'Hot deal' }),
    pick('kosdecor-mint-cookware-set'),
    pick('stainless-stockpot-32cm', { tag: 'Family size' }),
    pick('stainless-stockpot-20cm'),
    pick('honeycomb-stainless-wok-36cm', { tag: 'Best seller' }),
    pick('non-stick-frying-pan-24cm'),
    pick('silicone-utensil-set', { tag: 'Pairs well', photo: { src: utensilSetDark, blend: true } }),
    pick('digital-air-fryer'),
    pick('stainless-electric-kettle'),
    pick('electric-rice-cooker'),
    pick('glass-jug-blender'),
    pick('sonifer-stainless-blender'),
    pick('ribbed-tumblers-set-of-4'),
    pick('storage-jars-set-of-3'),
    pick('6-piece-knife-block'),
  ]),
}

// A collection from the admin as a listing page.
const collectionListing = (collection) => ({
  slug: collection.slug,
  title: collection.name,
  mobileTitle: collection.name,
  breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Collections' }, { label: collection.name }],
  subtitle: (count) => `${collection.description && collection.description !== collection.name ? `${collection.description} · ` : ''}${count} products`,
  mobileSubtitle: (count) => `${count} products`,
  image: heroBlender,
  quickFilters: [
    { id: 'all', label: 'All', thumb: thumbAll, match: () => true },
    { id: 'under-500', label: 'Under GHS 500', thumb: thumbCookware, match: (item) => item.price < 500 },
    ...categoryQuickFilters,
  ],
  products: ranked(collection.products.map((slug) => pick(slug))),
})

// By slug. "Upgrade your kitchen" keeps its designed page unless staff make a collection with that slug.
export const collections = { [upgradeYourKitchen.slug]: upgradeYourKitchen, ...Object.fromEntries(catalogueCollections().map((collection) => [collection.slug, collectionListing(collection)])) }

/* ---------- 2.1 Category listings and Shop ---------- */

const everything = Object.values(catalogue).map((item) => pick(item.slug))
const byPopularity = (products) => ranked([...products].sort((a, b) => b.reviews - a.reviews))
const named = (pattern) => (item) => pattern.test(item.name)

// Quick-filter ids are the slugs used by the `?type=` links on the Categories page and in the menus.
const cookware = {
  slug: 'cookware',
  title: 'Cookware',
  highlight: 'Built to Last.',
  mobileTitle: 'Cookware',
  breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: 'Cookware' }],
  subtitle: (count) => `${count} pots, pans, woks and stockpots made for everyday Ghanaian cooking.`,
  mobileSubtitle: (count) => `${count} products`,
  image: heroCookware,
  mobileImage: dutchOven,
  // The desktop banner leaves room on the right for the "Save this search" button.
  imageInset: true,
  saveSearch: true,
  quickFilters: [
    { id: 'all', label: 'All cookware', mobileLabel: 'All', thumb: thumbAll, match: () => true },
    { id: 'woks', label: 'Woks', thumb: thumbCookware, match: named(/wok/i) },
    { id: 'frying-pans', label: 'Frying pans', thumb: thumbAppliances, match: named(/frying pan/i) },
    { id: 'stockpots', label: 'Stockpots', thumb: thumbCookware, match: named(/stockpot/i) },
    { id: 'cookware-sets', label: 'Cookware sets', thumb: thumbDining, match: (item) => item.category === 'Cookware' && /\bset\b/i.test(item.name) },
    { id: 'utensils', label: 'Utensils', thumb: thumbStorage, match: byCategory('Utensils') },
  ],
  promo: bundlePromo,
  products: ranked([
    pick('honeycomb-stainless-wok', { tag: 'Best seller' }),
    pick('stainless-steel-stockpot'),
    pick('stainless-stockpot-28cm', newTag),
    pick('non-stick-frying-pan-28cm', { tag: 'Hot deal' }),
    pick('kosdecor-mint-cookware-set'),
    pick('stainless-stockpot-32cm', { tag: 'Family size' }),
    pick('stainless-stockpot-20cm'),
    pick('honeycomb-stainless-wok-36cm', { tag: 'Best seller' }),
    pick('non-stick-frying-pan-24cm'),
    pick('silicone-utensil-set', { tag: 'Pairs well', photo: { src: utensilSetDark, blend: true } }),
    pick('honeycomb-wok-set', newTag),
    pick('cast-iron-cookware-set'),
  ]),
}

// A listing for one of the smaller categories. `types` become the quick filters; ones with no products are left out.
const categoryListing = ({ slug, name, title, highlight, subtitle, image, match, types }) => {
  const products = byPopularity(everything.filter(match))
  const quickFilters = types
    .map(([label, pattern]) => ({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label, match: named(pattern) }))
    .map((filter) => ({ ...filter, thumb: products.find(filter.match)?.photo.src }))
    .filter((filter) => filter.thumb)
  return {
    slug,
    title,
    highlight,
    mobileTitle: name,
    breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: name }],
    subtitle,
    mobileSubtitle: (count) => `${count} ${count === 1 ? 'product' : 'products'}`,
    image,
    quickFilters: [{ id: 'all', label: `All ${name.toLowerCase()}`, mobileLabel: 'All', thumb: thumbAll, match: () => true }, ...quickFilters],
    products,
  }
}

const appliances = categoryListing({
  slug: 'kitchen-appliances',
  name: 'Appliances',
  title: 'Kitchen Appliances',
  highlight: 'Made Easy.',
  subtitle: (count) => `${count} air fryers, blenders, kettles and cookers for faster everyday cooking.`,
  image: heroBlender,
  match: byCategory('Appliances'),
  types: [['Air fryers', /air fryer/i], ['Blenders', /blender/i], ['Kettles', /kettle/i], ['Rice cookers', /rice cooker/i], ['Juicers', /juicer/i]],
})

const utensils = categoryListing({
  slug: 'utensils-tools',
  name: 'Utensils & tools',
  title: 'Utensils & Tools',
  highlight: 'For Every Task.',
  subtitle: (count) => `${count} utensil sets, knives and gadgets that make prep quicker.`,
  image: imageOf('silicone-utensil-set'),
  match: byCategory('Utensils'),
  types: [['Utensil sets', /utensil set/i], ['Knives', /knife/i], ['Boards', /board/i], ['Gadgets', /chopper|grater/i]],
})

const dining = categoryListing({
  slug: 'dining-tableware',
  name: 'Dining',
  title: 'Dining & Tableware',
  highlight: 'Set the Table.',
  subtitle: (count) => `${count} dinner sets and glasses for everyday meals and guests.`,
  image: dinnerware,
  match: byCategory('Dining'),
  types: [['Dinner sets', /dinner set/i], ['Glasses', /tumbler|glass/i], ['Cutlery', /cutlery/i], ['Serveware', /serv/i]],
})

const storage = categoryListing({
  slug: 'storage-organisation',
  name: 'Storage',
  title: 'Storage & Organisation',
  highlight: 'Neat and Tidy.',
  subtitle: (count) => `${count} jars, containers and helpers that keep the home in order.`,
  image: imageOf('storage-jars-set-of-3'),
  match: (item) => item.type === 'storage-home',
  types: [['Containers', /container/i], ['Jars', /jar/i], ['Laundry baskets', /basket/i], ['Shelving', /shel|stool/i]],
})

const knives = categoryListing({
  slug: 'knives-blocks',
  name: 'Knives',
  title: 'Knives & Blocks',
  highlight: 'Stay Sharp.',
  subtitle: (count) => `${count} ${count === 1 ? 'knife set' : 'knife sets'} for clean, confident prep.`,
  image: imageOf('6-piece-knife-block'),
  match: named(/knife/i),
  types: [['Knife blocks', /knife block/i], ['Chef’s knives', /chef/i], ['Sharpeners', /sharpen/i]],
})

export const shopListing = {
  slug: 'shop',
  title: 'Shop All',
  highlight: 'Kitchen & Home.',
  mobileTitle: 'Shop all',
  breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Shop' }],
  subtitle: (count) => `${count} products for cooking, dining and the home · free delivery in Accra over GHS 500`,
  mobileSubtitle: (count) => `${count} products`,
  image: heroBlender,
  quickFilters: [
    { id: 'all', label: 'All products', mobileLabel: 'All', thumb: thumbAll, match: () => true },
    ...categoryQuickFilters,
    { id: 'utensils', label: 'Utensils', thumb: imageOf('silicone-utensil-set'), match: byCategory('Utensils') },
  ],
  promo: bundlePromo,
  products: byPopularity(everything),
}

// Keyed by the category slugs used on the Categories page and on the home page.
const featuredCategoryListings = {
  cookware,
  'pots-pans': cookware,
  'kitchen-appliances': appliances,
  'utensils-tools': utensils,
  'cutlery-utensils': utensils,
  'cooking-tools': utensils,
  'dining-tableware': dining,
  'plates-dinnerware': dining,
  'storage-organisation': storage,
  'storage-containers': storage,
  'knives-blocks': knives,
}

// Categories added in the admin get a plain listing of their own.
const plainCategoryListings = Object.fromEntries(
  catalogueCategories()
    .filter((category) => !featuredCategoryListings[category.slug])
    .map((category) => [
      category.slug,
      categoryListing({
        slug: category.slug,
        name: category.name,
        title: category.name,
        subtitle: (count) => `${count} ${count === 1 ? 'product' : 'products'} in ${category.name.toLowerCase()}.`,
        image: category.image ?? everything.find((item) => item.categorySlug === category.slug)?.photo.src ?? heroBlender,
        match: (item) => item.categorySlug === category.slug,
        types: [],
      }),
    ]),
)

export const categoryListings = { ...plainCategoryListings, ...featuredCategoryListings }
