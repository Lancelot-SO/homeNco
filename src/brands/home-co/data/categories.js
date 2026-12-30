// The "All categories" page. Categories and product counts come from the database.
import { catalogueCategories, catalogueProducts } from './catalogue'
import { categoryListings } from './listings'

export const totalProducts = catalogueProducts().length

// Each category with the number of products its page lists. Empty categories are left out.
export const allCategories = catalogueCategories()
  .map((category) => {
    const listed = categoryListings[category.slug]?.products ?? []
    return { ...category, count: listed.length, image: category.image ?? listed[0]?.photo.src }
  })
  .filter((category) => category.count > 0)

// `featured` is the dark card on desktop.
export const collections = [
  { name: 'New arrivals', text: 'Fresh in this week', to: '/new-arrivals' },
  { name: 'Best sellers', text: 'Best sellers', to: '/collections/best-sellers' },
  { name: 'Home essentials', text: 'Set up a new home in one go', mobileText: 'Everything to set up a new home', to: '/collections/home-essentials', featured: true },
  { name: 'Gifts under GHS 300', text: 'Housewarmings and birthdays', to: '/collections/gifts-under-300' },
]

export const toSlug = (label) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
