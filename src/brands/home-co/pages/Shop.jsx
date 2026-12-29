import ProductListing from '../components/ProductListing'
import { shopListing } from '../data/listings'

function Shop() {
  return <ProductListing listing={shopListing} />
}

export default Shop
