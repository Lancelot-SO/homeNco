// Mock content for the previous home layout (/home-classic). Replace with Supabase queries in the backend phase.
import { whatsappNumber } from './storeDetails'
import airFryer from '../assets/images/air-fryer.png'
import bundle from '../assets/images/bundle.png'
import catAppliances from '../assets/images/classic-cat-appliances.png'
import catCookware from '../assets/images/classic-cat-cookware.png'
import catDining from '../assets/images/classic-cat-dining.png'
import catStorage from '../assets/images/classic-cat-storage.png'
import catUtensils from '../assets/images/classic-cat-utensils.png'
import cutoutAirFryer from '../assets/images/classic-cutout-air-fryer.png'
import cutoutDutchOven from '../assets/images/classic-cutout-dutch-oven.png'
import cutoutKnifeBlock from '../assets/images/classic-cutout-knife-block.png'
import cutoutRiceCooker from '../assets/images/classic-cutout-rice-cooker.png'
import instaCook from '../assets/images/classic-insta-cook.png'
import instaDelivery from '../assets/images/classic-insta-delivery.png'
import instaJollof from '../assets/images/classic-insta-jollof.png'
import instaPacking from '../assets/images/classic-insta-packing.png'
import instaStir from '../assets/images/classic-insta-stir.png'
import instaStove from '../assets/images/classic-insta-stove.png'
import instaUnboxing from '../assets/images/classic-insta-unboxing.png'
import laundryBasket from '../assets/images/classic-laundry-basket.jpg'
import offerAppliances from '../assets/images/classic-offer-appliances.png'
import offerCasserole from '../assets/images/classic-offer-casserole.png'
import offerKitchen from '../assets/images/classic-offer-kitchen.png'
import reviewer36 from '../assets/images/classic-reviewer-36.png'
import reviewer44 from '../assets/images/classic-reviewer-44.png'
import dinnerware from '../assets/images/dinnerware.png'
import dutchOven from '../assets/images/dutch-oven.png'
import electricKettle from '../assets/images/electric-kettle.png'
import fryingPan from '../assets/images/frying-pan.png'
import storageJars from '../assets/images/storage-jars.png'
import utensilSet from '../assets/images/utensil-set.png'

// Hero slides. Only the first is in the design; the others reuse catalogue photos.
export const heroSlides = [
  { slug: 'honeycomb-stainless-wok', label: 'New arrival', name: 'Honeycomb Stainless Wok', shortName: 'Honeycomb Wok', note: '17% off', rating: 4.8, reviews: 1204, price: 680, image: dutchOven, thumb: cutoutDutchOven },
  { slug: 'digital-air-fryer', label: 'Deal of the week', name: 'Digital Air Fryer, 5.5L', shortName: 'Digital Air Fryer', note: '16% off', rating: 4.8, reviews: 1076, price: 1090, image: airFryer, thumb: cutoutAirFryer },
  { slug: 'stainless-electric-kettle', label: 'Special offer', name: 'Stainless Electric Kettle', shortName: 'Electric Kettle', note: '22% off', rating: 4.7, reviews: 2310, price: 310, image: electricKettle },
  { slug: '12-piece-dinner-set', label: 'New arrival', name: '12-Piece Dinner Set', shortName: 'Dinner Set', note: 'New', rating: 4.6, reviews: 265, price: 495, image: dinnerware },
]

// `image` is the desktop photo card, `tile` the small mobile tile (white background, blended).
export const classicCategories = [
  { slug: 'cookware', name: 'Cookware', shortName: 'Cookware', count: 128, image: dutchOven, tile: catCookware },
  { slug: 'kitchen-appliances', name: 'Kitchen Appliances', shortName: 'Appliances', count: 96, image: airFryer, tile: catAppliances },
  { slug: 'utensils-tools', name: 'Kitchen Utensils', shortName: 'Utensils', count: 74, image: utensilSet, tile: catUtensils },
  { slug: 'dining-tableware', name: 'Dining & Tableware', shortName: 'Dining', count: 112, image: dinnerware, tile: catDining },
  { slug: 'storage-organisation', name: 'Storage & Organisation', shortName: 'Storage', count: 58, image: storageJars, tile: catStorage },
]

// `mobileOrder` reorders the cards in the mobile carousel, as in the mobile design.
export const bestSellers = [
  { slug: 'non-stick-frying-pan-28cm', name: 'Non-Stick Frying Pan, 28cm', shortName: 'Frying Pan, 28cm', tag: 'Bestseller', rating: 4.6, reviews: 842, price: 185, oldPrice: 230, image: fryingPan, mobileOrder: 'max-lg:order-1' },
  { slug: '12-piece-dinner-set', name: '12-Piece Dinner Set', shortName: 'Dinner Set', tag: 'New', rating: 4.5, reviews: 265, price: 495, oldPrice: 560, image: dinnerware, mobileOrder: 'max-lg:order-3' },
  { slug: 'digital-air-fryer', name: 'Digital Air Fryer, 5.5L', shortName: 'Digital Air Fryer', tag: '−16%', rating: 4.8, reviews: 1076, price: 1090, oldPrice: 1290, image: airFryer, mobileOrder: 'max-lg:order-2' },
]

export const deal = {
  slug: 'digital-air-fryer',
  tag: 'Deal of the week · −30%',
  name: 'Digital Air Fryer, 5.5L',
  text: 'Crispy chicken, plantain and chips with a spoon of oil. Ends Sunday or when stock runs out.',
  price: 899,
  oldPrice: 1290,
  image: airFryer,
}

