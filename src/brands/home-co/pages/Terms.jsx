import PolicyPage from '../components/PolicyPage'
import { termsPolicy } from '../data/policies'

// Terms of using the site and buying from the store.
function Terms() {
  return <PolicyPage policy={termsPolicy} />
}

export default Terms
