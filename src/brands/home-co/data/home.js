// Mock content for the home page. Replace with Supabase queries in the backend phase.
import airFryer from '../assets/images/air-fryer.png'
import blender from '../assets/images/blender.jpg'
import dinnerware from '../assets/images/dinnerware.png'
import fryingPan from '../assets/images/frying-pan.png'
import knifeBlock from '../assets/images/knife-block.png'
import potsPans from '../assets/images/pots-pans.jpg'
import rotaryGrater from '../assets/images/rotary-grater.jpg'
import slowJuicer from '../assets/images/slow-juicer.jpg'
import stockpot from '../assets/images/stockpot.jpg'
import stool from '../assets/images/stool.jpg'
import storageJars from '../assets/images/storage-jars.png'
import utensilSet from '../assets/images/utensil-set.png'
import vegetableChopper from '../assets/images/vegetable-chopper.jpg'
import washingMachine from '../assets/images/washing-machine.jpg'
import wokSet from '../assets/images/wok-set.jpg'

// `blend` multiplies a white-background photo into the grey tile.
// `cover` photos fill the tile; `crop` zooms in further (sizes are relative to the tile height).
const photo = (src, options = {}) => ({ src, ...options })

const photos = {
  airFryer: photo(airFryer),
  blender: photo(blender, { blend: true }),
  dinnerware: photo(dinnerware),
  fryingPan: photo(fryingPan),
  knifeBlock: photo(knifeBlock),
  potsPans: photo(potsPans, { blend: true }),
  rotaryGrater: photo(rotaryGrater, { blend: true, crop: { height: '217.39%', top: '-47.83%' } }),
  slowJuicer: photo(slowJuicer, { blend: true }),
  stockpot: photo(stockpot, { blend: true }),
  stool: photo(stool),
  storageJars: photo(storageJars),
  utensilSet: photo(utensilSet),
  vegetableChopper: photo(vegetableChopper, { blend: true, cover: true, position: '50% 70%' }),
  washingMachine: photo(washingMachine),
  wokSet: photo(wokSet, { blend: true }),
}

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop', hasMenu: true },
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

// `desktopOnly` products are left out of the shorter mobile grids.
export const featuredProducts = [
  { slug: 'stainless-steel-stockpot', name: 'Stainless Steel Stockpot', category: 'Cookware', rating: 4.8, reviews: 488, price: 680, oldPrice: 820, tag: '-17%', photo: photos.stockpot },
  { slug: 'non-stick-frying-pan-28cm', name: 'Non-Stick Frying Pan, 28cm', category: 'Cookware', rating: 4.6, reviews: 842, price: 185, oldPrice: 230, tag: '-20%', photo: photos.fryingPan },
  { slug: '6-piece-knife-block', name: '6-Piece Knife Block', category: 'Utensils', rating: 4.8, reviews: 402, price: 640, photo: photos.knifeBlock },
  { slug: 'glass-jug-blender', name: 'Glass Jug Blender, 1.5L', category: 'Appliances', rating: 4.7, reviews: 126, price: 520, photo: photos.blender },
  { slug: 'storage-jars-set-of-3', name: 'Storage Jars, Set of 3', category: 'Storage', rating: 4.8, reviews: 1033, price: 210, photo: photos.storageJars, desktopOnly: true },
  { slug: 'silicone-utensil-set', name: 'Silicone Utensil Set', category: 'Utensils', rating: 4.7, reviews: 689, price: 230, oldPrice: 275, tag: '-16%', photo: photos.utensilSet, desktopOnly: true },
]

export const newArrivals = [
  { slug: 'vegetable-chopper', name: 'Vegetable Chopper, 12 Blades', shortName: 'Vegetable Chopper', category: 'Utensils', rating: 4.6, reviews: 38, price: 165, tag: 'New', photo: photos.vegetableChopper },
  { slug: 'rotary-grater', name: 'Rotary Grater, 3 Drums', category: 'Utensils', rating: 4.5, reviews: 21, price: 140, tag: 'New', photo: photos.rotaryGrater, desktopOnly: true },
  { slug: 'honeycomb-wok-set', name: 'Honeycomb Wok Set', category: 'Cookware', rating: 4.9, reviews: 17, price: 1450, tag: 'New', photo: photos.wokSet, desktopOnly: true },
  { slug: 'slow-juicer', name: 'Slow Juicer', category: 'Appliances', rating: 4.7, reviews: 29, price: 890, tag: 'New', photo: photos.slowJuicer },
  { slug: 'portable-washing-machine', name: 'Portable Washing Machine', category: 'Home', rating: 4.6, reviews: 44, price: 780, tag: 'New', photo: photos.washingMachine },
  { slug: 'stackable-stool', name: 'Stackable Stool', category: 'Home', rating: 4.8, reviews: 12, price: 120, tag: 'New', photo: photos.stool },
]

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