// The pictures the designed offer banners use, by the name the admin keeps for them (see admin/data/content.js).
export const offerImages = { stockpot: offerKitchen, kettle: electricKettle, 'air-fryer': offerAppliances, wok: offerCasserole, 'laundry-basket': bundle }

export const offerBanner = { eyebrow: 'Upgrade your kitchen', title: 'Cookware and appliances, up to 30% off', action: 'Shop the upgrade', to: '/deals', image: offerKitchen }

export const offers = [
  { eyebrow: 'New arrivals', title: 'New this month: 24 products', action: 'Shop new in', to: '/new-arrivals', image: electricKettle },
  { eyebrow: 'Special offers', title: 'Up to 30% off appliances', action: 'Shop the sale', to: '/deals', image: offerAppliances },
  { eyebrow: 'Bestselling kitchen essentials', title: 'Our 12 best-selling kitchen essentials', action: 'Shop bestsellers', to: '/collections/best-sellers', image: offerCasserole },
  { eyebrow: 'Home essentials collection', title: 'Home essentials from GHS 45', action: 'Shop the collection', to: '/collections/home-essentials', image: bundle },
]

const wok = { slug: 'honeycomb-stainless-wok', name: 'Honeycomb Stainless Wok', category: 'Cookware', rating: 4.8, reviews: 1204, price: 680, oldPrice: 820, tag: 'Best seller', discount: '-17%', image: cutoutDutchOven, blend: true }
const fryer = { slug: 'digital-air-fryer', name: 'Digital Air Fryer', category: 'Appliances', rating: 4.8, reviews: 1876, price: 1090, oldPrice: 1290, discount: '-16%', image: cutoutAirFryer, blend: true }
const riceCooker = { slug: 'electric-rice-cooker', name: 'Electric Rice Cooker', category: 'Appliances', rating: 4.7, reviews: 973, price: 455, tag: 'Local favourite', image: cutoutRiceCooker, blend: true }
const basket = { slug: 'laundry-basket', name: 'Laundry Basket, Leather Handles', category: 'Storage', rating: 4.8, reviews: 1033, price: 230, image: laundryBasket }
const knifeBlock = { slug: '6-piece-knife-block', name: '6-Piece Knife Block', category: 'Utensils', rating: 4.8, reviews: 402, price: 640, oldPrice: 760, discount: '-16%', image: cutoutKnifeBlock, blend: true }
const kettle = { slug: 'stainless-electric-kettle', name: 'Stainless Electric Kettle', category: 'Appliances', rating: 4.7, reviews: 2310, price: 310, oldPrice: 449, discount: '-22%', image: electricKettle }
const dinnerSet = { slug: '12-piece-dinner-set', name: '12-Piece Dinner Set', category: 'Dining', rating: 4.6, reviews: 265, price: 495, oldPrice: 560, tag: 'New', image: dinnerware }
const jars = { slug: 'storage-jars-set-of-3', name: 'Storage Jars, Set of 3', category: 'Storage', rating: 4.8, reviews: 1033, price: 210, tag: 'New', image: storageJars }
const pan = { slug: 'non-stick-frying-pan-28cm', name: 'Non-Stick Frying Pan, 28cm', category: 'Cookware', rating: 4.6, reviews: 842, price: 185, oldPrice: 230, discount: '-20%', image: fryingPan }

// Only the "Best Sellers" tab is in the design; the other two tabs are filled from the same catalogue.
export const favouriteTabs = [
  { id: 'best-sellers', label: 'Best Sellers', products: [wok, fryer, riceCooker, basket, knifeBlock] },
  { id: 'new-arrivals', label: 'New Arrivals', products: [dinnerSet, jars, { ...riceCooker, tag: 'New' }, { ...basket, tag: 'New' }] },
  { id: 'deals', label: 'Deals', products: [kettle, pan, wok, fryer, knifeBlock] },
]

export const starterSet = { slug: 'kitchen-starter', note: 'Bundle · save 15%', text: 'Wok, frying pan, utensil set & stockpot. Everything to begin.', price: 1290 }

// Only the first review is in the design.
export const classicReviews = [
  {
    name: 'Akosua M.',
    city: 'Tema',
    quote: 'I cook jollof in this wok every week. Nothing sticks.',
    text: 'Nothing sticks to the bottom anymore, it still looks new after months, and paying with MoMo took seconds. Delivery to Tema was quick.',
    avatar: reviewer44,
    mobileAvatar: reviewer36,
  },
  {
    name: 'Kwame O.',
    city: 'Accra',
    quote: 'Paid with MoMo and the stockpot arrived the same afternoon.',
    text: 'I ordered before noon and it was in East Legon by four. The pot is heavy, heats evenly and cleans up easily after light soup.',
  },
  {
    name: 'Efua B.',
    city: 'Kumasi',
    quote: 'The jars keep my gari and rice fresh, and they look neat.',
    text: 'The lids seal properly and the glass is thicker than I expected. They arrived in Kumasi well packed, with nothing broken.',
  },
]

export const instagram = {
  handle: '@homeandco.gh',
  url: 'https://www.instagram.com/homeandco.gh',
  photos: [
    { src: instaJollof, alt: 'Jollof rice and chicken in a casserole' },
    { src: instaStir, alt: 'A couple cooking jollof together' },
    { src: instaCook, alt: 'A cook stirring a pot of soup' },
    { src: instaUnboxing, alt: 'A customer unboxing a kettle' },
    { src: instaStove, alt: 'A pot of soup on the stove' },
    { src: instaDelivery, alt: 'A delivery rider with HOME & CO. parcels' },
    { src: instaPacking, alt: 'An order being packed in the warehouse' },
  ],
}

export const whatsappUrl = `https://wa.me/${whatsappNumber}`
