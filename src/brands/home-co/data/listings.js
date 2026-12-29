// Mock content for the Deals, New arrivals and Collection pages. Replace with Supabase queries in the backend phase.
import airFryer from '../assets/images/air-fryer.png'
import bundleImage from '../assets/images/bundle.png'
import castIronSet from '../assets/images/cast-iron-set.jpg'
import heroCookware from '../assets/images/category-hero-cookware.png'
import thumbAll from '../assets/images/chip-thumb-all.png'
import thumbAppliances from '../assets/images/chip-thumb-appliances.png'
import thumbCookware from '../assets/images/chip-thumb-cookware.png'
import thumbDining from '../assets/images/chip-thumb-dining.png'
import thumbStorage from '../assets/images/chip-thumb-storage.png'
import creamDutchOven from '../assets/images/cream-dutch-oven.png'
import dinnerware from '../assets/images/dinnerware.png'
import dutchOven from '../assets/images/dutch-oven.png'
import electricKettle from '../assets/images/electric-kettle.png'
import fryingPan24 from '../assets/images/frying-pan-24cm.png'
import lifestyleCooking from '../assets/images/lifestyle-cooking.png'
import heroBlender from '../assets/images/listing-hero-blender.png'
import potsPans from '../assets/images/pots-pans.jpg'
import ribbedTumblers from '../assets/images/ribbed-tumblers.png'
import riceCooker from '../assets/images/rice-cooker.png'
import soniferBlender from '../assets/images/sonifer-blender.jpg'
import utensilSetDark from '../assets/images/utensil-set-collection.png'
import vegetableChopperSet from '../assets/images/vegetable-chopper-set.jpg'
import { featuredProducts, newArrivals } from './home'

const homeImage = Object.fromEntries([...featuredProducts, ...newArrivals].map((item) => [item.slug, item.photo.src]))

// Catalogue entry. `type`, `brand`, `hob`, `features`, `colour` and `size` feed the filter panel;
// `addedDaysAgo` feeds the sort options.
// `photo` options: `crop` zooms in (sizes relative to the tile height), `blend` multiplies the photo into the grey tile,
// `large` is the bigger shot used by the quick view.
// `text` and `options` ({ label, values, initial }) are shown in the quick view.
const product = (slug, name, category, type, price, rating, reviews, image, { photo, ...extra } = {}) => ({
  slug,
  name,
  category,
  type,
  price,
  rating,
  reviews,
  photo: { src: image ?? homeImage[slug], ...photo },
  brand: 'essentials',
  hob: [],
  features: [],
  inStock: true,
  sameDay: false,
  payOnDelivery: true,
  addedDaysAgo: 20,
  ...extra,
})

const allHobs = ['gas', 'electric', 'induction', 'ceramic']
const wokText = 'Raised honeycomb surface so food releases easily. Two sturdy handles, rinses clean in seconds.'

