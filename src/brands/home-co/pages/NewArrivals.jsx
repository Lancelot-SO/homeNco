import ProductListing from '../components/ProductListing'
import { newArrivalsListing } from '../data/listings'

function NewArrivals() {
  return <ProductListing listing={newArrivalsListing} />
}

export default NewArrivals
