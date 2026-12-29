import PolicyPage from '../components/PolicyPage'
import { privacyPolicy } from '../data/policies'

// What personal information the store collects and why.
function PrivacyPolicy() {
  return <PolicyPage policy={privacyPolicy} />
}

export default PrivacyPolicy