const catalogue = Object.fromEntries(
  [
    product('vegetable-chopper', 'Vegetable chopper, 12 blades', 'Utensils', 'utensils', 165, 4.8, 1204, vegetableChopperSet, { photo: { crop: { height: '131.58%', top: '-25%' } }, features: ['dishwasher-safe'], colour: 'black', sameDay: true, addedDaysAgo: 3 }),
    product('rotary-grater', 'Rotary cheese & veg grater', 'Utensils', 'utensils', 140, 4.8, 488, null, { photo: { crop: { height: '217.39%', top: '-47.83%' } }, features: ['dishwasher-safe'], colour: 'silver', addedDaysAgo: 12 }),
    product('honeycomb-wok-set', 'Honeycomb wok set, 4 sizes', 'Cookware', 'pots-woks', 1450, 4.7, 302, null, { brand: 'prestige', hob: allHobs, features: ['non-stick', 'dishwasher-safe'], colour: 'silver', size: ['32cm', '30cm+'], addedDaysAgo: 5 }),
    product('slow-juicer', 'Slow juicer', 'Appliances', 'appliances', 890, 4.6, 842, null, { brand: 'tefal', colour: 'red', sameDay: true, addedDaysAgo: 9 }),
    product('glass-jug-blender', 'Glass jug blender, 1.5L', 'Appliances', 'appliances', 520, 4.8, 219, null, { brand: 'tefal', colour: 'silver', sameDay: true, addedDaysAgo: 15 }),
    product('sonifer-stainless-blender', 'Sonifer Stainless Blender', 'Appliances', 'appliances', 650, 4.9, 156, soniferBlender, { brand: 'prestige', colour: 'silver', addedDaysAgo: 6 }),
    product('cast-iron-cookware-set', 'Cast iron cookware set, 4 pieces', 'Cookware', 'pots-woks', 1250, 4.7, 98, castIronSet, { photo: { crop: { height: '256.41%', top: '-56.41%' } }, brand: 'prestige', hob: [...allHobs, 'oven-safe'], features: ['lid-included'], colour: 'charcoal', size: '24cm', payOnDelivery: false, addedDaysAgo: 18 }),
    product('kosdecor-mint-cookware-set', 'Kosdecor Mint Cookware Set', 'Cookware', 'saucepans', 560, 4.8, 402, potsPans, { hob: ['gas', 'electric', 'induction'], features: ['lid-included', 'dishwasher-safe'], colour: 'silver', size: '24cm', addedDaysAgo: 2 }),
    product('portable-washing-machine', 'Portable washing machine', 'Appliances', 'appliances', 780, 4.6, 611, null, { colour: 'white', payOnDelivery: false, addedDaysAgo: 4 }),
    product('stackable-stool', 'Stackable stool', 'Home', 'storage-home', 120, 4.7, 689, null, { colour: 'white', sameDay: true, addedDaysAgo: 21 }),
    product('stainless-electric-kettle', 'Stainless Electric Kettle', 'Appliances', 'appliances', 299, 4.7, 2310, electricKettle, { oldPrice: 449, brand: 'tefal', colour: 'silver', sameDay: true, addedDaysAgo: 24 }),
    product('electric-rice-cooker', 'Electric Rice Cooker', 'Appliances', 'pressure-cookers', 379, 4.7, 913, riceCooker, { oldPrice: 520, brand: 'tefal', features: ['non-stick', 'lid-included'], colour: 'white', addedDaysAgo: 26 }),
    product('ribbed-tumblers-set-of-4', 'Ribbed Tumblers, Set of 4', 'Dining', 'dining', 120, 4.6, 510, ribbedTumblers, { oldPrice: 145, features: ['dishwasher-safe'], colour: 'white', sameDay: true, addedDaysAgo: 7 }),
    product('digital-air-fryer', 'Digital Air Fryer, 5.5L', 'Appliances', 'appliances', 899, 4.8, 1076, airFryer, { oldPrice: 1290, brand: 'tefal', features: ['non-stick', 'dishwasher-safe'], colour: 'black', sameDay: true, addedDaysAgo: 28 }),
    product('storage-jars-set-of-3', 'Storage Jars, Set of 3', 'Storage', 'storage-home', 210, 4.8, 1033, null, { features: ['lid-included', 'dishwasher-safe'], colour: 'white', sameDay: true, addedDaysAgo: 11 }),
    product('12-piece-dinner-set', '12-Piece Dinner Set', 'Dining', 'dining', 480, 4.7, 356, dinnerware, { features: ['dishwasher-safe'], colour: 'white', inStock: false, addedDaysAgo: 1 }),
    product('6-piece-knife-block', '6-Piece Knife Block Set', 'Utensils', 'utensils', 640, 4.8, 402, null, { brand: 'prestige', colour: 'black', addedDaysAgo: 14 }),
    product('silicone-utensil-set', 'Silicone Utensil Set', 'Utensils', 'utensils', 230, 4.7, 689, null, { oldPrice: 275, features: ['dishwasher-safe'], colour: 'black', sameDay: true, addedDaysAgo: 16 }),
    product('non-stick-frying-pan-28cm', 'Non-Stick Frying Pan, 28cm', 'Cookware', 'pots-woks', 185, 4.6, 842, null, { oldPrice: 230, brand: 'tefal', hob: ['gas', 'electric', 'induction'], features: ['non-stick'], colour: 'black', size: '28cm', sameDay: true, addedDaysAgo: 19 }),
    product('non-stick-frying-pan-24cm', 'Non-Stick Frying Pan, 24cm', 'Cookware', 'pots-woks', 155, 4.6, 611, fryingPan24, { photo: { blend: true }, brand: 'tefal', hob: ['gas', 'electric', 'induction'], features: ['non-stick'], colour: 'black', size: '24cm', sameDay: true, addedDaysAgo: 6 }),
    product('stainless-steel-stockpot', 'Stainless Steel Stockpot', 'Cookware', 'saucepans', 680, 4.8, 488, null, { oldPrice: 820, hob: allHobs, features: ['lid-included', 'dishwasher-safe'], colour: 'silver', size: '26cm', addedDaysAgo: 22 }),
    product('stainless-stockpot-20cm', 'Stainless Stockpot, 20cm', 'Cookware', 'saucepans', 520, 4.7, 98, homeImage['stainless-steel-stockpot'], { oldPrice: 590, hob: allHobs, features: ['lid-included', 'dishwasher-safe'], colour: 'silver', size: '20cm', addedDaysAgo: 5 }),
    product('stainless-stockpot-28cm', 'Stainless Stockpot, 28cm', 'Cookware', 'saucepans', 680, 4.7, 302, homeImage['stainless-steel-stockpot'], { hob: allHobs, features: ['lid-included', 'dishwasher-safe'], colour: 'silver', size: '28cm', addedDaysAgo: 3 }),
    product('stainless-stockpot-32cm', 'Stainless Stockpot, 32cm', 'Cookware', 'saucepans', 890, 4.9, 156, homeImage['stainless-steel-stockpot'], { oldPrice: 990, brand: 'prestige', hob: allHobs, features: ['lid-included', 'dishwasher-safe'], colour: 'silver', size: ['32cm', '30cm+'], addedDaysAgo: 13 }),
    product('honeycomb-stainless-wok', 'Honeycomb Stainless Wok', 'Cookware', 'pots-woks', 680, 4.8, 1204, creamDutchOven, { photo: { blend: true, large: dutchOven }, text: wokText, options: { label: 'Size', values: ['28cm', '32cm', '36cm'], initial: '32cm' }, oldPrice: 820, brand: 'prestige', hob: [...allHobs, 'oven-safe'], features: ['non-stick', 'lid-included'], colour: 'white', size: '28cm', sameDay: true, addedDaysAgo: 30 }),
    product('honeycomb-stainless-wok-36cm', 'Honeycomb Stainless Wok, 36cm', 'Cookware', 'pots-woks', 890, 4.8, 402, creamDutchOven, { photo: { blend: true, large: dutchOven }, text: wokText, brand: 'prestige', hob: [...allHobs, 'oven-safe'], features: ['non-stick', 'lid-included'], colour: 'white', size: ['36cm', '30cm+'], addedDaysAgo: 17 }),
  ].map((item) => [item.slug, item]),
)

