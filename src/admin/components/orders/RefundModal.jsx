import { useState } from 'react'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Modal, { ModalActions } from '../Modal'
import SelectField from '../SelectField'
import { formatGhs, orderSummary, paymentMethodLabel } from '../../data/orders'
import { nowLabel, refundReasons } from '../../data/ordersDetail'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

const fixed = (amount) => amount.toFixed(2)

// Refunds some or all of what the customer paid. Ticking lines fills in the amount; it can still be typed over.
// `onRefunded(amount)` runs after the order is updated.
function RefundModal({ order, onClose, onRefunded }) {
  const { updateOrder } = useOrders()
  const { user } = useAdmin()
  const summary = orderSummary(order)
  const method = paymentMethodLabel(order)
  const refundable = summary.paid - (order.payment.refundedAmount ?? 0)
  const lines = [...order.items.map((item, index) => ({ id: `item-${index}`, label: item.name, amount: item.price * item.qty })), { id: 'delivery', label: 'Delivery fee', amount: summary.delivery }]
  // A discount can make the ticked lines add up to more than was paid.
  const amountFor = (ids) => Math.min(refundable, lines.reduce((sum, line) => sum + (ids.includes(line.id) ? line.amount : 0), 0))
  const everyItem = lines.slice(0, -1).map((line) => line.id)

  const [ticked, setTicked] = useState(everyItem)
  const [amount, setAmount] = useState(() => fixed(amountFor(everyItem)))
  const [reason, setReason] = useState(refundReasons[0])
  const [restock, setRestock] = useState(true)
  const value = Number(amount)
  const error = amount.trim() === '' || Number.isNaN(value) || value <= 0 ? 'Enter an amount to refund.' : value > refundable ? `The most you can refund is ${formatGhs(refundable)}.` : ''

  const tick = (id, on) => {
    const next = on ? [...ticked, id] : ticked.filter((entry) => entry !== id)
    setTicked(next)
    setAmount(fixed(amountFor(next)))
  }
  const refund = () => {
    const refundedAmount = (order.payment.refundedAmount ?? 0) + value
    updateOrder(order.id, {
      payment: { ...order.payment, status: refundedAmount >= summary.paid ? 'refunded' : order.payment.status, refundedAmount, refundedAt: nowLabel },
      activity: [...(order.activity ?? []), { by: user.name, text: `Refunded ${formatGhs(value)} · ${reason}${restock ? ' · back in stock after inspection' : ''}`, at: nowLabel }],
    })
    onRefunded(value)
  }
  const things = order.items.length === 1 && order.items[0].qty === 1 ? (order.items[0].noun ?? 'item') : 'items'

  return (
    <Modal title={`Refund ${order.id}`} subtitle={`${order.customer.name} · paid ${formatGhs(summary.paid)} by ${order.payment.method === 'Card' ? `card (${method})` : method}`} onClose={onClose} width="max-w-[540px]">
      <div className="flex flex-col gap-2">
        {lines.map((line) => {
          const on = ticked.includes(line.id)
          return (
            <Checkbox key={line.id} size="sm" checked={on} onChange={(checked) => tick(line.id, checked)} className={`gap-2.5 rounded-[12px] border px-[14px] py-3 ${on ? 'border-brand' : 'border-line'}`}>
              <span className="min-w-0 flex-1 text-[14px] font-medium text-[#111]">{line.label}</span>
              <span className="text-[14px] font-semibold whitespace-nowrap text-[#111]">{formatGhs(line.amount)}</span>
            </Checkbox>
          )
        })}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <SelectField label="Reason" value={reason} onChange={setReason} options={refundReasons} className="flex-1" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <label htmlFor="refund-amount" className="text-[12px] font-medium text-[#4a4a4a]">
            Refund amount
          </label>
          <div className={`flex items-center gap-2 rounded-[12px] border bg-white px-[14px] py-[11px] focus-within:border-brand ${error ? 'border-[#b42318]' : 'border-line'}`}>
            <input id="refund-amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ''))} aria-invalid={error ? true : undefined} aria-describedby={error ? 'refund-amount-error' : undefined} className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#111] outline-none" />
            <span aria-hidden="true" className="text-[13px] text-[#6b6b6b]">
              GHS
            </span>
          </div>
          {error && (
            <p id="refund-amount-error" className="text-[12px] font-medium text-[#b42318]">
              {error}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-1 rounded-[12px] bg-[#f5f5f5] p-[14px]">
        <p className="text-[13px] font-semibold text-[#111]">Refund to {method} via Paystack</p>
        <p className="text-[12px] text-[#4a4a4a]">Card refunds take 5–10 working days. MoMo refunds arrive within 24 hours. The customer gets a WhatsApp and email.</p>
      </div>
      <Checkbox size="sm" checked={restock} onChange={setRestock} className="self-start">
        Put the {things} back in stock after inspection
      </Checkbox>
      <ModalActions>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" disabled={Boolean(error)} onClick={refund}>
          Refund {error ? '' : formatGhs(value)}
        </Button>
      </ModalActions>
    </Modal>
  )
}

export default RefundModal
