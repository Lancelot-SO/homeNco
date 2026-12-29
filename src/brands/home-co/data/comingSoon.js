// Mock content for the "Coming soon" page. Replace with Supabase queries in the backend phase.
import airFryer from '../assets/images/air-fryer.png'
import dinnerware from '../assets/images/dinnerware.png'
import dutchOven from '../assets/images/dutch-oven.png'
import electricKettle from '../assets/images/electric-kettle.png'

export const waitlistCount = 1240

// Store descriptions as worded on this page (the store bar uses its own taglines).
export const storeNotes = {
  'home-co': 'Kitchen & home · open now',
  'nev-gray': 'Clothing · open now',
  'miss-keela': 'Beauty · open now',
}

export const whileYouWait = [
  { slug: 'honeycomb-stainless-wok', name: 'Honeycomb Stainless Wok', category: 'Cookware', rating: 4.8, reviews: 1204, price: 680, oldPrice: 820, tag: 'Best seller', discount: '-17%', image: dutchOven },
  { slug: 'digital-air-fryer', name: 'Digital Air Fryer, 5.5L', category: 'Appliances', rating: 4.8, reviews: 1076, price: 1090, oldPrice: 1290, tag: 'Deal', discount: '-16%', image: airFryer },
  { slug: 'stainless-electric-kettle', name: 'Stainless Electric Kettle', category: 'Appliances', rating: 4.7, reviews: 2310, price: 310, oldPrice: 449, discount: '-22%', image: electricKettle },
  { slug: '12-piece-dinner-set', name: '12-Piece Dinner Set', category: 'Dining', rating: 4.6, reviews: 265, price: 495, oldPrice: 560, tag: 'New', image: dinnerware },
]
