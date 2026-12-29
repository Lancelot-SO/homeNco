import PolicyPage from '../components/PolicyPage'
import { deliveryPolicy } from '../data/policies'

// Delivery options, coverage and timings.
function DeliveryInfo() {
  return <PolicyPage policy={deliveryPolicy} />
}

export default DeliveryInfo
