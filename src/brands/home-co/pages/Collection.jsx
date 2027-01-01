import { useParams } from 'react-router'
import ProductListing from '../components/ProductListing'
import { collections } from '../data/listings'
import NotFound from './NotFound'

function Collection() {
  const { slug } = useParams()
  const listing = collections[slug]
  // A collection staff have hidden or deleted is a page that does not exist.
  if (!listing) return <NotFound />
  // Keyed so filters and paging reset when moving between collections.
  return <ProductListing key={listing.slug} listing={listing} />
}

export default Collection
