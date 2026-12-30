import airFryer from '../assets/images/products/air-fryer.png'
import kettle from '../assets/images/products/kettle.png'
import jars from '../assets/images/products/laundry-basket.png'
import blackPot from '../assets/images/products/stockpot.png'
import casserole from '../assets/images/products/wok.png'

// The admin's "today" (the designs' date), as an ISO day so schedules can be compared with it.
export const contentToday = '2026-11-28'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const parts = (iso) => {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month: months[month - 1], day }
}
// "28 Nov"
export const shortDate = (iso) => `${parts(iso).day} ${parts(iso).month}`
// "23 – 30 Nov", or "23 Nov – 5 Dec" across months.
export const dateRange = (start, end) => (parts(start).month === parts(end).month && parts(start).year === parts(end).year ? `${parts(start).day} – ${shortDate(end)}` : `${shortDate(start)} – ${shortDate(end)}`)
// "1 Dec 2026, 6:00am – 31 Dec": scheduled banners go live with the morning's first deliveries.
export const scheduleSummary = ({ start, end }) => `${shortDate(start)} ${parts(start).year}, 6:00am – ${shortDate(end)}`
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000)
const inDays = (count) => (count === 0 ? 'today' : `in ${count} day${count === 1 ? '' : 's'}`)

// What a banner's row says about when it shows. `tone` is a StatusPill tone.
export const bannerStatus = ({ schedule }) => {
  if (schedule.mode === 'now') return { dates: 'Always on', scheduled: false, label: 'Live', tone: 'success' }
  const dates = dateRange(schedule.start, schedule.end)
  if (contentToday < schedule.start) return { dates, scheduled: true, label: `Starts ${inDays(daysBetween(contentToday, schedule.start))}`, tone: 'info' }
  if (contentToday > schedule.end) return { dates, scheduled: true, label: 'Ended', tone: 'neutral' }
  return { dates, scheduled: true, label: `Ends ${inDays(daysBetween(contentToday, schedule.end))}`, tone: 'warning' }
}

// Where a banner's button can go. `name` is how the banner list describes the destination.
export const linkTargets = [
  { value: '/shop', name: 'the shop' },
  { value: '/collections/cookware', name: 'Cookware' },
  { value: '/collections/new-arrivals', name: 'New in' },
  { value: '/collections/best-sellers', name: 'Bestsellers' },
  { value: '/collections/home-essentials', name: 'Home essentials' },
  { value: '/deals', name: 'the APPLIANCE30 sale' },
  { value: '/track', name: 'Track order' },
]

export const bannerNote = (banner) => {
  const name = linkTargets.find((target) => target.value === banner.link)?.name ?? banner.link
  return banner.large ? `Large banner · links to ${name}` : `Links to ${name}`
}

const published = [
  { date: '24 Nov', note: 'Published · Store owner' },
  { date: '10 Nov', note: 'Christmas draft · Esi' },
  { date: '1 Nov', note: 'Published · Store owner' },
]
const always = { mode: 'now', start: '2026-12-01', end: '2026-12-31' }

// The homepage hero plus the five "Offers and collections" banners, in the order the store shows them.
// `secondary` is the hero's second button, which the banner editor previews but does not edit.
export const banners = [
  { id: 'hero', place: 'hero', name: 'Homepage hero', title: 'Beautiful living starts at home.', text: 'Kitchen essentials, cookware, dining pieces and home accessories.', button: 'Shop now', secondary: 'Browse categories', link: '/shop', image: null, schedule: { mode: 'schedule', start: '2026-12-01', end: '2026-12-31' }, history: published },
  { id: 'upgrade-your-kitchen', place: 'offers', name: 'Upgrade your kitchen', title: 'Upgrade your kitchen', text: 'Cookware made to last, from stockpots to woks.', button: 'Shop cookware', link: '/collections/cookware', large: true, image: blackPot, schedule: always, history: published },
  { id: 'new-arrivals', place: 'offers', name: 'New Arrivals', title: 'New Arrivals', text: 'Fresh picks for your kitchen and home.', button: 'Shop new in', link: '/collections/new-arrivals', image: kettle, schedule: always, history: published },
  { id: 'special-offers', place: 'offers', name: 'Special Offers', title: 'Special Offers', text: '30% off appliances with code APPLIANCE30.', button: 'Shop the sale', link: '/deals', image: airFryer, schedule: { mode: 'schedule', start: '2026-11-23', end: '2026-11-30' }, history: published },
  { id: 'bestselling-kitchen-essentials', place: 'offers', name: 'Bestselling Kitchen Essentials', title: 'Bestselling Kitchen Essentials', text: 'The pieces our customers buy again and again.', button: 'Shop bestsellers', link: '/collections/best-sellers', image: casserole, schedule: always, history: published },
  { id: 'home-essentials-collection', place: 'offers', name: 'Home Essentials Collection', title: 'Home Essentials Collection', text: 'Storage, laundry and everyday helpers.', button: 'Shop the collection', link: '/collections/home-essentials', image: jars, schedule: always, history: published },
]

