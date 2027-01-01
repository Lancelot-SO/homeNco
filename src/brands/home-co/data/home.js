// Content for the home page. The products come from the database; which ones are shown, and the rest of the page, is still set here.
import airFryer from '../assets/images/air-fryer.png'
import dinnerware from '../assets/images/dinnerware.png'
import potsPans from '../assets/images/pots-pans.jpg'
import stockpot from '../assets/images/stockpot.jpg'
import storageJars from '../assets/images/storage-jars.png'
import utensilSet from '../assets/images/utensil-set.png'
import vegetableChopper from '../assets/images/vegetable-chopper.jpg'
import wokSet from '../assets/images/wok-set.jpg'
import { bundleOffer, bundles as shopBundles } from './bundles'
import { catalogueCollections, catalogueProduct, catalogueProducts } from './catalogue'
import { storeAddress, storeEmail, storeHours, whatsappDisplay } from './storeDetails'

// `blend` multiplies a white-background photo into the grey tile.
// `cover` photos fill the tile; `crop` zooms in further (sizes are relative to the tile height).
const photo = (src, options = {}) => ({ src, ...options })

const photos = {
  airFryer: photo(airFryer),
  dinnerware: photo(dinnerware),
  potsPans: photo(potsPans, { blend: true }),
  stockpot: photo(stockpot, { blend: true }),
  storageJars: photo(storageJars),
  utensilSet: photo(utensilSet),
  vegetableChopper: photo(vegetableChopper, { blend: true, cover: true, position: '50% 70%' }),
  wokSet: photo(wokSet, { blend: true }),
}

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop', hasMenu: true, opensMenu: true },
  { label: 'Categories', to: '/categories', hasMenu: true },
  { label: 'Deals', to: '/deals' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export const categories = [
  { slug: 'pots-pans', name: 'Pots & Pans', shortName: 'Pots & Pans', photo: photos.potsPans },
  { slug: 'cutlery-utensils', name: 'Cutlery & Utensils', shortName: 'Utensils', photo: photos.utensilSet },
  { slug: 'kitchen-appliances', name: 'Kitchen Appliances', shortName: 'Appliances', photo: photos.airFryer },
  { slug: 'plates-dinnerware', name: 'Plates & Dinnerware', shortName: 'Dinnerware', photo: photos.dinnerware },
  { slug: 'cooking-tools', name: 'Cooking Tools', shortName: 'Cooking Tools', photo: photos.vegetableChopper },
  { slug: 'storage-containers', name: 'Storage Containers', shortName: 'Storage', photo: photos.storageJars },
]

// Catalogue products by slug; ones that are no longer in the catalogue are left out.
// `desktopOnly` products are left out of the shorter mobile grids.
const fromCatalogue = (entries) =>
  entries
    .map(([slug, extra]) => {
      const product = catalogueProduct(slug)
      return product && { ...product, ...extra }
    })
    .filter(Boolean)

const desktopOnly = { desktopOnly: true }

// The homepage's two product rows are the first six of the collections staff keep in the admin
// (Products → Collections); phones show four. `fallback` fills a row whose collection is missing or empty.
const homeRow = (collection, fallback) => {
  const chosen = catalogueCollections().find((entry) => entry.slug === collection)?.products ?? []
  const slugs = (chosen.length ? chosen : fallback()).filter(catalogueProduct).slice(0, 6)
  return fromCatalogue(slugs.map((slug, index) => (index < 4 ? [slug] : [slug, desktopOnly])))
}

export const featuredProducts = homeRow('best-sellers', () => ['stainless-steel-stockpot', 'non-stick-frying-pan-28cm', '6-piece-knife-block', 'glass-jug-blender', 'storage-jars-set-of-3', 'silicone-utensil-set'])

// Without a "New arrivals" collection, whatever was added to the catalogue most recently.
export const newArrivals = homeRow('new-arrivals', () => [...catalogueProducts()].sort((a, b) => (a.addedDaysAgo ?? 0) - (b.addedDaysAgo ?? 0)).map((product) => product.slug))

// The bundle the home page's banner offers: the first one staff have made live, or none.
export const bundle = shopBundles[0] && { ...shopBundles[0], ...bundleOffer(shopBundles[0]) }

export const footerColumns = [
  {
    title: 'Shop',
    links: [
      { label: 'Shop All', to: '/shop' },
      { label: 'New Arrivals', to: '/new-arrivals' },
      { label: 'Bestsellers', to: '/collections/best-sellers' },
      { label: 'Special Offers', to: '/deals' },
    ],
  },
  {
    title: 'Customer Care',
    links: [
      { label: 'Contact Us', to: '/contact' },
      { label: 'FAQs', to: '/faqs' },
      { label: 'Delivery Information', to: '/delivery' },
      { label: 'Returns & Refunds', to: '/returns' },
      { label: 'Track Your Order', to: '/track-order' },
    ],
  },
  {
    title: 'Information',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms & Conditions', to: '/terms' },
    ],
  },
  {
    title: 'Contact',
    lines: [storeEmail, whatsappDisplay, storeAddress, storeHours],
  },
]

export const socials = ['Instagram', 'Facebook', 'TikTok', 'WhatsApp']
export const paymentMethods = ['MoMo', 'Telecel', 'AT Money', 'Visa', 'Mastercard']

// Whole cedis as "GHS 1,290"; an amount with pesewas keeps both digits, "GHS 795.80".
export const formatPrice = (amount) => `GHS ${new Intl.NumberFormat('en-US', Number.isInteger(amount) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`
