// Mock content for the "All categories" page. Replace with Supabase queries in the backend phase.
import airFryer from '../assets/images/air-fryer.png'
import dinnerware from '../assets/images/dinnerware.png'
import dutchOven from '../assets/images/dutch-oven.png'
import knifeBlock from '../assets/images/knife-block.png'
import storageJars from '../assets/images/storage-jars.png'
import utensilSet from '../assets/images/utensil-set.png'

export const totalProducts = 468

export const allCategories = [
  { slug: 'cookware', name: 'Cookware', count: 128, image: dutchOven, types: ['Woks', 'Stockpots', 'Frying pans', 'Cookware sets'] },
  { slug: 'kitchen-appliances', name: 'Kitchen appliances', shortName: 'Appliances', count: 96, image: airFryer, types: ['Air fryers', 'Blenders', 'Kettles', 'Rice cookers'] },
  { slug: 'utensils-tools', name: 'Utensils & tools', count: 74, image: utensilSet, types: ['Utensil sets', 'Knives', 'Boards', 'Gadgets'] },
  { slug: 'dining-tableware', name: 'Dining & tableware', shortName: 'Dining', count: 112, image: dinnerware, types: ['Dinner sets', 'Glasses', 'Cutlery', 'Serveware'] },
  { slug: 'storage-organisation', name: 'Storage & organisation', shortName: 'Storage', count: 58, image: storageJars, types: ['Containers', 'Jars', 'Laundry baskets', 'Shelving'] },
  { slug: 'knives-blocks', name: 'Knives & blocks', shortName: 'Knives', count: 24, image: knifeBlock, types: ['Knife blocks', 'Chef’s knives', 'Sharpeners'] },
]

// `featured` is the dark card on desktop.
export const collections = [
  { name: 'New arrivals', text: 'Fresh in this week', to: '/new-arrivals' },
  { name: 'Best sellers', text: 'Best sellers', to: '/collections/best-sellers' },
  { name: 'Home essentials', text: 'Set up a new home in one go', mobileText: 'Everything to set up a new home', to: '/collections/home-essentials', featured: true },
  { name: 'Gifts under GHS 300', text: 'Housewarmings and birthdays', to: '/collections/gifts-under-300' },
]

export const toSlug = (label) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
