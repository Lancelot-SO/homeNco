// Mock data for the compare page. Replace with Supabase queries in the backend phase.
import blackDutchOven from '../assets/images/black-dutch-oven.png'
import dutchOven from '../assets/images/dutch-oven.png'
import { getProduct, products } from './products'

export const maxCompareItems = 3

// The three products the design compares; used when the URL has no `items` parameter.
export const defaultCompareSlugs = ['honeycomb-stainless-wok', 'stainless-steel-stockpot', 'non-stick-frying-pan-28cm']

// Products the compare design shows that the shared catalogue may not carry yet.
const extraProducts = [
  { slug: 'honeycomb-stainless-wok', name: 'Honeycomb Stainless Wok', category: 'Cookware', rating: 4.8, reviews: 1204, price: 680, inStock: true },
]

// The studio photos this screen is drawn with.
const photoOverrides = {
  'honeycomb-stainless-wok': { src: dutchOven, cover: true },
  'stainless-steel-stockpot': { src: blackDutchOven, cover: true },
  'non-stick-frying-pan-28cm': { src: getProduct('non-stick-frying-pan-28cm')?.photo.src, cover: true },
}

const withPhoto = (product) => (photoOverrides[product.slug] ? { ...product, photo: photoOverrides[product.slug] } : product)

export const compareCatalogue = [
  ...extraProducts.filter((extra) => !getProduct(extra.slug)),
  ...products,
].map(withPhoto)

export const getCompareProduct = (slug) => compareCatalogue.find((product) => product.slug === slug)

// Placeholder specs for the client to confirm. Row order is the order on the page.
export const specRows = [
  { key: 'material', label: 'Material' },
  { key: 'sizes', label: 'Sizes' },
  { key: 'worksOn', label: 'Works on' },
  { key: 'dishwasher', label: 'Dishwasher safe' },
  { key: 'lid', label: 'Lid included' },
  { key: 'bestFor', label: 'Best for' },
  { key: 'delivery', label: 'Delivery' },
]

const sameDay = 'Same-day in Accra'
const nextDay = 'Next-day in Accra'

const specs = {
  'honeycomb-stainless-wok': { material: 'Stainless steel, honeycomb surface', sizes: '28 / 32 / 36cm', worksOn: 'Gas, electric', dishwasher: 'Yes', lid: 'No', bestFor: 'Fried rice, stir-fries', delivery: sameDay },
  'stainless-steel-stockpot': { material: 'Stainless steel', sizes: '20 / 28 / 32cm', worksOn: 'Gas, electric, induction', dishwasher: 'Yes', lid: 'Yes', bestFor: 'Soups, stews, boiling', delivery: sameDay },
  'non-stick-frying-pan-28cm': { material: 'Aluminium, non-stick coating', sizes: '24 / 28cm', worksOn: 'Gas, electric', dishwasher: 'Hand wash', lid: 'No', bestFor: 'Eggs, plantain, pancakes', delivery: sameDay },
  'honeycomb-wok-set': { material: 'Stainless steel, honeycomb surface', sizes: '24 / 28 / 32 / 36cm', worksOn: 'Gas, electric, induction', dishwasher: 'Yes', lid: 'Yes', bestFor: 'Jollof, stir-fries, stews', delivery: sameDay },
  '6-piece-knife-block': { material: 'Stainless steel, beech block', sizes: '6 pieces', worksOn: '—', dishwasher: 'Hand wash', lid: '—', bestFor: 'Chopping, slicing, carving', delivery: sameDay },
  'glass-jug-blender': { material: 'Glass jug, steel blades', sizes: '1.5L', worksOn: 'Mains power', dishwasher: 'Jug only', lid: 'Yes', bestFor: 'Smoothies, pepper mix, soups', delivery: sameDay },
  'storage-jars-set-of-3': { material: 'Glass, bamboo lids', sizes: '0.5 / 1 / 1.5L', worksOn: '—', dishwasher: 'Jars only', lid: 'Yes', bestFor: 'Rice, gari, spices', delivery: sameDay },
  'silicone-utensil-set': { material: 'Silicone, beech handles', sizes: '6 pieces', worksOn: 'Non-stick safe', dishwasher: 'Yes', lid: '—', bestFor: 'Everyday cooking', delivery: sameDay },
  'vegetable-chopper': { material: 'BPA-free plastic, steel blades', sizes: '12 blades', worksOn: '—', dishwasher: 'Yes', lid: 'Yes', bestFor: 'Onions, tomatoes, salads', delivery: sameDay },
  'rotary-grater': { material: 'BPA-free plastic, steel drums', sizes: '3 drums', worksOn: '—', dishwasher: 'Yes', lid: 'No', bestFor: 'Cheese, carrots, cassava', delivery: sameDay },
  'slow-juicer': { material: 'Stainless steel, Tritan', sizes: '0.8L', worksOn: 'Mains power', dishwasher: 'Removable parts', lid: 'Yes', bestFor: 'Fruit and vegetable juice', delivery: nextDay },
  'portable-washing-machine': { material: 'ABS plastic', sizes: '4.5kg load', worksOn: 'Mains power', dishwasher: '—', lid: 'Yes', bestFor: 'Small loads, baby clothes', delivery: nextDay },
  'stackable-stool': { material: 'Polypropylene', sizes: '45cm high', worksOn: '—', dishwasher: '—', lid: '—', bestFor: 'Kitchens, extra seating', delivery: sameDay },
}

const unknownSpecs = { material: '—', sizes: '—', worksOn: '—', dishwasher: '—', lid: '—', bestFor: '—', delivery: sameDay }

export const getSpecs = (slug) => specs[slug] ?? unknownSpecs
