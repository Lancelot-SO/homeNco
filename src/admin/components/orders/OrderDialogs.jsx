import { formatGhsExact, paymentMethodLabel } from '../../data/orders'
import AssignRiderModal from './AssignRiderModal'
import CancelOrderModal from './CancelOrderModal'
import RefundModal from './RefundModal'

// The dialogs of an order page. `dialog` is 'assign', 'refund', 'cancel' or null (see useOrderActions);
// each closes itself and reports what it did through `setNotice`.
function OrderDialogs({ order, dialog, setDialog, setNotice }) {
  const close = () => setDialog(null)
  const done = (message) => {
    setDialog(null)
    setNotice(message)
  }
  if (dialog === 'assign') return <AssignRiderModal orders={[order]} onClose={close} onAssigned={(rider) => done(`${order.id} is out for delivery with ${rider.name}.`)} />
  if (dialog === 'refund') return <RefundModal order={order} onClose={close} onRefunded={(amount) => done(`${formatGhsExact(amount)} refunded to ${paymentMethodLabel(order)}.`)} />
  if (dialog === 'cancel') return <CancelOrderModal order={order} onClose={close} onCancelled={() => done(`${order.id} cancelled.`)} />
  return null
}

export default OrderDialogs
