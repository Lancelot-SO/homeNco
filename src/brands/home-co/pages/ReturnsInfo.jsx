import PolicyPage from '../components/PolicyPage'
import { returnsPolicy } from '../data/policies'

// How returns, refunds and exchanges work.
function ReturnsInfo() {
  return <PolicyPage policy={returnsPolicy} />
}

export default ReturnsInfo