// Every listing product, for pages that look products up by slug.
export const listingCatalogue = Object.values(catalogue)

const discountOf = (item) => (item.oldPrice ? `-${Math.round((1 - item.price / item.oldPrice) * 100)}%` : undefined)

// Picks a catalogue product, optionally overriding fields for one page (a tag, a sale price, ...).
const pick = (slug, overrides = {}) => {
  const item = { ...catalogue[slug], ...overrides }
  return { ...item, discount: discountOf(item) }
}

/* ---------- Filter panel options ---------- */

export const priceBounds = { min: 0, max: 1500, step: 50 }

export const filterOptions = {
  category: [
    { id: 'pots-woks', label: 'Pots & woks' },
    { id: 'appliances', label: 'Appliances' },
    { id: 'saucepans', label: 'Saucepans' },
    { id: 'pressure-cookers', label: 'Pressure cookers' },
    { id: 'bakeware', label: 'Bakeware' },
    { id: 'utensils', label: 'Utensils & tools' },
    { id: 'dining', label: 'Dining' },
    { id: 'storage-home', label: 'Storage & home' },
  ],
  brand: [
    { id: 'essentials', label: 'HOME & CO. Essentials' },
    { id: 'tefal', label: 'Tefal' },
    { id: 'prestige', label: 'Prestige' },
  ],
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
  hob: [
    { id: 'gas', label: 'Gas' },
    { id: 'electric', label: 'Electric' },
    { id: 'induction', label: 'Induction' },
    { id: 'ceramic', label: 'Ceramic' },
    { id: 'oven-safe', label: 'Oven safe' },
  ],
  features: [
    { id: 'non-stick', label: 'Non-stick' },
    { id: 'dishwasher-safe', label: 'Dishwasher safe' },
    { id: 'lid-included', label: 'Lid included' },
  ],
  colour: [
    { id: 'white', label: 'White', hex: '#f5f5f5' },
    { id: 'black', label: 'Black', hex: '#111111' },
    { id: 'charcoal', label: 'Charcoal', hex: '#111111' },
    { id: 'red', label: 'Red', hex: '#b42318' },
    { id: 'silver', label: 'Silver', hex: '#b3b3b3' },
  ],
  size: ['20cm', '24cm', '26cm', '28cm', '30cm+'].map((size) => ({ id: size, label: size })),
  // Choices in the mobile "Filter & sort" sheet. sort/price/size/hob follow the design; moreGroups reuse the desktop options.
  sheet: {
    sort: ['best-selling', 'price-asc', 'price-desc', 'newest', 'top-rated'],
    price: [
      { id: 'under-200', label: 'Under 200', range: [priceBounds.min, 200] },
      { id: '200-500', label: '200 – 500', range: [200, 500] },
      { id: '500-1000', label: '500 – 1,000', range: [500, 1000] },
      { id: '1000-plus', label: '1,000+', range: [1000, priceBounds.max] },
    ],
    size: ['20cm', '24cm', '28cm', '32cm', '36cm'],
    hob: ['gas', 'electric', 'induction'],
    moreGroups: [
      { id: 'category', label: 'Category' },
      { id: 'brand', label: 'Brand' },
      { id: 'features', label: 'Features' },
      { id: 'colour', label: 'Colour' },
    ],
    toggles: ['inStock', 'sameDay', 'onSale', 'payOnDelivery'],
  },
  toggles: [
    { id: 'inStock', label: 'In stock only', chip: 'In stock' },
    { id: 'sameDay', label: 'Same-day delivery (Accra)', chip: 'Same-day delivery' },
    { id: 'onSale', label: 'On sale', chip: 'On sale' },
    { id: 'payOnDelivery', label: 'Pay on delivery', chip: 'Pay on delivery' },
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

export const bundles = [
  {
    slug: 'wok-frying-pan',
    name: 'Wok + Frying Pan',
    text: 'Everything for stir-fries and fried eggs.',
    price: 799,
    oldPrice: 865,
    saving: 'GHS 66',
    image: homeImage['non-stick-frying-pan-28cm'],
  },
  {
    slug: 'kitchen-starter',
    name: 'Full kitchen starter set',
    text: 'Wok, frying pan, utensil set and stockpot.',
    price: 1290,
    oldPrice: 1515,
    saving: '15%',
    image: bundleImage,
  },
]

const bundlePromo = { bundle: bundles[0], image: lifestyleCooking }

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

export const deals = [
  pick('digital-air-fryer', { tag: 'Deal' }),
  pick('sonifer-stainless-blender', { tag: 'Deal', price: 449, oldPrice: 610, rating: 4.5, reviews: 388 }),
  pick('stainless-electric-kettle', { tag: 'Deal' }),
  pick('electric-rice-cooker', { tag: 'Ending soon', endingSoon: true }),
  pick('non-stick-frying-pan-28cm'),
  pick('6-piece-knife-block', { price: 560, oldPrice: 760 }),
  pick('ribbed-tumblers-set-of-4'),
  pick('silicone-utensil-set', { price: 199 }),
]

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
const ranked = (products) => products.map((item, rank) => ({ ...item, rank }))

export const newArrivalsListing = {
  title: 'Fresh Finds,',
  highlight: 'Just Landed.',
  mobileTitle: 'New arrivals',
  breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: 'New arrivals' }],
  subtitle: (count) => `${count} new products this month · updated every Friday`,
  mobileSubtitle: (count) => `${count} new this month`,
  image: heroBlender,
  quickFilters: [
    { id: 'all', label: 'All new', mobileLabel: 'All', thumb: thumbAll, match: () => true },
    { id: 'this-week', label: 'This week', thumb: thumbCookware, match: (item) => item.addedDaysAgo <= 7 },
    ...categoryQuickFilters,
  ],
  promo: bundlePromo,
  products: ranked([
    pick('vegetable-chopper', newTag),
    pick('rotary-grater'),
    pick('honeycomb-wok-set', newTag),
    pick('slow-juicer'),
    pick('glass-jug-blender'),
    pick('sonifer-stainless-blender'),
    pick('cast-iron-cookware-set'),
    pick('kosdecor-mint-cookware-set'),
    pick('portable-washing-machine'),
    pick('stackable-stool'),
    pick('12-piece-dinner-set', newTag),
    pick('non-stick-frying-pan-24cm'),
    pick('stainless-stockpot-28cm', newTag),
    pick('ribbed-tumblers-set-of-4'),
    pick('stainless-electric-kettle'),
    pick('storage-jars-set-of-3'),
    pick('electric-rice-cooker'),
    pick('stainless-stockpot-20cm'),
    pick('digital-air-fryer'),
    pick('6-piece-knife-block'),
    pick('silicone-utensil-set', { photo: { src: utensilSetDark, blend: true } }),
    pick('stainless-stockpot-32cm'),
    pick('honeycomb-stainless-wok-36cm'),
    pick('non-stick-frying-pan-28cm'),
  ]),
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
    pick('kosdecor-mint-cookware-set', { reviews: 219 }),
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

export const collections = { [upgradeYourKitchen.slug]: upgradeYourKitchen }
export const defaultCollection = upgradeYourKitchen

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
    pick('kosdecor-mint-cookware-set', { reviews: 219 }),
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
  image: homeImage['silicone-utensil-set'],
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
  image: homeImage['storage-jars-set-of-3'],
  match: (item) => item.type === 'storage-home',
  types: [['Containers', /container/i], ['Jars', /jar/i], ['Laundry baskets', /basket/i], ['Shelving', /shel|stool/i]],
})

const knives = categoryListing({
  slug: 'knives-blocks',
  name: 'Knives',
  title: 'Knives & Blocks',
  highlight: 'Stay Sharp.',
  subtitle: (count) => `${count} ${count === 1 ? 'knife set' : 'knife sets'} for clean, confident prep.`,
  image: homeImage['6-piece-knife-block'],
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
    { id: 'utensils', label: 'Utensils', thumb: homeImage['silicone-utensil-set'], match: byCategory('Utensils') },
  ],
  promo: bundlePromo,
  products: byPopularity(everything),
}

// Keyed by the category slugs used on the Categories page and on the home page.
export const categoryListings = {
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
