// Content for the home page. The products come from the database; which ones are shown, and the rest of the page, is still set here.
import airFryer from '../assets/images/air-fryer.png'
import dinnerware from '../assets/images/dinnerware.png'
import potsPans from '../assets/images/pots-pans.jpg'
import stockpot from '../assets/images/stockpot.jpg'
import storageJars from '../assets/images/storage-jars.png'
import utensilSet from '../assets/images/utensil-set.png'
import vegetableChopper from '../assets/images/vegetable-chopper.jpg'
import wokSet from '../assets/images/wok-set.jpg'
import { catalogueProduct } from './catalogue'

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

export const featuredProducts = fromCatalogue([
  ['stainless-steel-stockpot'],
  ['non-stick-frying-pan-28cm'],
  ['6-piece-knife-block'],
  ['glass-jug-blender'],
  ['storage-jars-set-of-3', desktopOnly],
  ['silicone-utensil-set', desktopOnly],
])

export const newArrivals = fromCatalogue([
  ['vegetable-chopper'],
  ['rotary-grater', desktopOnly],
  ['honeycomb-wok-set', desktopOnly],
  ['slow-juicer'],
  ['portable-washing-machine'],
  ['stackable-stool'],
])

export const bundle = { price: 1290, oldPrice: 1518 }

export const reviews = [
  { name: 'Akosua M.', city: 'Tema', product: 'Honeycomb Wok Set', quote: 'I cook jollof in this wok every week. Nothing sticks, and it still looks new.', photo: photos.wokSet },
  { name: 'Kwame O.', city: 'Accra', product: 'Stainless Steel Stockpot', quote: 'Paid with MoMo and the stockpot arrived in East Legon the same afternoon.', photo: photos.stockpot },
  { name: 'Efua B.', city: 'Kumasi', product: 'Storage Jars, Set of 3', quote: 'The jars keep my gari and rice fresh, and they look neat on the counter.', photo: photos.storageJars, desktopOnly: true },
]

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
    lines: ['hello@homeandco.com.gh', '+233 20 738 6135', 'Accra, Ghana', 'Mon–Fri 8am–6pm · Sat 9am–2pm'],
  },
]

export const socials = ['Instagram', 'Facebook', 'TikTok', 'WhatsApp']
export const paymentMethods = ['MoMo', 'Telecel', 'AT Money', 'Visa', 'Mastercard']

export const formatPrice = (amount) => `GHS ${new Intl.NumberFormat('en-US').format(amount)}`