// A blank banner for "Add banner"; it joins the list when first published.
export const newBanner = () => ({ id: 'new', place: 'offers', name: 'New banner', title: '', text: '', button: 'Shop now', link: '/shop', image: null, schedule: always, history: [] })

// Homepage sections, top to bottom. `editor` picks what the right-hand column edits.
export const sections = [
  { id: 'announcement', name: 'Announcement bar', on: true, editor: 'announcement' },
  { id: 'hero', name: 'Hero', on: true, editor: 'hero' },
  { id: 'welcome', name: 'Welcome intro', on: true, heading: 'Welcome to HOME & CO.' },
  { id: 'categories', name: 'Shop by category', on: true, heading: 'Shop by category' },
  { id: 'ready-to-cook', name: 'Ready to cook', on: true, heading: 'Ready to cook' },
  { id: 'offers', name: 'Offers and collections', on: true, editor: 'offers' },
  { id: 'favourites', name: 'Customer favourites', on: true, heading: 'Customer favourites' },
  { id: 'why', name: 'Why HOME & CO.', on: true, heading: 'Why HOME & CO.' },
  { id: 'reviews', name: 'Customer reviews', on: true, heading: 'What our customers say' },
  { id: 'instagram', name: 'Instagram', on: false, heading: 'Follow us on Instagram' },
  { id: 'newsletter', name: 'Newsletter', on: true, heading: 'Join the HOME & CO. list' },
]

// Sections that "Add a section" offers until they are on the homepage.
export const extraSections = [
  { id: 'brand-story', name: 'Brand story', on: true, heading: 'Our story' },
  { id: 'featured-video', name: 'Featured video', on: true, heading: 'See it in the kitchen' },
  { id: 'recently-viewed', name: 'Recently viewed', on: true, heading: 'Recently viewed' },
]

// Messages in the bar at the top of every page; the ones switched on rotate in this order.
export const announcements = [
  { id: 'welcome', text: 'Welcome to HOME & CO. Everything Your Home Needs.', on: true },
  { id: 'free-delivery', text: 'Free delivery in Accra over GHS 500', on: true },
  { id: 'payments', text: 'Pay with MoMo, Telecel Cash, AT Money or card', on: true },
  { id: 'christmas', text: 'Christmas orders: last Accra delivery 23 Dec', on: false },
]

// The storefront's main menu. A link with `categories` opens the category menu instead of going to an address.
export const menuLinks = [
  { id: 'shop', label: 'Shop', path: '', categories: 6 },
  { id: 'new-arrivals', label: 'New arrivals', path: '/collections/new-arrivals' },
  { id: 'best-sellers', label: 'Best sellers', path: '/collections/best-sellers' },
  { id: 'deals', label: 'Deals', path: '/deals' },
  { id: 'track', label: 'Track order', path: '/track' },
]

export const pageStores = ['All stores', 'HOME & CO.', 'Nev Gray', 'Miss Keela']
export const pageStatuses = { published: { label: 'Published', tone: 'success' }, draft: { label: 'Draft', tone: 'warning' } }

