import { useParams, useSearchParams } from 'react-router'
import ProductListing from '../components/ProductListing'
import { categoryListings, shopListing } from '../data/listings'

function CategoryListing() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  // Unknown categories fall back to the whole shop until the backend exists.
  const listing = categoryListings[slug] ?? shopListing
  // `?type=` (from the Categories page and the menus) pre-selects a sub-category.
  const type = searchParams.get('type') ?? 'all'
  // Keyed so filters and paging reset when moving between categories.
  return <ProductListing key={`${listing.slug}:${type}`} listing={listing} initialQuick={type} />
}

export default CategoryListing
