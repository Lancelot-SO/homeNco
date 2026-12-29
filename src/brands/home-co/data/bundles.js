// Mock bundles. Replace with Supabase queries in the backend phase.
import blackDutchOven from '../assets/images/black-dutch-oven.png'
import dutchOven from '../assets/images/dutch-oven.png'
import { getProduct } from './products'

const cover = (src) => ({ src, cover: true })

// Each item lists the variants the shopper can switch between; `selected` is the default one.
// `mobileLabel` is the shorter variant line the mobile design uses.
export const bundles = [
  {
    slug: 'kitchen-starter',
    name: 'Full kitchen starter set',
    breadcrumb: 'Full Kitchen Starter Set',
    description: 'Everything to start cooking in a new home: a wok, a frying pan, a utensil set and a stockpot. Bought together for less.',
    discount: 0.15,
    delivery: 'Free delivery (over GHS 500) · Same-day in Accra if you order before 12pm · 7-day returns on each item',
    items: [
      {
        slug: 'honeycomb-stainless-wok',
        name: 'Honeycomb Stainless Wok',
        photo: cover(dutchOven),
        selected: '32cm',
        options: [
          { id: '28cm', label: '28cm', price: 590 },
          { id: '32cm', label: '32cm', price: 680 },
          { id: '36cm', label: '36cm', price: 890 },
        ],
      },
      {
        slug: 'non-stick-frying-pan-28cm',
        name: 'Non-Stick Frying Pan',
        photo: cover(getProduct('non-stick-frying-pan-28cm')?.photo.src),
        selected: '28cm',
        options: [
          { id: '24cm', label: '24cm', price: 155 },
          { id: '28cm', label: '28cm', price: 185 },
        ],
      },
      {
        slug: 'silicone-utensil-set',
        name: 'Silicone Utensil Set',
        photo: cover(getProduct('silicone-utensil-set')?.photo.src),
        selected: 'black',
        options: [
          { id: 'black', label: 'Black · 6 pieces', mobileLabel: '6 pieces', price: 230 },
          { id: 'grey', label: 'Grey · 6 pieces', price: 230 },
          { id: 'black-10', label: 'Black · 10 pieces', price: 320 },
        ],
      },
      {
        slug: 'stainless-steel-stockpot',
        name: 'Stainless Steel Stockpot',
        photo: cover(blackDutchOven),
        selected: '28cm',
        options: [
          { id: '20cm', label: '20cm', price: 340 },
          { id: '28cm', label: '28cm', price: 420 },
          { id: '32cm', label: '32cm', price: 520 },
        ],
      },
    ],
  },
]

export const getBundle = (slug) => bundles.find((bundle) => bundle.slug === slug)

// Bundle price: the items' total less the bundle discount, rounded to the nearest GHS 10.
export const bundlePrice = (total, discount) => Math.round((total * (1 - discount)) / 10) * 10
