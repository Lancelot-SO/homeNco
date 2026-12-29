// Mock product catalogue for product-level pages (detail, reviews, compare, bundles).
// Replace with Supabase queries in the backend phase.
import swatchStainless from '../assets/icons/product-swatch-stainless-28.svg'
import swatchStainlessMobile from '../assets/icons/product-m-swatch-stainless-24.svg'
import reviewCooking from '../assets/images/classic-insta-cook.png'
import wokJollof from '../assets/images/classic-insta-jollof.png'
import reviewStove from '../assets/images/classic-insta-stove.png'
import laundryBasket from '../assets/images/classic-laundry-basket.jpg'
import wokSide from '../assets/images/cream-dutch-oven.png'
import dinnerware from '../assets/images/dinnerware.png'
import wokHero from '../assets/images/dutch-oven.png'
import electricKettle from '../assets/images/electric-kettle.png'
import fryingPan24 from '../assets/images/frying-pan-24cm.png'
import reviewTable from '../assets/images/product-review-table.png'
import avatarAkosua from '../assets/images/product-reviewer-akosua.png'
import avatarEfua from '../assets/images/product-reviewer-efua.png'
import avatarKwame from '../assets/images/product-reviewer-kwame.png'
import wokOpen from '../assets/images/product-wok-open.png'
import { featuredProducts, newArrivals } from './home'
import { listingCatalogue } from './listings'
import { catalogue as searchCatalogue } from './search'

const stainless = { name: 'Stainless', swatch: swatchStainless, mobileSwatch: swatchStainlessMobile }

// Detail-page data, all optional (the page falls back to `defaultDetail` and the base fields):
//   label        short name shown on the main gallery image and in the breadcrumb
//   gallery      photos (same options as `photo`); `video: true` marks the "Watch it in action" shot
//   ratingNote, sold
//   colours      [{ name, swatch, mobileSwatch }]
//   sizes        { label, values, initial }
//   description, shipping ([{ icon, label, value }]), delivery ([{ icon, title, text }], the short mobile list)
//   reviewList   [{ name, date, rating, quote, shortQuote, avatar, photos }]
//   related      [{ slug, tag, discount, name, image, blend }] overrides applied to catalogue products
//   When out of stock: stockNote, stockNoteShort, waiting, restockDate
const details = {
  'honeycomb-stainless-wok': {
    name: 'Honeycomb Stainless Wok, 32cm',
    shortName: 'Honeycomb Wok',
    label: 'Wok',
    rating: 4.8,
    reviews: 1204,
    price: 680,
    oldPrice: 820,
    tag: '-17%',
    ratingNote: 'New reviews this week',
    sold: '3.2k',
    gallery: [
      { src: wokHero, cover: true },
      { src: wokSide, cover: true, blend: true },
      { src: wokOpen, cover: true, blend: true },
      { src: wokJollof, cover: true, video: true },
      { src: reviewStove, cover: true },
      { src: reviewCooking, cover: true },
    ],
    colours: [stainless],
    sizes: { label: 'Size', values: ['28cm', '32cm', '36cm'], initial: '32cm' },
    description:
      'Stainless steel wok with a raised honeycomb pattern across the cooking surface, so food releases easily and the surface stands up to metal spoons. Wide enough for fried rice, stir-fries and stews for the whole family, with two sturdy handles for lifting it full. Rinses clean in seconds.',
    related: [
      { slug: 'non-stick-frying-pan-28cm', name: 'Non-Stick Frying Pan', tag: 'Pairs well', discount: '-20%', image: fryingPan24, blend: true },
      { slug: 'laundry-basket' },
      { slug: '12-piece-dinner-set', tag: 'New' },
      { slug: 'stainless-electric-kettle', discount: '-22%' },
    ],
  },
  '6-piece-knife-block': {
    name: '6-Piece Knife Block Set',
    shortName: 'Knife Block',
    label: 'Knife block',
    inStock: false,
    rating: 4.8,
    reviews: 1204,
    price: 640,
    oldPrice: 820,
    ratingNote: 'New reviews this week',
    sold: '3.2k',
    waiting: 23,
    restockDate: '4 Dec',
    colours: [stainless],
    sizes: { label: 'Set', values: ['5-piece', '6-piece', '8-piece'], initial: '6-piece' },
    description:
      'Six stainless steel knives in an angled hardwood block: chef’s, bread, carving, utility and paring knives plus kitchen scissors. Full-tang blades hold their edge, and the riveted handles stay comfortable through a long prep session. Hand wash and dry to keep them sharp.',
    related: [
      { slug: 'non-stick-frying-pan-28cm', name: 'Non-Stick Frying Pan', tag: 'Pairs well', discount: '-20%' },
      { slug: 'laundry-basket' },
      { slug: '12-piece-dinner-set', tag: 'New' },
      { slug: 'stainless-electric-kettle', discount: '-22%' },
    ],
  },
}

// Products that only appear as recommendations on the detail page.
const extraProducts = [
  { slug: 'honeycomb-stainless-wok', name: 'Honeycomb Stainless Wok, 32cm', category: 'Cookware', rating: 4.8, reviews: 1204, price: 680, photo: { src: wokHero, cover: true } },
  { slug: 'laundry-basket', name: 'Laundry Basket, Leather Handles', category: 'Storage', rating: 4.8, reviews: 1033, price: 230, photo: { src: laundryBasket, cover: true } },
  { slug: '12-piece-dinner-set', name: '12-Piece Dinner Set', category: 'Dining', rating: 4.6, reviews: 265, price: 495, photo: { src: dinnerware, cover: true, blend: true } },
  { slug: 'stainless-electric-kettle', name: 'Stainless Electric Kettle', category: 'Appliances', rating: 4.7, reviews: 2310, price: 310, oldPrice: 449, tag: '-31%', photo: { src: electricKettle, cover: true, blend: true } },
]