// Storefront pages staff can edit. The Content tabs count nine: the design lists eight, "Contact Us" fills the ninth.
export const pages = [
  { id: 'about', title: 'About Us', summary: 'A home is more than just a space.', path: '/about', store: 'All stores', updated: '12 Nov', by: 'Store owner', status: 'published' },
  { id: 'help', title: 'FAQs', summary: '24 questions in 6 topics', path: '/help', store: 'All stores', updated: '26 Nov', by: 'Esi', status: 'published' },
  { id: 'delivery', title: 'Delivery Information', summary: 'Zones, prices and times', path: '/delivery', store: 'All stores', updated: '20 Nov', by: 'Store owner', status: 'published' },
  { id: 'returns', title: 'Returns & Refunds', summary: '7-day returns policy', path: '/returns', store: 'All stores', updated: '3 Nov', by: 'Store owner', status: 'published' },
  { id: 'privacy', title: 'Privacy Policy', summary: 'Data Protection Act, 2012', path: '/privacy', store: 'All stores', updated: '1 Oct', by: 'Store owner', status: 'published' },
  { id: 'terms', title: 'Terms & Conditions', summary: '', path: '/terms', store: 'All stores', updated: '1 Oct', by: 'Store owner', status: 'published' },
  { id: 'size-guide', title: 'Size guide', summary: 'Women and men, in cm', path: '/size-guide', store: 'Nev Gray', updated: '18 Nov', by: 'Esi', status: 'draft' },
  { id: 'shades', title: 'Shade guide', summary: '24 foundation shades', path: '/shades', store: 'Miss Keela', updated: '', by: '', status: 'draft' },
  { id: 'contact', title: 'Contact Us', summary: 'WhatsApp, phone and showroom hours', path: '/contact', store: 'All stores', updated: '5 Nov', by: 'Store owner', status: 'published' },
]

// The media library as a whole; the screen lists its newest files.
export const mediaLibrary = { files: 1248, unused: 42, used: '3.1 GB', space: '10 GB' }
export const mediaFilters = [
  { id: 'all', label: 'All' },
  { id: 'products', label: 'Products' },
  { id: 'banners', label: 'Banners' },
  { id: 'pages', label: 'Pages' },
  { id: 'unused', label: 'Unused' },
]

// `use` is where a file appears: products, banners, pages or unused. `where` names the place for the selected file's note.
export const mediaFiles = [
  { id: 'wok-32-front', name: 'wok-32-front.jpg', size: '1200×1200', weight: '180 KB', use: 'products', where: 'Honeycomb Stainless Wok, 32cm' },
  { id: 'wok-32-lid', name: 'wok-32-lid.jpg', size: '1440×600', weight: '203 KB', use: 'unused' },
  { id: 'air-fryer-5l', name: 'air-fryer-5l.jpg', size: '1200×1500', weight: '226 KB', use: 'products', where: 'Digital Air Fryer, 5.5L' },
  { id: 'hero-dec', name: 'hero-dec.jpg', size: '1200×1200', weight: '249 KB', use: 'banners', where: 'Homepage hero' },
  { id: 'linen-shirt-sand', name: 'linen-shirt-sand.jpg', size: '1440×600', weight: '272 KB', use: 'products', where: 'Nev Gray · Linen shirt' },
  { id: 'serum-30ml', name: 'serum-30ml.jpg', size: '1200×1500', weight: '295 KB', use: 'products', where: 'Miss Keela · Serum, 30ml' },
  { id: 'dinner-set-12', name: 'dinner-set-12.jpg', size: '1200×1200', weight: '318 KB', use: 'products', where: '12-Piece Dinner Set' },
  { id: 'kettle-17', name: 'kettle-17.jpg', size: '1440×600', weight: '341 KB', use: 'banners', where: 'New Arrivals banner' },
  { id: 'basket-leather', name: 'basket-leather.jpg', size: '1200×1500', weight: '364 KB', use: 'products', where: 'Laundry Basket, Leather Handles' },
  { id: 'stockpot-28', name: 'stockpot-28.jpg', size: '1200×1200', weight: '387 KB', use: 'products', where: 'Stainless Steel Stockpot' },
  { id: 'nevgray-hero', name: 'nevgray-hero.jpg', size: '1440×600', weight: '410 KB', use: 'banners', where: 'Nev Gray homepage hero' },
  { id: 'KK-SHADES', name: 'KK-SHADES.jpg', size: '1200×1500', weight: '433 KB', use: 'pages', where: 'Shade guide' },
]

// How the store's homepage appears in search results and shared links.
export const seo = {
  domain: 'homeandco.com.gh',
  title: 'HOME & CO. | Kitchen, cookware and home essentials in Ghana',
  description: 'Shop cookware, appliances, dining and storage. Pay with MoMo or card. Same-day delivery in Accra.',
  titleLimit: 60,
  descriptionLimit: 160,
}

export const seoServices = [
  { id: 'analytics', name: 'Google Analytics', detail: 'G-8XK2••••• connected', on: true },
  { id: 'search-console', name: 'Google Search Console', detail: 'Verified · 214 pages indexed', on: true },
  { id: 'sitemap', name: 'Product sitemap', detail: 'homeandco.com.gh/sitemap.xml', on: true },
]

// "about-us" from "About Us": ids for things staff add.
export const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
