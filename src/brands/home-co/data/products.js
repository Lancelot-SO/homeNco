// Product lookups and detail-page content. The products come from the database (see catalogue.js);
// the example reviews and the delivery notes below are still placeholders.
import reviewCooking from '../assets/images/classic-insta-cook.png'
import wokJollof from '../assets/images/classic-insta-jollof.png'
import reviewStove from '../assets/images/classic-insta-stove.png'
import wokSide from '../assets/images/cream-dutch-oven.png'
import reviewTable from '../assets/images/product-review-table.png'
import avatarAkosua from '../assets/images/product-reviewer-akosua.png'
import avatarEfua from '../assets/images/product-reviewer-efua.png'
import avatarKwame from '../assets/images/product-reviewer-kwame.png'
import wokOpen from '../assets/images/product-wok-open.png'
import { catalogueProduct, catalogueProducts } from './catalogue'

// Every product has at least: slug, name, category, rating, reviews, price, photo, inStock.
// The optional fields are listed in catalogue.js.
export const products = catalogueProducts()

export const getProduct = (slug) => catalogueProduct(slug)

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