// Every product has at least: slug, name, category, rating, reviews, price, photo, inStock.
// Optional: oldPrice, tag, shortName, plus the detail-page fields described above.
// Products that other pages list (category listings, search) but that have no entry above.
// They get the base fields only, so every product link leads to a working detail page.
const base = ({ slug, name, category, rating, reviews, price, oldPrice, inStock, photo }) => ({ slug, name, category, rating, reviews, price, oldPrice, inStock, photo })
const listedElsewhere = [
  ...listingCatalogue.map(base),
  ...searchCatalogue.map((item) => base({ ...item, name: item.fullName ?? item.name, photo: { src: item.image } })),
]

const unique = (items) => [...new Map(items.toReversed().map((item) => [item.slug, item])).values()].toReversed()

export const products = unique([...featuredProducts, ...newArrivals, ...extraProducts, ...listedElsewhere]).map((product) => ({
  inStock: true,
  ...product,
  ...details[product.slug],
}))

export const getProduct = (slug) => products.find((product) => product.slug === slug)

const defaultReviews = [
  {
    name: 'Akosua Mensah',
    date: '12/11/2026',
    rating: 5,
    quote: '“My fried rice has never been this good. Nothing sticks to the bottom anymore. Delivery to Tema was quick.”',
    shortQuote: '“My fried rice has never been this good. Nothing sticks to the bottom anymore.”',
    avatar: avatarAkosua,
    photos: [{ src: wokJollof }, { src: wokOpen, blend: true }, { src: reviewCooking, mobileSrc: reviewStove }],
  },
  {
    name: 'Kwame Owusu',
    date: '03/11/2026',
    rating: 5,
    quote: '“Heavy, solid, worth every cedi. Paid with MoMo, super smooth.”',
    avatar: avatarKwame,
    photos: [{ src: reviewStove }, { src: wokSide, blend: true }],
  },
  {
    name: 'Efua Boateng',
    date: '28/10/2026',
    rating: 5,
    quote: '“Solid and easy to clean. Buying the stockpot next.”',
    avatar: avatarEfua,
    photos: [{ src: reviewTable }],
  },
]

const defaultShipping = [
  { icon: 'card', label: 'Discount', value: 'HOMECO10 · 10% off' },
  { icon: 'package', label: 'Package', value: 'Gift-ready box' },
  { icon: 'clock', label: 'Delivery time', value: 'Same-day in Accra' },
  { icon: 'truck', label: 'Estimated arrival', value: 'Today by 7pm' },
]

const standardDelivery = { icon: 'truck', title: 'Standard delivery', text: 'Free · arrives Thu 26 Nov' }
const defaultDelivery = [{ icon: 'clock', title: 'Same-day in Accra', text: 'Order within 2h 14m · GHS 25' }, standardDelivery]

const defaultRelatedSlugs = ['non-stick-frying-pan-28cm', 'laundry-basket', '12-piece-dinner-set', 'stainless-electric-kettle', 'stainless-steel-stockpot']

// A catalogue product in the shape StoreProductCard expects.
const toCard = ({ slug, ...overrides }) => {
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

// Everything the detail page renders, with generic fallbacks for products that have no detail data.
export const getProductDetail = (product) => {
  const restockDate = product.restockDate ?? '4 Dec'
  const outOfStock = !product.inStock
  const related = product.related ?? defaultRelatedSlugs.filter((slug) => slug !== product.slug).slice(0, 4).map((slug) => ({ slug }))

  return {
    label: product.label ?? product.category,
    crumb: product.shortName ?? product.name,
    // Without a gallery the one photo is repeated; photos with their own backdrop fill the large tile.
    gallery: product.gallery ?? [
      product.photo.blend || product.photo.crop ? product.photo : { ...product.photo, cover: true },
      product.photo,
      product.photo,
      product.photo,
    ],
    ratingNote: product.ratingNote ?? 'Verified buyers',
    sold: product.sold,
    colours: product.colours ?? [],
    sizes: product.sizes,
    description:
      product.description ??
      `${product.name} from our ${product.category.toLowerCase()} range. Chosen for everyday use in a busy home, checked by our team before it ships and covered by our 7-day return policy.`,
    shipping:
      product.shipping ??
      (outOfStock
        ? [
            ...defaultShipping.slice(0, 2),
            { icon: 'clock', label: 'Delivery time', value: `Back around ${restockDate}` },
            { icon: 'truck', label: 'Estimated arrival', value: 'We’ll message you first' },
          ]
        : defaultShipping),
    delivery:
      product.delivery ??
      (outOfStock
        ? [{ icon: 'clock', title: 'We’ll message you on WhatsApp', text: 'The moment it’s back in stock' }, standardDelivery]
        : defaultDelivery),
    reviewList: product.reviewList ?? defaultReviews,
    related: related.map(toCard).filter(Boolean),
    stockNote:
      product.stockNote ??
      (product.waiting
        ? `Out of stock · ${product.waiting} people are waiting · restock expected ${restockDate}`
        : `Out of stock · restock expected ${restockDate}`),
    stockNoteShort: product.stockNoteShort ?? `Out of stock · back around ${restockDate}`,
  }
}

// Percentage saved against the old price, or null when the product isn't discounted.
export const savingPercent = (product) => (product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : null)
