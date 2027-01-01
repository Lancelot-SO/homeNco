import { useState } from 'react'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Modal, { ModalActions, ModalRow } from '../Modal'
import SelectField from '../SelectField'
import { formatGhsExact, itemCount, itemsLabel, orderSummary, paymentMethodLabel, paystackFee } from '../../data/orders'
import { cancelReasons, nowLabel } from '../../data/ordersDetail'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'
import { openWhatsApp } from '../../data/whatsapp'

// Asks before cancelling an order. A paid order is refunded in full; Paystack keeps its fee.
// `onCancelled()` runs after the order is updated.
function CancelOrderModal({ order, onClose, onCancelled }) {
  const { updateOrder } = useOrders()
  const { user } = useAdmin()
  const [reason, setReason] = useState(cancelReasons[0])
  const [notify, setNotify] = useState(true)
  const paid = order.payment.status === 'paid'
  const refund = orderSummary(order).paid - (order.payment.refundedAmount ?? 0)

  const cancel = () => {
    updateOrder(order.id, {
      status: 'cancelled',
      cancelReason: reason,
      cancelledAt: nowLabel,
      payment: paid ? { ...order.payment, status: 'refunded', refundedAmount: orderSummary(order).paid, refundedAt: nowLabel } : order.payment,
      activity: [...(order.activity ?? []), { by: user.name, text: `Cancelled the order · ${reason}`, at: nowLabel }],
    })
    if (notify) openWhatsApp(order.customer.phone, `Hi ${order.customer.name.split(' ')[0]}, your order ${order.id} has been cancelled.${paid ? ` ${formatGhsExact(refund)} will be refunded to you.` : ''}`)
    onCancelled()
  }

  return (
    <Modal title={`Cancel ${order.id}?`} subtitle={paid ? 'The refund is recorded here; send the money back from your payment account.' : 'Nothing has been paid, so there is nothing to refund.'} onClose={onClose}>
      <SelectField label="Reason" value={reason} onChange={setReason} options={cancelReasons} />
      <div className="flex flex-col gap-5">
        {paid && (
          <>
            <ModalRow label="Refund">
              {formatGhsExact(refund)} to {paymentMethodLabel(order)}
            </ModalRow>
            <ModalRow label="Paystack fee" tone="text-[#b42318]">
              Not returned · {formatGhsExact(paystackFee(refund))}
            </ModalRow>
          </>
        )}
        <ModalRow label="Stock">
          {itemsLabel(order)} {itemCount(order) === 1 ? 'goes' : 'go'} back into stock
        </ModalRow>
      </div>
      <Checkbox size="sm" checked={notify} onChange={setNotify} className="self-start">
        Open WhatsApp to tell the customer
      </Checkbox>
      <ModalActions>
        <Button variant="secondary" onClick={onClose}>
          Keep order
        </Button>
        <Button variant="danger" onClick={cancel}>
          {paid ? 'Cancel and refund' : 'Cancel order'}
        </Button>
      </ModalActions>
    </Modal>
  )
}

export default CancelOrderModal
