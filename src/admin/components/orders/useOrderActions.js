import { useState } from 'react'
import truckWhite from '../../assets/orders/truck-white-16.svg'
import { orderStatuses, orderSummary } from '../../data/orders'
import { nowLabel } from '../../data/ordersDetail'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'
import { openWhatsApp } from '../../data/whatsapp'

// What staff can do to one order, shared by the desktop and phone order pages.
//   notice, setNotice    the confirmation line
//   dialog, setDialog    'assign', 'refund', 'cancel' or null (see OrderDialogs)
//   next                 { label, icon?, run } for the one thing to do next, or undefined
//   returned             the return to review, when the customer asked for one
//   sendUpdate()         opens WhatsApp with an update for the customer, ready to send
//   log(text)            the order's activity with one more entry by the signed-in member of staff
//   closed, refundable, canAssign
export function useOrderActions(order, initialNotice = '') {
  const { updateOrder, getReturn } = useOrders()
  const { user } = useAdmin()
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState(initialNotice)

  const closed = order.status === 'cancelled' || order.status === 'delivered' || order.status === 'return-requested'
  const refundable = order.payment.status === 'paid' && orderSummary(order).paid > (order.payment.refundedAmount ?? 0)
  const canAssign = order.status === 'packed' || order.status === 'out-for-delivery'
  const log = (text) => [...(order.activity ?? []), { by: user.name, text, at: nowLabel }]

  const move = (patch, text, message) => {
    updateOrder(order.id, { ...patch, activity: log(text) })
    setNotice(message)
  }
  const sendUpdate = () => {
    const text = `Hi ${order.customer.name.split(' ')[0]}, your order ${order.id} is ${orderStatuses[order.status].label.toLowerCase()}. We’ll message you again when that changes.`
    if (!openWhatsApp(order.customer.phone, text)) return setNotice(`${order.customer.name} has no phone number to message.`)
    updateOrder(order.id, { messages: [...(order.messages ?? []), { text, at: nowLabel }], activity: log('Opened WhatsApp with an update') })
    return setNotice(`WhatsApp opened with an update for ${order.customer.name}. Press send there.`)
  }

  // The one thing to do next, which depends on how far the order has got.
  const next = {
    new: { label: 'Accept order', run: () => move({ status: 'paid' }, 'Accepted the order', `${order.id} accepted. It is ready to pack.`) },
    paid: { label: 'Mark packed', run: () => move({ status: 'packed', packedAt: nowLabel }, 'Marked the order as packed', `${order.id} marked as packed.`) },
    packed: { label: 'Assign rider', icon: truckWhite, run: () => setDialog('assign') },
    'on-hold': { label: 'Send payment reminder', run: () =>
        openWhatsApp(order.customer.phone, `Hi ${order.customer.name.split(' ')[0]}, your order ${order.id} is waiting for payment. Reply here if you need help finishing it.`)
          ? move({}, 'Opened WhatsApp with a payment reminder', `WhatsApp opened with a payment reminder for ${order.customer.name}. Press send there.`)
          : setNotice(`${order.customer.name} has no phone number to message.`),
    },
    'out-for-delivery': { label: 'Mark delivered', run: () => move({ status: 'delivered', deliveredAt: nowLabel }, 'Marked the order as delivered', `${order.id} marked as delivered.`) },
  }[order.status]
  const returned = order.status === 'return-requested' ? getReturn(order.id) : undefined

  return { notice, setNotice, dialog, setDialog, closed, refundable, canAssign, log, next, returned, sendUpdate }
}
