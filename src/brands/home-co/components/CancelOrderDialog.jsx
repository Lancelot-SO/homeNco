import { useId, useState } from 'react'
import radioOff from '../assets/icons/cancel-radio-off-18.svg'
import radioOn from '../assets/icons/checkout-radio-on-18.svg'
import { formatMoney } from '../data/basket'
import { cancellationReasons, hasLeftWarehouse } from '../data/orderHistory'
import { isPaid, orderTotals, paymentLabel } from '../data/orders'
import { useOrders } from '../orders/orders'
import Icon from '../../../shared/components/Icon'
import Dialog from './Dialog'

const button =
  'inline-flex w-full items-center justify-center rounded-[10px] border px-5 py-[14px] text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:flex-1'

// "Cancel this order?": a sheet on mobile, a modal on desktop.
// Contract: <CancelOrderDialog order={order} onClose={fn} onCancelled={fn} /> (rendered only while open)
// Confirming cancels the order through useOrders(), then calls onCancelled({ reason, note }) and onClose().
function CancelOrderDialog({ order, onClose, onCancelled }) {
  const { cancelOrder } = useOrders()
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const id = useId()
  const titleId = `${id}-title`
  const errorId = `${id}-error`

  const paid = isPaid(order)
  const total = formatMoney(orderTotals(order).total)

  const choose = (value) => {
    setReason(value)
    setError(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    if (!reason) {
      setError(true)
      return
    }
    const details = { reason, note: note.trim() }
    setBusy(true)
    setProblem('')
    try {
      await cancelOrder(order.id, details)
    } catch (failure) {
      setBusy(false)
      setProblem(failure.message)
      return
    }
    onCancelled?.(details)
    onClose()
  }

  return (
    <Dialog onClose={onClose} labelledBy={titleId} className="rounded-t-[20px] lg:w-[520px] lg:rounded-[16px] lg:shadow-[0_16px_48px_0_#0000002e]">
      <form noValidate onSubmit={submit} className="flex flex-col gap-[14px] px-5 pt-3 pb-7 lg:gap-4 lg:p-8">
        <div aria-hidden className="h-1 w-10 rounded-[2px] bg-line lg:hidden" />
        <h2 id={titleId} className="text-[20px] leading-[normal] font-semibold text-[#111] lg:text-[24px]">
          Cancel this order?
        </h2>
        <p className="text-[14px] leading-[normal] text-[#4a4a4a]">
          {hasLeftWarehouse(order)
            ? `Order ${order.id} is already with our rider. Cancel now and we’ll call it back to the warehouse.`
            : `Order ${order.id} hasn’t left our warehouse yet, so you can still cancel it.`}
        </p>
        <fieldset aria-describedby={error ? errorId : undefined} className="min-w-0">
          <legend className="mb-[14px] text-[14px] lg:mb-4 leading-[normal] font-semibold text-[#111]">Why are you cancelling?</legend>
          <div className="flex flex-col gap-2">
            {cancellationReasons.map((option) => {
              const checked = reason === option.id
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-[10px] border px-[14px] py-3 text-[14px] leading-[normal] text-[#111] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${
                    checked ? 'border-[#111] font-medium' : `hover:border-[#b3b3b3] ${error ? 'border-sale' : 'border-line'}`
                  }`}
                >
                  <input type="radio" name={`${id}-reason`} value={option.id} checked={checked} onChange={() => choose(option.id)} className="sr-only" />
                  <Icon src={checked ? radioOn : radioOff} />
                  {option.label}
                </label>
              )
            })}
          </div>
        </fieldset>
        {reason === 'other' && (
          <label className="flex flex-col gap-2 text-[14px] leading-[normal] font-semibold text-[#111]">
            <span>
              Tell us more <span className="font-normal text-[#6b6b6b]">(optional)</span>
            </span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Anything we could have done better?"
              className="resize-none rounded-[10px] border border-line px-[14px] py-3 text-[14px] leading-[1.5] font-normal text-[#111] outline-none placeholder:text-[#6b6b6b] focus:border-[#111]"
            />
          </label>
        )}
        {problem && (
          <p role="alert" className="text-[13px] leading-[normal] font-medium text-sale">
            {problem}
          </p>
        )}
        {error && (
          <p id={errorId} role="alert" className="text-[13px] leading-[normal] font-medium text-sale">
            Choose a reason so we can cancel your order.
          </p>
        )}
        <div className="flex flex-col gap-1 rounded-[10px] bg-[#edf7f0] p-[14px] leading-[normal] text-[#027a48]">
          <p className="text-[14px] font-semibold">{paid ? `Refund: ${total} to ${paymentLabel(order.details.payment)}` : 'Nothing to refund'}</p>
          <p className="text-[13px]">{paid ? 'Usually within 24 hours. We’ll confirm on WhatsApp.' : 'No payment has been taken for this order. We’ll confirm on WhatsApp.'}</p>
        </div>
        <div className="flex flex-col gap-2.5 lg:flex-row">
          <button type="button" onClick={onClose} className={`${button} border-line bg-white text-[#111] hover:border-[#111]`}>
            Keep my order
          </button>
          <button type="submit" className={`${button} border-sale bg-sale text-white hover:border-[#912018] hover:bg-[#912018]`}>
            Cancel order
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default CancelOrderDialog
