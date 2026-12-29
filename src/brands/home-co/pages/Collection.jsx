import { useParams } from 'react-router'
import ProductListing from '../components/ProductListing'
import { collections, defaultCollection } from '../data/listings'

function Collection() {
  const { slug } = useParams()
  // Unknown collections fall back to the one mock collection until the backend exists.
  const listing = collections[slug] ?? defaultCollection
  // Keyed so filters and paging reset when moving between collections.
  return <ProductListing key={listing.slug} listing={listing} />
}

export default Collection
